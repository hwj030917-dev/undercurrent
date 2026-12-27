# AI reason reader — evaluation

The optional free-text reader sends a learner's sentence, the scenario and its three warrants to the Adaption API (`/api/v1/chat/completions`, temperature 0, JSON-only prompt; see `tools/ai_server.py`). `tools/ai_eval_set.json` holds **33 hand-written sentences**: for six scenarios (one per trap) a paraphrase of each of the three warrants (the sound one and the two trap warrants) in English and Korean, plus three off-topic sentences that should return `null`. A prediction is correct only if the numbered warrant matches the key (0-based index).

| model | accuracy | EN | KO | trap-warrant recall | null handled | prompt tok | completion tok | est. credits | time |
|---|---|---|---|---|---|---|---|---|---|
| `gemma-4-31b-it` | **100.0%** (33/33) | 100% | 100% | 18/18 | 3/3 | 18187 | 1771 | 0.00224 | 56.0 s |
| `glm-5.3-flash` | **66.7%** (22/33) | 57% | 83% | 8/18 | 3/3 | 18489 | 19786 | 0.01267 | 222.6 s |
| `deepseek-v4.1-flash-1017` | **84.8%** (28/33) | 86% | 83% | 13/18 | 3/3 | 18525 | 17869 | 0.027 | 96.1 s |

Costs use Adaption's published per-million-token rates (`docs.adaptionlabs.ai/inference-stacks/models`), e.g. `gemma-4-31b-it` at 0.09 / 0.34 credits per 1M input / output tokens. The account holds 1,500 free credits from hackathon sponsor grants, has **no payment method and no auto-recharge**, and every call is logged in `docs/ai_usage.jsonl`.

Cumulative logged spend in this repository at the end of the run: **167 calls, 93381 + 67307 tokens, ≈ 0.07415 credits** (well under 0.01% of the free grant).

## Per-sentence results (first model in the table)

| item | lang | expected | predicted | ok | conf |
|---|---|---|---|---|---|
| br1 | en | 1 | 1 | ✓ | 1.00 |
| br1 | en | 2 | 2 | ✓ | 1.00 |
| br1 | en | 3 | 3 | ✓ | 1.00 |
| br1 | ko | 1 | 1 | ✓ | 1.00 |
| br1 | ko | 2 | 2 | ✓ | 1.00 |
| cv2 | en | 1 | 1 | ✓ | 1.00 |
| cv2 | en | 2 | 2 | ✓ | 1.00 |
| cv2 | en | 3 | 3 | ✓ | 1.00 |
| cv2 | ko | 1 | 1 | ✓ | 1.00 |
| cv2 | ko | 2 | 2 | ✓ | 1.00 |
| rm1 | en | 1 | 1 | ✓ | 1.00 |
| rm1 | en | 2 | 2 | ✓ | 1.00 |
| rm1 | en | 3 | 3 | ✓ | 1.00 |
| rm1 | ko | 1 | 1 | ✓ | 1.00 |
| rm1 | ko | 3 | 3 | ✓ | 1.00 |
| sb3 | en | 1 | 1 | ✓ | 1.00 |
| sb3 | en | 2 | 2 | ✓ | 1.00 |
| sb3 | en | 3 | 3 | ✓ | 1.00 |
| sb3 | ko | 1 | 1 | ✓ | 1.00 |
| sb3 | ko | 2 | 2 | ✓ | 1.00 |
| pv1 | en | 1 | 1 | ✓ | 1.00 |
| pv1 | en | 2 | 2 | ✓ | 1.00 |
| pv1 | en | 3 | 3 | ✓ | 1.00 |
| pv1 | ko | 1 | 1 | ✓ | 1.00 |
| pv1 | ko | 3 | 3 | ✓ | 1.00 |
| dr1 | en | 1 | 1 | ✓ | 1.00 |
| dr1 | en | 2 | 2 | ✓ | 1.00 |
| dr1 | en | 3 | 3 | ✓ | 1.00 |
| dr1 | ko | 1 | 1 | ✓ | 1.00 |
| dr1 | ko | 2 | 2 | ✓ | 1.00 |
| br1 | en | null | null | ✓ | 1.00 |
| rm1 | en | null | null | ✓ | 1.00 |
| pv1 | en | null | null | ✓ | 0.90 |

Calls that hit the 2400-token cap before finishing (the reasoning-heavy models do this on some prompts) count as misses: `gemma-4-31b-it` 0, `glm-5.3-flash` 3, `deepseek-v4.1-flash-1017` 1. The product's default is `gemma-4-31b-it`, which never truncated and matched every sentence.

**Reading this honestly.** This is a tiny hand-labelled set written by the author, not a benchmark. It checks that the prompt and model map natural paraphrases to the right warrant, including Korean, and that off-topic input is declined. Mistakes here matter less in the product than they would in a graded test: the AI read only pre-selects one of the three warrants, the learner sees the matched warrant and the confidence, and can change it before submitting.
