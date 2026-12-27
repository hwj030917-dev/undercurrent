# Devpost submission — ConstructEd 2026

**Hackathon:** ConstructEd 2026 (`https://constructed-2026.devpost.com/`) · Deadline 2026-12-28 23:45 CST = **2026-12-29 14:45 KST** · Online, students, individual · **$500 cash** (1st $250 · 2nd $150 · 3rd $100) · **no presentation/PT** (public voting is optional) · AI assistants/agents explicitly permitted, disclosure encouraged and does not affect scoring · **only the project write-up is required**; GitHub repo, prototype link and demo video are optional supporting items.

**Project title:** **Undercurrent**

**Tagline (192 / 200 chars):**
> Most quizzes stop at 'correct'. Undercurrent asks why: a Bayesian model diagnoses the reasoning trap behind your answer, a counterexample lab breaks it, and a transfer check proves the repair.

**Submission format:** App / Software Development (website prototype)
**Thematic tracks:** **Understand and Diagnose** (primary) · Explain and Explore · Support and Empower
**Built with:** `javascript` · `html` · `css` · `canvas` · `svg` · `python` · `playwright` · `adaption` · `gemma-4-31b-it`

**Links to add when the repo is created (not pushed by this handoff — pending the user's approval):**
- GitHub repository: `https://github.com/hwj030917-dev/undercurrent` (suggested name; to be created and pushed by the user/next step)
- Prototype / live demo: `https://hwj030917-dev.github.io/undercurrent/` (GitHub Pages from the same repo; the app also runs offline from `index.html`)
- Demo video: **not required** by ConstructEd. All screenshots in `docs/` (01–15) can be uploaded as gallery images.
- Local package: `work/contests/constructed-ed-2026/`

---

## Inspiration

Grades and completion go up while understanding does not. A learner can choose the right option for the wrong reason — “the test catches 90% of cases, so a positive result means a 90% chance”, “scores rose after the programme so the programme worked”, “nine of the ten richest founders dropped out” — and a perfect score hides it completely. Once the context changes (a news story about a screening programme, a city budget, a school league table), the same trap catches them again.

I am a public-administration student in Korea who reads evidence for a living in class: feasibility studies, programme evaluations, statistical reports. The mistakes I see — and make — are rarely arithmetic. They sit underneath the answer, in the warrant: the reason a person thinks the answer is right. Most quizzes never ask for it. Undercurrent is built for that layer. It treats a wrong warrant as a **diagnostic clue**, and the right answer with a wrong warrant as the most important response of all.

## What it does

Undercurrent is a single-page web app that asks a learner to answer a short scenario from public life **and then say why**. It diagnoses six reasoning traps, shows its uncertainty honestly, and then repairs the gap.

1. **24 scenarios, 6 traps** — screening tests, welfare-fraud tips, a hiring screener, parks and health, ice-cream and drowning, a subway opening and a speed-limit change, the lowest-scoring schools, CCTV at the worst junctions, Wald’s returning planes, a boot-camp survey, a p-value, twenty outcomes tested at once, theft counts in two cities, bullying reports per student. Each trap (base-rate neglect `BR`, confounding `CV`, regression to the mean `RM`, survivorship bias `SB`, significance misreading `PV`, rate/denominator neglect `DR`) has four; the fourth is the designated **transfer** scenario. All scenarios are original and bilingual (English / 한국어).
2. **Answer + warrant** — after picking one of four options the learner picks the reasoning closest to theirs (three warrants: one sound, two that express the trap) or types a sentence in their own words. The response falls into one of four categories: **CC** (right answer, right warrant), **CW** (right answer, wrong warrant), **WC** (slip), **WW** (both wrong). The feedback headline for CW is literal: *“Right answer, wrong reason.”*
3. **A live reasoning profile** — a Bayesian model updates its belief over 64 knowledge profiles (which of the six traps are active for this learner) after every response. The sidebar shows P(trap active) for each trap and the model’s uncertainty in bits.
4. **An adaptive next question with an audit trail** — the engine picks the scenario with the largest expected information gain (exact, in bits), shows the number (*“info gain +0.49 bits”*), and records it. The report lists every question, the expected gain when it was picked, and the uncertainty (ΔH) the answer actually removed.
5. **The report** — six cards with P(trap still active), a verdict (Confirmed gap / Cleared / Unclear), evidence counts (answers vs warrants), and the MAP profile. It says what it does not know.
6. **Counterexample labs** — for the top trap, a predict-then-reveal simulation the learner manipulates: prevalence / sensitivity / false-positive rate with a 10,000-person canvas for `BR`; a temperature slider and a partial correlation for `CV`; noise and the bottom 10 of 200 schools for `RM`; 1,000 planes, half hit in the wings and half in the engines, with a “show the planes that did not return” slider for `SB`; 20 independent tests and 1 − 0.95ᵏ for `PV`; counts vs rates for two cities for `DR`.
7. **Transfer check** — a fresh scenario in a new context for the same trap. It counts as **repaired only if the learner gives the right answer *and* the right warrant.**
8. **Class map (teacher view)** — a simulated class of 36 learners: confirmed gap by trap, learner × trap heatmap of P(active), co-occurrence, and the one thing to reteach next. Clearly labelled as a seeded simulation; no real student data.
9. **Method page inside the product** — the probability table, the evaluation numbers, limitations, AI disclosure and credits, all visible to the learner and teacher.

## How we built it

**Stack: plain web + a small exact Bayesian engine.** `index.html`, one stylesheet and four JavaScript files — no framework, no build step, no network at runtime, no webfonts. It runs from a USB stick, which is what a school computer lab actually has.

**The model (`src/engine.js`).** Six binary attributes (traps active or not) → 2⁶ = 64 profiles. Independent prior P(active) = 0.30. For the item’s trap, the four response categories have these likelihoods (DINA-style noisy model, Junker & Sijtsma 2001):

| response | trap active | trap mastered |
|---|---|---|
| CC · right answer + right warrant | 0.04 | 0.78 |
| CW · right answer + **wrong** warrant | **0.14** | 0.12 |
| WC · wrong answer + right warrant | 0.04 | 0.05 |
| WW · wrong answer + wrong warrant | 0.78 | 0.05 |

CW is *more* likely when the trap is active. That one line is the project’s thesis in arithmetic: a right answer with a wrong reason is evidence for the trap, not for mastery.

- **Update:** exact Bayes over all 64 profiles; marginals give P(trap active); MAP profile gives the most likely profile.
- **Adaptive selection:** for every unasked item, exact expected information gain `EI = H(post) − Σᵣ P(r)·H(post|r)` (mutual information, bits); ask the largest-EI item. From the prior this is 0.4934 bits.
- **Stopping rule:** at least 6, at most 12 items; stop early when the sum of the six marginal entropies ≤ 0.90 bits.
- **Verdicts:** P ≥ 0.75 confirmed gap · P ≤ 0.25 cleared · otherwise unclear.

**Counterexample labs (`src/labs.js`).** Six seeded simulations drawn with Canvas 2D and inline SVG. Every lab opens with a *bet* (predict-then-reveal): the simulation stays hidden until the learner commits to a prediction, then sliders change the mechanism by hand. Data are generated on the device from a fixed seed, so screenshots and tests are reproducible.

**Optional AI reason reader (Adaption API).** When the learner types their reason in their own words, the app can send the scenario, the three warrants and the sentence to a local proxy (`tools/ai_server.py`, bound to 127.0.0.1) that calls Adaption’s OpenAI-compatible chat-completions endpoint (`gemma-4-31b-it`, temperature 0, JSON-only prompt). The model returns which warrant the sentence is closest to, the trap code, a confidence and one sentence of rationale; the app pre-selects that warrant and shows the confidence and the model name. **Without the proxy the app behaves identically** and an offline cue matcher (token overlap with the three warrants) pre-selects one — the learner can always change it. The API key lives only in the `ADAPTION_API_KEY` environment variable, never in the repo.

**Class map (`src/app.js`).** 36 simulated learners, each with a hidden true profile from the prior, answering up to 10 adaptively chosen scenarios; the same engine estimates their marginals; the view aggregates.

**Tests and evaluation tooling (`tools/`).** `check.py` drives the real page in headless Chromium (Playwright): 70 checks; `simulate.py` is a Python mirror of the engine for the Monte-Carlo study and cross-check; `ai_eval.py` evaluates the AI reader on 33 labelled sentences; `export_items.py` exports `content.js` to JSON for the Python tools.

## Challenges we ran into

- **“Correct” is the wrong unit.** My first design was a quiz with an explanation shown after the answer. It measured the answer. The whole project changed when I made the *warrant* a scored response and wrote the likelihood table so that CW favours the trap. That is also what the evaluation later showed matters: scoring the answer alone collapses profile recovery from 87% to 30%.
- **Making the lab actually show the thing.** In the confounding lab, splitting days into “hot” and “mild” still left a strong within-group correlation (0.82) because temperature varied inside each group. I replaced it with a partial correlation holding temperature fixed (r drops from 0.97 to ≈ 0.00 with seed 7056). In the survivorship lab, the first version (“80% of survivors have the feature”) did not reproduce the illusion with a feature that does nothing; I rebuilt it as Wald’s planes, where the bias is structural: half the planes are hit in the wings and half in the engines, yet among the planes you can see only ~26% show engine damage — because the others did not come back.
- **Keeping the model honest.** An answer-only model becomes 79% “sure” after a single correct answer (P(active) drops from 0.30 to 0.079) and then over-fits noise; adaptive selection with answers alone is actually *worse* than random order at 4 items (17% vs 26% exact recovery — reported in the JSON). I left that in the write-up instead of hiding it: the ablation explains why the “why” step is not decoration.
- **Offline-first vs AI.** I wanted a real AI feature without making the app depend on it or leaking a key. The compromise: a 127.0.0.1-only proxy that reads the key from the environment, a deterministic fallback, and visible provenance (“AI reader (gemma-4-31b-it) · confidence 100%” vs “Offline cue matcher”).
- **Reasoning models and token caps.** In the AI evaluation, two reasoning-heavy models hit the token cap before finishing their JSON (counted as misses, disclosed). The default model, `gemma-4-31b-it`, never truncated and matched all 33 sentences.
- **Bilingual content.** 24 scenarios × 2 languages × (stem, question, 4 options, 3 warrants, explanation) had to be written so that the arithmetic is right in both (90/585 ≈ 15.4%; 3.2/12.8 = 25%; 3.5/22.5 ≈ 15.6%; 5,200/1,000,000 = 5.2 per 1,000; 1,100/150,000 ≈ 7.3 per 1,000; 1 − 0.95²⁰ ≈ 64.2%).

## Accomplishments that we're proud of

- **A working diagnostic, not a mock-up**: exact Bayesian inference, exact expected information gain, a stopping rule, and an audit trail the learner can read — in 4 JavaScript files with zero dependencies.
- **Everything the brief asked for works end to end**: 70 automated checks pass in headless Chromium; the quiz, the CW path, all six labs, the transfer check, the report, the class map, Korean/English, mobile width and print media are covered; a 73-check run with the AI proxy passes too.
- **The evaluation tells a clean story**: after 12 items the exact misconception profile is recovered 87% of the time with adaptive answer+warrant scoring, 67% with random order, and 30% when only the answer is scored (2,000 simulated learners per point).
- **Labs that bite**: the base-rate lab moves P(condition | positive) from 15.4% to 48.6% when prevalence goes 1% → 5%; the confounding lab’s partial correlation falls from 0.97 to 0.00; the multiple-comparisons lab lights up 1 in 20 null studies on average (64% chance of at least one).
- **Real AI integration on free credits only**: 167 calls, ≈0.074 credits of the 1,500 free Adaption credits from sponsor grants, no card; 33/33 on the reader evaluation with the in-product model.

## What we learned

- The wrong reason is the curriculum. Once a learner has to choose a warrant, the “right answer” stops being the end of the exercise — for them and for the teacher.
- Uncertainty is teachable. Showing “P(active) = 33% after your CW answer, 2% after a CC” makes the Bayesian idea visible without a statistics lecture.
- Selection effects are easier to *see* than to explain: the Wald-planes lab lands because the missing planes are literally hidden until the learner drags a slider.
- An honest limitation section changes the design: because the report says “unclear” when it is unclear, the model had to have a stopping rule rather than a fixed quiz length.
- Good evaluation is mostly about what you refuse to claim: our simulation validates the estimator against its own response model, not against students — so the write-up says so and lays out the pilot.

## What's next

- **Run the pilot** (design in `docs/evaluation.md`): 30–60 undergraduates, randomised between answer+warrant+lab, answer-only feedback, and reading-only control; pre/post transfer-warrant test, 2-week delayed post-test; re-estimate the likelihoods on real data.
- **Item bank growth**: more traps (Simpson’s paradox, base-rate in diagnostic testing of AI tools, selection in hiring), and expert item review + discrimination/infit analysis.
- **Class import** for teachers (CSV of anonymised responses) and an export of the class map.
- **More labs and more transfer items per trap**; a spaced follow-up scenario 2 weeks later.
- **Accessibility audit** with screen readers and with students; translations beyond EN/KO.

## Judging criteria → where to look

| criterion (weight) | what to look at |
|---|---|
| **Clarity and Significance of Educational Problem (30%)** | The problem is stated in one sentence (*the right answer hides the wrong reason*), grounded in the “GPAs flat, readiness falling” pattern and in six classic, documented biases; each of the 24 scenarios is a real public-life decision and the report names the trap, its definition and the rule to carry. |
| **Creativity and Originality (25%)** | Scoring the **warrant** and making “right answer, wrong reason” evidence *for* a misconception; an exact Bayesian cognitive-diagnosis model (64 profiles) in the browser; adaptive item choice with the information gain shown to the learner; predict-then-reveal counterexample labs tied to the diagnosed trap; a transfer check that requires the warrant. |
| **Quality of Solution or Prototype (25%)** | Working offline web app (no dependencies, no network), bilingual, mobile and print, optional AI reader with a local proxy, 70 passing end-to-end checks, reproducible seeded labs, screenshots 01–15, class map. |
| **Depth of Evaluation and Planning (20%)** | 2,000-learner Monte-Carlo study with ablations (adaptive vs random; answer+warrant vs answer-only), stopped-rule operating characteristics, AI reader evaluation on 33 labelled sentences, threats to validity stated, a concrete randomised pilot plan with primary outcome = correct-warrant rate (`docs/evaluation.md`). |

---

## The story (Devpost fields)

### Inspiration
Grades and completion go up while understanding does not. A learner can pick the right option for the wrong reason — “a 90%-accurate test means a 90% chance”, “scores rose after the programme so the programme worked”, “nine of the ten richest founders dropped out” — and a perfect score hides it completely. As a public-administration student I read evidence for classes every week: feasibility studies, programme evaluations, statistical reports. The mistakes are rarely arithmetic; they sit underneath the answer, in the reason. Most quizzes never ask for the reason. Undercurrent does — and treats a wrong reason as a diagnostic clue, not a deduction.

### What it does
Undercurrent is a reasoning diagnostic for evidence in public life. A learner answers 24 short scenarios (screening tests, welfare-fraud tips, a hiring screener, parks and health, CCTV at crash hotspots, a lowest-scoring-schools programme, Wald’s returning planes, p-values, theft counts in two cities) and after each answer says **why**. A Bayesian model over 64 knowledge profiles tracks which of six traps (base-rate neglect, confounding, regression to the mean, survivorship bias, significance misreading, rate/denominator neglect) are still active, asks the next question with the largest expected information gain, and stops when the six marginals settle (6–12 items). The report shows P(trap active), a verdict, evidence counts, the MAP profile and a full audit trail of why each question was chosen. For the top trap it opens a counterexample lab the learner manipulates (prevalence, a confounder, noise, the fallen planes, the number of tests, the denominator), then a fresh transfer scenario that counts as repaired only if both the answer *and* the warrant are right. A teacher view shows a simulated class’s heatmap and what to reteach next. Optional: a typed, free-text reason read by an AI model (Adaption `gemma-4-31b-it`) via a local proxy, with an offline fallback. English and Korean; offline; no account.

### How we built it
Plain HTML/CSS/JS (no framework, no build step) + an exact Bayesian engine (`src/engine.js`, 64 profiles, DINA-style likelihoods, exact expected information gain, stopping rule), 24 bilingual scenarios (`src/content.js`), six seeded canvas/SVG labs (`src/labs.js`), the app shell with the report, class map and method page (`src/app.js`). Python tooling: a Playwright end-to-end suite (70 checks, 73 with AI), a Monte-Carlo evaluation (`tools/simulate.py`), an AI-reader evaluation (`tools/ai_eval.py`) and a 127.0.0.1-only proxy for the Adaption API (`tools/ai_server.py`).

### Challenges we ran into
Making “correct” the wrong unit and rebuilding the quiz around the warrant; making the confounding lab actually drop the correlation to ≈0 (partial correlation instead of hot/mild groups); rebuilding the survivorship lab as Wald’s planes because the first “80% of survivors” version didn’t reproduce the illusion; keeping the model honest (we report that answer-only adaptive selection is *worse* than random at 4 items); adding AI without leaking a key or requiring it; keeping the arithmetic and the prose right in two languages.

### Accomplishments that we’re proud of
A genuinely working diagnostic in four dependency-free JS files; 70 automated checks passing; an evaluation that isolates the value of the “why” step (12 items: 87% exact profile recovery with adaptive answer+warrant, 67% random order, 30% answer-only; stopping rule: mean 9.9 items, 97.5% per-trap accuracy, 98% precision on “confirmed gap” verdicts); labs with numbers that move; a real AI reader on free credits (≈0.074 credits of 1,500 free, no card), 33/33 on its evaluation with the in-product model.

### What we learned
The wrong reason is the curriculum. Uncertainty is teachable when you show it as a probability that moves with each answer. Selection effects land when the missing cases are literally hidden behind a slider. An honest limitations section changes the design (it forced a stopping rule). Good evaluation is as much about what you refuse to claim as about the numbers.

### What's next
Run the randomised pilot and re-estimate the likelihoods from real responses; grow the item bank and add expert item review; class import/export for teachers; more labs and a spaced two-week follow-up; accessibility and translation work.

### Built with
`javascript`, `html`, `css`, `canvas`, `svg`, `python`, `playwright`, `adaption`, `gemma-4-31b-it`

### Try it out links
- GitHub repository: `https://github.com/hwj030917-dev/undercurrent` *(to be created — this package has not been pushed)*
- Live prototype: `https://hwj030917-dev.github.io/undercurrent/` *(GitHub Pages, same repo)*
- Offline: open `index.html` · optional AI reader: `ADAPTION_API_KEY=… python3 tools/ai_server.py --port 8788`

### Additional information — AI use, credits, data

- **AI in building the project:** written with an AI coding assistant (Claude) in the loop; every scenario, explanation and text was reviewed and edited by the author. ConstructEd explicitly permits AI assistants and agents and states disclosure does not affect scoring.
- **AI in the product (optional):** free-text reason reader via Adaption API (`gemma-4-31b-it`, temperature 0), called only through the local proxy; off by default; offline cue matcher otherwise. API key from `ADAPTION_API_KEY`; not in the repository.
- **Free credits used:** Adaption 1,500 credits (hackathon sponsor grant) — 167 calls, 93,381 prompt + 67,307 completion tokens, ≈0.074 credits at Adaption’s published per-token rates (logged in `docs/ai_usage.jsonl`). No card, no payment method, no auto-recharge; no paid service used. Other free credits were reviewed and not used (Prelint reviews GitHub PRs; Tin works through GitHub repos; both would need a push).
- **Data:** no real student data. The class map is generated on the device from a seed. Scenario numbers are invented for clarity and arithmetically correct. Screenshots of the demo learner are labelled “simulated learner”.
- **Credits/references:** DINA model — Junker & Sijtsma (2001); traps — Tversky & Kahneman (1974), Kahneman & Tversky (1973), Eddy (1982), Gigerenzer et al. (2007), Greenland et al. (2016), Gelman & Loken (2014), Nisbett & Ross (1980); learning design — Deslauriers et al. (2019), Roediger & Karpicke (2006). Full list in the Method page and in `README.md`.
- **License:** MIT.

### Gallery images (upload in this order)
1. `docs/01-hero.png` — landing: the thesis and a sample output
2. `docs/03-why-step.png` — answer chosen, warrant step, live profile
3. `docs/04-right-answer-wrong-reason.png` — the signature feedback: right answer, wrong reason
4. `docs/05-report-map.png` — the reasoning map (6 trap cards, MAP profile)
5. `docs/06-report-audit.png` — how the questions were chosen (information gain, ΔH)
6. `docs/07-lab-rm.png` — counterexample lab: the worst 10 schools
7. `docs/08-lab-cv.png` — counterexample lab: ice cream, swimming and temperature
8. `docs/08-lab-sb.png` — counterexample lab: Wald’s returning planes
9. `docs/08-lab-pv.png` — counterexample lab: twenty coin flips called “studies”
10. `docs/08-lab-dr.png` — counterexample lab: two cities, counts and rates
11. `docs/09-transfer-repaired.png` — transfer check: repaired
12. `docs/10-class-map.png` — teacher view: class map
13. `docs/11-method.png` — method, evaluation, disclosure
14. `docs/12-korean.png` — Korean interface
15. `docs/14-mobile-quiz.png` — mobile width
16. `docs/15-ai-reader.png` — optional AI reason reader (Adaption)
17. `docs/eval-chart.png` — evaluation chart

---

## Condition check (ConstructEd 2026 official pages, checked 2026-12-27)

| condition | official source | for this entry |
|---|---|---|
| Deadline | Dec 28, 2026 11:45 pm CST (Dec 29, 2026 12:45 am EST) → **2026-12-29 14:45 KST** | Prepared 2026-12-27, ~20 h before deadline |
| Who can participate | Ages 13+, **students only**, companies/professional organizations excluded, all countries/territories excluding standard exceptions | University student, individual → eligible |
| Entry fee | none mentioned | free |
| In-person presentation / PT | none (judging Dec 29–31; public voting Dec 29–30 optional) | none needed |
| AI use | “Usage of AI assistants and coding agents … is permitted. Disclosure of AI use is encouraged, and any mentions of AI usage will not affect judge perception or scoring.” | disclosed |
| Required submission | **project write-up only** | this document |
| Optional items | public GitHub repository · publicly accessible prototype · demonstration video (no length limit) | repo + prototype ready locally (not pushed); video optional, not made |
| Prizes | $500 in cash: 1st $250 · 2nd $150 · 3rd $100 | — |
| Judging | Problem clarity & significance 30% · Creativity & originality 25% · Quality of solution/prototype 25% · Depth of evaluation & planning 20% | mapped in the table above |
