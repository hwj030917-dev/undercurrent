# Evaluation & planning — Undercurrent

This note records **what was measured, how, what the numbers do and do not support, and what the pilot must settle**.
Every number below comes from files in this repository and can be regenerated:

```
python3 tools/simulate.py      # → docs/eval_results.json, docs/eval-chart.png
python3 tools/check.py         # 70 end-to-end checks (73 with --ai)
python3 tools/ai_eval.py       # → docs/ai_eval.md, docs/ai_eval_results.json
```

Environment: Python 3.12, Playwright 1.65 (headless Chromium 1255), no GPU, no network for the app.

---

## 1 · Claims, and the evidence for each

| claim | how it is checked | result |
|---|---|---|
| The engine recovers a learner's true misconception profile from responses | Monte-Carlo simulation, 2,000 learners per condition, true profile known, seed 20261227 (`tools/simulate.py`) | **87.0%** exact profile after 12 adaptive items; **97.7%** per-trap accuracy (`docs/eval_results.json`) |
| Scoring the *warrant* is what makes diagnosis work | ablation: same engine, same items, but only the answer is scored (CW collapses into CC) | exact profile **30.3%** vs **87.0%** after 12 items; per-trap **82.4%** vs **97.7%** |
| Adaptive item choice helps | same scoring, random item order instead of max expected information gain | **66.7%** vs **87.0%** exact profile at 12 items; **93.7%** vs **97.7%** per-trap |
| The stopping rule is usable in a lesson | operating characteristics of the stopping rule (≥6, ≤12 items, Σ marginal entropy ≤ 0.90 bits) | mean **9.86 items**; exact profile **86.1%**; per-trap **97.5%**; mean MAP confidence 0.86; mean residual marginal entropy 0.90 bits |
| “Confirmed gap” verdicts can be trusted | precision/recall of P(active) ≥ 0.75 against the truth | precision **98.0%**, recall **93.4%** |
| The maths is implemented correctly | JS engine vs independent Python mirror on fixed cases (`tools/check.py` §0), plus brute-force check that EI = H(post) − Σ P(r)H(post|r) | equal to 1e-9; prior sums to 1; prior marginals 0.30; first item EI = 0.493437 bits |
| The AI reason reader maps free-text reasons to the right warrant | 33 hand-labelled paraphrases (sound warrant, both trap warrants, EN+KO, 3 off-topic), same prompt as the product (`tools/ai_eval.py`) | `gemma-4-31b-it` **33/33**; `deepseek-v4.1-flash-1017` 28/33; `glm-5.3-flash` 22/33 (3 truncated at the token cap) |
| The labs compute what they claim | E2E numeric checks (`tools/check.py`) and direct arithmetic | BR prevalence 1% → 5% moves P(condition∣+) 15.4% → 48.6%; CV partial r 0.97 → ≈0.00 (seed 7056); PV 1 − 0.95²⁰ = 64.2% and 400 simulated teams ≈ 69% at n=80; RM bottom-10 gain +8.4 vs control +4.0 with zero true effect; SB visible engine-damage share 26% vs 50% of all planes; DR 5,200/1,000,000 = 5.2 per 1,000 vs 1,100/150,000 ≈ 7.3 per 1,000 |
| The product works end to end | headless Chromium walk-through (`tools/check.py`) | **70 checks pass** (73 with the AI proxy); no console/page errors; **zero external requests**; no horizontal overflow at 1440 px or 390 px; print media hides navigation |

---

## 2 · The simulation study in detail

### Design

- **Truth:** for each of 2,000 simulated learners, six independent Bernoulli(0.30) traits (which traps are active).
- **Response model (generative = assumed, in the main study):**

| response | trap active | trap mastered |
|---|---|---|
| CC (right answer, right warrant) | 0.04 | 0.78 |
| CW (right answer, wrong warrant) | 0.14 | 0.12 |
| WC (wrong answer, right warrant) | 0.04 | 0.05 |
| WW (both wrong) | 0.78 | 0.05 |

  Marginal checks: P(right answer) = 0.18 when the trap is active, 0.90 when mastered; P(right warrant) = 0.08 vs 0.83. CW is slightly *more* likely when the trap is active — the design assumption that “right answer, wrong reason” is evidence for the trap.
- **Engine:** identical to `src/engine.js` (exact Bayes over 64 profiles, exact expected information gain, same stopping rule, tie-break by item order). `tools/check.py` verifies the JS engine agrees with this Python mirror.
- **Learners whose truth is “mastered everywhere”** are not special-cased: if all six traits are 0, the engine stops once the marginals settle.

### Fixed-length curves (no stopping rule; 2,000 learners per point)

Exact misconception-profile recovery (MAP profile equals the true 6-bit vector):

| items | adaptive · answer + warrant | random order · answer + warrant | adaptive · answer only | random · answer only |
|---|---|---|---|---|
| 4 | 32.2% | 29.2% | 16.8% | 26.4% |
| 6 | 51.6% | 38.3% | 20.4% | 32.4% |
| 8 | 73.2% | 47.6% | 22.6% | 38.9% |
| 10 | 82.1% | 56.9% | 28.1% | 44.9% |
| 12 | **87.0%** | **66.7%** | **30.3%** | **52.3%** |

Per-trap accuracy (6 binary attributes, averaged):

| items | adaptive · answer + warrant | random order · answer + warrant | adaptive · answer only |
|---|---|---|---|
| 4 | 83.3% | 81.8% | 74.2% |
| 6 | 89.6% | 85.8% | 76.9% |
| 8 | 94.8% | 88.7% | 78.7% |
| 10 | 96.6% | 91.4% | 81.9% |
| 12 | **97.7%** | **93.7%** | **82.4%** |

**An awkward result we kept.** With answers only, *adaptive* selection is worse than random order at 4 items (16.8% vs 26.4%). Reason: an answer-only model treats one correct answer as strong evidence (P(active) falls from 0.30 to 0.079 from a single CC), so adaptive selection thinks a trap is settled after one item and moves on; random order accidentally gives second chances. This is a concrete argument that the warrant step is not decoration: it is what makes adaptive diagnosis sensible at all.

### Stopping rule (≥ 6, ≤ 12, stop when Σ marginal entropies ≤ 0.90 bits)

| condition | mean items | exact profile | per-trap accuracy | mean MAP confidence | gap precision | gap recall |
|---|---|---|---|---|---|---|
| adaptive · answer + warrant (the product) | **9.86** | **86.1%** | **97.5%** | 0.863 | **98.0%** | **93.4%** |
| random order · answer + warrant | 11.74 | 67.3% | 93.8% | 0.669 | 94.7% | 84.2% |
| adaptive · answer only | 12.0 (capped) | 30.3% | 82.4% | 0.30 | 98.9% | 41.1% |

So a typical session is 8–11 scenarios, a “confirmed gap” card is right 98% of the time in this simulation, and roughly one in sixteen true gaps is left labelled “unclear” rather than confirmed — a trade-off the report states explicitly.

### Sensitivity: what if the assumed likelihoods are wrong?

All of the above is optimistic by construction: learners are generated from the same likelihood table the engine assumes. To probe robustness, 2,000 learners were generated from a **deliberately noisier, misspecified table** (active: CC 0.10, CW 0.25, WC 0.05, WW 0.60; mastered: CC 0.65, CW 0.10, WC 0.10, WW 0.15), while the engine kept its assumed table and stopping rule (seed 777):

| metric | assumed = true | misspecified (noisier) |
|---|---|---|
| exact profile | 86.1% | **51.1%** |
| per-trap accuracy | 97.5% | **89.1%** |
| mean items used | 9.86 | 10.94 |
| mean MAP confidence | 0.863 | 0.779 |
| confirmed-gap precision | 98.0% | **82.9%** |
| confirmed-gap recall | 93.4% | 81.3% |

Interpretation: the estimator degrades gracefully (per-trap accuracy still ~89%, gap precision 83%) but it is **not** robust enough to justify trusting the numbers as calibrated on real students without the pilot. That is exactly why the pilot re-estimates the table (below).

---

## 3 · Item bank and content validity (limitations to address before high-stakes use)

- **24 original scenarios**, 4 per trap; the 4th of each trap is the designated transfer item (fresh context): `br4` face-matching at scale, `cv4` breakfast and scores, `rm4` turnaround-grant evaluation, `sb4` clinic attendance, `pv4` significant-but-tiny, `dr4` bullying reports per student.
- Every item has 4 options (one correct) and 3 warrants (one sound, two stating the trap), written in both English and Korean; `tools/check.py` validates the structure of all 24 in both languages.
- **Not yet done:** expert review, readability check with students, empirical item difficulty/discrimination, DIF by language, mis-key audit. These are planned in the pilot phase. The simulator’s 0.14/0.12 CW asymmetry and the 0.78 CC mastery rate are **design choices**, not empirical estimates.

---

## 4 · AI reason reader evaluation (`docs/ai_eval.md`)

- **Set:** 33 hand-written sentences covering one scenario per trap: a paraphrase of each of its three warrants in English and Korean (30) plus 3 off-topic sentences that should return `null`.
- **Prompt:** identical to the product’s (`tools/ai_server.py: build_messages`), temperature 0, JSON only; the model is not told the target trap code.
- **Results:** `gemma-4-31b-it` **100% (33/33)** — the model shipped in the product; `deepseek-v4.1-flash-1017` 84.8% (28/33); `glm-5.3-flash` 66.7% (22/33, 3 calls truncated at the token cap, counted as misses).
- **Cost:** 166 logged calls in total across the build, 93,381 prompt + 67,307 completion tokens, ≈ **0.074 credits** at Adaption’s published rates — out of **1,500 free credits** from hackathon sponsor grants. No card, no payment method, no auto-recharge.
- **Risk note:** agreement with one author’s paraphrases is not a validation of free-text understanding. In the product the AI read only pre-selects one warrant, shows its confidence and the model name, and the learner can change it — a wrong read costs a tap, not a diagnosis.

---

## 5 · Pilot plan (next step — not yet run)

**Question.** Does answer+warrant feedback with a counterexample lab improve *understanding* (correct warrants on new scenarios) more than answer-only feedback?

**Design.** Individually randomised, three arms, within one introductory statistics or public-administration course:

| arm | treatment |
|---|---|
| A (full) | Undercurrent: answer + warrant + adaptive report + counterexample lab for the top gap |
| B (answer-only) | the same scenarios, feedback says only “correct/incorrect”; no warrant step, no lab |
| C (reading) | the same scenarios with an explanatory text and no diagnostic feedback |

**Participants.** 30–60 undergraduates (convenience sample), randomised 1:1:1, allocation concealed until after the pre-test. Ethics: voluntary, anonymous code (no names), withdrawal without penalty.

**Measures.**
- **Pre-test** (before any session): 12 unfamiliar transfer items (answer + warrant), none of them from the 24-item bank.
- **Session:** 8–12 adaptive items (arms A/B), ~15 min.
- **Post-test immediately after** and **2-week delayed post-test**: the same 12 items plus 6 held-out items.
- **Primary outcome:** proportion of post-test items answered with the **correct warrant** (not the score). Secondary: exact profile accuracy vs the simulation; arm × time interaction; time on task; whether the lab changes the response category on the transfer item (pre-registered contrast); engagement/credibility ratings (1–5).
- **Analysis:** mixed-effects logistic regression (item-level correct-warrant indicator; fixed effects arm, time, arm × time; random intercepts for participant and item). Intention to treat. A minimal-detectable-effect estimate: with 20 participants per arm and 12 items (240 observations per arm per wave), a 15-percentage-point difference in correct-warrant rate is detectable at 80% power, α = .05, ICC ≈ 0.3 (rough textbook approximation; to be confirmed by simulation before the run).
- **Re-estimation:** after ≥ 60 responses, fit the likelihood table (slip/guess rates per category) by maximum likelihood on the 64-profile model; compare predicted vs observed category frequencies per item; drop or rewrite items with poor discrimination (negative or near-zero separation between mastered/not-mastered predictions).
- **Falsifiable predictions from this repository:** (i) arm A > arm B on correct-warrant rate at post-test; (ii) arm A > arm B on the *lab-targeted* trap’s transfer item specifically; (iii) per-trap accuracy in the field within ±10 points of the simulation’s 97.5%; (iv) if the fitted likelihoods are much noisier than assumed, the field accuracy should resemble the misspecified row of the sensitivity table (51% exact profile, 89% per-trap) rather than the optimistic one.

**Risks / mitigations:** small N → report as pilot, no subgroup claims; novelty effect → 2-week delayed test; item exposure → held-out items; distractors teach the trap → every option’s feedback names the trap and gives the rule, not just the answer; teacher over-interpretation → the report language and the teacher view repeat “screening, not a grade”.

---

## 6 · Reproducibility checklist

| item | where |
|---|---|
| seeds (simulation 20261227, sensitivity 777, demo learner 20261227, labs: BR n/a, CV 7056, RM 8823, SB 4411+n, PV 9000+run·131+k·7+n, DR deterministic) | `tools/simulate.py`, `src/app.js`, `src/labs.js` |
| engine code | `src/engine.js` (JS) and `tools/simulate.py` (Python mirror, checked equal to 1e-9) |
| item bank export | `docs/items.json` ← `tools/export_items.py` ← `src/content.js` |
| screenshots | `docs/01-hero.png` … `docs/15-ai-reader.png`, produced by `python3 tools/check.py --stills` (and `--ai --port 8788`) |
| AI usage log | `docs/ai_usage.jsonl` (one JSON line per call: model, tokens, estimated credits, latency) |
| full evaluation outputs | `docs/eval_results.json`, `docs/ai_eval_results.json`, `docs/ai_eval.md` |
