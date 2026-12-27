#!/usr/bin/env python3
"""End-to-end verification + screenshot capture for Undercurrent.

Runs the real page in headless Chromium and walks the whole product:
engine maths (cross-checked against the Python mirror in tools/simulate.py),
the adaptive quiz (answer + warrant), the "right answer, wrong reason" path,
the report and its audit trail, all six counterexample labs, the transfer check,
the class map, the method page, Korean/English, mobile width, print media,
and — with --ai against tools/ai_server.py — the optional AI reason reader.

    python3 tools/check.py              # tests only (starts its own static server)
    python3 tools/check.py --stills     # tests + write docs/*.png screenshots
    python3 tools/check.py --ai --port 8788 --stills   # also exercise the AI proxy
"""
import json
import os
import subprocess
import sys
import time

os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.sysroot/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import simulate as SIM  # noqa: E402

PORT = 8791
STILLS = "--stills" in sys.argv
AI = "--ai" in sys.argv
if "--port" in sys.argv:
    PORT = int(sys.argv[sys.argv.index("--port") + 1])
BASE = f"http://127.0.0.1:{PORT}/"
DOCS = os.path.join(ROOT, "docs")
FAILS = []
PASSES = 0


def check(cond, msg):
    global PASSES
    if cond:
        PASSES += 1
        print("  ok   -", msg)
    else:
        FAILS.append(msg)
        print("  FAIL -", msg)


def serve():
    p = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT)], cwd=ROOT,
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(0.9)
    return p


def shot(pg, name, full=False):
    if STILLS:
        pg.screenshot(path=os.path.join(DOCS, name), full_page=full)


def text(pg, sel):
    return pg.eval_on_selector(sel, "el => el.textContent.trim()")


def body(pg):
    return pg.eval_on_selector("body", "el => el.innerText")


def wait(pg, ms=140):
    pg.wait_for_timeout(ms)


def scroll_to(pg, sel, offset=70):
    pg.evaluate("(a) => { const el = document.querySelector(a.sel); if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.pageYOffset - a.off); }", {"sel": sel, "off": offset})
    pg.wait_for_timeout(220)


def item_info(pg, item_id):
    return pg.evaluate("(id) => { const it = window.UC_CONTENT.items.find(i => i.id === id); return it ? {attr: it.attr, correct: it['en'].correct, rcorrect: it['en'].rcorrect} : null; }", item_id)


def state(pg):
    return pg.evaluate("() => { const s = window.UC_APP.state; return {screen: s.screen, asked: s.asked.length, post: Array.from(s.post), current: s.current, labAttr: s.labAttr, transfer: s.transfer, lang: s.lang}; }")


def marginals_js(pg):
    return pg.evaluate("() => Array.from(window.UCEngine.marginals(window.UC_APP.state.post))")


# ------------------------------------------------------------------ test parts
def run_engine(pw):
    print("\n[0] Engine maths — JS vs Python mirror")
    browser = pw.chromium.launch()
    ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    pg = ctx.new_page()
    errors, external = [], []
    pg.on("console", lambda m: errors.append("console: " + m.text) if (m.type == "error" and "Failed to load resource" not in m.text) else None)
    pg.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
    pg.on("request", lambda r: external.append(r.url) if not (r.url.startswith(BASE) or r.url.startswith("data:") or r.url.startswith("blob:")) else None)
    pg.goto(BASE)
    wait(pg, 400)

    res = pg.evaluate("""() => {
      const E = window.UCEngine, C = window.UC_CONTENT;
      const p0 = E.priorPost();
      const m0 = Array.from(E.marginals(p0));
      const g0 = E.infoGain(p0, C.items[0], 'full');
      const pick0 = E.chooseNext(p0, C.items, {}).item.id;
      const p1 = E.update(p0, 'BR', 'CW', 'full');
      const m1 = Array.from(E.marginals(p1));
      const p2 = E.update(p1, 'BR', 'CC', 'full');
      const m2 = Array.from(E.marginals(p2));
      // info gain equals expected entropy drop by brute force over the four categories
      let expH = 0; const h0 = E.entropy(p0);
      for (const cat of ['CC','CW','WC','WW']) {
        const j = new Float64Array(64); for (let s=0;s<64;s++) j[s] = p0[s]*E.likelihood(s, 0, cat, 'full');
        let pr = 0; for (let s=0;s<64;s++) pr += j[s];
        if (pr <= 0) continue;
        for (let s=0;s<64;s++) j[s] /= pr;
        expH += pr * E.entropy(j);
      }
      // answer-only ablation must be over-confident after one answer
      const pa = E.update(p0, 'BR', 'CC', 'answer');
      const ma = Array.from(E.marginals(pa));
      const params = {maxItems: E.MAX_ITEMS, minItems: E.MIN_ITEMS, stopBits: E.MARG_ENTROPY_STOP, prior: E.PRIOR_ACTIVE,
        voidItems: C.items.length, attrs: C.attrOrder.map(c => ({code: c, n: C.items.filter(i => i.attr === c).length}))};
      // items with a correct option + one correct warrant
      const badItems = C.items.filter(i => { for (const l of ['en','ko']) { const c = i[l]; if (c.opts.length !== 4 || c.reasons.length !== 3 || c.correct < 0 || c.correct > 3 || c.rcorrect < 0 || c.rcorrect > 2) return true; } return false; }).map(i => i.id);
      return {sum: Array.from(p0).reduce((a,b)=>a+b,0), m0, g0, pick0, m1, m2, h0, expH, params, badItems, ma};
    }""")
    py_p1 = SIM.update(SIM.PRIOR, 0, "CW", "full")
    py_m1 = SIM.marginals(py_p1)
    py_g0 = SIM.info_gain(SIM.PRIOR, 0, "full")

    check(abs(res["sum"] - 1.0) < 1e-12, "prior over 64 profiles sums to 1 (%.15f)" % res["sum"])
    check(all(abs(m - 0.30) < 1e-12 for m in res["m0"]), "prior marginal for every trap is 0.30")
    check(abs(res["g0"] - py_g0) < 1e-9, "info gain of the first question matches Python mirror (%.6f bits)" % res["g0"])
    check(abs(res["h0"] - res["expH"] - res["g0"]) < 1e-9, "info gain equals H(post) − Σ P(r)H(post|r) by brute force")
    check(res["pick0"] == "br1", "first adaptive pick from the prior is br1 (deterministic tie-break)")
    check(abs(res["m1"][0] - float(py_m1[0])) < 1e-9, "posterior after 'BR, CW' matches Python (%.4f vs %.4f)" % (res["m1"][0], py_m1[0]))
    check(res["m1"][0] > 0.30, "CW (right answer, wrong warrant) raises P(BR active) above the 0.30 prior")
    check(res["m2"][0] < res["m1"][0], "a later CC answer lowers P(BR active) again (posterior is sequential)")
    check(abs(res["ma"][0] - 0.0789) < 0.002, "answer-only model drops to %.3f after one correct answer (fills 79%% of the way to 'mastered' from a single response)" % res["ma"][0])
    check(res["params"]["voidItems"] == 24, "item bank has 24 scenarios")
    check(all(a["n"] == 4 for a in res["params"]["attrs"]), "each of the 6 traps has 4 scenarios")
    check(res["badItems"] == [], "every item has 4 options, 3 warrants and valid indices in EN and KO")
    check(errors == [], "no console or page errors on load (%s)" % (errors[:2] or "none"))
    check(external == [], "no external network requests on load (%s)" % (external[:2] or "none"))
    ctx.close()
    browser.close()
    return res


def run_main(pw):
    print("\n[1] Landing page")
    browser = pw.chromium.launch()
    ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    pg = ctx.new_page()
    errors, external = [], []
    pg.on("console", lambda m: errors.append("console: " + m.text) if (m.type == "error" and "Failed to load resource" not in m.text) else None)
    pg.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
    pg.on("request", lambda r: external.append(r.url) if not (r.url.startswith(BASE) or r.url.startswith("data:") or r.url.startswith("blob:")) else None)
    pg.goto(BASE)
    wait(pg, 400)

    check("Undercurrent" in pg.title(), "title carries the brand")
    check(pg.eval_on_selector_all(".trap-chip", "els => els.length") == 6, "six trap chips on the landing page")
    check(pg.eval_on_selector_all(".how-card", "els => els.length") == 3, "three 'how it works' cards")
    check(pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") == 0, "no horizontal overflow at 1440 px")
    shot(pg, "01-hero.png")

    print("\n[2] Simulated learner -> report (seeded)")
    pg.click("#demo-btn")
    wait(pg, 250)
    check(pg.eval_on_selector_all(".map-card", "els => els.length") == 6, "report shows 6 trap cards")
    st = state(pg)
    check(st["screen"] == "report" and st["asked"] >= 6, "demo learner finished with %d adaptively chosen questions" % st["asked"])
    rows = pg.eval_on_selector_all(".audit tbody tr", "els => els.length")
    check(rows == st["asked"], "audit table has one row per asked question (%d)" % rows)
    gaps = pg.eval_on_selector_all(".pill-coral", "els => els.filter(e => /Confirmed gap|확정된 결손/.test(e.textContent)).length")
    check(gaps >= 1, "at least one trap is marked as a confirmed gap for the demo learner (%d)" % gaps)
    check("Confirmed gap" in body(pg) or "확정된 결손" in body(pg), "verdict chip text is rendered")
    body_txt = body(pg)
    check("Most likely profile" in body_txt, "MAP profile line is shown")
    shot(pg, "05-report-map.png")
    scroll_to(pg, ".audit")
    shot(pg, "06-report-audit.png")

    print("\n[3] Counterexample lab (top gap) + transfer check")
    top_lab = pg.eval_on_selector(".next-row [data-lab]", "el => el.getAttribute('data-lab')")
    pg.click(".next-row [data-lab]")
    wait(pg, 260)
    check(state(pg)["screen"] == "lab", "lab screen opened for the top gap (%s)" % top_lab)
    check(pg.eval_on_selector_all(".bet-opt", "els => els.length") >= 3, "bet options rendered")
    check(pg.is_hidden(".lab-stage"), "simulation is hidden until the bet is answered")
    bet_correct = pg.evaluate("(a) => window.UC_CONTENT.labs[a].en.betCorrect", top_lab)
    pg.click(f'.bet-opt[data-bet="{bet_correct}"]')
    wait(pg, 200)
    check(pg.is_visible(".lab-stage"), "simulation appears after the bet")
    check("is-right" in pg.eval_on_selector(".bet-verdict", "el => el.className"), "correct bet is confirmed as right")
    check(pg.eval_on_selector_all(".ctl-range", "els => els.length") == 3, "lab has three sliders")
    shot(pg, f"07-lab-{top_lab.lower()}.png")

    # the BR lab's number must move when the sliders move
    if top_lab == "BR":
        before = text(pg, ".big-num")
        pg.eval_on_selector(".ctl-range", "el => { el.value = 5; el.dispatchEvent(new Event('input', {bubbles:true})); }")
        wait(pg, 120)
        after = text(pg, ".big-num")
        check(before == "15.4%" and after == "48.6%", "base-rate lab: prevalence 1% -> 5% moves P(condition|+) 15.4% -> 48.6% (got %s -> %s)" % (before, after))

    # walk the other labs directly (via the app hook) and confirm each draws an svg/canvas
    for code in ["CV", "RM", "SB", "PV", "DR"]:
        pg.evaluate("(c) => window.UC_APP.openLab(c)", code)
        wait(pg, 200)
        bc = pg.evaluate("(c) => window.UC_CONTENT.labs[c].en.betCorrect", code)
        pg.click(f'.bet-opt[data-bet="{bc}"]')
        wait(pg, 200)
        has = pg.evaluate("document.querySelectorAll('.lab-stage svg, .lab-stage canvas').length")
        check(has >= 1, "lab %s renders its simulation (%d svg/canvas)" % (code, has))
        if STILLS and code in ("CV", "RM", "SB", "PV", "DR"):
            shot(pg, f"08-lab-{code.lower()}.png")

    # transfer check after the last lab (DR)
    pg.click("#to-transfer")
    wait(pg, 220)
    check(state(pg)["screen"] == "transfer", "transfer screen opened")
    tr = state(pg)["transfer"]
    info = item_info(pg, tr["id"])
    pg.click(f'.opt[data-opt="{info["correct"]}"]')
    wait(pg, 120)
    pg.click(f'.reason-opt[data-reason="{info["rcorrect"]}"]')
    wait(pg, 120)
    pg.click("#submit-btn")
    wait(pg, 200)
    check("Repaired" in body(pg), "correct answer + correct warrant on the transfer item reads as repaired")
    scroll_to(pg, ".transfer-wrap .card", 380)
    shot(pg, "09-transfer-repaired.png")
    pg.click("#transfer-back")
    wait(pg, 200)
    check(state(pg)["screen"] == "report", "back on the report after the transfer check")

    print("\n[4] Fresh quiz flow — the 'right answer, wrong reason' path")
    pg.click('[data-nav="intro"]')
    wait(pg, 150)
    pg.click("#start-btn")
    wait(pg, 200)
    st = state(pg)
    check(st["screen"] == "quiz" and st["current"]["id"] == "br1", "quiz starts on br1 from the prior")
    check(pg.is_hidden(".reason-card"), "warrant step appears only after an answer is picked")
    shot(pg, "02-question.png")
    pg.click('.opt[data-opt="1"]')  # correct option on br1
    wait(pg, 140)
    check(pg.is_visible(".reason-card") and pg.eval_on_selector_all(".reason-opt", "els => els.length") == 3, "three warrants offered after picking an answer")
    scroll_to(pg, ".reason-card", 96)
    shot(pg, "03-why-step.png")
    pg.click('.reason-opt[data-reason="1"]')  # the trap warrant
    wait(pg, 120)
    pg.click("#submit-btn")
    wait(pg, 200)
    check(pg.is_visible(".feedback.is-cw"), "right answer + wrong warrant is classified CW")
    check("Right answer, wrong reason" in text(pg, ".feedback .fb-head"), "feedback headline says 'Right answer, wrong reason'")
    m = marginals_js(pg)
    check(m[0] > 0.30, "P(base-rate neglect) rises after CW (%.3f)" % m[0])
    check(text(pg, ".prow:nth-of-type(1) .prow-pct").endswith("%"), "live sidebar shows percentages")
    shot(pg, "04-right-answer-wrong-reason.png")
    check(pg.eval_on_selector_all(".audit-mini li", "els => els.length") == 1, "audit mini shows the first question")

    print("\n[5] Answer the rest correctly until the stopping rule fires")
    guard = 0
    while state(pg)["screen"] == "quiz" and guard < 90:
        guard += 1
        cur = state(pg)["current"]
        if cur["submitted"]:
            pg.click("#next-btn")
            wait(pg, 180)
            continue
        info = item_info(pg, cur["id"])
        if cur["optIdx"] is None:
            pg.click(f'.opt[data-opt="{info["correct"]}"]')
            wait(pg, 120)
            continue
        if cur["reasonIdx"] is None:
            pg.click(f'.reason-opt[data-reason="{info["rcorrect"]}"]')
            wait(pg, 120)
            continue
        pg.click("#submit-btn")
        wait(pg, 180)
    st = state(pg)
    check(st["screen"] == "report" and 6 <= st["asked"] <= 12, "quiz ended on the report after %d adaptively chosen questions (6..12, started with one CW answer)" % st["asked"])
    m_end = marginals_js(pg)
    check(max(m_end) < 0.25, "after correcting the first CW answer, every trap is cleared (max marginal %.3f)" % max(m_end))
    cleared = pg.eval_on_selector_all(".map-card .pill-green", "els => els.length")
    check(cleared == 6, "all-correct run clears six traps (%d cleared)" % cleared)
    shot(pg, "05b-report-cleared.png")

    print("\n[6] Class map and method")
    pg.click('[data-nav="classmap"]')
    wait(pg, 250)
    n_rows = pg.eval_on_selector_all(".heat tbody tr", "els => els.length")
    check(n_rows == 36, "class heatmap has 36 learner rows (%d)" % n_rows)
    check(pg.eval_on_selector_all(".class-stat", "els => els.length") == 4, "four class summary stats")
    check(pg.eval_on_selector_all(".bar-row", "els => els.length") == 6, "six trap bars in class view")
    shot(pg, "10-class-map.png")
    pg.click('[data-nav="method"]')
    wait(pg, 250)
    b = body(pg)
    check("87%" in b and "Junker" in b and "Adaption" in b, "method page shows evaluation numbers, DINA reference and AI disclosure")
    img_ok = pg.evaluate("(() => { const i = document.querySelector('.method img'); return i ? i.complete && i.naturalWidth > 0 : false; })()")
    check(img_ok, "evaluation chart image loads")
    check("no card" in b.lower() or "자동충전" in b, "credits / no-card disclosure is present")
    scroll_to(pg, ".method h3", 90)
    shot(pg, "11-method.png")

    print("\n[7] Korean and mobile")
    pg.click("#lang-btn")
    wait(pg, 250)
    check(pg.evaluate("document.documentElement.lang") == "ko", "language toggle sets <html lang='ko'>")
    check("추론 지도" in body(pg) or "방법론" in body(pg) or "언더커런트" in body(pg), "Korean copy renders")
    pg.click('[data-nav="intro"]')
    wait(pg, 200)
    check("정답은" in body(pg), "Korean landing headline renders")
    shot(pg, "12-korean.png")
    # walk a Korean quiz + lab to verify the Korean copy of content.js and labs.js
    pg.click("#start-btn")
    wait(pg, 220)
    check("왜 그렇게 생각했나요?" in body(pg) or pg.eval_on_selector_all(".opt", "els => els.length") == 4, "Korean quiz renders 4 options")
    pg.click('.opt[data-opt="1"]')
    wait(pg, 150)
    kr = pg.eval_on_selector(".reason-card", "el => el.innerText")
    check("왜" in kr or "이유" in kr, "Korean warrant step renders")
    pg.click('.reason-opt[data-reason="1"]')
    wait(pg, 120)
    pg.click("#submit-btn")
    wait(pg, 200)
    check(pg.is_visible(".feedback"), "Korean feedback renders")
    pg.evaluate("window.UC_APP.state.screen = 'report'; window.UC_APP.render();")
    wait(pg, 200)
    kb = body(pg)
    check("추론 지도" in kb and ("확정된 결손" in kb or "정리됨" in kb or "불확실" in kb), "Korean report renders trap cards and verdicts")
    pg.evaluate("window.UC_APP.openLab('BR')")
    wait(pg, 250)
    bc = pg.evaluate("() => window.UC_CONTENT.labs.BR.ko.betCorrect")
    pg.click(f'.bet-opt[data-bet="{bc}"]')
    wait(pg, 250)
    check(pg.is_visible(".lab-stage") and "양성" in body(pg), "Korean base-rate lab renders after the bet")
    shot(pg, "12b-korean-lab.png")
    pg.click("#lang-btn")
    wait(pg, 250)
    check(pg.evaluate("document.documentElement.lang") == "en", "toggle back to English")
    pg.click('[data-nav="intro"]')
    wait(pg, 200)

    # print media hides navigation
    if state(pg)["screen"] != "report":
        pg.evaluate("window.UC_APP.state.screen = 'report'; window.UC_APP.render();")
        wait(pg, 200)
    pg.emulate_media(media="print")
    check(pg.is_hidden(".topbar") and pg.is_hidden(".quiz-side"), "print media hides navigation and sidebars")
    pg.emulate_media(media="screen")

    shot(pg, "13-report-full.png", full=True)

    print("\n[8] Mobile width (390 x 844)")
    mctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    mpg = mctx.new_page()
    merr = []
    mpg.on("pageerror", lambda e: merr.append(str(e)))
    mpg.goto(BASE)
    wait(mpg, 400)
    check(mpg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") == 0, "no horizontal overflow on mobile landing")
    mpg.click("#start-btn")
    wait(mpg, 200)
    mpg.click('.opt[data-opt="1"]')
    wait(mpg, 200)
    check(mpg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") == 0, "no horizontal overflow on mobile quiz")
    mpg.screenshot(path=os.path.join(DOCS, "14-mobile-quiz.png")) if STILLS else None
    check(merr == [], "no page errors on mobile")
    mctx.close()

    print("\n[9] Optional AI reason reader")
    if AI:
        pg.click('[data-nav="intro"]')
        wait(pg, 150)
        pg.click("#start-btn")
        wait(pg, 250)
        pg.click('.opt[data-opt="1"]')
        wait(pg, 200)
        pg.click("details.own summary")
        wait(pg, 150)
        pg.fill("#own-text", "Out of 10,000 people, about 90 true cases are flagged, and 5% of the 9,900 healthy people are also flagged, so most positives are false alarms.")
        pg.click("#own-read")
        pg.wait_for_selector(".ai-note.is-ai", timeout=90000)
        wait(pg, 200)
        note = text(pg, ".ai-note.is-ai")
        check("Adaption" in note or "AI reader" in note, "AI reader note rendered: %s" % note[:90].replace("\n", " "))
        check(pg.eval_on_selector_all(".reason-opt.is-sel", "els => els.length") == 1, "AI read selected one warrant")
        sel = text(pg, ".reason-opt.is-sel")
        check("10,000" in sel or "585" in sel, "AI selected the correct-counting warrant (%s…)" % sel[:48].replace("\n", " "))
        shot(pg, "15-ai-reader.png")
    else:
        print("  (skipped: run with --ai --port 8788 while tools/ai_server.py is running)")

    check(errors == [], "no console or page errors across the whole walk (%s)" % (errors[:3] or "none"))
    check(external == [], "no external network requests across the whole walk (%s)" % (external[:3] or "none"))
    ctx.close()
    browser.close()


def main():
    proc = None if AI else serve()
    try:
        with sync_playwright() as pw:
            run_engine(pw)
            run_main(pw)
    finally:
        if proc:
            proc.terminate()
    print("\n==== %d passed, %d failed ====" % (PASSES, len(FAILS)))
    if FAILS:
        for f in FAILS:
            print("   FAILED:", f)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
