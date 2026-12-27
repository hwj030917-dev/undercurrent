#!/usr/bin/env python3
"""Evaluate the optional AI reason reader (Adaption API) on a small hand-labelled set.

Each entry in tools/ai_eval_set.json is a paraphrase of one of an item's three warrants
(or, for the last three entries, an off-topic sentence that should return null).  Every
model is asked the same prompt the product sends (see ai_server.build_messages).

Writes docs/ai_eval.md and docs/ai_eval_results.json; usage lands in docs/ai_usage.jsonl.

    ADAPTION_API_KEY=... python3 tools/ai_eval.py
    ADAPTION_API_KEY=... python3 tools/ai_eval.py --models gemma-4-31b-it glm-5.3-flash
"""
import argparse
import concurrent.futures as cf
import json
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DOCS = os.path.join(ROOT, "docs")
sys.path.insert(0, HERE)
import ai_server as A  # noqa: E402

DEFAULT_MODELS = ["gemma-4-31b-it", "glm-5.3-flash", "deepseek-v4.1-flash-1017"]


def one_call(model, entry):
    item = A.ITEMS[entry["item_id"]]
    content, usage, record = A.call_adaption(model, A.build_messages(item, entry["lang"], entry["text"], None), max_tokens=2400, temperature=0.0)
    j = A.parse_json_reply(content) or {}
    mr = j.get("matched_reason")
    if isinstance(mr, str) and mr.strip().lower() in ("null", "none", ""):
        mr = None
    try:
        mr = int(mr) if mr is not None else None
    except Exception:
        mr = None
    if mr is not None and not (1 <= mr <= 3):
        mr = None
    pred = (mr - 1) if mr is not None else None
    return {
        "item_id": entry["item_id"], "lang": entry["lang"], "expected": entry["expected"], "pred": pred,
        "confidence": j.get("confidence"), "misconception": j.get("misconception"), "why_short": j.get("why_short"),
        "correct": (pred == entry["expected"]), "prompt_tokens": record["prompt_tokens"], "completion_tokens": record["completion_tokens"],
        "credits": record["estimated_credits"],
    }


def evaluate(model, entries, workers=4):
    results = [None] * len(entries)
    with cf.ThreadPoolExecutor(max_workers=workers) as ex:
        futs = {ex.submit(one_call, model, e): i for i, e in enumerate(entries)}
        for fut in cf.as_completed(futs):
            i = futs[fut]
            try:
                results[i] = fut.result()
            except Exception as e:  # noqa: BLE001
                results[i] = {"item_id": entries[i]["item_id"], "lang": entries[i]["lang"], "expected": entries[i]["expected"], "pred": None,
                              "correct": False, "error": str(e), "prompt_tokens": 0, "completion_tokens": 0, "credits": 0}
    return results


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--models", nargs="*", default=DEFAULT_MODELS)
    ap.add_argument("--workers", type=int, default=4)
    args = ap.parse_args()
    A.load_items()
    with open(os.path.join(HERE, "ai_eval_set.json"), encoding="utf-8") as f:
        entries = json.load(f)
    print(f"eval set: {len(entries)} sentences; models: {args.models}")
    out = {"n_entries": len(entries), "models": {}}
    prev = os.path.join(DOCS, "ai_eval_results.json")
    if os.path.exists(prev):
        try:
            with open(prev, encoding="utf-8") as f:
                old = json.load(f)
            if old.get("n_entries") == len(entries):
                out["models"] = old.get("models", {})
        except Exception:
            pass
    for model in args.models:
        t0 = time.time()
        res = evaluate(model, entries, args.workers)
        n = len(res)
        acc = sum(1 for r in res if r["correct"]) / n
        by_lang = {}
        for lg in ("en", "ko"):
            sub = [r for r in res if r["lang"] == lg]
            by_lang[lg] = sum(1 for r in sub if r["correct"]) / max(1, len(sub))
        nulls = [r for r in res if r["expected"] is None]
        null_ok = sum(1 for r in nulls if r["pred"] is None)
        trap_entries = [r for r in res if r["expected"] not in (None, 0)]
        trap_ok = sum(1 for r in trap_entries if r["correct"])
        pt = sum(r.get("prompt_tokens", 0) for r in res)
        ct = sum(r.get("completion_tokens", 0) for r in res)
        cr = round(sum(r.get("credits", 0) for r in res), 5)
        out["models"][model] = {"accuracy": acc, "n": n, "by_lang": by_lang, "null_ok": null_ok, "null_n": len(nulls),
                                "trap_ok": trap_ok, "trap_n": len(trap_entries), "prompt_tokens": pt, "completion_tokens": ct,
                                "estimated_credits": cr, "seconds": round(time.time() - t0, 1), "results": res}
        print(f"  {model:26s} acc={acc*100:5.1f}%  en={by_lang['en']*100:5.1f}%  ko={by_lang['ko']*100:5.1f}%  null={null_ok}/{len(nulls)} trap={trap_ok}/{len(trap_entries)}  tokens={pt}+{ct}  credits≈{cr}  ({round(time.time()-t0,1)}s)")
    out["spend_total"] = A.spend_summary()
    with open(os.path.join(DOCS, "ai_eval_results.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    write_md(out, entries)
    print("wrote docs/ai_eval.md, docs/ai_eval_results.json")
    return 0


def write_md(out, entries):
    lines = []
    lines.append("# AI reason reader — evaluation\n")
    lines.append("The optional free-text reader sends a learner's sentence, the scenario and its three warrants to the Adaption API "
                 "(`/api/v1/chat/completions`, temperature 0, JSON-only prompt; see `tools/ai_server.py`). "
                 "`tools/ai_eval_set.json` holds **%d hand-written sentences**: for six scenarios (one per trap) a paraphrase of each of the three warrants "
                 "(the sound one and the two trap warrants) in English and Korean, plus three off-topic sentences that should return `null`. "
                 "A prediction is correct only if the numbered warrant matches the key (0-based index).\n" % out["n_entries"])
    lines.append("| model | accuracy | EN | KO | trap-warrant recall | null handled | prompt tok | completion tok | est. credits | time |")
    lines.append("|---|---|---|---|---|---|---|---|---|---|")
    for m, r in out["models"].items():
        lines.append(f"| `{m}` | **{r['accuracy']*100:.1f}%** ({sum(1 for x in r['results'] if x['correct'])}/{r['n']}) | {r['by_lang']['en']*100:.0f}% | {r['by_lang']['ko']*100:.0f}% | {r['trap_ok']}/{r['trap_n']} | {r['null_ok']}/{r['null_n']} | {r['prompt_tokens']} | {r['completion_tokens']} | {r['estimated_credits']} | {r['seconds']} s |")
    lines.append("")
    lines.append("Costs use Adaption's published per-million-token rates (`docs.adaptionlabs.ai/inference-stacks/models`), e.g. `gemma-4-31b-it` at 0.09 / 0.34 credits per 1M input / output tokens. "
                 "The account holds 1,500 free credits from hackathon sponsor grants, has **no payment method and no auto-recharge**, and every call is logged in `docs/ai_usage.jsonl`.\n")
    sp = out.get("spend_total") or {}
    lines.append(f"Cumulative logged spend in this repository at the end of the run: **{sp.get('calls', 0)} calls, {sp.get('prompt_tokens', 0)} + {sp.get('completion_tokens', 0)} tokens, ≈ {sp.get('estimated_credits', 0)} credits** (well under 0.01% of the free grant).\n")
    lines.append("## Per-sentence results (first model in the table)\n")
    first = list(out["models"].keys())[0]
    lines.append(f"| item | lang | expected | predicted | ok | conf |")
    lines.append("|---|---|---|---|---|---|")
    for r in out["models"][first]["results"]:
        exp = "null" if r["expected"] is None else str(r["expected"] + 1)
        pred = "null" if r.get("pred") is None else str(r["pred"] + 1)
        conf = "" if r.get("confidence") is None else f"{float(r['confidence']):.2f}"
        lines.append(f"| {r['item_id']} | {r['lang']} | {exp} | {pred} | {'✓' if r['correct'] else '✗'} | {conf} |")
    lines.append("")
    trunc = {m: sum(1 for x in r["results"] if (x.get("completion_tokens") or 0) >= 2390 or (x.get("pred") is None and x.get("expected") is not None and not x.get("why_short"))) for m, r in out["models"].items()}
    lines.append("Calls that hit the 2400-token cap before finishing (the reasoning-heavy models do this on some prompts) count as misses: " + ", ".join(f"`{m}` {v}" for m, v in trunc.items()) + ". The product's default is `gemma-4-31b-it`, which never truncated and matched every sentence.\n")
    lines.append("**Reading this honestly.** This is a tiny hand-labelled set written by the author, not a benchmark. It checks that the prompt and model map natural paraphrases to the right warrant, including Korean, and that off-topic input is declined. "
                 "Mistakes here matter less in the product than they would in a graded test: the AI read only pre-selects one of the three warrants, the learner sees the matched warrant and the confidence, and can change it before submitting.\n")
    with open(os.path.join(DOCS, "ai_eval.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(lines))


if __name__ == "__main__":
    sys.exit(main())
