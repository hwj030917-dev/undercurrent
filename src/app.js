/* Undercurrent — application shell (screens, i18n, quiz flow, report, class map, method).
 * Depends on content.js, engine.js (UCEngine) and labs.js (UCLabs).
 */
(function () {
  "use strict";

  var C = window.UC_CONTENT;
  var E = window.UCEngine;
  var app = document.getElementById("app");
  var topbar = document.getElementById("topbar");
  var foot = document.getElementById("foot");
  var toastEl = document.getElementById("toast");

  var STORE_KEY = "undercurrent.v1";

  // ------------------------------------------------------------------ strings
  var STR = {
    en: {
      langName: "한국어",
      navDiagnose: "Diagnose", navClass: "Class map", navMethod: "Method",
      kicker: "ConstructEd 2026 · a reasoning diagnostic",
      h1a: "The right answer hides", h1b: "the wrong reason.",
      lede: "Most quizzes stop at “correct”. Undercurrent asks why you chose it. A small Bayesian model reads your answer together with your warrant, finds the reasoning trap underneath — base-rate neglect, confounding, regression to the mean, survivorship bias, p-value misreading, rate neglect — and breaks it with a counterexample you control.",
      ctaStart: "Start the 8-minute check", ctaDemo: "See a simulated learner",
      fact1: "24 scenarios · 6 reasoning traps", fact2: "8–10 minutes", fact3: "No account · works offline", fact4: "English / 한국어",
      sampleTag: "Sample output", sampleBadge: "Right answer. Wrong warrant.",
      sampleQ: "“The test catches 90% of cases, so a positive result means a 90% chance.” — you picked the right option, but that is the trap talking.",
      sampleNote: "Sample output for a simulated learner, not a real person.",
      how1t: "1 · Answer", how1d: "A short scenario from public life — a screening test, a city budget, a school headline. Pick the option you would act on.",
      how2t: "2 · Warrant", how2d: "Now say why. Choose the reasoning closest to yours, or write it — an optional AI reader maps it. A right answer with a wrong warrant is evidence for the trap, not for mastery.",
      how3t: "3 · Repair", how3d: "The model shows which traps are still active and how sure it is. A counterexample lab lets you break each trap by hand; a fresh transfer scenario checks the repair.",
      trapsTitle: "The six traps it diagnoses",
      quizQuestion: "Question", quizOf: "of up to 12", quizUncertainty: "uncertainty", quizInfoGain: "info gain",
      yourAnswer: "Your answer", whyTitle: "Why?", whyHint: "Pick the reasoning closest to your own. Both your answer and your warrant are scored — that is the whole point.",
      ownSummary: "Or say it in your own words", ownPh: "Type your reasoning in a sentence…",
      ownBtnAI: "Read my reason · AI (Adaption)", ownBtnRubric: "Read my reason · offline matcher",
      tooShort: "Write a sentence first (at least 8 characters).", reading: "Reading your reason…",
      submit: "Submit answer", needBoth: "Pick an answer and a warrant.", next: "Next question", seeMap: "See my reasoning map",
      sidebarTitle: "Reasoning profile · live", sidebarSub: "P(trap is still active | your answers so far)",
      auditTitle: "Question audit", entropy: "uncertainty", bits: "bits",
      badgeCC: "Real understanding", badgeCW: "Right answer, wrong reason", badgeWC: "Wrong answer, right warrant — a slip", badgeWW: "Wrong on both counts",
      fbCorrect: "Correct answer", fbWarrant: "The warrant that holds",
      verdictGap: "Confirmed gap", verdictClear: "Cleared", verdictUnclear: "Unclear",
      probActive: "likely still active",
      reportKicker: "Diagnostic report", reportTitle: "Your reasoning map",
      reportSub: "What the evidence says about six traps. Each number is the model's belief that the trap is still active for you, given the questions you answered.",
      reportMap: "Most likely profile", reportConf: "confidence", reportNone: "no trap confirmed",
      reportActive: "of 6 traps still active",
      reportEvidenceTitle: "How the questions were chosen",
      reportEvidenceSub: "Expected information gain at the moment each question was picked (bits), and how much uncertainty your answer actually removed (ΔH).",
      colQ: "#", colTopic: "Scenario", colRes: "Your response", colGain: "Info gain", colDH: "ΔH",
      reportLab: "Open the counterexample lab", reportPrint: "Print / save report", reportAgain: "Start over",
      reportNote: "Undercurrent is a screening tool for learning — not a standardised exam, a grade, or a clinical diagnosis. Ten answers are evidence, not a verdict. If a trap is marked “unclear”, the questions did not settle it.",
      reportNext: "Next step", evidence: "evidence",
      labOpen: "Counterexample lab", labKicker: "Counterexample lab", backToMap: "← Back to map", toTransfer: "Next: transfer check",
      transferKicker: "Transfer check", transferTitle: "A fresh scenario, same trap",
      transferSub: "The lab changed the mechanism. This is a new context: if the trap is really gone, you should give the right answer and the right warrant here too.",
      transferBefore: "Before the lab", transferAfter: "After the lab",
      transferGood: "Repaired — right answer and right warrant in a new context.",
      transferBad: "Not yet — the trap still caught you here. Run the lab again, or try another scenario.",
      transferBack: "Back to my map",
      classKicker: "Teacher view · demo class", classTitle: "Class map",
      classSub: "Where a group carries the same trap. A simulated class of 36 learners — no real student data.",
      classStatN: "learners", classStatTraps: "confirmed traps per learner", classStatTop: "top priority", classStatSure: "learners with ≥1 confirmed gap",
      classBarsTitle: "Confirmed gap by trap", classHeatTitle: "Each learner (rows) × trap (columns)", heatSub: "cell = P(trap active)",
      classPriority: "Reteach next", classCo: "co-occurrence", classNew: "New simulated class",
      classNote: "Demo class generated on this device from seed {seed}: each learner has a hidden true profile, answers up to 10 adaptively chosen scenarios, and the same engine estimates their marginals. In a pilot, import real responses here.",
      methodKicker: "Method, evaluation & disclosure", methodTitle: "How Undercurrent works",
      methodLede: "Undercurrent is one HTML page and four JavaScript files. It runs offline, has no accounts, and makes no network requests — except the optional AI reason reader, which only runs when you start the tiny local proxy.",
      footerLeft: "Undercurrent · ConstructEd 2026 · MIT License · offline-first, no accounts",
      footerRight: "Built by Wonjun Hwang (황원준) · no runtime network calls",
      demoTag: "Simulated learner", resetDone: "Session cleared.", aiOn: "AI reader connected", aiOff: "Offline mode — cue matcher",
      catLabels: {
        CC: "right answer · right warrant", CW: "right answer · wrong warrant", WC: "wrong answer · right warrant", WW: "wrong answer · wrong warrant"
      },
      evidFmt: "{a}/{n} answers · {w}/{n} warrants",
      uncertainMsg: "The model could not settle this trap from the questions you answered.",
      aiEscalation: "The AI reader is optional. Without it, the offline cue matcher compares your sentence with the three warrants by keyword overlap."
    },
    ko: {
      langName: "English",
      navDiagnose: "진단하기", navClass: "학급 지도", navMethod: "방법론",
      kicker: "ConstructEd 2026 · 증거를 읽는 추론 진단",
      h1a: "정답은", h1b: "틀린 이유를 숨긴다.",
      lede: "대부분의 퀴즈는 '정답'에서 멈춥니다. 언더커런트는 왜 그렇게 골랐는지 묻습니다. 작은 베이즈 모델이 답과 그 근거(이유)를 함께 읽어 밑에 깔린 추론 함정 — 기저율 무시, 교란, 평균으로의 회귀, 생존 편향, p값 오해, 분모 무시 — 을 찾아내고, 직접 조작하는 반례 실험으로 깨뜨립니다.",
      ctaStart: "8분 진단 시작하기", ctaDemo: "시뮬레이션 학습자 보기",
      fact1: "24개 시나리오 · 6개 추론 함정", fact2: "8~10분", fact3: "가입 없음 · 오프라인 실행", fact4: "English / 한국어",
      sampleTag: "샘플 결과", sampleBadge: "정답, 그러나 틀린 이유",
      sampleQ: "'검사가 환자의 90%를 잡아내니 양성이면 90% 확률이다.' — 답은 맞혔지만, 말하는 것은 함정 쪽입니다.",
      sampleNote: "시뮬레이션 학습자의 샘플 결과이며 실제 사람의 기록이 아닙니다.",
      how1t: "1 · 답하기", how1d: "공공생활의 짧은 장면 — 선별검사, 도시 예산, 학교를 둘러싼 숫자. 당신이 실제로 행동에 옮길 선택지를 고릅니다.",
      how2t: "2 · 이유 말하기", how2d: "이제 왜인지 말합니다. 내 생각에 가까운 이유를 고르거나 직접 씁니다(선택형 AI 판독기). 정답이어도 이유가 틀리면 그것은 이해가 아니라 함정의 증거입니다.",
      how3t: "3 · 고치기", how3d: "모델은 어떤 함정이 아직 남았는지, 얼마나 확신하는지 보여줍니다. 반례 실험실에서 함정을 손으로 깨고, 새 장면의 전이 확인 문제로 고쳐졌는지 검사합니다.",
      trapsTitle: "진단하는 여섯 가지 함정",
      quizQuestion: "문제", quizOf: "/ 최대 12", quizUncertainty: "불확실성", quizInfoGain: "정보 이득",
      yourAnswer: "당신의 답", whyTitle: "왜 그렇게 생각했나요?", whyHint: "내 생각에 가장 가까운 이유를 고르세요. 답과 이유를 모두 채점합니다 — 그게 이 도구의 전부입니다.",
      ownSummary: "또는 내 말로 직접 설명하기", ownPh: "이유를 한 문장으로 적어 보세요…",
      ownBtnAI: "내 이유 판독 · AI (Adaption)", ownBtnRubric: "내 이유 판독 · 오프라인 대조",
      tooShort: "먼저 한 문장으로 적어 주세요(8자 이상).", reading: "이유를 읽는 중…",
      submit: "답 제출", needBoth: "답과 이유를 모두 골라 주세요.", next: "다음 문제", seeMap: "추론 지도 보기",
      sidebarTitle: "추론 프로필 · 실시간", sidebarSub: "P(함정이 아직 활성 | 지금까지의 답)",
      auditTitle: "문제 선택 기록", entropy: "불확실성", bits: "비트",
      badgeCC: "진짜 이해", badgeCW: "정답, 그러나 틀린 이유", badgeWC: "오답이지만 이유는 맞음 — 실수", badgeWW: "둘 다 틀림",
      fbCorrect: "정답", fbWarrant: "맞는 근거",
      verdictGap: "확정된 결손", verdictClear: "정리됨", verdictUnclear: "불확실",
      probActive: "아직 활성일 확률",
      reportKicker: "진단 리포트", reportTitle: "당신의 추론 지도",
      reportSub: "여섯 가지 함정에 대해 증거가 말하는 바. 각 숫자는 지금까지의 답을 바탕으로 '그 함정이 아직 활성일 가능성'에 대한 모델의 믿음입니다.",
      reportMap: "가장 가능성 큰 프로필", reportConf: "신뢰도", reportNone: "확정된 함정 없음",
      reportActive: "/ 6개 함정 활성",
      reportEvidenceTitle: "문제는 어떻게 골라졌나",
      reportEvidenceSub: "각 문제를 고를 때의 기대 정보 이득(비트)과, 그 답이 실제로 줄인 불확실성(ΔH)입니다.",
      colQ: "순서", colTopic: "시나리오", colRes: "당신의 응답", colGain: "정보 이득", colDH: "ΔH",
      reportLab: "반례 실험실 열기", reportPrint: "리포트 인쇄 / 저장", reportAgain: "처음부터 다시",
      reportNote: "언더커런트는 학습을 위한 선별 도구이며 표준화 시험, 성적, 임상 진단이 아닙니다. 열 개의 답은 증거이지 판결이 아닙니다. '불확실'로 표시된 함정은 질문이 결정짓지 못한 것입니다.",
      reportNext: "다음 단계", evidence: "증거",
      labOpen: "반례 실험실", labKicker: "반례 실험실", backToMap: "← 지도로 돌아가기", toTransfer: "다음: 전이 확인",
      transferKicker: "전이 확인", transferTitle: "새 장면, 같은 함정",
      transferSub: "실험실에서 메커니즘을 바꿨습니다. 이번에는 새로운 맥락입니다. 함정이 정말 사라졌다면 여기서도 정답과 올바른 이유를 골라야 합니다.",
      transferBefore: "실험 전", transferAfter: "실험 후",
      transferGood: "고쳐졌습니다 — 새 맥락에서 정답과 올바른 이유를 모두 골랐습니다.",
      transferBad: "아직입니다 — 여기서도 함정에 걸렸습니다. 실험실을 다시 해 보거나 다른 장면으로 넘어가세요.",
      transferBack: "지도로 돌아가기",
      classKicker: "교사용 화면 · 데모 학급", classTitle: "학급 지도",
      classSub: "한 집단이 같은 함정을 어디에 많이 갖고 있는지. 36명 시뮬레이션 학급 — 실제 학생 자료가 아닙니다.",
      classStatN: "명의 학습자", classStatTraps: "1인당 확정 결손", classStatTop: "최우선 재교육", classStatSure: "확정 결손이 1개 이상인 학습자",
      classBarsTitle: "함정별 확정 결손", classHeatTitle: "학습자(행) × 함정(열)", heatSub: "칸 = P(함정 활성)",
      classPriority: "다음에 다시 가르칠 것", classCo: "동시 출현", classNew: "새 시뮬레이션 학급",
      classNote: "시드 {seed}로 이 기기에서 만든 데모 학급입니다. 학습자마다 숨은 실제 프로필이 있고, 적응적으로 고른 문제에 최대 10개 답하며, 같은 엔진이 주변확률을 추정합니다. 파일럿에서는 실제 응답을 여기에 불러오면 됩니다.",
      methodKicker: "방법론 · 평가 · 고지", methodTitle: "언더커런트는 어떻게 작동하나",
      methodLede: "언더커런트는 HTML 한 장과 JavaScript 파일 네 개입니다. 계정이 없고 네트워크 요청도 하지 않으며, 선택형 AI 이유 판독기를 켤 때만 작은 로컬 프록시가 동작합니다.",
      footerLeft: "Undercurrent · ConstructEd 2026 · MIT License · 오프라인 우선, 계정 없음",
      footerRight: "만든 사람 황원준 (Wonjun Hwang) · 실행 중 네트워크 호출 없음",
      demoTag: "시뮬레이션 학습자", resetDone: "세션을 지웠습니다.", aiOn: "AI 판독기 연결됨", aiOff: "오프라인 모드 — 대조 매처",
      catLabels: {
        CC: "정답 · 맞는 이유", CW: "정답 · 틀린 이유", WC: "오답 · 맞는 이유", WW: "오답 · 틀린 이유"
      },
      evidFmt: "답 {a}/{n} · 이유 {w}/{n}",
      uncertainMsg: "지금까지의 답만으로는 이 함정을 결정짓지 못했습니다.",
      aiEscalation: "AI 판독기는 선택 사항입니다. 없이도 오프라인 대조 매처가 문장을 세 가지 이유와 키워드 겹침으로 비교합니다."
    }
  };

  function T() { return STR[state.lang]; }
  function TA(code) {
    var base = C.attrs[code], loc = base[state.lang], out = {}, k;
    for (k in loc) out[k] = loc[k];
    out.code = code; out.color = base.color;
    return out;
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (m) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[m]; });
  }
  function byId(id) { for (var i = 0; i < C.items.length; i++) if (C.items[i].id === id) return C.items[i]; return null; }
  function pct(p) { return Math.round(p * 100); }
  function toast(msg) {
    toastEl.textContent = msg; toastEl.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(function () { toastEl.hidden = true; }, 2200);
  }
  function fmtBits(x) { return (Math.round(x * 100) / 100).toFixed(2); }

  // -------------------------------------------------------------------- state
  function freshState() {
    return {
      lang: "en", screen: "intro",
      asked: [],
      post: Array.from(E.priorPost()),
      current: null,
      labAttr: null,
      transfer: null,
      classSeed: 20261227,
      demo: false,
      ai: { connected: false, model: null }
    };
  }
  var state = freshState();

  function persist() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        lang: state.lang, screen: state.screen, asked: state.asked, post: Array.from(state.post),
        current: state.current, labAttr: state.labAttr, transfer: state.transfer,
        classSeed: state.classSeed, demo: state.demo
      }));
    } catch (e) { /* private mode or file:// blocks storage — the app still works */ }
  }
  function restore() {
    try {
      var raw = localStorage.getItem(STORE_KEY); if (!raw) return false;
      var s = JSON.parse(raw);
      if (!s || !s.post || s.post.length !== E.N_PROFILES) return false;
      state.lang = s.lang === "ko" ? "ko" : "en";
      state.asked = Array.isArray(s.asked) ? s.asked : [];
      state.post = Float64Array.from(s.post);
      state.current = s.current || null;
      state.labAttr = s.labAttr || null;
      state.transfer = s.transfer || null;
      state.classSeed = s.classSeed || 20261227;
      state.demo = !!s.demo;
      state.screen = ["intro", "quiz", "report", "lab", "transfer", "classmap", "method"].indexOf(s.screen) >= 0 ? s.screen : "intro";
      if (state.screen === "quiz" && !state.current) state.screen = "report";
      if (state.screen === "lab" && !state.labAttr) state.screen = "report";
      if (state.screen === "transfer" && !state.transfer) state.screen = "report";
      return true;
    } catch (e) { return false; }
  }

  // ------------------------------------------------------------------ chrome
  function renderChrome() {
    var t = T();
    var on = function (s) { return state.screen === s || (s === "quiz" && state.screen === "quiz") || (s === "report" && state.screen === "report") ? "is-on" : ""; };
    topbar.innerHTML =
      '<button class="brand" data-nav="intro" aria-label="Undercurrent home">' +
        '<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#14202c"/><path d="M6 12c3-3 5 3 8 0s5-3 8 0M6 19c3-3 5 3 8 0s5-3 8 0" fill="none" stroke="#e9b46b" stroke-width="2.2" stroke-linecap="round"/><circle cx="16" cy="7" r="1.8" fill="#1c7f86"/></svg>' +
        '<span class="brand-name">Undercurrent</span>' +
      '</button>' +
      '<nav class="nav" aria-label="Primary">' +
        '<button data-nav="quiz" class="' + on("quiz") + '">' + t.navDiagnose + '</button>' +
        '<button data-nav="classmap" class="' + on("classmap") + '">' + t.navClass + '</button>' +
        '<button data-nav="method" class="' + on("method") + '">' + t.navMethod + '</button>' +
      '</nav>' +
      '<button class="lang-btn" id="lang-btn" aria-label="Switch language">' + t.langName + '</button>';
    foot.innerHTML = '<span>' + esc(t.footerLeft) + '</span><span>' + esc(t.footerRight) + '</span>';
  }

  // ------------------------------------------------------------------- intro
  var SAMPLE = [
    { code: "BR", p: 0.92 }, { code: "CV", p: 0.08 }, { code: "RM", p: 0.71 },
    { code: "SB", p: 0.12 }, { code: "PV", p: 0.88 }, { code: "DR", p: 0.15 }
  ];

  function renderIntro() {
    var t = T();
    var bars = SAMPLE.map(function (s) {
      var a = TA(s.code);
      var label = state.lang === "en" ? a.name.split(" ")[0] : a.name;
      return '<div class="sbar"><b title="' + esc(a.name) + '">' + esc(label) + '</b>' +
        '<span class="track"><i style="width:' + pct(s.p) + '%;background:' + a.color + '"></i></span>' +
        '<span class="pct">' + pct(s.p) + '%</span></div>';
    }).join("");
    var chips = C.attrOrder.map(function (code) {
      var a = TA(code);
      return '<span class="trap-chip"><i style="background:' + a.color + '"></i>' + esc(a.name) + '</span>';
    }).join("");
    app.innerHTML =
      '<section class="screen intro">' +
        '<div class="hero">' +
          '<div class="hero-copy">' +
            '<p class="kicker">' + esc(t.kicker) + '</p>' +
            '<h1 class="display">' + esc(t.h1a) + '<br><em>' + esc(t.h1b) + '</em></h1>' +
            '<p class="lede">' + esc(t.lede) + '</p>' +
            '<div class="cta-row">' +
              '<button class="btn" id="start-btn">' + esc(t.ctaStart) + ' →</button>' +
              '<button class="btn btn-ghost" id="demo-btn">' + esc(t.ctaDemo) + '</button>' +
            '</div>' +
            '<ul class="facts"><li>' + esc(t.fact1) + '</li><li>' + esc(t.fact2) + '</li><li>' + esc(t.fact3) + '</li><li>' + esc(t.fact4) + '</li></ul>' +
          '</div>' +
          '<aside class="sample-card" aria-label="' + esc(t.sampleTag) + '">' +
            '<div class="sample-top"><span class="sample-tag">' + esc(t.sampleTag) + '</span><span class="badge-cw">⚠ ' + esc(t.sampleBadge) + '</span></div>' +
            '<p class="sample-q">' + esc(t.sampleQ) + '</p>' +
            '<div class="sample-bars">' + bars + '</div>' +
            '<p class="sample-note">' + esc(t.sampleNote) + '</p>' +
          '</aside>' +
        '</div>' +
        '<div class="how">' +
          '<article class="how-card"><div class="how-num">01</div><h3>' + esc(t.how1t) + '</h3><p>' + esc(t.how1d) + '</p></article>' +
          '<article class="how-card"><div class="how-num">02</div><h3>' + esc(t.how2t) + '</h3><p>' + esc(t.how2d) + '</p></article>' +
          '<article class="how-card"><div class="how-num">03</div><h3>' + esc(t.how3t) + '</h3><p>' + esc(t.how3d) + '</p></article>' +
        '</div>' +
        '<div class="traps"><h3>' + esc(t.trapsTitle) + '</h3><div class="trap-chips">' + chips + '</div></div>' +
      '</section>';
    document.getElementById("start-btn").addEventListener("click", startQuiz);
    document.getElementById("demo-btn").addEventListener("click", runDemoLearner);
  }

  // -------------------------------------------------------------------- demo
  function runDemoLearner() {
    // deterministic simulated learner: BR, RM and PV are active; the rest are clear
    var truth = { BR: 1, CV: 0, RM: 1, SB: 0, PV: 1, DR: 0 };
    var rand = E.rng(20261227);
    var post = E.priorPost();
    var asked = [], askedMap = {};
    for (var step = 0; step < E.MAX_ITEMS; step++) {
      if (E.shouldStop(post, step)) break;
      var pick = E.chooseNext(post, C.items, askedMap, "full");
      if (!pick) break;
      var item = pick.item, c = item[state.lang];
      var cat = E.sampleCategory(truth[item.attr] === 1, rand, "full");
      var oi, ri;
      if (cat === "CC") { oi = c.correct; ri = c.rcorrect; }
      else if (cat === "CW") { oi = c.correct; ri = firstWrong(c.rcorrect, 3); }
      else if (cat === "WC") { oi = firstWrong(c.correct, 4); ri = c.rcorrect; }
      else { oi = firstWrong(c.correct, 4); ri = firstWrong(c.rcorrect, 3); }
      var hB = E.entropy(post);
      post = E.update(post, item.attr, cat, "full");
      var hA = E.entropy(post);
      asked.push({ id: item.id, attr: item.attr, cat: cat, optIdx: oi, reasonIdx: ri, gain: pick.gain, hBefore: hB, hAfter: hA });
      askedMap[item.id] = true;
    }
    state.post = post; state.asked = asked; state.current = null; state.demo = true; state.screen = "report";
    persist(); render();
  }
  function firstWrong(correctIdx, n) { return correctIdx === 0 ? 1 : 0; }

  // -------------------------------------------------------------------- quiz
  function startQuiz() {
    state.asked = []; state.post = E.priorPost(); state.current = null; state.transfer = null; state.demo = false;
    nextQuestion();
  }

  function nextQuestion() {
    var askedMap = {}; state.asked.forEach(function (a) { askedMap[a.id] = true; });
    if (E.shouldStop(state.post, state.asked.length)) { state.screen = "report"; state.current = null; persist(); render(); return; }
    var pick = E.chooseNext(state.post, C.items, askedMap, "full");
    if (!pick) { state.screen = "report"; state.current = null; persist(); render(); return; }
    state.current = { id: pick.item.id, gain: pick.gain, optIdx: null, reasonIdx: null, submitted: false, cat: null, hBefore: E.entropy(state.post), hAfter: null, ownText: "", aiNote: null };
    state.screen = "quiz"; persist(); render();
  }

  function currentItem() { return byId(state.current.id); }

  function submitAnswer() {
    var cur = state.current; if (!cur || cur.submitted) return;
    if (cur.optIdx == null || cur.reasonIdx == null) { toast(T().needBoth); return; }
    var item = currentItem(), c = item[state.lang];
    cur.cat = E.category(cur.optIdx === c.correct, cur.reasonIdx === c.rcorrect);
    cur.hBefore = E.entropy(state.post);
    state.post = E.update(state.post, item.attr, cur.cat, "full");
    cur.hAfter = E.entropy(state.post);
    cur.submitted = true;
    state.asked.push({ id: item.id, attr: item.attr, cat: cur.cat, optIdx: cur.optIdx, reasonIdx: cur.reasonIdx, gain: cur.gain, hBefore: cur.hBefore, hAfter: cur.hAfter });
    persist(); render();
  }

  function profileSideHTML() {
    var t = T();
    var m = E.marginals(state.post);
    var rows = C.attrOrder.map(function (code, i) {
      var a = TA(code);
      var p = pct(m[i]);
      return '<div class="prow"><span class="prow-name">' + esc(a.name) + '</span><span class="prow-pct" style="color:' + a.color + '">' + p + '%</span>' +
        '<span class="prow-bar"><i style="width:' + p + '%;background:' + a.color + '"></i></span></div>';
    }).join("");
    var audit = state.asked.slice(-4).map(function (a) {
      var item = byId(a.id);
      return '<li><span>' + esc(item.topic[state.lang]) + '</span><span class="g">+' + fmtBits(a.gain) + ' bits</span></li>';
    }).join("");
    return '<aside class="quiz-side no-print">' +
      '<div class="side-card"><p class="side-title">' + esc(t.sidebarTitle) + '</p><p class="side-sub">' + esc(t.sidebarSub) + '</p>' + rows +
        '<div class="side-meta"><span>' + esc(t.entropy) + '</span><span>' + fmtBits(E.marginalEntropy(state.post)) + ' ' + esc(t.bits) + '</span></div></div>' +
      (audit ? '<div class="side-card"><p class="side-title">' + esc(t.auditTitle) + '</p><ul class="audit-mini">' + audit + '</ul></div>' : '') +
      '</aside>';
  }

  function questionCardHTML(item, cur, opts) {
    var t = T(), c = item[state.lang], a = TA(item.attr);
    var dis = cur.submitted ? " disabled" : "";
    var optHTML = c.opts.map(function (o, i) {
      var cls = "opt";
      if (cur.submitted) {
        if (i === c.correct) cls += " is-right";
        else if (i === cur.optIdx) cls += " is-wrong";
      } else if (i === cur.optIdx) cls += " is-sel";
      return '<button type="button" class="' + cls + '" data-opt="' + i + '" role="radio" aria-checked="' + (cur.optIdx === i) + '"' + dis + '><span class="opt-key">' + "ABCD"[i] + '</span><span>' + esc(o) + '</span></button>';
    }).join("");
    return '<article class="q-card">' +
        '<div class="q-topic"><i style="background:' + a.color + '"></i>' + esc(item.topic[state.lang]) + '</div>' +
        '<p class="q-stem">' + esc(c.stem) + '</p>' +
        '<p class="q-ask">' + esc(c.q) + '</p>' +
        '<div class="opts" role="radiogroup" aria-label="' + esc(t.yourAnswer) + '">' + optHTML + '</div>' +
      '</article>' +
      (cur.optIdx == null ? '' : reasonCardHTML(item, cur));
  }

  function reasonCardHTML(item, cur) {
    var t = T(), c = item[state.lang];
    var dis = cur.submitted ? " disabled" : "";
    var rHTML = c.reasons.map(function (r, i) {
      var cls = "reason-opt";
      if (cur.submitted) {
        if (i === c.rcorrect) cls += " is-right";
        else if (i === cur.reasonIdx) cls += " is-wrong";
      } else if (i === cur.reasonIdx) cls += " is-sel";
      return '<button type="button" class="' + cls + '" data-reason="' + i + '" role="radio" aria-checked="' + (cur.reasonIdx === i) + '"' + dis + '><span class="reason-key">' + (i + 1) + '</span><span>' + esc(r) + '</span></button>';
    }).join("");
    var note = "";
    if (cur.aiNote) {
      var n = cur.aiNote;
      var matched = n.matched != null && n.matched >= 0 ? ("ABC"[n.matched] ? " → reason " + "ABC"[n.matched] : "") : "";
      if (n.source === "ai") {
        note = '<p class="ai-note is-ai" role="status"><b>AI reader</b> (' + esc(n.model || "Adaption") + ')' + esc(matched) +
          ' · confidence ' + Math.round((n.confidence || 0) * 100) + '%' + (n.why_short ? ' — ' + esc(n.why_short) : '') + '</p>';
      } else {
        note = '<p class="ai-note" role="status"><b>Offline cue matcher</b>' + esc(matched) +
          ' · confidence ' + Math.round((n.confidence || 0) * 100) + '%' + (n.cues && n.cues.length ? ' — shared cues: ' + esc(n.cues.slice(0, 3).join(", ")) : '') + '</p>';
      }
    }
    return '<div class="reason-card">' +
        '<div class="reason-head"><h3>' + esc(t.whyTitle) + '</h3></div>' +
        '<p class="reason-hint">' + esc(t.whyHint) + '</p>' +
        '<div class="reason-opts" role="radiogroup" aria-label="' + esc(t.whyTitle) + '">' + rHTML + '</div>' +
        (cur.submitted ? '' :
          '<details class="own"' + (cur.ownText ? ' open' : '') + '><summary>' + esc(t.ownSummary) + '</summary>' +
            '<textarea id="own-text" placeholder="' + esc(t.ownPh) + '">' + esc(cur.ownText || '') + '</textarea>' +
            '<div class="own-row"><button type="button" class="btn btn-ghost btn-sm" id="own-read">' + esc(state.ai.connected ? t.ownBtnAI : t.ownBtnRubric) + '</button>' +
            '<span class="ai-note" id="own-result" role="status"></span></div>' + note +
          '</details>') +
        (cur.submitted && note && cur.ownText ? note : '') +
      '</div>';
  }

  function badgeFor(cat) {
    var t = T();
    if (cat === "CC") return { cls: "pill-green", icon: "✓", title: t.badgeCC };
    if (cat === "CW") return { cls: "pill-coral", icon: "⚠", title: t.badgeCW };
    if (cat === "WC") return { cls: "pill", icon: "~", title: t.badgeWC };
    return { cls: "pill-coral", icon: "✗", title: t.badgeWW };
  }

  function feedbackHTML(item, cur, isTransfer) {
    var t = T(), c = item[state.lang];
    var b = badgeFor(cur.cat);
    var willStop = isTransfer ? true : E.shouldStop(state.post, state.asked.length);
    var nextLabel = willStop ? t.seeMap : t.next;
    return '<div class="feedback is-' + cur.cat.toLowerCase() + '">' +
        '<div class="fb-head"><span class="pill ' + b.cls.replace("pill ", "") + '">' + b.icon + ' ' + esc(b.title) + '</span>' +
        '<h3 class="fb-title">' + esc(t.fbCorrect) + ': ' + "ABCD"[c.correct] + '</h3></div>' +
        '<p class="fb-why">' + esc(c.why) + '</p>' +
        '<div class="fb-warrant"><b>' + esc(t.fbWarrant) + '</b>' + esc(c.reasons[c.rcorrect]) + '</div>' +
        (isTransfer ? '' :
          '<div class="quiz-actions no-print"><button class="btn" id="next-btn">' + esc(nextLabel) + ' →</button></div>') +
      '</div>';
  }

  function renderQuiz() {
    var t = T(); var cur = state.current; var item = currentItem(); var c = item[state.lang];
    if (!cur || !item) { state.screen = "intro"; render(); return; }
    var H = E.marginalEntropy(state.post);
    var top =
      '<div class="quiz-top">' +
        '<span class="pill pill-ghost">' + esc(t.quizQuestion) + ' ' + (state.asked.length + 1) + ' ' + esc(t.quizOf) + '</span>' +
        '<span class="pill">' + esc(t.quizUncertainty) + ' ' + fmtBits(H) + ' ' + esc(t.bits) + '</span>' +
        '<span class="pill pill-accent">' + esc(t.quizInfoGain) + ' +' + fmtBits(cur.gain) + ' ' + esc(t.bits) + '</span>' +
        (state.demo ? '<span class="pill pill-coral">' + esc(t.demoTag) + '</span>' : '') +
      '</div>';
    var actions = cur.submitted ? '' :
      '<div class="quiz-actions"><button class="btn" id="submit-btn"' + (cur.optIdx != null && cur.reasonIdx != null ? '' : ' disabled') + '>' + esc(t.submit) + ' →</button>' +
      '<span class="muted small">' + esc(t.needBoth) + '</span></div>';
    app.innerHTML = '<section class="screen quiz">' +
      '<div class="quiz-main">' + top + questionCardHTML(item, cur, {}) + actions +
        (cur.submitted ? feedbackHTML(item, cur, false) : '') + '</div>' +
      profileSideHTML() + '</section>';
    bindQuestion(state.current, "quiz");
  }

  // --------------------------------------------------------------- question events
  function bindQuestion(cur, mode) {
    var item = byId(cur.id), c = item[state.lang];
    app.querySelectorAll(".opt[data-opt]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (cur.submitted) return;
        cur.optIdx = Number(btn.getAttribute("data-opt"));
        persist(); render();
      });
    });
    app.querySelectorAll(".reason-opt[data-reason]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (cur.submitted) return;
        cur.reasonIdx = Number(btn.getAttribute("data-reason"));
        persist(); render();
      });
    });
    var own = document.getElementById("own-text");
    if (own) own.addEventListener("input", function () { cur.ownText = own.value; });
    var read = document.getElementById("own-read");
    if (read) read.addEventListener("click", function () { readOwn(mode === "quiz" ? state.current : state.transfer); });
    var submit = document.getElementById("submit-btn");
    if (submit) submit.addEventListener("click", function () { mode === "quiz" ? submitAnswer() : submitTransfer(); });
    var next = document.getElementById("next-btn");
    if (next) next.addEventListener("click", function () { nextQuestion(); });
  }

  // ------------------------------------------------------------------- AI reader
  function tokensOf(s) {
    var raw = String(s).toLowerCase().match(/[a-z][a-z']{2,}|[가-힣]{2,}/g) || [];
    return raw.map(function (w) { return w.length > 3 && /^[a-z]/.test(w) ? w.slice(0, 4) : w; });
  }
  function rubricRead(item, lang, text) {
    var c = item[lang];
    var tt = tokensOf(text);
    var scores = c.reasons.map(function (r) {
      var rt = tokensOf(r);
      var set = {}; rt.forEach(function (w) { set[w] = true; });
      var shared = {}, n = 0;
      tt.forEach(function (w) { if (set[w] && !shared[w]) { shared[w] = true; n++; } });
      return { n: n, cues: Object.keys(shared) };
    });
    var best = 0; for (var i = 1; i < scores.length; i++) if (scores[i].n > scores[best].n) best = i;
    var sorted = scores.map(function (s) { return s.n; }).sort(function (a, b) { return b - a; });
    if (sorted[0] === 0) return { matched: null, confidence: 0, cues: [], source: "rubric" };
    var margin = (sorted[0] - sorted[1]) / Math.max(1, sorted[0]);
    return { matched: best, confidence: Math.min(0.92, 0.5 + 0.4 * margin + 0.05 * Math.min(3, sorted[0])), cues: scores[best].cues, source: "rubric" };
  }

  function setOwnNote(html) {
    var el = document.getElementById("own-result"); if (el) el.innerHTML = html;
  }

  function readOwn(cur) {
    var item = byId(cur.id);
    var ta = document.getElementById("own-text");
    var text = (ta ? ta.value : (cur.ownText || "")).trim();
    cur.ownText = text;
    if (text.length < 8) { setOwnNote(esc(T().tooShort)); return; }
    setOwnNote(esc(T().reading));
    var finish = function (res) {
      cur.aiNote = res;
      if (res.matched != null && res.matched >= 0) cur.reasonIdx = res.matched;
      persist(); render();
    };
    if (state.ai.connected) {
      fetch("/api/read-reasoning", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item_id: cur.id, text: text, lang: state.lang, opt_idx: cur.optIdx })
      }).then(function (r) { if (!r.ok) throw new Error("bad status " + r.status); return r.json(); })
        .then(function (j) {
          if (!j || j.matched == null) throw new Error("no match");
          j.source = "ai"; j.model = j.model || state.ai.model;
          finish(j);
        }).catch(function () { finish(rubricRead(item, state.lang, text)); });
    } else {
      finish(rubricRead(item, state.lang, text));
    }
  }

  function checkAI() {
    fetch("/api/health", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (j && j.ok) {
          state.ai.connected = true; state.ai.model = j.model || "Adaption";
          if (state.screen === "quiz" || state.screen === "transfer") render();
        }
      }).catch(function () { /* static hosting: stays offline */ });
  }

  // ------------------------------------------------------------------ report
  function evidenceByAttr() {
    var ev = {};
    C.attrOrder.forEach(function (code) { ev[code] = { n: 0, ans: 0, war: 0 }; });
    state.asked.forEach(function (a) {
      var item = byId(a.id); if (!item) return;
      var e = ev[item.attr]; e.n++;
      if (a.cat === "CC" || a.cat === "CW") e.ans++;
      if (a.cat === "CC" || a.cat === "WC") e.war++;
    });
    return ev;
  }

  function topGap() {
    var m = E.marginals(state.post), best = -1, bi = 0;
    for (var i = 0; i < m.length; i++) if (m[i] > best) { best = m[i]; bi = i; }
    return { code: C.attrOrder[bi], p: best };
  }

  function renderReport() {
    var t = T();
    if (!state.asked.length) { state.screen = "intro"; render(); return; }
    var m = E.marginals(state.post);
    var mp = E.mapProfile(state.post);
    var ev = evidenceByAttr();
    var active = C.attrOrder.filter(function (code, i) { return m[i] >= 0.5; });
    var activeNames = active.map(function (code) { return TA(code).name; }).join(" · ");
    var mapLine = active.length
      ? '<span class="pill pill-coral">' + active.length + ' ' + esc(t.reportActive) + '</span><span class="pill">' + esc(t.reportConf) + ' ' + pct(mp.prob) + '%</span>'
      : '<span class="pill pill-green">' + esc(t.reportNone) + '</span><span class="pill">' + esc(t.reportConf) + ' ' + pct(mp.prob) + '%</span>';

    var cards = C.attrOrder.map(function (code, i) {
      var a = TA(code), p = m[i], v = E.verdict(p), e = ev[code];
      var chip = v === "gap" ? '<span class="pill pill-coral">' + esc(t.verdictGap) + '</span>' : v === "clear" ? '<span class="pill pill-green">' + esc(t.verdictClear) + '</span>' : '<span class="pill">' + esc(t.verdictUnclear) + '</span>';
      return '<article class="map-card' + (v === "gap" ? " is-gap" : "") + '" style="--c:' + a.color + ';border-left-color:' + a.color + '">' +
        '<div class="map-top"><h3 class="map-name">' + esc(a.name) + '</h3>' + chip + '</div>' +
        '<p class="map-short">' + esc(a.short) + '</p>' +
        '<div class="map-prob"><b>' + pct(p) + '%</b><span>' + esc(t.probActive) + '</span></div>' +
        '<div class="map-bar"><i style="width:' + pct(p) + '%;background:' + a.color + '"></i></div>' +
        '<p class="map-ev">' + esc(t.evidence) + ': ' + esc(t.evidFmt.replace("{a}", String(e.ans)).replace("{w}", String(e.war)).replace(/\{n\}/g, String(e.n))) + '</p>' +
        '<p class="map-def">' + esc(a.def) + '</p>' +
        '<div class="no-print"><button class="btn btn-ghost btn-sm" data-lab="' + code + '">' + esc(t.labOpen) + ' →</button></div>' +
      '</article>';
    }).join("");

    var rows = state.asked.map(function (a, i) {
      var item = byId(a.id);
      var lbl = (T().catLabels)[a.cat];
      return '<tr><td class="num">' + (i + 1) + '</td><td class="topic-cell">' + esc(item.topic[state.lang]) + ' <span class="muted small hide-sm">· ' + esc(TA(item.attr).name) + '</span></td>' +
        '<td><span class="cat-tag cat-' + a.cat + '">' + esc(lbl) + '</span></td>' +
        '<td class="num">+' + fmtBits(a.gain) + '</td><td class="num">' + fmtBits(Math.max(0, a.hBefore - a.hAfter)) + '</td></tr>';
    }).join("");

    var tg = topGap();
    var tgName = TA(tg.code).name;
    app.innerHTML = '<section class="screen report" id="report-root">' +
      '<div class="screen-head">' +
        '<p class="kicker">' + esc(t.reportKicker) + (state.demo ? ' · ' + esc(t.demoTag) : '') + '</p>' +
        '<h2 class="screen-title">' + esc(t.reportTitle) + '</h2>' +
        '<p class="lede">' + esc(t.reportSub) + '</p>' +
        '<p class="report-map-line"><span class="muted small">' + esc(t.reportMap) + (activeNames ? ' — ' + esc(activeNames) : '') + '</span>' + mapLine + '</p>' +
      '</div>' +
      '<div class="map-grid">' + cards + '</div>' +
      '<div class="next-row no-print">' +
        '<button class="btn btn-accent" data-lab="' + tg.code + '">' + esc(t.reportLab) + ': ' + esc(tgName) + ' →</button>' +
        '<button class="btn btn-ghost" id="print-btn">' + esc(t.reportPrint) + '</button>' +
        '<button class="btn btn-ghost" id="again-btn">' + esc(t.reportAgain) + '</button>' +
      '</div>' +
      '<h3 class="section-title">' + esc(t.reportEvidenceTitle) + '</h3>' +
      '<p class="section-sub">' + esc(t.reportEvidenceSub) + '</p>' +
      '<table class="audit"><thead><tr><th>' + esc(t.colQ) + '</th><th>' + esc(t.colTopic) + '</th><th>' + esc(t.colRes) + '</th><th class="num">' + esc(t.colGain) + '</th><th class="num">' + esc(t.colDH) + '</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="note-box">' + esc(t.reportNote) + '</div>' +
    '</section>';
    app.querySelectorAll("[data-lab]").forEach(function (b) {
      b.addEventListener("click", function () { openLab(b.getAttribute("data-lab")); });
    });
    document.getElementById("print-btn").addEventListener("click", function () { window.print(); });
    document.getElementById("again-btn").addEventListener("click", function () { startQuiz(); });
  }

  // --------------------------------------------------------------------- lab
  function openLab(code) {
    state.labAttr = code; state.screen = "lab"; persist(); render();
    window.scrollTo(0, 0);
  }

  function renderLab() {
    var t = T(), code = state.labAttr;
    if (!code) { state.screen = "report"; render(); return; }
    var L = C.labs[code][state.lang], a = TA(code);
    app.innerHTML = '<section class="screen">' +
      '<div class="lab-head"><div>' +
        '<p class="kicker">' + esc(t.labKicker) + ' · ' + esc(a.name) + '</p>' +
        '<h2 class="screen-title">' + esc(L.title) + '</h2>' +
        '<p class="lede">' + esc(L.lead) + '</p>' +
      '</div><div class="no-print"><button class="btn btn-ghost btn-sm" id="lab-back">' + esc(t.backToMap) + '</button></div></div>' +
      '<div id="lab-host"></div>' +
      '<div class="next-row no-print">' +
        '<button class="btn btn-accent" id="to-transfer">' + esc(t.toTransfer) + ' →</button>' +
        '<button class="btn btn-ghost" id="lab-back2">' + esc(t.backToMap) + '</button>' +
      '</div>' +
    '</section>';
    window.UCLabs.mount(code, document.getElementById("lab-host"), state.lang);
    document.getElementById("to-transfer").addEventListener("click", function () { openTransfer(code); });
    var back = function () { state.screen = "report"; persist(); render(); window.scrollTo(0, 0); };
    document.getElementById("lab-back").addEventListener("click", back);
    document.getElementById("lab-back2").addEventListener("click", back);
  }

  // ---------------------------------------------------------------- transfer
  function openTransfer(code) {
    var askedMap = {}; state.asked.forEach(function (a) { askedMap[a.id] = true; });
    var tid = C.transferId[code];
    var item = byId(tid);
    if (!item || askedMap[tid]) {
      var alt = null;
      C.items.forEach(function (it) { if (!alt && it.attr === code && !askedMap[it.id]) alt = it; });
      if (alt) item = alt;
    }
    state.transfer = { id: item.id, optIdx: null, reasonIdx: null, submitted: false, cat: null, ownText: "", aiNote: null };
    state.screen = "transfer"; persist(); render(); window.scrollTo(0, 0);
  }

  function submitTransfer() {
    var cur = state.transfer; if (!cur || cur.submitted) return;
    if (cur.optIdx == null || cur.reasonIdx == null) { toast(T().needBoth); return; }
    var item = byId(cur.id), c = item[state.lang];
    cur.cat = E.category(cur.optIdx === c.correct, cur.reasonIdx === c.rcorrect);
    cur.submitted = true; persist(); render();
  }

  function transferBeforeAfter(code) {
    var t = T();
    var ev = { n: 0, ans: 0, war: 0 };
    state.asked.forEach(function (a) {
      var it = byId(a.id); if (it && it.attr === code) { ev.n++; if (a.cat === "CC" || a.cat === "CW") ev.ans++; if (a.cat === "CC" || a.cat === "WC") ev.war++; }
    });
    var cur = state.transfer;
    var beforeLbl = t.transferBefore + ": " + t.evidFmt.replace("{a}", String(ev.ans)).replace("{w}", String(ev.war)).replace(/\{n\}/g, String(ev.n));
    var afterLbl = t.transferAfter + ": " + (t.catLabels)[cur.cat];
    return { beforeLbl: beforeLbl, afterLbl: afterLbl };
  }

  function renderTransfer() {
    var t = T(), cur = state.transfer; if (!cur) { state.screen = "report"; render(); return; }
    var item = byId(cur.id), code = item.attr, a = TA(code);
    var labels = transferBeforeAfter(code);
    var good = cur.cat === "CC";
    app.innerHTML = '<section class="screen transfer-wrap">' +
      '<p class="kicker">' + esc(t.transferKicker) + ' · ' + esc(a.name) + '</p>' +
      '<h2 class="screen-title">' + esc(t.transferTitle) + '</h2>' +
      '<p class="lede">' + esc(t.transferSub) + '</p>' +
      '<div style="margin-top:18px">' + questionCardHTML(item, cur, {}) + '</div>' +
      (cur.submitted ? '' : '<div class="quiz-actions"><button class="btn" id="submit-btn"' + (cur.optIdx != null && cur.reasonIdx != null ? '' : ' disabled') + '>' + esc(t.submit) + ' →</button></div>') +
      (cur.submitted ?
        feedbackHTML(item, cur, true) +
        '<div class="card" style="padding:18px 22px;margin-top:14px">' +
          '<p class="muted small" style="margin:0 0 4px">' + esc(labels.beforeLbl) + '</p>' +
          '<p class="small" style="margin:0 0 10px"><b>' + esc(labels.afterLbl) + '</b></p>' +
          '<p style="margin:0;font-weight:700;color:' + (good ? "var(--green)" : "var(--coral)") + '">' + esc(good ? t.transferGood : t.transferBad) + '</p>' +
        '</div>' : '') +
      '<div class="next-row no-print">' +
        '<button class="btn" id="transfer-back">' + esc(t.transferBack) + '</button>' +
        '<button class="btn btn-ghost" data-lab="' + code + '">' + esc(t.labOpen) + ' ↺</button>' +
      '</div>' +
    '</section>';
    bindQuestion(cur, "transfer");
    document.getElementById("transfer-back").addEventListener("click", function () { state.screen = "report"; persist(); render(); window.scrollTo(0, 0); });
    app.querySelectorAll("[data-lab]").forEach(function (b) { b.addEventListener("click", function () { openLab(b.getAttribute("data-lab")); }); });
  }

  // --------------------------------------------------------------- class map
  function simulateClass(seed, n) {
    var rand = E.rng(seed), out = [];
    for (var i = 0; i < n; i++) {
      var truth = [];
      for (var j = 0; j < E.K; j++) truth.push(rand() < E.PRIOR_ACTIVE ? 1 : 0);
      var post = E.priorPost(), asked = {}, count = 0;
      while (count < 10) {
        var pick = E.chooseNext(post, C.items, asked, "full"); if (!pick) break;
        var a = E.attrIndex(pick.item.attr);
        var cat = E.sampleCategory(truth[a] === 1, rand, "full");
        post = E.update(post, pick.item.attr, cat, "full");
        asked[pick.item.id] = true; count++;
      }
      out.push({ truth: truth, marg: Array.from(E.marginals(post)) });
    }
    return out;
  }

  function colorMix(hex, p) {
    // paper (#ede6d6) → attr colour
    var from = [237, 230, 214];
    var to = [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
    var c = from.map(function (f, i) { return Math.round(f + (to[i] - f) * p); });
    return "rgb(" + c.join(",") + ")";
  }

  function renderClassMap() {
    var t = T();
    var learners = simulateClass(state.classSeed, 36);
    var byAttr = C.attrOrder.map(function (code, j) {
      var gap = 0, clear = 0, sum = 0;
      learners.forEach(function (l) { var p = l.marg[j]; sum += p; if (p >= 0.75) gap++; else if (p <= 0.25) clear++; });
      return { code: code, gap: gap, clear: clear, mean: sum / learners.length };
    });
    var top = byAttr.slice().sort(function (a, b) { return b.gap - a.gap || b.mean - a.mean; })[0];
    var topJ = C.attrOrder.indexOf(top.code);
    var withTop = learners.filter(function (l) { return l.marg[topJ] >= 0.75; });
    var co = null;
    if (withTop.length) {
      var bestCo = -1, bestIdx = -1;
      C.attrOrder.forEach(function (_c, j) {
        if (j === topJ) return;
        var k = withTop.filter(function (l) { return l.marg[j] >= 0.75; }).length / withTop.length;
        if (k > bestCo) { bestCo = k; bestIdx = j; }
      });
      co = { j: bestIdx, share: bestCo };
    }
    var meanTraps = 0, withAny = 0;
    learners.forEach(function (l) {
      var g = l.marg.filter(function (p) { return p >= 0.75; }).length; meanTraps += g; if (g > 0) withAny++;
    });
    meanTraps /= learners.length;

    var bars = byAttr.map(function (b) {
      var a = TA(b.code);
      return '<div class="bar-row"><b>' + esc(a.name) + '</b><span class="track"><i style="width:' + (b.gap / 36 * 100) + '%;background:' + a.color + '"></i></span><span class="pct">' + b.gap + '/36</span></div>';
    }).join("");

    var heatRows = learners.map(function (l, idx) {
      var cells = C.attrOrder.map(function (code, j) {
        var p = l.marg[j];
        return '<td title="' + esc(TA(code).name) + ' ' + pct(p) + '%" style="background:' + colorMix(C.attrs[code].color, 0.12 + 0.88 * p) + '"></td>';
      }).join("");
      return '<tr><th class="rowh">' + String(idx + 1).padStart(2, "0") + '</th>' + cells + '</tr>';
    }).join("");
    var half = Math.ceil(learners.length / 2);
    var header = C.attrOrder.map(function (code) { return '<th title="' + esc(TA(code).name) + '">' + code + '</th>'; }).join("");
    var tableHTML = function (from, to) {
      return '<table class="heat" aria-label="' + esc(t.classHeatTitle) + '"><thead><tr><th></th>' + header + '</tr></thead><tbody>' +
        learners.slice(from, to).map(function (l, i) {
          var idx = from + i;
          var cells = C.attrOrder.map(function (code, j) {
            var p = l.marg[j];
            return '<td title="' + esc(TA(code).name) + ' ' + pct(p) + '%" style="background:' + colorMix(C.attrs[code].color, 0.12 + 0.88 * p) + '"></td>';
          }).join("");
          return '<tr><th class="rowh">' + String(idx + 1).padStart(2, "0") + '</th>' + cells + '</tr>';
        }).join("") + '</tbody></table>';
    };

    var coText = co ? (' · ' + esc(t.classCo) + ': ' + esc(TA(C.attrOrder[co.j]).name) + ' ' + Math.round(co.share * 100) + '%') : '';

    app.innerHTML = '<section class="screen">' +
      '<div class="screen-head">' +
        '<p class="kicker">' + esc(t.classKicker) + '</p>' +
        '<h2 class="screen-title">' + esc(t.classTitle) + '</h2>' +
        '<p class="lede">' + esc(t.classSub) + '</p>' +
      '</div>' +
      '<div class="class-stats">' +
        '<div class="class-stat"><b>36</b><span>' + esc(t.classStatN) + '</span></div>' +
        '<div class="class-stat"><b>' + meanTraps.toFixed(1) + '</b><span>' + esc(t.classStatTraps) + '</span></div>' +
        '<div class="class-stat"><b>' + esc(TA(top.code).name) + '</b><span>' + esc(t.classStatTop) + '</span></div>' +
        '<div class="class-stat"><b>' + withAny + ' / 36</b><span>' + esc(t.classStatSure) + '</span></div>' +
      '</div>' +
      '<div class="class-grid">' +
        '<div class="class-panel"><p class="side-title">' + esc(t.classBarsTitle) + '</p>' + bars +
          '<div class="priority"><b>' + esc(t.classPriority) + ' → ' + esc(TA(top.code).name) + '</b> — ' + top.gap + ' / 36 (' + Math.round(top.gap / 36 * 100) + '%)' + coText + '</div>' +
          '<div class="next-row"><button class="btn btn-ghost btn-sm" id="new-class">' + esc(t.classNew) + ' ↺</button></div>' +
        '</div>' +
        '<div class="class-panel"><p class="side-title">' + esc(t.classHeatTitle) + '</p><p class="side-sub">' + esc(t.heatSub) + '</p>' +
          '<div class="heat-scroll"><div>' + tableHTML(0, half) + '</div><div>' + tableHTML(half, learners.length) + '</div></div>' +
        '</div>' +
      '</div>' +
      '<div class="note-box">' + esc(t.classNote.replace("{seed}", String(state.classSeed))) + '</div>' +
    '</section>';
    document.getElementById("new-class").addEventListener("click", function () {
      state.classSeed = (state.classSeed * 1103515245 + 12345) % 2147483647;
      persist(); render();
    });
  }

  // ------------------------------------------------------------------ method
  function renderMethod() {
    var t = T();
    var ko = state.lang === "ko";
    var body = ko ? methodKO() : methodEN();
    app.innerHTML = '<section class="screen method">' +
      '<p class="kicker">' + esc(t.methodKicker) + '</p>' +
      '<h2 class="screen-title">' + esc(t.methodTitle) + '</h2>' +
      '<p class="lede">' + esc(t.methodLede) + '</p>' + body + '</section>';
  }

  function methodEN() {
    return '' +
      '<h3>1 · The educational problem</h3>' +
      '<p>Grades and completion go up while understanding does not. A learner can pick the right option for the wrong reason — “a 90%-accurate test means a 90% chance”, “scores rose after the programme so the programme worked” — and a score of 10/10 hides it completely. Feedback that only says “correct” trains the answer, not the reasoning, and the same trap reappears in a new context: a news story about a screening programme, a city budget, a school’s league table.</p>' +
      '<p>Undercurrent is built for the layer below the answer. It treats a wrong warrant as a <em>diagnostic clue</em> and a right answer with a wrong warrant as the most important response of all.</p>' +
      '<h3>2 · How a session works</h3>' +
      '<ol>' +
        '<li><strong>24 scenarios, 6 traps.</strong> Each scenario comes from public life in Korean and English: a screening test, welfare-fraud tips, a hiring screener, parks and health, CCTV at crash hotspots, a lowest-scoring-schools programme, Wald’s returning planes, p-values, theft counts in two cities. Each trap (base-rate neglect BR, confounding CV, regression to the mean RM, survivorship bias SB, significance misreading PV, rate/denominator neglect DR) has 4 scenarios.</li>' +
        '<li><strong>Answer + warrant.</strong> After picking an option the learner says <em>why</em>: one of three warrants (one sound, two expressing the trap), or a sentence in their own words read by the optional AI reader or the offline cue matcher. A response falls into one of four categories: CC (right answer, right warrant), CW (right answer, wrong warrant), WC (wrong answer, right warrant — a slip), WW (both wrong).</li>' +
        '<li><strong>Bayesian update over 64 profiles.</strong> Each learner has one of 2⁶ profiles (which traps are still active). We start from independent priors, P(trap active) = 0.30. For the item’s trap the four categories have the likelihoods below (a DINA-style noisy model):</li>' +
      '</ol>' +
      '<table class="model-table"><thead><tr><th>response</th><th>trap active</th><th>trap mastered</th></tr></thead><tbody>' +
        '<tr><td>CC · right answer + right warrant</td><td>0.04</td><td>0.78</td></tr>' +
        '<tr><td>CW · right answer + wrong warrant</td><td>0.14</td><td>0.12</td></tr>' +
        '<tr><td>WC · wrong answer + right warrant</td><td>0.04</td><td>0.05</td></tr>' +
        '<tr><td>WW · wrong answer + wrong warrant</td><td>0.78</td><td>0.05</td></tr>' +
      '</tbody></table>' +
      '<p>Notice the asymmetry: CW is <em>more</em> likely when the trap is active (0.14 vs 0.12). That single line is the project’s thesis in arithmetic — “right answer, wrong reason” counts as evidence for the trap.</p>' +
      '<ol start="4"><li><strong>Adaptive choice by expected information gain.</strong> For every unasked scenario the engine computes the exact expected reduction in the entropy of the 64-profile posterior: EI = H(post) − Σᵣ P(r)·H(post|r). It asks the scenario with the largest EI, shows the number to the learner (“info gain +0.49 bits”), and records it in an audit trail.</li>' +
      '<li><strong>Stopping rule.</strong> At least 6 and at most 12 scenarios; it stops early once the sum of the six marginal entropies falls to ≤ 0.90 bits (each trap is then settled to roughly 80% one way or the other).</li>' +
      '<li><strong>Repair.</strong> For the highest-probability trap it opens a counterexample lab — a prediction, then a simulation the learner manipulates (prevalence, a confounder, noise, the share of the fallen shown, the number of tests, the denominator) — and then a fresh transfer scenario in a new context. The transfer check counts as repaired only when the learner gives the right answer <em>and</em> the right warrant.</li></ol>' +
      '<h3>3 · Evaluation (simulation study, <code>tools/simulate.py</code>)</h3>' +
      '<p>We simulated 2,000 learners per condition whose true profile is known (seed 20261227), drew responses from the same likelihoods, and ran the identical engine (Python mirror of <code>src/engine.js</code>; <code>tools/check.py</code> cross-checks the two implementations on a fixed scenario).</p>' +
      '<div class="eval-strip">' +
        '<div><b>87%</b><span>exact profile recovered after 12 adaptive items (random order: 67%)</span></div>' +
        '<div><b>30%</b><span>exact profile when only the answer is scored (the “why” step removed)</span></div>' +
        '<div><b>97.5%</b><span>per-trap diagnosis accuracy with the stopping rule (mean 9.9 items)</span></div>' +
        '<div><b>98%</b><span>precision of a “confirmed gap” verdict (recall 93%)</span></div>' +
      '</div>' +
      '<img src="docs/eval-chart.png" alt="Evaluation chart: exact profile recovery and per-trap accuracy by number of items, for adaptive answer+warrant, random order, and answer only" style="width:100%;border-radius:16px;border:1px solid var(--line);margin:8px 0 6px">' +
      '<p class="small muted">ⓘ From <code>docs/eval_results.json</code>. With the stopping rule: exact profile 86.1%, per-trap accuracy 97.5%, mean 9.86 items, mean MAP confidence 0.86, confirmed-gap precision 98.0% / recall 93.4%. Adaptive selection helps only when the warrant is scored: with answers alone the model becomes over-confident after one answer per trap (exact recovery 30% at 12 items, and at 4 items it is worse than random order, 17% vs 26% — reported in the JSON).</p>' +
      '<p><strong>What the numbers do not show.</strong> These are simulated learners drawn from the model itself, so they measure the estimator, not human learning. They say the engine recovers a known profile from its own response model; they do not say the likelihoods are calibrated on real students. That is what the pilot below is for.</p>' +
      '<h3>4 · Pilot plan (next)</h3>' +
      '<p><strong>Design.</strong> 30–60 undergraduate students in an introductory statistics / public-administration course, individually randomised: (a) Undercurrent answer + warrant + lab, (b) the same scenarios with answer-only feedback, (c) a reading-only control. Pre-test: 12 unfamiliar transfer items (answer + warrant). Post-test immediately and after 2 weeks: the same 12 items plus 6 delayed items. Primary outcome: proportion of items answered with the <em>correct warrant</em> (not the score). Secondary: transfers, time-on-task, and whether the lab changes the response category on the transfer item.</p>' +
      '<p><strong>Checks before trusting it.</strong> (i) Item quality: expert review + discrimination / infit from the first 60 responses; (ii) model fit: compare predicted vs observed category frequencies per item; (iii) the likelihood table is re-estimated on real data rather than assumed; (iv) a usability check with 5 learners (can they explain the profile in their own words?).</p>' +
      '<h3>5 · What this is not</h3>' +
      '<ul>' +
        '<li>Not a standardised test or a grade. 10–12 answers are a screening; “unclear” traps stay unclear.</li>' +
        '<li>The scenarios are original, written for this project, and use a realistic but simplified version of each evidence pattern. They are not PISA/NAEP items and not copied from any instrument.</li>' +
        '<li>The prior (0.30) and likelihoods are design choices, not estimates from a population.</li>' +
        '<li>Six traps are not the whole of reasoning with evidence; the model says nothing about anything outside them.</li>' +
      '</ul>' +
      '<h3>6 · Privacy, offline and accessibility</h3>' +
      '<ul>' +
        '<li>No account, no analytics, no cookies. Progress stays in the browser’s <code>localStorage</code> and can be cleared with “Start over”.</li>' +
        '<li>By default the page makes <strong>zero network requests</strong> after loading; it works from a file or a USB stick. The only optional network path is the local AI reader (<code>tools/ai_server.py</code>, 127.0.0.1 only), which the learner starts themselves.</li>' +
        '<li>Keyboard-operable buttons, ARIA radiogroups and live regions, visible focus rings, <code>prefers-reduced-motion</code> support, responsive down to phone width, print stylesheet for the report.</li>' +
      '</ul>' +
      '<h3>7 · AI use and credits — disclosed</h3>' +
      '<ul>' +
        '<li><strong>Building the project.</strong> Code, scenarios and text were written with an AI coding assistant (Claude) in the loop; every scenario and explanation was reviewed and edited by the author. ConstructEd permits AI assistants and agents and says disclosure does not affect scoring.</li>' +
        '<li><strong>Inside the product (optional).</strong> The free-text reason reader calls the Adaption API (model <code>gemma-4-31b-it</code>) through a local Python proxy, scoring the learner’s sentence against the item’s three warrants. It is off unless the proxy is running; without it an offline keyword-overlap matcher is used. No API key is stored in this repository — the proxy reads <code>ADAPTION_API_KEY</code> from the environment.</li>' +
        '<li><strong>Credits used.</strong> Adaption free credits (1,500 credits received from hackathon sponsor grants; no card, no payment method on the account). Actual spend on the build and the AI-reader evaluation is a few credits — the token counts are logged by <code>tools/ai_server.py</code> and <code>tools/ai_eval.py</code> (see <code>docs/ai_eval.md</code>). No paid service, card registration, or auto-recharge was used.</li>' +
        '<li>No other third-party service is used at runtime: no fonts, CDNs, trackers or libraries.</li>' +
      '</ul>' +
      '<h3>8 · Data and credit</h3>' +
      '<p>No real student data are included. The class map is generated on the device from a seed. Scenario numbers are invented for clarity but arithmetically correct (e.g. 90/585 ≈ 15.4%; 3.2/12.8 = 25%; 3.5/22.5 ≈ 15.6%; 1 − 0.95²⁰ ≈ 64.2%; 5,200/1,000,000 = 5.2 per 1,000; 1,100/150,000 ≈ 7.3 per 1,000). The DINA model follows Junker &amp; Sijtsma (2001); the traps follow the heuristics-and-biases and statistical-literacy literature cited below.</p>' +
      '<h3>References</h3>' +
      '<ul class="refs">' +
        '<li>Junker, B. W., &amp; Sijtsma, K. (2001). Cognitive assessment models with few assumptions, and connections with nonparametric item response theory. <em>Applied Psychological Measurement</em>, 25(3), 258–272.</li>' +
        '<li>Tversky, A., &amp; Kahneman, D. (1974). Judgment under uncertainty: Heuristics and biases. <em>Science</em>, 185(4157), 1124–1131.</li>' +
        '<li>Kahneman, D., &amp; Tversky, A. (1973). On the psychology of prediction. <em>Psychological Review</em>, 80(4), 237–251.</li>' +
        '<li>Eddy, D. M. (1982). Probabilistic reasoning in clinical medicine: Problems and opportunities. In Kahneman, Slovic &amp; Tversky (Eds.), <em>Judgment under Uncertainty</em>.</li>' +
        '<li>Gigerenzer, G., Gaissmaier, W., Kurz-Milcke, E., Schwartz, L. M., &amp; Woloshin, S. (2007). Helping doctors and patients make sense of health statistics. <em>Psychological Science in the Public Interest</em>, 8(2), 53–96.</li>' +
        '<li>Greenland, S., et al. (2016). Statistical tests, P values, confidence intervals, and power: a guide to misinterpretations. <em>European Journal of Epidemiology</em>, 31, 337–350.</li>' +
        '<li>Gelman, A., &amp; Loken, E. (2014). The statistical crisis in science. <em>American Scientist</em>, 102(6), 460–465.</li>' +
        '<li>Nisbett, R. E., &amp; Ross, L. (1980). <em>Human Inference: Strategies and Shortcomings of Social Judgment</em>. Prentice-Hall.</li>' +
        '<li>Deslauriers, L., et al. (2019). Measuring actual learning versus feeling of learning in response to being actively engaged in the classroom. <em>PNAS</em>, 116(39), 19251–19257.</li>' +
        '<li>Roediger, H. L., &amp; Karpicke, J. D. (2006). Test-enhanced learning: Taking memory tests improves long-term retention. <em>Psychological Science</em>, 17(3), 249–255.</li>' +
      '</ul>' +
      '<h3>License</h3><p>MIT. The 24 scenarios, 6 labs, engine, and text are original work for ConstructEd 2026.</p>';
  }

  function methodKO() {
    return '' +
      '<h3>1 · 교육 문제</h3>' +
      '<p>성적과 이수율은 오르는데 이해는 그대로입니다. 학습자는 틀린 이유로 정답을 고를 수 있습니다 — “정확도 90% 검사니 양성이면 90%”, “프로그램 뒤 점수가 올랐으니 프로그램 덕분”. 10/10점은 그것을 완전히 가려 줍니다. ‘정답’만 알려주는 피드백은 추론이 아니라 답을 훈련시키고, 같은 함정은 새 맥락(선별검사를 다룬 기사, 도시 예산, 학교 성적표)에서 다시 나타납니다.</p>' +
      '<p>언더커런트는 정답 아래 층을 겨냥합니다. 틀린 근거(이유)를 <em>진단 단서</em>로 읽고, 정답이지만 이유가 틀린 응답을 가장 중요한 응답으로 취급합니다.</p>' +
      '<h3>2 · 한 세션의 작동</h3>' +
      '<ol>' +
        '<li><strong>24개 시나리오, 6개 함정.</strong> 모두 공공생활의 장면이며 한국어·영어로 제공됩니다: 선별검사, 복지 부정수급 제보, 채용 스크리너, 공원과 건강, 사고 다발 교차로 CCTV, 최하위 학교 프로그램, 월드의 돌아온 비행기, p값, 두 도시의 절도 건수. 함정마다(기저율 무시 BR, 교란 CV, 평균으로의 회귀 RM, 생존 편향 SB, 유의성 오해 PV, 분모·비율 무시 DR) 시나리오 4개.</li>' +
        '<li><strong>답 + 이유.</strong> 선택지를 고른 뒤 <em>왜인지</em> 말합니다: 세 가지 이유(하나가 타당, 둘은 함정을 표현) 중 고르거나 직접 문장으로 씁니다(선택형 AI 판독기 또는 오프라인 대조 매처). 응답은 네 범주로 분류됩니다: CC(정답·맞는 이유), CW(정답·틀린 이유), WC(오답·맞는 이유 — 실수), WW(둘 다 틀림).</li>' +
        '<li><strong>64개 프로필에 대한 베이즈 갱신.</strong> 학습자는 2⁶개 프로필(어떤 함정이 아직 활성인지) 중 하나를 가집니다. 독립 사전확률 P(함정 활성)=0.30에서 출발해, 문항의 함정에 대해 아래 가능도(DINA식 잡음 모델)를 적용합니다:</li>' +
      '</ol>' +
      '<table class="model-table"><thead><tr><th>응답</th><th>함정 활성</th><th>함정 정리됨</th></tr></thead><tbody>' +
        '<tr><td>CC · 정답 + 맞는 이유</td><td>0.04</td><td>0.78</td></tr>' +
        '<tr><td>CW · 정답 + 틀린 이유</td><td>0.14</td><td>0.12</td></tr>' +
        '<tr><td>WC · 오답 + 맞는 이유</td><td>0.04</td><td>0.05</td></tr>' +
        '<tr><td>WW · 오답 + 틀린 이유</td><td>0.78</td><td>0.05</td></tr>' +
      '</tbody></table>' +
      '<p>비대칭에 주목하세요. CW는 함정이 활성일 때 <em>더</em> 가능합니다(0.14 대 0.12). 이 한 줄이 이 프로젝트의 주장을 산수로 옮긴 것입니다 — ‘정답, 그러나 틀린 이유’는 이해가 아니라 함정의 증거입니다.</p>' +
      '<ol start="4"><li><strong>기대 정보 이득에 따른 적응 선택.</strong> 아직 내지 않은 모든 시나리오에 대해, 64개 프로필 사후분포의 엔트로피가 응답 후 평균적으로 얼마나 줄어드는지 정확히 계산합니다: EI = H(post) − Σᵣ P(r)·H(post|r). 가장 큰 EI의 시나리오를 내고, 그 값을 학습자에게(“정보 이득 +0.49비트”) 보여주며 기록에 남깁니다.</li>' +
      '<li><strong>종료 규칙.</strong> 최소 6개, 최대 12개. 여섯 주변확률의 엔트로피 합이 0.90비트 이하가 되면 일찍 멈춥니다(각 함정이 대략 80% 이상 한쪽으로 정리된 상태).</li>' +
      '<li><strong>고치기.</strong> 확률이 가장 높은 함정에 대해 반례 실험실을 엽니다 — 예측 → 학습자가 직접 조작하는 시뮬레이션(유병률, 교란, 잡음, 보여 주는 떨어진 것의 비율, 검정 횟수, 분모) → 새 맥락의 전이 확인 시나리오. 전이 확인은 정답과 올바른 이유를 <em>모두</em> 골랐을 때만 ‘고쳐짐’으로 셉니다.</li></ol>' +
      '<h3>3 · 평가(시뮬레이션 연구, <code>tools/simulate.py</code>)</h3>' +
      '<p>조건마다 2,000명의 학습자를 시뮬레이션했고(진짜 프로필을 알고 있음, 시드 20261227), 같은 가능도에서 응답을 뽑아 동일한 엔진(파이썬으로 미러링한 <code>src/engine.js</code>; <code>tools/check.py</code>가 고정 시나리오에서 두 구현을 대조)을 돌렸습니다.</p>' +
      '<div class="eval-strip">' +
        '<div><b>87%</b><span>적응형 12문항 후 정확한 프로필 복원(무작위 순서: 67%)</span></div>' +
        '<div><b>30%</b><span>정답만 채점했을 때의 정확한 프로필 복원(‘이유’ 단계 제거)</span></div>' +
        '<div><b>97.5%</b><span>종료 규칙 적용 시 함정별 진단 정확도(평균 9.9문항)</span></div>' +
        '<div><b>98%</b><span>‘확정된 결손’ 판정의 정밀도(재현율 93%)</span></div>' +
      '</div>' +
      '<img src="docs/eval-chart.png" alt="평가 차트: 문항 수에 따른 정확한 프로필 복원율과 함정별 정확도(적응형 정답+이유, 무작위 순서, 정답만)" style="width:100%;border-radius:16px;border:1px solid var(--line);margin:8px 0 6px">' +
      '<p class="small muted">ⓘ <code>docs/eval_results.json</code>에서. 종료 규칙 적용: 정확한 프로필 86.1%, 함정별 정확도 97.5%, 평균 9.86문항, 평균 MAP 신뢰도 0.86, 확정 결손 정밀도 98.0% / 재현율 93.4%. 적응 선택은 이유를 채점할 때만 도움이 됩니다. 정답만 쓰면 함정당 한 번의 답 뒤에 모델이 과신해(12문항 정확 복원 30%, 4문항에서는 무작위 26%보다 낮은 17%) 됩니다 — JSON에 기록됨.</p>' +
      '<p><strong>이 숫자가 보여주지 않는 것.</strong> 모델 자체에서 뽑은 시뮬레이션 학습자이므로 추정기의 성능을 잰 것이지 사람의 학습을 잰 것이 아닙니다. 가능도 표가 실제 학생에게 보정됐다는 뜻은 아닙니다. 그것은 아래 파일럿의 몫입니다.</p>' +
      '<h3>4 · 파일럿 계획(다음)</h3>' +
      '<p><strong>설계.</strong> 통계·행정학 입문 강의의 학부생 30~60명을 개인 무작위 배정: (a) 언더커런트 답+이유+실험실, (b) 같은 시나리오에 정답만 피드백, (c) 읽기만 하는 통제군. 사전검사 12문항(답+이유), 직후와 2주 뒤 사후검사(같은 12문항 + 지연 6문항). 주 결과: <em>올바른 이유</em>로 답한 비율(점수가 아님). 보조: 전이, 소요 시간, 실험실이 전이 문항의 응답 범주를 바꾸는지.</p>' +
      '<p><strong>믿기 전에 확인할 것.</strong> (i) 문항 질: 전문가 검토 + 첫 60응답의 변별도/적합도, (ii) 모델 적합: 문항별 예측 범주 빈도 대 관측, (iii) 가능도 표는 가정이 아니라 실제 자료로 재추정, (iv) 학습자 5명 사용성 점검(프로필을 자기 말로 설명할 수 있는가).</p>' +
      '<h3>5 · 이것이 아닌 것</h3>' +
      '<ul>' +
        '<li>표준화 시험이나 성적이 아닙니다. 10~12개의 답은 선별이며, ‘불확실’ 함정은 불확실로 남습니다.</li>' +
        '<li>시나리오는 이 프로젝트를 위해 새로 쓴 것이고, 각 증거 패턴을 현실적이되 단순화해 담았습니다. PISA/NAEP 문항이 아니며 어떤 검사에서도 복사하지 않았습니다.</li>' +
        '<li>사전확률(0.30)과 가능도는 설계 선택이지 모집단 추정치가 아닙니다.</li>' +
        '<li>여섯 함정이 증거 추론의 전부가 아니며, 모델은 그 바깥에 대해 아무 말도 하지 않습니다.</li>' +
      '</ul>' +
      '<h3>6 · 개인정보, 오프라인, 접근성</h3>' +
      '<ul>' +
        '<li>계정·분석·쿠키 없음. 진행 상황은 브라우저 <code>localStorage</code>에만 남고 ‘처음부터 다시’로 지울 수 있습니다.</li>' +
        '<li>기본적으로 페이지는 로드 후 <strong>네트워크 요청을 전혀</strong> 하지 않으며 파일이나 USB에서도 동작합니다. 유일한 선택형 경로는 학습자가 직접 켜는 로컬 AI 판독기(<code>tools/ai_server.py</code>, 127.0.0.1 전용)입니다.</li>' +
        '<li>키보드 조작, ARIA 라디오그룹·라이브 영역, 보이는 포커스 링, <code>prefers-reduced-motion</code>, 휴대폰 폭까지 대응, 리포트 인쇄 스타일.</li>' +
      '</ul>' +
      '<h3>7 · AI 사용과 크레딧 — 공개</h3>' +
      '<ul>' +
        '<li><strong>제작.</strong> 코드·시나리오·문장은 AI 코딩 어시스턴트(Claude)와 함께 작성했고, 모든 시나리오와 해설은 작성자가 검토·수정했습니다. ConstructEd는 AI 어시스턴트와 에이전트 사용을 허용하며 공개가 점수에 영향을 주지 않는다고 명시합니다.</li>' +
        '<li><strong>제품 안(선택형).</strong> 자유서술 이유 판독기는 로컬 파이썬 프록시를 통해 Adaption API(모델 <code>gemma-4-31b-it</code>)를 호출해 문장을 문항의 세 가지 이유와 대조합니다. 프록시가 실행 중일 때만 켜지고, 없으면 오프라인 키워드 겹침 매처를 씁니다. API 키는 이 저장소에 없으며 프록시가 환경변수 <code>ADAPTION_API_KEY</code>에서 읽습니다.</li>' +
        '<li><strong>사용한 크레딧.</strong> 해커톤 스폰서 무료 크레딧으로 받은 Adaption 크레딧 1,500(카드 없음, 결제수단 없는 계정). 제작과 AI 판독기 평가에 실제로 쓴 양은 몇 크레딧 수준이며, 토큰 수는 <code>tools/ai_server.py</code>·<code>tools/ai_eval.py</code>가 기록합니다(<code>docs/ai_eval.md</code> 참고). 유료 서비스, 카드 등록, 자동충전은 사용하지 않았습니다.</li>' +
        '<li>실행 중 다른 외부 서비스 없음: 웹폰트, CDN, 추적기, 라이브러리 모두 없습니다.</li>' +
      '</ul>' +
      '<h3>8 · 자료와 출처</h3>' +
      '<p>실제 학생 자료는 포함되지 않습니다. 학급 지도는 기기에서 시드로 생성됩니다. 시나리오 숫자는 설명을 위해 지어낸 것이지만 산술은 정확합니다(예: 90/585 ≈ 15.4%, 3.2/12.8 = 25%, 3.5/22.5 ≈ 15.6%, 1 − 0.95²⁰ ≈ 64.2%, 5,200/100만 = 1,000명당 5.2, 1,100/15만 ≈ 1,000명당 7.3). DINA 모델은 Junker &amp; Sijtsma(2001), 함정들은 아래 휴리스틱·편향 및 통계 리터러시 문헌을 따릅니다.</p>' +
      '<h3>참고문헌</h3>' +
      '<ul class="refs">' +
        '<li>Junker, B. W., &amp; Sijtsma, K. (2001). Cognitive assessment models with few assumptions, and connections with nonparametric item response theory. <em>Applied Psychological Measurement</em>, 25(3), 258–272.</li>' +
        '<li>Tversky, A., &amp; Kahneman, D. (1974). Judgment under uncertainty: Heuristics and biases. <em>Science</em>, 185(4157), 1124–1131.</li>' +
        '<li>Kahneman, D., &amp; Tversky, A. (1973). On the psychology of prediction. <em>Psychological Review</em>, 80(4), 237–251.</li>' +
        '<li>Eddy, D. M. (1982). Probabilistic reasoning in clinical medicine. In Kahneman, Slovic &amp; Tversky (Eds.), <em>Judgment under Uncertainty</em>.</li>' +
        '<li>Gigerenzer, G., et al. (2007). Helping doctors and patients make sense of health statistics. <em>Psychological Science in the Public Interest</em>, 8(2), 53–96.</li>' +
        '<li>Greenland, S., et al. (2016). Statistical tests, P values, confidence intervals, and power: a guide to misinterpretations. <em>European Journal of Epidemiology</em>, 31, 337–350.</li>' +
        '<li>Gelman, A., &amp; Loken, E. (2014). The statistical crisis in science. <em>American Scientist</em>, 102(6), 460–465.</li>' +
        '<li>Nisbett, R. E., &amp; Ross, L. (1980). <em>Human Inference</em>. Prentice-Hall.</li>' +
        '<li>Deslauriers, L., et al. (2019). Measuring actual learning versus feeling of learning… <em>PNAS</em>, 116(39), 19251–19257.</li>' +
        '<li>Roediger, H. L., &amp; Karpicke, J. D. (2006). Test-enhanced learning. <em>Psychological Science</em>, 17(3), 249–255.</li>' +
      '</ul>' +
      '<h3>라이선스</h3><p>MIT. 24개 시나리오, 6개 실험실, 엔진, 문장 모두 ConstructEd 2026을 위한 창작물입니다.</p>';
  }

  // ------------------------------------------------------------------ router
  function render() {
    renderChrome();
    switch (state.screen) {
      case "intro": renderIntro(); break;
      case "quiz": renderQuiz(); break;
      case "report": renderReport(); break;
      case "lab": renderLab(); break;
      case "transfer": renderTransfer(); break;
      case "classmap": renderClassMap(); break;
      case "method": renderMethod(); break;
      default: renderIntro();
    }
    document.documentElement.lang = state.lang;
    document.title = state.lang === "ko"
      ? "Undercurrent — 정답 아래의 이유를 읽는 추론 진단"
      : "Undercurrent — the reasoning diagnostic beyond the right answer";
  }

  // ------------------------------------------------------------- global events
  topbar.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-nav]"); if (!b) return;
    var nav = b.getAttribute("data-nav");
    if (nav === "intro") { state.screen = "intro"; }
    else if (nav === "quiz") {
      if (state.screen === "report" || state.screen === "lab" || state.screen === "transfer" || state.screen === "classmap" || state.screen === "method") {
        if (state.current && state.asked.length && !state.current.submitted) { state.screen = "quiz"; }
        else if (state.asked.length && E.shouldStop(Float64Array.from(state.post), state.asked.length)) { state.screen = "report"; }
        else { startQuiz(); return; }
      } else if (!state.current) { startQuiz(); return; }
    }
    else if (nav === "classmap") state.screen = "classmap";
    else if (nav === "method") state.screen = "method";
    persist(); render(); window.scrollTo(0, 0);
  });
  topbar.addEventListener("click", function (ev) {
    if (ev.target && ev.target.id === "lang-btn") {
      state.lang = state.lang === "en" ? "ko" : "en";
      persist(); render();
    }
  });

  // --------------------------------------------------------------- test hooks
  // Read-only handles for tools/check.py (automated verification). Nothing here
  // changes behaviour; the page never depends on them.
  window.UC_APP = {
    get state() { return state; },
    startQuiz: startQuiz,
    openLab: openLab,
    openTransfer: openTransfer,
    render: render
  };

  // --------------------------------------------------------------------- init
  restore();
  render();
  checkAI();
})();
