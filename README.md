# Undercurrent

**The right answer hides the wrong reason.**

A reasoning diagnostic for evidence in public life — built for **ConstructEd 2026** (Students, online, individual entry).
It asks *why* you chose an answer, diagnoses six reasoning traps with a small Bayesian model, breaks them with a counterexample lab you manipulate, and checks the repair on a fresh transfer scenario.

![Undercurrent — landing page](docs/01-hero.png)

- **Live app:** `index.html` (one page, four scripts, no build step, no network calls at runtime)
- **Run offline:** open `index.html` in a browser, or `python3 -m http.server 8080`
- **Optional AI reason reader (local proxy → Adaption API):** `ADAPTION_API_KEY=… python3 tools/ai_server.py --port 8788`
- **Tests:** `python3 tools/check.py` (70 checks) · `python3 tools/check.py --ai --port 8788` (73 checks)
- **Evaluation:** `python3 tools/simulate.py` → `docs/eval_results.json`, `docs/eval-chart.png`
- **AI evaluation:** `python3 tools/ai_eval.py` → `docs/ai_eval.md`
- **Devpost write-up:** [`docs/devpost-submission.md`](docs/devpost-submission.md) (EN) · [`docs/devpost-submission-ko.md`](docs/devpost-submission-ko.md) (KO)

---

## The educational problem

Grades and completion go up while understanding does not. A learner can pick the right option for the wrong reason — “a 90%-accurate test means a 90% chance”, “scores rose after the programme so the programme worked”, “he dropped out and became rich” — and a score of 10/10 hides it completely. Feedback that only says “correct” trains the answer, not the reasoning, and the same trap reappears in a new context: a news story about a screening programme, a city budget, a school league table.

Undercurrent is built for the layer below the answer. It treats a wrong warrant as a **diagnostic clue**, and the right answer with a wrong warrant as the most important response of all.

## What it does

| Step | Screen | What happens |
|---|---|---|
| **1 · Answer** | `02-question.png` | One of 24 scenarios from public life (screening tests, welfare-fraud tips, a hiring screener, parks and health, CCTV at crash hotspots, a lowest-scoring-schools programme, Wald’s returning planes, p-values, theft counts in two cities). 4 options, one right. |
| **2 · Warrant** | `03-why-step.png` | Say *why*: pick the reasoning closest to yours (3 warrants — one sound, two expressing the trap) or type a sentence in your own words for the optional AI reader / offline cue matcher. |
| **Feedback** | `04-right-answer-wrong-reason.png` | The response is classified **CC** (right answer, right warrant), **CW** (right answer, wrong warrant), **WC** (slip) or **WW**. CW is flagged as *evidence for the trap*, not for mastery — and the live profile moves accordingly. |
| **3 · Report** | `05-report-map.png`, `06-report-audit.png` | Six trap cards with P(trap still active) and a verdict (Confirmed gap / Cleared / Unclear), the MAP profile, the evidence counts, and a **transparency audit trail**: the expected information gain (bits) of every question at the moment it was chosen, and the uncertainty (ΔH) it removed. |
| **4 · Lab** | `07-lab-rm.png`, `08-lab-*.png` | For the top trap: predict-then-reveal counterexample lab you control (prevalence, confounder, noise, the fallen planes, the number of tests, the denominator). |
| **5 · Transfer** | `09-transfer-repaired.png` | A fresh scenario in a new context on the same trap. “Repaired” only if the answer **and** the warrant are both right. |
| **Teacher view** | `10-class-map.png` | A simulated class of 36: confirmed gap per trap, learner × trap heatmap (P active), co-occurrence, and the one thing to reteach next. |
| **Method** | `11-method.png` | Model, evaluation, limitations, AI disclosure and credits — in the product, not hidden in a paper. |

Bilingual **English / 한국어** (`12-korean.png`), responsive down to phone width (`14-mobile-quiz.png`), keyboard-operable, print stylesheet for the report, `prefers-reduced-motion` respected.

### The six traps

| code | trap | the mistake it names |
|---|---|---|
| `BR` | Base-rate neglect | Rare things look common after a positive result (90%-accurate test on a 1-in-100 condition → 15% chance, not 90%). |
| `CV` | Confounding & correlation | Two things move together because a third moves both (temperature, wealth, “something else changed that year”). |
| `RM` | Regression to the mean | An extreme year is partly luck; “the bottom 10 improved” without a programme. |
| `SB` | Selection & survivorship bias | You only see the cases that made it back (Wald’s planes, boot-camp survey responders, clinic attenders). |
| `PV` | Significance misreading | p is not the chance the claim is true; “not significant” is not “no effect”; 20 outcomes → 1 − 0.95²⁰ ≈ 64% chance of a false hit. |
| `DR` | Rate & denominator neglect | Counts follow population; % and %p are not the same; “doubles” a rare risk. |

24 scenarios = 6 traps × 4; the 4th of each trap is the designated **transfer** item; all content is original and lives in `src/content.js`.

## How the engine works (`src/engine.js`)

- **State:** which of 6 traps are still active → 2⁶ = **64 knowledge profiles**, independent prior P(active) = 0.30.
- **Response categories** and likelihoods for the item’s trap (DINA-style noisy model, Junker & Sijtsma 2001):

| response | trap active | trap mastered |
|---|---|---|
| CC · right answer + right warrant | 0.04 | 0.78 |
| CW · right answer + **wrong** warrant | **0.14** | 0.12 |
| WC · wrong answer + right warrant | 0.04 | 0.05 |
| WW · wrong answer + wrong warrant | 0.78 | 0.05 |

  CW is *more* likely when the trap is active — that single line is the project’s thesis in arithmetic.
- **Update:** exact Bayes over all 64 profiles; marginals give P(trap active).
- **Adaptive choice:** for every unasked item, exact expected information gain `EI = H(post) − Σᵣ P(r)·H(post|r)`; the largest-EI item is asked next (first item: **+0.4934 bits**). The number is shown to the learner and logged in the audit table.
- **Stopping rule:** at least 6, at most 12 items; stops early when Σ marginal entropies ≤ 0.90 bits.
- **Verdicts:** P ≥ 0.75 confirmed gap · P ≤ 0.25 cleared · otherwise unclear.
- No network, no libraries: `Float64Array` arithmetic, deterministic seeded RNG for the labs and the demo class.

## Evaluation — simulation study (`tools/simulate.py`)

2,000 simulated learners per condition whose **true** profile is known (seed 20261227), responses drawn from the same likelihoods, identical engine (Python mirror; `tools/check.py` cross-checks the JS engine against it to 1e-9).

![Evaluation chart](docs/eval-chart.png)

| condition (12 items) | exact profile recovered | per-trap accuracy |
|---|---|---|
| adaptive, answer **and** warrant **(the product)** | **87.0%** | **97.7%** |
| random order, answer and warrant | 66.7% | 93.7% |
| adaptive, **answer only** (no “why” step) | 30.3% | 82.4% |
| random order, answer only | 52.3% | 90.0% |

With the stopping rule the product asks on average **9.86 items**, recovers the exact profile **86.1%**, diagnoses traps at **97.5%** accuracy, and a “confirmed gap” verdict is right **98.0%** of the time (recall 93.4%).
Read plainly: *who you ask next matters less than whether you ask why* — scoring the warrant is what makes the diagnosis work.

Full numbers: `docs/eval_results.json`. What the study does **not** show (it is simulated from the model itself, not real students) and the pilot design (randomised pre/post transfer-warrant test, 30–60 students) are written in `docs/evaluation.md` and on the in-app Method page.

## Optional AI reason reader (Adaption API, free credits only)

![AI reason reader](docs/15-ai-reader.png)

- A learner’s typed sentence is sent to a local proxy (`tools/ai_server.py`, **127.0.0.1 only**) that calls Adaption’s OpenAI-compatible endpoint (`https://api.prod.adaptionlabs.ai/api/v1/chat/completions`) with model **`gemma-4-31b-it`**, temperature 0, JSON-only prompt: which of the three warrants is closest, which trap code, how confident, one-sentence reason.
- Off by default: without the proxy the app behaves identically and an **offline cue matcher** (token overlap with the three warrants) pre-selects the warrant; the learner can always change it before submitting.
- **API key** is read from the `ADAPTION_API_KEY` environment variable; nothing is stored in the repository.
- **Eval** (`docs/ai_eval.md`): 33 hand-written paraphrases (sound warrant, both trap warrants, EN + KO, 3 off-topic sentences), same prompt as the product — `gemma-4-31b-it` **100% (33/33)**, `deepseek-v4.1-flash-1017` 84.8%, `glm-5.3-flash` 66.7% (3 truncated at the token cap). The product uses `gemma-4-31b-it`.
- **Spend:** 167 calls, 93,381 + 67,307 tokens, ≈ **0.074 credits** (logged in `docs/ai_usage.jsonl`) out of the **1,500 free credits** received from hackathon sponsor grants. **No card, no payment method, no auto-recharge** was ever added; no other paid service was used.

## Repository layout

```
index.html            one page: topbar, main, footer
style.css             all styles, print and responsive rules, no webfonts
src/content.js        6 traps, 24 bilingual scenarios, 6 lab scripts (one source of truth)
src/engine.js         Bayesian cognitive-diagnosis engine (64 profiles, EI, stopping rule)
src/labs.js           six canvas/SVG counterexample labs (seeded, deterministic)
src/app.js            screens, i18n (EN/KO), quiz flow, report, class map, method
tools/check.py        70 end-to-end checks in headless Chromium + screenshots (--stills)
tools/simulate.py     Monte-Carlo evaluation → docs/eval_results.json + docs/eval-chart.png
tools/export_items.py src/content.js → docs/items.json (for the Python tools)
tools/ai_server.py    optional local AI proxy (static server + /api/read-reasoning)
tools/ai_eval.py      AI reader evaluation → docs/ai_eval.md
tools/ai_eval_set.json 33 labelled sentences
docs/                 screenshots (01–15), eval chart/results, ai_eval.md, items.json,
                      devpost-submission.md / -ko.md, evaluation.md
```

## Tests and verification

```
$ python3 tools/check.py
[0] Engine maths — JS vs Python mirror           (14 checks: prior sums to 1, marginals 0.30,
    info gain matches Python 0.493437 bits, EI = H − ΣPH by brute force, CW raises P(BR),
    answer-only posterior collapses to 0.079 from one answer, item bank integrity …)
[1] Landing page                                  [2] Simulated learner → report
[3] Counterexample lab + transfer check           [4] Quiz flow — CW path
[5] Answer correctly until the stopping rule      [6] Class map and method
[7] Korean and mobile                             [8] Mobile width 390 × 844
[9] Optional AI reason reader (--ai)
==== 70 passed, 0 failed ====   (73 with --ai)
```

The suite fails on any console error, page error, external request, horizontal overflow, or a wrong number (e.g. BR lab: prevalence 1% → 5% must move P(condition|+) from 15.4% to 48.6%).

## Honest limits

- A screening tool for learning — **not** a standardised test, a grade, or a clinical diagnosis. 10–12 answers leave traps “unclear” sometimes, and the report says so.
- The scenarios are original and simplified; the prior (0.30) and likelihoods are **design choices**, not estimates from students.
- Evaluation is a simulation from the model itself; the pilot (see `docs/evaluation.md`) has not been run.
- The six traps are not all of reasoning with evidence.
- The class map is a seeded **simulation** — no real student data is included.

## AI use & credits — disclosure

- Written with an AI coding assistant (Claude) in the loop; every scenario, explanation and line of text was reviewed and edited by the author. ConstructEd permits AI assistants and says disclosure does not affect scoring.
- The in-product AI reader is optional and uses free Adaption credits as described above. Runtime: no fonts, CDNs, trackers or libraries.
- The author received free sponsor credits (Adaption 1,500; Prelint 510 — not used because it reviews GitHub PRs and this repo was not pushed; Tin $310 — needs a GitHub repo; ProjectAAL 405; Agentboxd Builder; Kariaa Pro). Nothing was paid for, no card was registered.

## References

Junker & Sijtsma (2001) *Applied Psychological Measurement* 25(3):258–272 · Tversky & Kahneman (1974) *Science* 185:1124–1131 · Kahneman & Tversky (1973) *Psychological Review* 80(4):237–251 · Eddy (1982) in *Judgment under Uncertainty* · Gigerenzer et al. (2007) *Psychol. Sci. Public Interest* 8(2):53–96 · Greenland et al. (2016) *Eur. J. Epidemiol.* 31:337–350 · Gelman & Loken (2014) *American Scientist* 102(6):460–465 · Nisbett & Ross (1980) *Human Inference* · Deslauriers et al. (2019) *PNAS* 116(39):19251–19257 · Roediger & Karpicke (2006) *Psychological Science* 17(3):249–255.

## License

MIT © 2026 Wonjun Hwang (황원준).

---

## 한국어 요약

**언더커런트(Undercurrent)** — 정답 아래 숨은 ‘이유’를 채점하는 추론 진단 도구입니다.

- 공공생활의 24개 시나리오(선별검사·복지 제보·채용 스크리너·공원과 건강·사고 다발 교차로·최하위 학교·월드의 비행기·p값·두 도시의 절도 등)로 6가지 추론 함정(기저율 무시, 교란, 평균으로의 회귀, 생존 편향, p값 오해, 분모 무시)을 진단합니다.
- 답을 고른 뒤 **왜 그렇게 생각했는지(이유)**를 함께 고르면, 64개 지식 프로필에 대한 베이즈 갱신으로 ‘이 함정이 아직 활성일 확률’을 계산합니다. **정답이지만 이유가 틀린 응답(CW)은 이해가 아니라 함정의 증거**로 셉니다.
- 다음 문제는 기대 정보 이득이 가장 큰 시나리오로 적응 선택하고, 그 값을 투명하게 보여줍니다. 6~12문항에서 멈춥니다.
- 함정마다 직접 조작하는 **반례 실험실**(유병률, 교란, 잡음, 돌아오지 못한 비행기, 검정 횟수, 분모)과 새 맥락의 **전이 확인**으로 ‘고쳐졌는지’를 확인합니다. 교사용 학급 지도(시뮬레이션 36명)도 있습니다.
- 시뮬레이션 연구(2,000명×조건): 12문항에서 정확한 프로필 복원 **87%**(무작위 순서 67%), 정답만 채점하면 **30%**. 종료 규칙 적용 시 평균 9.9문항, 함정별 정확도 97.5%, ‘확정 결손’ 정밀도 98%.
- 선택형 **AI 이유 판독기**는 Adaption API(`gemma-4-31b-it`)를 로컬 프록시(127.0.0.1)로 호출하며, 무료 크레딧만 사용했습니다(누적 167콜 ≈ 0.074크레딧 / 1,500 무료 크레딧, 카드·자동충전 없음). 33문장 평가에서 100%.
- 계정·네트워크 없이 오프라인으로 동작하며(실행 중 외부 요청 0), 한국어/영어, 휴대폰 폭, 인쇄 스타일을 지원합니다. 테스트 `python3 tools/check.py` → 70개 통과.
