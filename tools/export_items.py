#!/usr/bin/env python3
"""Export src/content.js to docs/items.json (one source of truth: the JS file).

The Python tools (ai_server.py, ai_eval.py) need the item bank without a JS runtime,
so this script loads content.js in headless Chromium once and dumps its JSON.

    python3 tools/export_items.py
"""
import json
import os
import sys

os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.sysroot/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DOCS = os.path.join(ROOT, "docs")


def main():
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        pg = b.new_page()
        pg.goto("about:blank")
        pg.add_script_tag(path=os.path.join(ROOT, "src", "content.js"))
        data = pg.evaluate("() => JSON.stringify({attrs: window.UC_CONTENT.attrs, attrOrder: window.UC_CONTENT.attrOrder, items: window.UC_CONTENT.items, labs: window.UC_CONTENT.labs, transferId: window.UC_CONTENT.transferId})")
        b.close()
    out = json.loads(data)
    out["note"] = "Generated from src/content.js by tools/export_items.py — do not edit by hand."
    os.makedirs(DOCS, exist_ok=True)
    with open(os.path.join(DOCS, "items.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    print("wrote docs/items.json:", len(out["items"]), "items,", len(out["attrs"]), "traps")
    return 0


if __name__ == "__main__":
    sys.exit(main())
