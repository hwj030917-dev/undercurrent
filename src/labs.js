/* Undercurrent — counterexample labs (one manipulative per reasoning trap)
 *
 * Every lab is a predict-then-reveal simulation: the learner commits to a bet,
 * then changes the mechanism by hand (sliders) and sees when their intuition breaks.
 * All data are generated in the browser by a seeded RNG, so every screenshot and test
 * run is reproducible.  No network, no libraries.
 */
(function (root) {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var E = root.UCEngine;

  var UI = {
    en: {
      bet: "Before you touch the sliders — make a bet",
      betRight: "You called it. Now stress-test it.",
      betWrong: "Not quite. Now move the sliders and see why.",
      betPick: "Pick one to begin",
      explain: "Why this happens",
      rule: "Carry this rule",
      reset: "Reset",
      tryHint: "Move the sliders — the picture updates as you go."
    },
    ko: {
      bet: "슬라이더를 만지기 전에 — 먼저 예측해 보세요",
      betRight: "맞혔습니다. 이제 흔들어 보세요.",
      betWrong: "아쉽습니다. 이제 슬라이더를 움직이며 이유를 보세요.",
      betPick: "하나를 골라 시작하세요",
      explain: "왜 이런 일이 생기나",
      rule: "이 규칙 하나만 기억하세요",
      reset: "초기화",
      tryHint: "슬라이더를 움직여 보세요. 그림이 바로 바뀝니다."
    }
  };

  // ---------------------------------------------------------------- helpers
  function el(tag, attrs) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === "class") e.className = attrs[k];
      else if (k === "text") e.textContent = attrs[k];
      else if (k === "html") e.innerHTML = attrs[k];
      else if (k.indexOf("on") === 0) e.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    }
    for (var i = 2; i < arguments.length; i++) {
      var kid = arguments[i];
      if (kid == null) continue;
      if (Array.isArray(kid)) kid.forEach(function (x) { if (x) e.append(x); });
      else e.append(kid);
    }
    return e;
  }
  function sv(tag, attrs) {
    var e = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) {
      if (k === "text") e.textContent = attrs[k];
      else if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    }
    for (var i = 2; i < arguments.length; i++) {
      if (arguments[i] != null) e.append(arguments[i]);
    }
    return e;
  }
  function fmt(n, d) { return Number(n).toFixed(d == null ? 1 : d); }
  function commas(n) { return Math.round(n).toLocaleString("en-US"); }
  function normalCdf(z) { // Abramowitz–Stegun
    var t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2);
    var erf = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z / 2);
    return z >= 0 ? 0.5 * (1 + erf) : 0.5 * (1 - erf);
  }
  function gauss(rand) {
    var u = 0, v = 0;
    while (u === 0) u = rand();
    while (v === 0) v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  function pearson(xs, ys) {
    var n = xs.length; if (n < 3) return NaN;
    var mx = 0, my = 0, i;
    for (i = 0; i < n; i++) { mx += xs[i]; my += ys[i]; }
    mx /= n; my /= n;
    var sxy = 0, sxx = 0, syy = 0;
    for (i = 0; i < n; i++) { var dx = xs[i] - mx, dy = ys[i] - my; sxy += dx * dy; sxx += dx * dx; syy += dy * dy; }
    return sxy / Math.sqrt(sxx * syy || 1e-12);
  }

  // range slider with label + live value
  function control(opts) {
    var out = el("output", { class: "ctl-val", text: opts.format(opts.value) });
    var input = el("input", {
      type: "range", min: opts.min, max: opts.max, step: opts.step, value: opts.value,
      class: "ctl-range", "aria-label": opts.label,
      oninput: function () {
        var v = Number(input.value);
        out.textContent = opts.format(v);
        opts.onInput(v);
      }
    });
    return el("label", { class: "ctl" },
      el("span", { class: "ctl-head" }, el("span", { class: "ctl-label", text: opts.label }), out),
      input);
  }

  // ------------------------------------------------------------- lab shell
  function mountLab(attr, host, lang) {
    var C = root.UC_CONTENT.labs[attr][lang];
    var U = UI[lang];
    var state = { bet: null };

    var betBox = el("div", { class: "lab-bet" });
    var betTitle = el("p", { class: "eyebrow", text: U.bet });
    var betQ = el("p", { class: "bet-q", text: C.bet });
    var betOpts = el("div", { class: "bet-opts" });
    var betVerdict = el("p", { class: "bet-verdict", role: "status" });
    betOpts.setAttribute("role", "group");
    C.betOpts.forEach(function (txt, i) {
      var b = el("button", { type: "button", class: "bet-opt", text: txt, "data-bet": String(i) });
      b.addEventListener("click", function () {
        if (state.bet != null) return;
        state.bet = i;
        var ok = i === C.betCorrect;
        betOpts.querySelectorAll(".bet-opt").forEach(function (x, j) {
          x.disabled = true;
          if (j === C.betCorrect) x.classList.add("is-right");
          if (j === i && !ok) x.classList.add("is-wrong");
        });
        betVerdict.textContent = ok ? U.betRight : U.betWrong;
        betVerdict.className = "bet-verdict " + (ok ? "is-right" : "is-wrong");
        labStage.hidden = false;
        labStage.classList.add("is-in");
      });
      betOpts.append(b);
    });
    betBox.append(betTitle, betQ, betOpts, betVerdict);

    var labStage = el("div", { class: "lab-stage" });
    labStage.hidden = true;

    host.append(betBox, labStage);

    var api = LABS[attr]({ lang: lang, C: C, U: U, stage: labStage });
    return api;
  }

  // =================================================================== BR lab
  function labBR(ctx) {
    var lang = ctx.lang, C = ctx.C, U = ctx.U, stage = ctx.stage;
    var S = { prev: 1, sens: 90, fpr: 5 };
    var N = 10000;
    var canvas = el("canvas", { class: "lab-canvas", width: 440, height: 440, "aria-label": lang === "ko" ? "검사 결과 격자" : "test results grid" });
    var statBig = el("div", { class: "stat-big" });
    var bar = el("div", { class: "stack-bar" });
    var legend = el("div", { class: "lab-legend" });
    var revLead = el("p", { class: "reveal-lead" });

    var controls = el("div", { class: "lab-controls" });
    controls.append(
      control({ label: C.sliders.prev, min: 0.1, max: 20, step: 0.1, value: S.prev, format: function (v) { return (lang === "ko" ? "유병률 " : "prevalence ") + fmt(v, 1) + "%"; }, onInput: function (v) { S.prev = v; draw(); } }),
      control({ label: C.sliders.sens, min: 50, max: 99, step: 1, value: S.sens, format: function (v) { return (lang === "ko" ? "민감도 " : "sensitivity ") + v + "%"; }, onInput: function (v) { S.sens = v; draw(); } }),
      control({ label: C.sliders.fpr, min: 1, max: 30, step: 1, value: S.fpr, format: function (v) { return (lang === "ko" ? "거짓 양성률 " : "false-positive rate ") + v + "%"; }, onInput: function (v) { S.fpr = v; draw(); } })
    );

    function counts() {
      var sick = Math.round(N * S.prev / 100);
      var healthy = N - sick;
      var tp = Math.round(sick * S.sens / 100);
      var fn = sick - tp;
      var fp = Math.round(healthy * S.fpr / 100);
      var tn = healthy - fp;
      return { sick: sick, healthy: healthy, tp: tp, fn: fn, fp: fp, tn: tn, pos: tp + fp };
    }

    function draw() {
      var c = counts();
      var ctx2 = canvas.getContext("2d");
      var W = canvas.width, cell = W / 100;
      ctx2.clearRect(0, 0, W, W);
      // order: positives first (TP then FP), then negatives (FN then TN)
      var blocks = [
        { n: c.tp, col: "#c98a1b" }, // true positive
        { n: c.fp, col: "#b0492f" }, // false positive
        { n: c.fn, col: "#5d6670" }, // false negative
        { n: c.tn, col: "#e7e0d1" }  // true negative
      ];
      var idx = 0;
      for (var b = 0; b < blocks.length; b++) {
        for (var k = 0; k < blocks[b].n; k++) {
          var r = Math.floor(idx / 100), col2 = idx % 100;
          ctx2.fillStyle = blocks[b].col;
          ctx2.fillRect(col2 * cell, r * cell, cell - 0.35, cell - 0.35);
          idx++;
        }
      }
      var ppv = c.pos ? c.tp / c.pos * 100 : 0;
      statBig.innerHTML = "";
      statBig.append(
        el("span", { class: "big-num", text: fmt(ppv, 1) + "%" }),
        el("span", { class: "big-text", text: lang === "ko" ? "양성 판정을 받은 사람 중 실제 환자" : "of people who test positive actually have the condition" })
      );
      bar.innerHTML = "";
      var tpW = c.pos ? (c.tp / c.pos * 100) : 0;
      bar.append(
        el("span", { class: "seg seg-tp", style: "width:" + tpW + "%", title: "TP" }),
        el("span", { class: "seg seg-fp", style: "width:" + (100 - tpW) + "%", title: "FP" })
      );
      legend.innerHTML = "";
      var L = lang === "ko"
        ? [["#c98a1b", "진짜 양성 " + commas(c.tp) + "명"], ["#b0492f", "거짓 양성 " + commas(c.fp) + "명"], ["#5d6670", "놓친 환자 " + commas(c.fn) + "명"], ["#e7e0d1", "진짜 음성 " + commas(c.tn) + "명"]]
        : [["#c98a1b", "true positives " + commas(c.tp)], ["#b0492f", "false positives " + commas(c.fp)], ["#5d6670", "missed cases " + commas(c.fn)], ["#e7e0d1", "true negatives " + commas(c.tn)]];
      L.forEach(function (row) {
        legend.append(el("span", { class: "leg-item" }, el("i", { class: "sw", style: "background:" + row[0] }), el("span", { text: row[1] })));
      });
      revLead.textContent = C.revealLead.replace("{N}", commas(N)).replace("{TP}", commas(c.tp)).replace("{FP}", commas(c.fp)).replace("{POS}", commas(c.pos));
    }

    stage.append(
      el("div", { class: "lab-grid" },
        el("div", { class: "lab-left" }, controls, statBig, bar, legend, revLead),
        el("div", { class: "lab-right" }, canvas, el("p", { class: "hint", text: U.tryHint }))
      ),
      el("div", { class: "lab-explain" },
        el("h4", { text: U.explain }), el("p", { text: C.explain }),
        el("h4", { text: U.rule }), el("p", { class: "rule", text: C.rule })
      )
    );
    draw();
    return {};
  }

  // =================================================================== CV lab
  function labCV(ctx) {
    var lang = ctx.lang, C = ctx.C, U = ctx.U, stage = ctx.stage;
    var S = { conf: 1, noise: 0.35 };
    var rand = E.rng(7056);
    var days = [];
    for (var i = 0; i < 365; i++) {
      var season = Math.sin((i - 100) / 365 * 2 * Math.PI);
      var t = season + (rand() - 0.5) * 0.35;
      var u1 = rand(), u2 = rand(), u3 = rand(), u4 = rand();
      days.push({ t: t, e1: (u1 + u2 + u3 + u4 - 2) * 1.2, e2: (rand() + rand() + rand() + rand() - 2) * 1.2 });
    }
    var svg = sv("svg", { viewBox: "0 0 560 400", class: "lab-svg", role: "img", "aria-label": lang === "ko" ? "산점도" : "scatter plot" });
    var cards = el("div", { class: "stat-cards" });
    var revLead = el("p", { class: "reveal-lead" });
    var controls = el("div", { class: "lab-controls" });
    controls.append(
      control({ label: C.sliders.temp, min: 0, max: 1, step: 0.05, value: S.conf, format: function (v) { return fmt(v, 2); }, onInput: function (v) { S.conf = v; draw(); } }),
      control({ label: C.sliders.noise, min: 0.05, max: 1, step: 0.05, value: S.noise, format: function (v) { return fmt(v, 2); }, onInput: function (v) { S.noise = v; draw(); } })
    );

    function draw() {
      var pts = days.map(function (d) {
        return {
          t: d.t,
          x: 100 + 60 * S.conf * d.t + 34 * S.noise * d.e1,
          y: 10 + 6 * S.conf * d.t + 3.4 * S.noise * d.e2
        };
      });
      var allX = pts.map(function (p) { return p.x; }), allY = pts.map(function (p) { return p.y; }), allT = pts.map(function (p) { return p.t; });
      var rAll = pearson(allX, allY);
      var rXT = pearson(allT, allX), rYT = pearson(allT, allY);
      var rPartial = (rAll - rXT * rYT) / Math.sqrt(Math.max(1e-9, (1 - rXT * rXT) * (1 - rYT * rYT)));
      var xmin = Math.min.apply(null, allX) - 5, xmax = Math.max.apply(null, allX) + 5;
      var ymin = Math.min.apply(null, allY) - 2, ymax = Math.max.apply(null, allY) + 2;
      var PX = function (x) { return 48 + (x - xmin) / (xmax - xmin) * 490; };
      var PY = function (y) { return 350 - (y - ymin) / (ymax - ymin) * 300; };
      svg.innerHTML = "";
      for (var g = 0; g <= 4; g++) {
        var gy = 50 + g * 75;
        svg.append(sv("line", { x1: 40, y1: gy, x2: 545, y2: gy, stroke: "#ddd5c6", "stroke-width": 1 }));
      }
      svg.append(sv("line", { x1: 44, y1: 42, x2: 44, y2: 352, stroke: "#9aa3ad", "stroke-width": 1.2 }));
      svg.append(sv("line", { x1: 44, y1: 352, x2: 548, y2: 352, stroke: "#9aa3ad", "stroke-width": 1.2 }));
      svg.append(sv("text", { x: 300, y: 386, "text-anchor": "middle", class: "axis-label", text: lang === "ko" ? "아이스크림 판매량 (하루)" : "ice-cream sales (per day)" }));
      svg.append(sv("text", { x: 14, y: 200, "text-anchor": "middle", transform: "rotate(-90 14 200)", class: "axis-label", text: lang === "ko" ? "익사 사고 (하루)" : "drownings (per day)" }));
      pts.forEach(function (p) {
        svg.append(sv("circle", { cx: fmt(PX(p.x), 1), cy: fmt(PY(p.y), 1), r: 3.4, fill: p.t > 0 ? "#b0492f" : "#1c7f86", "fill-opacity": 0.62 }));
      });
      cards.innerHTML = "";
      cards.append(
        card(lang === "ko" ? "전체 날짜 · r" : "all days · r", fmt(rAll, 2), "big"),
        card(lang === "ko" ? "기온 고정 후 편상관 r" : "temperature held fixed · r", fmt(rPartial, 2), ""),
        card(lang === "ko" ? "기온의 영향" : "temperature's pull", fmt(S.conf, 2), ""),
        card(lang === "ko" ? "무작위 잡음" : "random noise", fmt(S.noise, 2), "")
      );
      revLead.textContent = C.revealLead.replace("{rAll}", fmt(rAll, 2)).replace("{rPartial}", fmt(rPartial, 2)).replace("{rXT}", fmt(rXT, 2)).replace("{rYT}", fmt(rYT, 2));
    }
    function card(label, val, cls) {
      return el("div", { class: "stat-card " + cls }, el("span", { class: "stat-card-val", text: val }), el("span", { class: "stat-card-label", text: label }));
    }

    stage.append(
      el("div", { class: "lab-grid" },
        el("div", { class: "lab-left" },
          controls, cards, revLead,
          el("div", { class: "lab-legend" },
            el("span", { class: "leg-item" }, el("i", { class: "sw", style: "background:#b0492f" }), el("span", { text: lang === "ko" ? "더운 날 (기온 ↑)" : "hot days (high temperature)" })),
            el("span", { class: "leg-item" }, el("i", { class: "sw", style: "background:#1c7f86" }), el("span", { text: lang === "ko" ? "선선한 날 (기온 ↓)" : "mild days (low temperature)" }))
          )
        ),
        el("div", { class: "lab-right" }, svg)
      ),
      el("div", { class: "lab-explain" },
        el("h4", { text: U.explain }), el("p", { text: C.explain }),
        el("h4", { text: U.rule }), el("p", { class: "rule", text: C.rule })
      )
    );
    draw();
    return {};
  }

  // =================================================================== RM lab
  function labRM(ctx) {
    var lang = ctx.lang, C = ctx.C, U = ctx.U, stage = ctx.stage;
    var S = { sigma: 6, effect: 0, k: 10 };
    var rand = E.rng(8823);
    var schools = [];
    for (var i = 0; i < 200; i++) {
      schools.push({ ability: 70 + 8 * gauss(rand), z1: gauss(rand), z2: gauss(rand) });
    }
    var svg = sv("svg", { viewBox: "0 0 560 400", class: "lab-svg", role: "img", "aria-label": lang === "ko" ? "회귀 시뮬레이션" : "regression simulation" });
    var cards = el("div", { class: "stat-cards" });
    var revLead = el("p", { class: "reveal-lead" });
    var controls = el("div", { class: "lab-controls" });
    controls.append(
      control({ label: C.sliders.sigma, min: 0, max: 12, step: 0.5, value: S.sigma, format: function (v) { return fmt(v, 1) + (lang === "ko" ? "점" : " pts"); }, onInput: function (v) { S.sigma = v; draw(); } }),
      control({ label: C.sliders.program, min: 0, max: 10, step: 0.5, value: S.effect, format: function (v) { return "+" + fmt(v, 1) + (lang === "ko" ? "점" : " pts"); }, onInput: function (v) { S.effect = v; draw(); } }),
      control({ label: C.sliders.cutoff, min: 5, max: 30, step: 5, value: S.k, format: function (v) { return (lang === "ko" ? "하위 " : "bottom ") + v + (lang === "ko" ? "곳" : " schools"); }, onInput: function (v) { S.k = v; draw(); } })
    );

    function draw() {
      var rows = schools.map(function (s) {
        return { y1: s.ability + S.sigma * s.z1, y2: s.ability + S.sigma * s.z2 + S.effect };
      });
      var order = rows.map(function (r, i) { return i; }).sort(function (a, b) { return rows[a].y1 - rows[b].y1; });
      var K = S.k;
      var sel = order.slice(0, K), ctrl = order.slice(K, 2 * K);
      function mean(arr, key) { var s = 0; arr.forEach(function (i) { s += rows[i][key]; }); return s / arr.length; }
      var b = mean(sel, "y1"), a = mean(sel, "y2"), cb = mean(ctrl, "y1"), ca = mean(ctrl, "y2");
      var gain = a - b, cgain = ca - cb;

      var lo = 30, hi = 112;
      var PX = function (v) { return 40 + (v - lo) / (hi - lo) * 500; };
      svg.innerHTML = "";
      // axis
      svg.append(sv("line", { x1: 36, y1: 350, x2: 545, y2: 350, stroke: "#9aa3ad", "stroke-width": 1.2 }));
      [40, 55, 70, 85, 100].forEach(function (t) {
        svg.append(sv("line", { x1: PX(t), y1: 346, x2: PX(t), y2: 354, stroke: "#9aa3ad" }));
        svg.append(sv("text", { x: PX(t), y: 372, "text-anchor": "middle", class: "axis-label", text: String(t) }));
      });
      svg.append(sv("text", { x: 290, y: 392, "text-anchor": "middle", class: "axis-label", text: lang === "ko" ? "시험 점수" : "test score" }));
      // all schools, year 1
      svg.append(sv("text", { x: 24, y: 12, class: "row-label", text: lang === "ko" ? "200개 학교 · 1년 차" : "200 schools · year 1" }));
      rows.forEach(function (r) {
        svg.append(sv("circle", { cx: fmt(PX(r.y1), 1), cy: 26, r: 2.6, fill: "#8b96a1", "fill-opacity": 0.42 }));
      });
      // selected group
      svg.append(sv("text", { x: 24, y: 104, class: "row-label", text: (lang === "ko" ? "선발된 하위 " : "selected bottom ") + K + (lang === "ko" ? "곳" : " schools") }));
      // control group
      svg.append(sv("text", { x: 24, y: 214, class: "row-label", text: (lang === "ko" ? "대조군: 다음 " : "control: next ") + K + (lang === "ko" ? "곳 (프로그램 없음)" : " schools (no program)") }));
      // dumbbells
      function dumbbell(y, v1, v2, col, label) {
        svg.append(sv("line", { x1: PX(v1), y1: y, x2: PX(v2), y2: y, stroke: col, "stroke-width": 4, "stroke-linecap": "round", opacity: 0.55 }));
        svg.append(sv("circle", { cx: PX(v1), cy: y, r: 9, fill: "#f7f3ea", stroke: col, "stroke-width": 3 }));
        svg.append(sv("circle", { cx: PX(v2), cy: y, r: 9, fill: col }));
        svg.append(sv("text", { x: PX(v2) + 14, y: y + 5, class: "gain-label", fill: col, text: label }));
      }
      dumbbell(130, b, a, "#b0492f", (gain >= 0 ? "+" : "") + fmt(gain, 1));
      dumbbell(240, cb, ca, "#1c7f86", (cgain >= 0 ? "+" : "") + fmt(cgain, 1));
      // tick labels for means
      svg.append(sv("text", { x: PX(b), y: 160, "text-anchor": "middle", class: "axis-label", text: fmt(b, 1) + " → " + fmt(a, 1) }));
      svg.append(sv("text", { x: PX(cb), y: 270, "text-anchor": "middle", class: "axis-label", text: fmt(cb, 1) + " → " + fmt(ca, 1) }));
      // legend for dumbbell
      svg.append(sv("circle", { cx: 48, cy: 322, r: 6, fill: "#f7f3ea", stroke: "#5b6672", "stroke-width": 2 }));
      svg.append(sv("text", { x: 60, y: 326, class: "axis-label", text: lang === "ko" ? "1년 차 평균" : "year-1 mean" }));
      svg.append(sv("circle", { cx: 170, cy: 322, r: 6, fill: "#5b6672" }));
      svg.append(sv("text", { x: 182, y: 326, class: "axis-label", text: lang === "ko" ? "2년 차 평균" : "year-2 mean" }));

      cards.innerHTML = "";
      cards.append(
        card(lang === "ko" ? "선발군 상승" : "selected gain", (gain >= 0 ? "+" : "") + fmt(gain, 1), "big"),
        card(lang === "ko" ? "대조군 상승" : "control gain", (cgain >= 0 ? "+" : "") + fmt(cgain, 1), ""),
        card(lang === "ko" ? "프로그램의 실제 효과" : "true program effect", "+" + fmt(S.effect, 1), "")
      );
      revLead.textContent = C.revealLead.replace("{sigma}", fmt(S.sigma, 1)).replace("{before}", fmt(b, 1)).replace("{after}", fmt(a, 1)).replace("{gain}", fmt(gain, 1)).replace("{ctrl}", fmt(cgain, 1));
    }
    function card(label, val, cls) {
      return el("div", { class: "stat-card " + cls }, el("span", { class: "stat-card-val", text: val }), el("span", { class: "stat-card-label", text: label }));
    }

    stage.append(
      el("div", { class: "lab-grid" },
        el("div", { class: "lab-left" }, controls, cards, revLead),
        el("div", { class: "lab-right" }, svg)
      ),
      el("div", { class: "lab-explain" },
        el("h4", { text: U.explain }), el("p", { text: C.explain }),
        el("h4", { text: U.rule }), el("p", { class: "rule", text: C.rule })
      )
    );
    draw();
    return {};
  }

  // =================================================================== SB lab
  function labSB(ctx) {
    var lang = ctx.lang, C = ctx.C, U = ctx.U, stage = ctx.stage;
    var S = { show: 0, effect: 0.7, nIdx: 3 };
    var NSIZE = [100, 200, 500, 1000, 2000];
    var DATA = {}; // cache per n
    function getData(n) {
      if (DATA[n]) return DATA[n];
      var rand = E.rng(4411 + n);
      var arr = [];
      for (var i = 0; i < n; i++) arr.push({ wing: rand() < 0.5, u: rand(), v: rand() });
      DATA[n] = arr;
      return arr;
    }
    var svg = sv("svg", { viewBox: "0 0 560 360", class: "lab-svg", role: "img", "aria-label": lang === "ko" ? "돌아온 비행기와 못 돌아온 비행기" : "returning and lost planes" });
    var cards = el("div", { class: "stat-cards" });
    var revLead = el("p", { class: "reveal-lead" });
    var big = el("div", { class: "stat-big" });
    var controls = el("div", { class: "lab-controls" });
    controls.append(
      control({ label: C.sliders.surv, min: 0, max: 100, step: 5, value: S.show, format: function (v) { return (lang === "ko" ? "못 돌아온 비행기 중 " : "show ") + v + "%" + (lang === "ko" ? " 보기" : " of the lost"); }, onInput: function (v) { S.show = v; draw(); } }),
      control({ label: C.sliders.effect, min: 0, max: 1, step: 0.05, value: S.effect, format: function (v) { return (lang === "ko" ? "엔진 피격 사망 " : "dies ") + Math.round(v * 100) + "%"; }, onInput: function (v) { S.effect = v; draw(); } }),
      control({ label: C.sliders.n, min: 0, max: 4, step: 1, value: S.nIdx, format: function (v) { return commas(NSIZE[v]); }, onInput: function (v) { S.nIdx = v; draw(); } })
    );

    function draw() {
      var n = NSIZE[S.nIdx];
      var data = getData(n);
      var pWing = 0.85, pEng = 1 - S.effect;
      var vis = [];
      var wc = 0, ec = 0, sw = 0, se = 0;
      data.forEach(function (d) {
        var alive = d.u < (d.wing ? pWing : pEng);
        d.alive = alive;
        if (d.wing) wc++; else ec++;
        if (alive) { if (d.wing) sw++; else se++; }
        d.shown = alive || d.v < S.show / 100;
        if (d.shown) vis.push(d);
      });
      var visEng = 0;
      vis.forEach(function (d) { if (!d.wing) visEng++; });
      var pVis = vis.length ? visEng / vis.length * 100 : 0;
      var pAll = ec / n * 100;
      var sWing = wc ? sw / wc * 100 : 0, sEng = ec ? se / ec * 100 : 0;
      big.innerHTML = "";
      big.append(
        el("span", { class: "big-num", text: fmt(pVis, 0) + "%" }),
        el("span", { class: "big-text", text: lang === "ko" ? "지금 보이는 비행기 중 엔진에 손상이 있는 비율" : "of the planes you can see have engine damage" })
      );
      svg.innerHTML = "";
      var cols = Math.ceil(Math.sqrt(vis.length * 1.7)) || 1;
      var rows = Math.ceil(vis.length / cols);
      var cell = Math.min(16, 530 / cols, 300 / Math.max(rows, 1));
      var ox = (560 - cols * cell) / 2, oy = 16;
      vis.forEach(function (d, i) {
        var cx = ox + (i % cols) * cell + cell / 2, cy = oy + Math.floor(i / cols) * cell + cell / 2;
        var col = d.alive ? (d.wing ? "#1c7f86" : "#c98a1b") : "#cfc6b4";
        svg.append(sv("circle", { cx: fmt(cx, 1), cy: fmt(cy, 1), r: fmt(cell * 0.36, 2), fill: col, opacity: d.alive ? 0.95 : 0.6 }));
      });
      cards.innerHTML = "";
      cards.append(
        card(lang === "ko" ? "보이는 비행기 중 엔진 손상" : "visible · engine damage", fmt(pVis, 0) + "%", "big"),
        card(lang === "ko" ? "출발한 전체 중 엔진 피격" : "all that took off · engine hit", fmt(pAll, 0) + "%", ""),
        card(lang === "ko" ? "귀환율: 날개 피격 vs 엔진 피격" : "return rate: wing hit vs engine hit", fmt(sWing, 0) + "% vs " + fmt(sEng, 0) + "%", "")
      );
      revLead.textContent = C.revealLead
        .replace("{N}", commas(n)).replace(/\{half\}/g, commas(n / 2))
        .replace("{sw}", commas(sw)).replace("{se}", commas(se))
        .replace("{S}", commas(vis.length)).replace("{pVis}", fmt(pVis, 0)).replace("{pAll}", fmt(pAll, 0));
    }
    function card(label, val, cls) {
      return el("div", { class: "stat-card " + cls }, el("span", { class: "stat-card-val", text: val }), el("span", { class: "stat-card-label", text: label }));
    }

    stage.append(
      el("div", { class: "lab-grid" },
        el("div", { class: "lab-left" }, controls, big, cards, revLead,
          el("div", { class: "lab-legend" },
            el("span", { class: "leg-item" }, el("i", { class: "sw", style: "background:#1c7f86" }), el("span", { text: lang === "ko" ? "돌아옴 · 날개 피격" : "returned · wing hit" })),
            el("span", { class: "leg-item" }, el("i", { class: "sw", style: "background:#c98a1b" }), el("span", { text: lang === "ko" ? "돌아옴 · 엔진 피격" : "returned · engine hit" })),
            el("span", { class: "leg-item" }, el("i", { class: "sw", style: "background:#cfc6b4" }), el("span", { text: lang === "ko" ? "돌아오지 못함 (보이는 것)" : "did not return (shown)" }))
          )
        ),
        el("div", { class: "lab-right" }, svg)
      ),
      el("div", { class: "lab-explain" },
        el("h4", { text: U.explain }), el("p", { text: C.explain }),
        el("h4", { text: U.rule }), el("p", { class: "rule", text: C.rule })
      )
    );
    draw();
    return {};
  }

  // =================================================================== PV lab
  function labPV(ctx) {
    var lang = ctx.lang, C = ctx.C, U = ctx.U, stage = ctx.stage;
    var S = { k: 20, n: 80, effect: 0 };
    var run = 0;
    var svg = sv("svg", { viewBox: "0 0 560 328", class: "lab-svg", role: "img", "aria-label": lang === "ko" ? "검정 격자" : "grid of tests" });
    var cards = el("div", { class: "stat-cards" });
    var revLead = el("p", { class: "reveal-lead" });
    var controls = el("div", { class: "lab-controls" });
    var runBtn = el("button", { type: "button", class: "btn btn-ghost btn-sm", text: lang === "ko" ? "다시 실행" : "Run again" });

    controls.append(
      control({ label: C.sliders.k, min: 1, max: 50, step: 1, value: S.k, format: function (v) { return v + (lang === "ko" ? "개" : " outcomes"); }, onInput: function (v) { S.k = v; draw(null); } }),
      control({ label: C.sliders.n, min: 20, max: 1000, step: 20, value: S.n, format: function (v) { return "n = " + v; }, onInput: function (v) { S.n = v; draw(null); } }),
      control({ label: C.sliders.effect, min: 0, max: 10, step: 0.5, value: S.effect, format: function (v) { return "+" + fmt(v, 1) + (lang === "ko" ? "점" : " pts"); }, onInput: function (v) { S.effect = v; draw(null); } })
    );

    function oneStudy(rand) {
      var se = 10 * Math.sqrt(2 / S.n);
      var d = S.effect + se * gauss(rand);
      var z = Math.abs(d / se);
      var p = 2 * (1 - normalCdf(z));
      return { p: p, hit: p < 0.05, d: d };
    }

    function draw(results) {
      var k = S.k;
      if (!results) {
        var rand = E.rng(9000 + run * 131 + k * 7 + S.n);
        results = [];
        for (var i = 0; i < k; i++) results.push(oneStudy(rand));
      }
      var hits = results.filter(function (r) { return r.hit; }).length;
      // empirical null false-hit rate over 400 simulated teams (effect ignored for null part)
      var rand2 = E.rng(555 + k);
      var any = 0, TEAMS = 400, totalHit = 0;
      for (var t = 0; t < TEAMS; t++) {
        var h = 0;
        for (var j = 0; j < k; j++) {
          var se = 10 * Math.sqrt(2 / S.n);
          var z0 = Math.abs(gauss(rand2));
          var p0 = 2 * (1 - normalCdf(z0));
          if (p0 < 0.05) h++;
        }
        if (h > 0) any++;
        totalHit += h;
      }
      var pAnyNull = any / TEAMS * 100;
      var theory = (1 - Math.pow(0.95, k)) * 100;
      var power = 0;
      if (S.effect > 0) {
        var r3 = E.rng(77 + S.n);
        var pw = 0, M = 600;
        for (var m = 0; m < M; m++) { if (oneStudy(r3).hit) pw++; }
        power = pw / M * 100;
      }
      // svg grid
      svg.innerHTML = "";
      var cols = Math.min(k, 10), gap = 6;
      var cell = Math.min(44, (540 - (cols - 1) * gap) / cols);
      var rowsN = Math.ceil(k / cols);
      var ox = (560 - (cols * cell + (cols - 1) * gap)) / 2, oy = 16;
      results.forEach(function (r, i) {
        var cx = ox + (i % cols) * (cell + gap), cy = oy + Math.floor(i / cols) * (cell + gap);
        var g = sv("g", {});
        g.append(sv("rect", { x: fmt(cx, 1), y: fmt(cy, 1), width: fmt(cell, 1), height: fmt(cell, 1), rx: 5, fill: r.hit ? "#b0492f" : "#e7e0d1", stroke: r.hit ? "#7d2f1e" : "#cfc6b4", "stroke-width": 1 }));
        g.append(sv("text", { x: fmt(cx + cell / 2, 1), y: fmt(cy + cell / 2 + 4, 1), "text-anchor": "middle", class: "pval", fill: r.hit ? "#fff7ef" : "#6b7480", text: "p=" + (r.p < 0.001 ? "<.001" : fmt(r.p, 2).replace(/^0/, "")) }));
        svg.append(g);
      });
      var gridH = rowsN * (cell + gap);
      svg.setAttribute("viewBox", "0 0 560 " + Math.max(120, gridH + 28));
      cards.innerHTML = "";
      cards.append(
        card(lang === "ko" ? "이번 실행의 '유의' 개수" : "'significant' in this run", hits + " / " + k, "big"),
        card(lang === "ko" ? "효과가 없을 때 하나 이상 '유의'할 이론 확률" : "chance of ≥1 false hit if nothing works (theory)", fmt(theory, 0) + "%", ""),
        card(lang === "ko" ? "같은 조건 400팀 시뮬레이션" : "400 simulated teams, same settings", fmt(pAnyNull, 0) + "%", ""),
        card(S.effect > 0 ? (lang === "ko" ? "진짜 효과 탐지율(검정력)" : "power to detect the true effect") : (lang === "ko" ? "진짜 효과" : "true effect"), S.effect > 0 ? fmt(power, 0) + "%" : "0", "")
      );
      revLead.textContent = C.revealLead.replace("{k}", k).replace("{pAny}", fmt(theory, 0)).replace("{hits}", hits).replace("{fdr}", fmt(theory, 0));
    }
    function card(label, val, cls) {
      return el("div", { class: "stat-card " + cls }, el("span", { class: "stat-card-val", text: val }), el("span", { class: "stat-card-label", text: label }));
    }
    runBtn.addEventListener("click", function () { run++; draw(null); });

    stage.append(
      el("div", { class: "lab-grid" },
        el("div", { class: "lab-left" }, controls, runBtn, cards, revLead),
        el("div", { class: "lab-right" }, svg)
      ),
      el("div", { class: "lab-explain" },
        el("h4", { text: U.explain }), el("p", { text: C.explain }),
        el("h4", { text: U.rule }), el("p", { class: "rule", text: C.rule })
      )
    );
    draw(null);
    return {};
  }

  // =================================================================== DR lab
  function labDR(ctx) {
    var lang = ctx.lang, C = ctx.C, U = ctx.U, stage = ctx.stage;
    var S = { popA: 1000, rA: 5.2, rB: 7.3 };
    var svg = sv("svg", { viewBox: "0 0 560 360", class: "lab-svg", role: "img", "aria-label": lang === "ko" ? "건수와 비율 막대" : "counts and rates bars" });
    var cards = el("div", { class: "stat-cards" });
    var revLead = el("p", { class: "reveal-lead" });
    var controls = el("div", { class: "lab-controls" });
    controls.append(
      control({ label: C.sliders.popA, min: 100, max: 2000, step: 50, value: S.popA, format: function (v) { return commas(v * 1000) + (lang === "ko" ? "명" : " people"); }, onInput: function (v) { S.popA = v; draw(); } }),
      control({ label: C.sliders.ta, min: 1, max: 15, step: 0.1, value: S.rA, format: function (v) { return fmt(v, 1) + (lang === "ko" ? "건/1천 명" : " / 1k"); }, onInput: function (v) { S.rA = v; draw(); } }),
      control({ label: C.sliders.tb, min: 1, max: 15, step: 0.1, value: S.rB, format: function (v) { return fmt(v, 1) + (lang === "ko" ? "건/1천 명" : " / 1k"); }, onInput: function (v) { S.rB = v; draw(); } })
    );

    function draw() {
      var cA = S.popA * S.rA, cB = 150 * S.rB;
      var maxC = Math.max(cA, cB) * 1.18, maxR = Math.max(S.rA, S.rB) * 1.25;
      svg.innerHTML = "";
      // panel titles
      svg.append(sv("text", { x: 140, y: 26, "text-anchor": "middle", class: "panel-title", text: lang === "ko" ? "① 절도 '건수'" : "① thefts (count)" }));
      svg.append(sv("text", { x: 420, y: 26, "text-anchor": "middle", class: "panel-title", text: lang === "ko" ? "② 주민 1,000명당 '건수'" : "② thefts per 1,000 residents" }));
      svg.append(sv("line", { x1: 280, y1: 20, x2: 280, y2: 320, stroke: "#ddd5c6", "stroke-width": 1.5 }));
      // baseline
      svg.append(sv("line", { x1: 30, y1: 300, x2: 250, y2: 300, stroke: "#9aa3ad" }));
      svg.append(sv("line", { x1: 310, y1: 300, x2: 530, y2: 300, stroke: "#9aa3ad" }));
      function bar(x, val, max, col, label, big) {
        var h = Math.max(2, val / max * 220);
        svg.append(sv("rect", { x: x, y: fmt(300 - h, 1), width: 64, height: fmt(h, 1), rx: 5, fill: col }));
        svg.append(sv("text", { x: x + 32, y: fmt(300 - h - 10, 1), "text-anchor": "middle", class: "bar-val", text: label }));
        svg.append(sv("text", { x: x + 32, y: 322, "text-anchor": "middle", class: "bar-name", text: big }));
      }
      bar(58, cA, maxC, "#1c7f86", commas(cA), lang === "ko" ? "A시" : "City A");
      bar(158, cB, maxC, "#c98a1b", commas(cB), lang === "ko" ? "B시" : "City B");
      bar(338, S.rA, maxR, "#1c7f86", fmt(S.rA, 1), lang === "ko" ? "A시" : "City A");
      bar(438, S.rB, maxR, "#c98a1b", fmt(S.rB, 1), lang === "ko" ? "B시" : "City B");
      var moreCount = cA > cB ? (lang === "ko" ? "A시" : "City A") : (lang === "ko" ? "B시" : "City B");
      var moreRate = S.rA > S.rB ? (lang === "ko" ? "A시" : "City A") : (lang === "ko" ? "B시" : "City B");
      svg.append(sv("text", { x: 140, y: 350, "text-anchor": "middle", class: "axis-label", text: (lang === "ko" ? "총건수가 많은 도시: " : "more thefts in total: ") + moreCount }));
      svg.append(sv("text", { x: 420, y: 350, "text-anchor": "middle", class: "axis-label", text: (lang === "ko" ? "위험도가 높은 도시: " : "higher risk per resident: ") + moreRate }));
      cards.innerHTML = "";
      cards.append(
        card(lang === "ko" ? "A시 건수" : "City A count", commas(cA), ""),
        card(lang === "ko" ? "B시 건수" : "City B count", commas(cB), ""),
        card(lang === "ko" ? "A시 비율" : "City A rate", fmt(S.rA, 1) + (lang === "ko" ? "건/1천" : " / 1k"), ""),
        card(lang === "ko" ? "B시 비율" : "City B rate", fmt(S.rB, 1) + (lang === "ko" ? "건/1천" : " / 1k"), "")
      );
      revLead.textContent = C.revealLead.replace("{ta}", fmt(S.rA, 1)).replace("{tb}", fmt(S.rB, 1)).replace("{moreCount}", moreCount).replace("{moreRate}", moreRate);
    }
    function card(label, val, cls) {
      return el("div", { class: "stat-card " + cls }, el("span", { class: "stat-card-val", text: val }), el("span", { class: "stat-card-label", text: label }));
    }

    stage.append(
      el("div", { class: "lab-grid" },
        el("div", { class: "lab-left" }, controls, cards, revLead),
        el("div", { class: "lab-right" }, svg)
      ),
      el("div", { class: "lab-explain" },
        el("h4", { text: U.explain }), el("p", { text: C.explain }),
        el("h4", { text: U.rule }), el("p", { class: "rule", text: C.rule })
      )
    );
    draw();
    return {};
  }

  var LABS = { BR: labBR, CV: labCV, RM: labRM, SB: labSB, PV: labPV, DR: labDR };

  root.UCLabs = { mount: mountLab };
})(typeof window !== "undefined" ? window : globalThis);
