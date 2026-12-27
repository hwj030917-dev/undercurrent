#!/usr/bin/env python3
"""Optional local AI reason reader for Undercurrent — static server + Adaption API proxy.

Serves the app from the repository root and adds two JSON endpoints:

    GET  /api/health           -> {"ok": true, "model": ..., "spend": {...}}
    POST /api/read-reasoning   -> body {"item_id": "...", "text": "...", "lang": "en"|"ko", "opt_idx": 1}
                                  returns {"matched": 0..2|null, "misconception": "BR".., "confidence": ..,
                                           "why_short": "...", "model": ..., "usage": {...}}

The free-text sentence a learner types is sent to Adaption's OpenAI-compatible
chat-completions endpoint together with the scenario and its three warrants, and the
model returns which warrant the sentence is closest to (JSON only, temperature 0).

Rules honoured:
  * binds 127.0.0.1 only — nothing is exposed to the network;
  * the API key comes from the ADAPTION_API_KEY environment variable (never stored here);
  * no card, no auto-recharge: the request only spends part of the free sponsor credits;
  * every call's usage is appended to docs/ai_usage.jsonl and never leaves the machine.

    ADAPTION_API_KEY=... python3 tools/ai_server.py --port 8788
"""
import argparse
import json
import os
import re
import sys
import threading
import time
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DOCS = os.path.join(ROOT, "docs")

API_URL = "https://api.prod.adaptionlabs.ai/api/v1/chat/completions"
MODEL = "gemma-4-31b-it"
# Adaption published prices, credits per 1M tokens (docs.adaptionlabs.ai/inference-stacks/models)
PRICES = {
    "gemma-4-31b-it": (0.09, 0.34),
    "gemma-4-26b-a4b-it": (0.077, 0.26),
    "glm-5.3-flash": (0.15, 0.50),
    "glm-5.2": (1.40, 4.40),
    "deepseek-v4.1-flash-1017": (0.30, 1.20),
    "qwen4-35b-a3b": (0.06, 0.36),
}

ITEMS = {}
ATTRS = []
LOCK = threading.Lock()


def load_items():
    global ITEMS, ATTRS
    with open(os.path.join(DOCS, "items.json"), encoding="utf-8") as f:
        data = json.load(f)
    ITEMS = {it["id"]: it for it in data["items"]}
    ATTRS = data["attrOrder"]


SYSTEM = (
    "You are the reason reader inside Undercurrent, a reasoning diagnostic for evidence in public life. "
    "A learner has answered a scenario and then explained, in their own words, why they chose their answer. "
    "Your only job is to match that explanation to the closest of the three warrant options given. "
    "Do not solve the problem or tell the learner what the right answer is. "
    "If the explanation is too vague, empty, or off-topic to match any warrant, return null for matched_reason. "
    "Respond with a single JSON object and nothing else, exactly in this shape: "
    '{"matched_reason": <0|1|2|null>, "misconception": "<BR|CV|RM|SB|PV|DR|none>", "confidence": <0.0-1.0>, "why_short": "<one short sentence in the learner\'s language>"}'
)


def build_messages(item, lang, text, opt_idx=None):
    c = item[lang]
    opts = " | ".join(f"{'ABCD'[i]}) {o}" for i, o in enumerate(c["opts"]))
    reasons = "\n".join(f"{i + 1}. {r}" for i, r in enumerate(c["reasons"]))
    chosen = f"The learner selected option {'ABCD'[opt_idx]}: \"{c['opts'][opt_idx]}\"\n" if opt_idx is not None and 0 <= opt_idx < len(c["opts"]) else ""
    user = (
        f"SCENARIO ({lang}):\n{c['stem']}\n\nQuestion: {c['q']}\nAnswer options: {opts}\n"
        f"{chosen}\n"
        f"Three possible warranties for the reasoning:\n{reasons}\n\n"
        f"LEARNER'S EXPLANATION (in their own words):\n\"\"\"{text}\"\"\"\n\n"
        f"Which numbered warrant (1, 2 or 3) is closest in meaning to the learner's explanation? "
        f"If the explanation clearly expresses a misconception, name its code (one of BR, CV, RM, SB, PV, DR) in the 'misconception' field; "
        f"otherwise use 'none'. Return JSON only."
    )
    return [{"role": "system", "content": SYSTEM}, {"role": "user", "content": user}]


def parse_json_reply(content):
    s = (content or "").strip()
    s = re.sub(r"^```(?:json)?\s*", "", s)
    s = re.sub(r"\s*```$", "", s)
    try:
        return json.loads(s)
    except Exception:
        m = re.search(r"\{.*\}", s, re.S)
        if m:
            try:
                return json.loads(m.group(0))
            except Exception:
                return None
    return None


def credits_for(model, prompt_tokens, completion_tokens):
    pin, pout = PRICES.get(model, (0.3, 1.0))
    return round((prompt_tokens * pin + completion_tokens * pout) / 1_000_000, 6)


def call_adaption(model, messages, max_tokens=900, temperature=0.0, attempts=6):
    key = os.environ.get("ADAPTION_API_KEY")
    if not key:
        raise RuntimeError("ADAPTION_API_KEY is not set")
    body = json.dumps({"model": model, "messages": messages, "max_tokens": max_tokens, "temperature": temperature}).encode("utf-8")
    req = urllib.request.Request(API_URL, data=body, headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"})
    t0 = time.time()
    last_err = None
    payload = None
    for attempt in range(attempts):
        try:
            with urllib.request.urlopen(req, timeout=90) as r:
                payload = json.loads(r.read().decode("utf-8"))
            break
        except urllib.error.HTTPError as e:
            last_err = e
            if e.code in (429, 500, 502, 503, 504) and attempt < attempts - 1:
                time.sleep(min(30.0, 3.0 * (2 ** attempt) * 0.5 + 2.0 * attempt))
                continue
            raise
    if payload is None:
        raise last_err or RuntimeError("no response")
    content = payload["choices"][0]["message"]["content"]
    usage = payload.get("usage") or {}
    pt, ct = int(usage.get("prompt_tokens") or 0), int(usage.get("completion_tokens") or 0)
    record = {
        "ts": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
        "model": model,
        "prompt_tokens": pt,
        "completion_tokens": ct,
        "estimated_credits": credits_for(model, pt, ct),
        "latency_s": round(time.time() - t0, 2),
        "id": payload.get("id"),
    }
    with LOCK:
        with open(os.path.join(DOCS, "ai_usage.jsonl"), "a", encoding="utf-8") as f:
            f.write(json.dumps(record) + "\n")
    return content, usage, record


def spend_summary():
    path = os.path.join(DOCS, "ai_usage.jsonl")
    calls, pt, ct, credits = 0, 0, 0, 0.0
    if os.path.exists(path):
        with open(path, encoding="utf-8") as f:
            for line in f:
                try:
                    r = json.loads(line)
                except Exception:
                    continue
                calls += 1
                pt += r.get("prompt_tokens", 0)
                ct += r.get("completion_tokens", 0)
                credits += r.get("estimated_credits", 0.0)
    return {"calls": calls, "prompt_tokens": pt, "completion_tokens": ct, "estimated_credits": round(credits, 5)}


def read_reasoning(payload, model=None):
    item_id = payload.get("item_id")
    text = (payload.get("text") or "").strip()
    lang = payload.get("lang") if payload.get("lang") in ("en", "ko") else "en"
    opt_idx = payload.get("opt_idx")
    item = ITEMS.get(item_id)
    if not item:
        raise ValueError("unknown item_id")
    if len(text) > 1200:
        text = text[:1200]
    mdl = model or os.environ.get("UC_AI_MODEL") or MODEL
    content, usage, record = call_adaption(mdl, build_messages(item, lang, text, opt_idx))
    j = parse_json_reply(content) or {}
    mr = j.get("matched_reason")
    if isinstance(mr, str) and mr.strip().lower() in ("null", "none", ""):
        mr = None
    try:
        mr = int(mr) if mr is not None else None
    except Exception:
        mr = None
    if mr is not None and not (0 <= mr < len(item[lang]["reasons"])):
        mr = None
    conf = j.get("confidence")
    try:
        conf = max(0.0, min(1.0, float(conf)))
    except Exception:
        conf = 0.5 if mr is not None else 0.0
    return {
        "matched": (mr - 1) if (mr is not None and mr >= 1) else (0 if mr == 0 else None),
        "misconception": j.get("misconception") or "none",
        "confidence": conf,
        "why_short": str(j.get("why_short") or "")[:220],
        "model": mdl,
        "usage": {"prompt_tokens": record["prompt_tokens"], "completion_tokens": record["completion_tokens"], "estimated_credits": record["estimated_credits"]},
        "raw_matched": mr,
    }


class Handler(BaseHTTPRequestHandler):
    server_version = "UndercurrentAI/1.0"

    def log_message(self, fmt, *args):
        sys.stderr.write("  [ai_server] " + (fmt % args) + "\n")

    def _send(self, code, obj):
        data = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        path = self.path.split("?")[0]
        if path == "/api/health":
            self._send(200, {"ok": True, "model": os.environ.get("UC_AI_MODEL") or MODEL, "spend": spend_summary()})
            return
        if path == "/":
            path = "/index.html"
        fs = os.path.normpath(os.path.join(ROOT, path.lstrip("/")))
        if not fs.startswith(ROOT) or not os.path.isfile(fs):
            self.send_error(404, "File not found")
            return
        ctype = {".html": "text/html; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
                 ".png": "image/png", ".jpg": "image/jpeg", ".json": "application/json; charset=utf-8", ".md": "text/markdown; charset=utf-8"}.get(os.path.splitext(fs)[1], "application/octet-stream")
        with open(fs, "rb") as f:
            data = f.read()
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self):
        if self.path.split("?")[0] != "/api/read-reasoning":
            self.send_error(404)
            return
        try:
            n = int(self.headers.get("Content-Length") or 0)
            payload = json.loads(self.rfile.read(n).decode("utf-8"))
            res = read_reasoning(payload)
            self._send(200, res)
        except Exception as e:  # noqa: BLE001
            self._send(500, {"error": str(e)})


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=8787)
    ap.add_argument("--host", default="127.0.0.1")
    ap.add_argument("--model", default=None)
    args = ap.parse_args()
    if args.model:
        os.environ["UC_AI_MODEL"] = args.model
    load_items()
    if not os.environ.get("ADAPTION_API_KEY"):
        print("WARNING: ADAPTION_API_KEY is not set — /api/read-reasoning will return 500; static serving still works.")
    srv = ThreadingHTTPServer((args.host, args.port), Handler)
    print(f"Undercurrent AI server on http://{args.host}:{args.port}  (model: {os.environ.get('UC_AI_MODEL') or MODEL})")
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        srv.server_close()


if __name__ == "__main__":
    sys.exit(main())
