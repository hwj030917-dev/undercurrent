/* Undercurrent — diagnostic engine
 *
 * A small, exact Bayesian cognitive-diagnosis model over 6 binary misconception
 * attributes (2^6 = 64 knowledge profiles), in the spirit of the DINA model
 * (Junker & Sijtsma, 2001).  Every response is scored twice: the answer (4 options)
 * and the warrant behind it ("why").  That yields four response categories:
 *
 *   CC  correct answer, correct warrant      CW  correct answer, wrong warrant
 *   WC  wrong answer,  correct warrant       WW  wrong answer,  wrong warrant
 *
 * The key point ("beyond the right answer"): CW is evidence FOR a misconception,
 * not for mastery.  Given the full profile posterior, the next item is chosen to
 * maximise expected information gain (mutual information, in bits) and the test
 * stops when the six marginal posteriors are settled.
 *
 * Pure arithmetic on typed arrays — deterministic, no network, no dependencies.
 */
(function (root) {
  "use strict";

  var ATTRS = ["BR", "CV", "RM", "SB", "PV", "DR"];
  var K = ATTRS.length;
  var N_PROFILES = 1 << K; // 64
  var PRIOR_ACTIVE = 0.30; // p(a misconception is active), independent across attributes
  var MAX_ITEMS = 12;
  var MIN_ITEMS = 6;
  var MARG_ENTROPY_STOP = 0.90; // bits across the 6 marginals

  // P(response category | attribute active) and | attribute mastered)
  var LIK = {
    active: { CC: 0.04, CW: 0.14, WC: 0.04, WW: 0.78 },
    mastered: { CC: 0.78, CW: 0.12, WC: 0.05, WW: 0.05 }
  };
  // Ablation used for evaluation: only the answer is scored (CW collapses into CC).
  var LIK_ANSWER_ONLY = {
    active: { correct: 0.18, wrong: 0.82 },
    mastered: { correct: 0.90, wrong: 0.10 }
  };
  var CATS = ["CC", "CW", "WC", "WW"];

  function priorPost(p) {
    var prior = p == null ? PRIOR_ACTIVE : p;
    var post = new Float64Array(N_PROFILES);
    var i, j, bits, w;
    for (i = 0; i < N_PROFILES; i++) {
      w = 1;
      for (j = 0; j < K; j++) w *= ((i >> j) & 1) ? prior : (1 - prior);
      post[i] = w;
    }
    return normalize(post);
  }

  function normalize(post) {
    var s = 0, i;
    for (i = 0; i < post.length; i++) s += post[i];
    if (!(s > 0)) { // never happens with positive likelihoods; recover to the prior
      return priorPost();
    }
    var out = new Float64Array(post.length);
    for (i = 0; i < post.length; i++) out[i] = post[i] / s;
    return out;
  }

  function attrIndex(code) {
    var i = ATTRS.indexOf(code);
    if (i < 0) throw new Error("unknown attribute " + code);
    return i;
  }

  function category(optionCorrect, reasonCorrect) {
    if (optionCorrect && reasonCorrect) return "CC";
    if (optionCorrect && !reasonCorrect) return "CW";
    if (!optionCorrect && reasonCorrect) return "WC";
    return "WW";
  }

  function categoryFromItem(item, lang, optIdx, reasonIdx) {
    var c = item[lang];
    return category(optIdx === c.correct, reasonIdx === c.rcorrect);
  }

  // Likelihood P(category | profile s, item targeting attribute a)
  function likelihood(s, aIdx, cat, model) {
    var active = ((s >> aIdx) & 1) === 1;
    if (model === "answer") {
      var ok = cat === "CC" || cat === "CW";
      return active ? (ok ? LIK_ANSWER_ONLY.active.correct : LIK_ANSWER_ONLY.active.wrong)
                    : (ok ? LIK_ANSWER_ONLY.mastered.correct : LIK_ANSWER_ONLY.mastered.wrong);
    }
    return active ? LIK.active[cat] : LIK.mastered[cat];
  }

  // Bayes update: post' ∝ post(s) · P(cat | s, item)
  function update(post, attrCode, cat, model) {
    var a = attrIndex(attrCode);
    var out = new Float64Array(N_PROFILES);
    for (var s = 0; s < N_PROFILES; s++) out[s] = post[s] * likelihood(s, a, cat, model || "full");
    return normalize(out);
  }

  // Shannon entropy (bits) of the full posterior
  function entropy(post) {
    var h = 0;
    for (var s = 0; s < post.length; s++) {
      var p = post[s];
      if (p > 1e-15) h -= p * Math.log2(p);
    }
    return h;
  }

  // Marginal P(attribute active) for each of the 6 attributes
  function marginals(post) {
    var m = new Float64Array(K);
    for (var s = 0; s < N_PROFILES; s++) {
      var p = post[s];
      for (var j = 0; j < K; j++) if ((s >> j) & 1) m[j] += p;
    }
    return m;
  }

  function marginalEntropy(post) {
    var m = marginals(post), h = 0;
    for (var j = 0; j < K; j++) {
      var p = m[j];
      if (p > 1e-12 && p < 1 - 1e-12) h += -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p));
    }
    return h;
  }

  function mapProfile(post) {
    var best = 0, bp = -1, i;
    for (i = 0; i < N_PROFILES; i++) if (post[i] > bp) { bp = post[i]; best = i; }
    return { index: best, prob: bp, bits: bitsOf(best), active: bitsOf(best).map(Boolean) };
  }

  function bitsOf(s) {
    var b = [];
    for (var j = 0; j < K; j++) b.push((s >> j) & 1);
    return b;
  }

  // Expected information gain (bits) of asking `item` next, under posterior `post`.
  // EI = H(post) − Σ_r P(r) H(post | r), with P(r) = Σ_s post(s) L(s, r).
  function infoGain(post, item, model) {
    var a = attrIndex(item.attr);
    var h0 = entropy(post);
    var expH = 0;
    for (var c = 0; c < CATS.length; c++) {
      var cat = CATS[c];
      var joint = new Float64Array(N_PROFILES), pr = 0, s;
      for (s = 0; s < N_PROFILES; s++) {
        var v = post[s] * likelihood(s, a, cat, model || "full");
        joint[s] = v; pr += v;
      }
      if (pr <= 1e-15) continue;
      var hc = 0;
      for (s = 0; s < N_PROFILES; s++) {
        if (joint[s] <= 1e-15) continue;
        var q = joint[s] / pr;
        hc -= q * Math.log2(q);
      }
      expH += pr * hc;
    }
    var g = h0 - expH;
    return g < 0 ? 0 : g;
  }

  // Pick the unasked item with the highest expected information gain.
  function chooseNext(post, items, askedIds, model) {
    var best = null, bestGain = -1;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (askedIds[it.id]) continue;
      var g = infoGain(post, it, model || "full");
      if (g > bestGain + 1e-12) { bestGain = g; best = it; }
    }
    return best ? { item: best, gain: bestGain } : null;
  }

  function shouldStop(post, askedCount) {
    if (askedCount >= MAX_ITEMS) return true;
    if (askedCount >= MIN_ITEMS && marginalEntropy(post) <= MARG_ENTROPY_STOP) return true;
    return false;
  }

  // Verdict on one attribute from its marginal probability
  function verdict(p) {
    if (p >= 0.75) return "gap";
    if (p <= 0.25) return "clear";
    return "unclear";
  }

  // ---- deterministic RNG (mulberry32) for simulations and demo data -------------
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Draw a response category for a true profile bit (1 = active) on an item.
  function sampleCategory(active, rand, model) {
    var table = model === "answer"
      ? (active ? { CC: LIK_ANSWER_ONLY.active.correct, CW: 0, WC: 0, WW: LIK_ANSWER_ONLY.active.wrong }
                : { CC: LIK_ANSWER_ONLY.mastered.correct, CW: 0, WC: 0, WW: LIK_ANSWER_ONLY.mastered.wrong })
      : (active ? LIK.active : LIK.mastered);
    var u = rand(), acc = 0;
    for (var i = 0; i < CATS.length; i++) {
      acc += table[CATS[i]];
      if (u <= acc) return CATS[i];
    }
    return "WW";
  }

  // Pick an actual (optionIdx, reasonIdx) for a category, for UI demos/tests
  function pickForCategory(c, rand) {
    if (c === "CC") return { optionCorrect: true, reasonCorrect: true };
    if (c === "CW") return { optionCorrect: true, reasonCorrect: false };
    if (c === "WC") return { optionCorrect: false, reasonCorrect: true };
    return { optionCorrect: false, reasonCorrect: false };
  }

  var api = {
    ATTRS: ATTRS, K: K, N_PROFILES: N_PROFILES, PRIOR_ACTIVE: PRIOR_ACTIVE,
    MAX_ITEMS: MAX_ITEMS, MIN_ITEMS: MIN_ITEMS, MARG_ENTROPY_STOP: MARG_ENTROPY_STOP,
    LIK: LIK, LIK_ANSWER_ONLY: LIK_ANSWER_ONLY, CATS: CATS,
    priorPost: priorPost, normalize: normalize, attrIndex: attrIndex,
    category: category, categoryFromItem: categoryFromItem, likelihood: likelihood,
    update: update, entropy: entropy, marginals: marginals, marginalEntropy: marginalEntropy,
    mapProfile: mapProfile, bitsOf: bitsOf, infoGain: infoGain, chooseNext: chooseNext,
    shouldStop: shouldStop, verdict: verdict, rng: rng, sampleCategory: sampleCategory,
    pickForCategory: pickForCategory
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.UCEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
