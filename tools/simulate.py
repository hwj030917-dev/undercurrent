#!/usr/bin/env python3
"""Monte-Carlo evaluation of Undercurrent's diagnostic engine.

Mirrors src/engine.js (same priors, likelihoods, entropy, expected information gain and
stopping rule) and runs four conditions over simulated learners whose true misconception
profile is known:

  adaptive+reason   adaptive item choice, answer AND warrant scored (the product)
  random+reason     fixed random order, answer AND warrant scored
  adaptive+answer   adaptive item choice, only the answer scored (no "why" step)
  random+answer     random order, only the answer scored

Outputs docs/eval_results.json and docs/eval-chart.png.

    python3 tools/simulate.py
"""
import json
import os
import sys
import math
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOCS = os.path.join(ROOT, "docs")

ATTRS = ["BR", "CV", "RM", "SB", "PV", "DR"]
K = 6
N_PROFILES = 1 << K
PRIOR_ACTIVE = 0.30
MAX_ITEMS, MIN_ITEMS = 12, 6
MARG_ENTROPY_STOP = 0.90

CATS = ["CC", "CW", "WC", "WW"]
LIK = {
    "active": dict(CC=0.04, CW=0.14, WC=0.04, WW=0.78),
    "mastered": dict(CC=0.78, CW=0.12, WC=0.05, WW=0.05),
}
LIK_ANSWER_ONLY = {
    "active": {"correct": 0.18, "wrong": 0.82},
    "mastered": {"correct": 0.90, "wrong": 0.10},
}

# 64 profiles x 6 attributes
BITS = np.array([[(s >> j) & 1 for j in range(K)] for s in range(N_PROFILES)], dtype=np.int8)
PRIOR = np.prod(np.where(BITS == 1, PRIOR_ACTIVE, 1 - PRIOR_ACTIVE), axis=1).astype(np.float64)
PRIOR /= PRIOR.sum()

# 24 items: (id, attr_index), mirroring src/content.js ordering
ITEMS = []
for code in ATTRS:
    for n in range(1, 5):
        ITEMS.append((f"{code.lower()}{n}", ATTRS.index(code)))
N_ITEMS = len(ITEMS)


def update(post, a, cat, model):
    if model == "answer":
        ok = cat in ("CC", "CW")
        la = LIK_ANSWER_ONLY["active"]["correct" if ok else "wrong"]
        lm = LIK_ANSWER_ONLY["mastered"]["correct" if ok else "wrong"]
    else:
        la = LIK["active"][cat]
        lm = LIK["mastered"][cat]
    L = np.where(BITS[:, a] == 1, la, lm)
    out = post * L
    return out / out.sum()


def entropy(post):
    p = post[post > 1e-15]
    return float(-(p * np.log2(p)).sum())


def marginals(post):
    return BITS.T @ post  # shape (6,)


def marginal_entropy(post):
    m = np.clip(marginals(post), 1e-12, 1 - 1e-12)
    return float(-(m * np.log2(m) + (1 - m) * np.log2(1 - m)).sum())


def info_gain(post, a, model):
    h0 = entropy(post)
    exp_h = 0.0
    for cat in CATS:
        if model == "answer":
            ok = cat in ("CC", "CW")
            la = LIK_ANSWER_ONLY["active"]["correct" if ok else "wrong"]
            lm = LIK_ANSWER_ONLY["mastered"]["correct" if ok else "wrong"]
        else:
            la, lm = LIK["active"][cat], LIK["mastered"][cat]
        L = np.where(BITS[:, a] == 1, la, lm)
        joint = post * L
        pr = joint.sum()
        if pr <= 1e-15:
            continue
        q = joint / pr
        q = q[q > 1e-15]
        exp_h += pr * float(-(q * np.log2(q)).sum())
    return max(0.0, h0 - exp_h)


def choose_next(post, asked, model):
    best_i, best_g = None, -1.0
    for i, (_id, a) in enumerate(ITEMS):
        if i in asked:
            continue
        g = info_gain(post, a, model)
        if g > best_g + 1e-12:
            best_g, best_i = g, i
    return best_i, best_g


def draw_response(active, cat_list, probs, rng):
    u = rng.random()
    acc = 0.0
    for c, p in zip(cat_list, probs):
        acc += p
        if u <= acc:
            return c
    return cat_list[-1]


GEN_HARD = {  # a "real world" that is noisier than the engine's assumed likelihoods
    "active": dict(CC=0.10, CW=0.25, WC=0.05, WW=0.60),
    "mastered": dict(CC=0.65, CW=0.10, WC=0.10, WW=0.15),
}


def run(seed=20261227, n_sims=2000, model="full", adaptive=True, stop=True, fixed_k=None, gen=None):
    rng = np.random.default_rng(seed)
    profile_acc = 0
    attr_acc = 0.0
    marg_ent = 0.0
    items_used = 0
    conf_sum = 0.0
    gap_true = gap_pred = gap_hit = 0
    for _ in range(n_sims):
        truth = (rng.random(K) < PRIOR_ACTIVE).astype(np.int8)
        s_true = int(sum(int(truth[j]) << j for j in range(K)))
        post = PRIOR.copy()
        asked = set()
        order = list(range(N_ITEMS))
        if not adaptive:
            rng.shuffle(order)
        count = 0
        while count < (fixed_k if fixed_k is not None else MAX_ITEMS):
            if adaptive:
                i, _g = choose_next(post, asked, model)
            else:
                i = next((x for x in order if x not in asked), None)
            if i is None:
                break
            a = ITEMS[i][1]
            active = bool(truth[a])
            if model == "answer":
                cats, probs = (["CC", "WW"], [LIK_ANSWER_ONLY["active"]["correct"], LIK_ANSWER_ONLY["active"]["wrong"]]) if active else \
                              (["CC", "WW"], [LIK_ANSWER_ONLY["mastered"]["correct"], LIK_ANSWER_ONLY["mastered"]["wrong"]])
            else:
                cats = CATS
                table = gen if gen is not None else LIK
                probs = [table["active" if active else "mastered"][c] for c in CATS]
            cat = draw_response(active, cats, probs, rng)
            post = update(post, a, cat, model)
            asked.add(i)
            count += 1
            if fixed_k is None and stop and count >= MIN_ITEMS and marginal_entropy(post) <= MARG_ENTROPY_STOP:
                break
        items_used += count
        map_idx = int(np.argmax(post))
        conf_sum += float(post[map_idx])
        profile_acc += int(map_idx == s_true)
        m = marginals(post)
        pred = (m >= 0.5).astype(np.int8)
        attr_acc += float((pred == truth).mean())
        marg_ent += marginal_entropy(post)
        # "confirmed gap" verdicts: p >= 0.75
        for j in range(K):
            if m[j] >= 0.75:
                gap_pred += 1
                gap_hit += int(truth[j] == 1)
            if truth[j] == 1:
                gap_true += 1
        if model == "answer":
            pass
    n = n_sims
    return {
        "profile_accuracy": profile_acc / n,
        "attribute_accuracy": attr_acc / n,
        "mean_marginal_entropy_bits": marg_ent / n,
        "mean_items_used": items_used / n,
        "mean_map_confidence": conf_sum / n,
        "confirmed_gap_precision": (gap_hit / gap_pred) if gap_pred else None,
        "confirmed_gap_recall": (gap_hit / gap_true) if gap_true else None,
        "n_sims": n,
    }


def main():
    results = {"config": {"prior_active": PRIOR_ACTIVE, "likelihood": LIK, "likelihood_answer_only": LIK_ANSWER_ONLY,
                           "min_items": MIN_ITEMS, "max_items": MAX_ITEMS, "marg_entropy_stop": MARG_ENTROPY_STOP,
                           "n_items": N_ITEMS, "n_sims": 2000, "seed": 20261227}}
    print("Stopping-rule runs (adaptive, answer+warrant scored)…")
    results["adaptive_full"] = run(model="full", adaptive=True, stop=True)
    results["random_full"] = run(model="full", adaptive=False, stop=True)
    results["adaptive_answer_only"] = run(model="answer", adaptive=True, stop=True)

    print("Fixed-length curve k = 4..12 …")
    curve = {"k": [], "adaptive_full": [], "random_full": [], "adaptive_answer_only": [], "random_answer_only": []}
    for k in [4, 6, 8, 10, 12]:
        curve["k"].append(k)
        for key, kw in [("adaptive_full", dict(model="full", adaptive=True)),
                        ("random_full", dict(model="full", adaptive=False)),
                        ("adaptive_answer_only", dict(model="answer", adaptive=True)),
                        ("random_answer_only", dict(model="answer", adaptive=False))]:
            r = run(model=kw["model"], adaptive=kw["adaptive"], stop=False, fixed_k=k)
            curve[key].append({kk: r[kk] for kk in ("profile_accuracy", "attribute_accuracy", "mean_marginal_entropy_bits")})
            print(f"  k={k:2d} {key:20s} profile={r['profile_accuracy']:.3f} attrs={r['attribute_accuracy']:.3f} H={r['mean_marginal_entropy_bits']:.2f}")
    results["curve"] = curve

    print("Sensitivity — responses generated from a noisier table than the engine assumes …")
    results["sensitivity_misspecified"] = run(model="full", adaptive=True, stop=True, gen=GEN_HARD, seed=777)
    results["config"]["sensitivity_generating_table"] = GEN_HARD
    print("  ", json.dumps({k: round(v, 4) if isinstance(v, float) else v for k, v in results["sensitivity_misspecified"].items()}))

    # first-question information gain from the prior (same for every attribute)
    g0 = [info_gain(PRIOR, a, "full") for a in range(K)]
    results["prior_info_gain_bits_per_item"] = float(np.mean(g0))
    print("Prior info gain per item (bits):", round(results["prior_info_gain_bits_per_item"], 4))
    print("adaptive_full:", json.dumps(results["adaptive_full"], indent=2))

    os.makedirs(DOCS, exist_ok=True)
    with open(os.path.join(DOCS, "eval_results.json"), "w") as f:
        json.dump(results, f, indent=2)
    make_chart(results)


def make_chart(results):
    try:
        import matplotlib
        matplotlib.use("Agg")
        import matplotlib.pyplot as plt
        from matplotlib import font_manager
    except Exception as e:  # pragma: no cover
        print("matplotlib unavailable, skipping chart:", e)
        return
    # Korean font if present
    for fp in ["/workspace/.fonts/NotoSansCJKkr-Bold.otf", "/workspace/scripts/fonts/NotoSansKR-Regular-sub.ttf"]:
        if os.path.exists(fp):
            font_manager.fontManager.addfont(fp)
            plt.rcParams["font.family"] = "Noto Sans CJK KR"
            break

    c = results["curve"]
    k = c["k"]
    fig, axes = plt.subplots(1, 2, figsize=(12.8, 5.2), dpi=200)
    fig.patch.set_facecolor("#f7f3ea")
    for ax in axes:
        ax.set_facecolor("#f7f3ea")
        for s in ("top", "right"):
            ax.spines[s].set_visible(False)
        ax.spines["left"].set_color("#9aa3ad")
        ax.spines["bottom"].set_color("#9aa3ad")
        ax.tick_params(colors="#2a3440")
        ax.grid(axis="y", color="#d9d2c3", lw=0.8, alpha=0.8)
        ax.set_axisbelow(True)

    cols = {"adaptive_full": ("#1c7f86", "adaptive, answer and warrant (the product)"),
            "random_full": ("#6a5aa8", "random order, answer and warrant"),
            "adaptive_answer_only": ("#b0492f", "adaptive, answer only (no 'why' step)")}
    ax = axes[0]
    for key, (col, lab) in cols.items():
        ys = [d["profile_accuracy"] * 100 for d in c[key]]
        ax.plot(k, ys, marker="o", ms=4, lw=2.2, color=col, label=lab)
        ax.annotate(f"{ys[-1]:.0f}%", (k[-1], ys[-1]), xytext=(6, -3), textcoords="offset points", color=col, fontsize=9, fontweight="bold")
    ax.set_title("Exact misconception-profile recovery (MAP)", fontsize=12.5, fontweight="bold", color="#16222f", loc="left")
    ax.set_xlabel("items answered", color="#2a3440")
    ax.set_ylabel("simulated learners recovered exactly (%)", color="#2a3440")
    ax.set_ylim(0, 100)
    ax.set_xticks(k)

    ax = axes[1]
    for key, (col, lab) in cols.items():
        ys = [d["attribute_accuracy"] * 100 for d in c[key]]
        ax.plot(k, ys, marker="o", ms=4, lw=2.2, color=col, label=lab)
    ax.set_title("Per-trap accuracy (6 binary attributes)", fontsize=12.5, fontweight="bold", color="#16222f", loc="left")
    ax.set_xlabel("items answered", color="#2a3440")
    ax.set_ylabel("attributes correctly diagnosed (%)", color="#2a3440")
    ax.set_ylim(50, 100)
    ax.set_xticks(k)

    handles, labels = axes[0].get_legend_handles_labels()
    fig.legend(handles, labels, loc="lower center", ncol=3, frameon=False, fontsize=9, bbox_to_anchor=(0.5, -0.12))
    fig.suptitle("Undercurrent engine — 2,000 simulated learners per point, true misconception profile known (seed 20261227)", fontsize=10, color="#5b6672", x=0.01, ha="left")
    fig.tight_layout(rect=(0, 0.02, 1, 1))
    out = os.path.join(DOCS, "eval-chart.png")
    fig.savefig(out, bbox_inches="tight", facecolor=fig.get_facecolor())
    plt.close(fig)
    print("chart saved:", out)


if __name__ == "__main__":
    sys.exit(main())
