# BIBLE — Level-3 re-chained tracks: "LLM Serving" and "RL for LLMs"

Two new forced-chain tracks replace scattered lessons:

| Track | Folder | Title (exact, used in every `<title>`) | Chain | Kit |
|---|---|---|---|---|
| LLM Serving | `all_lessons/llm_serving/` | `LLM Serving, from first principles` | `tools/serving_qa/lessons.json` (19) | `tools/serving_qa/` |
| RL for LLMs | `all_lessons/rl_for_llms/` | `RL for LLMs, from first principles` | `tools/rlllm_qa/lessons.json` (20) | `tools/rlllm_qa/` |

Each lessons.json entry has `file`, `short`, `forcedBy`, `thisStep`, `forces` and **`sources`**: the existing lessons it
absorbs. Every old lesson appears in exactly one entry's sources; when the track ships, each old lesson becomes a redirect to
the new lesson that absorbed it. So **nothing a source lesson teaches may be lost**: every derivation, worked number, pitfall,
widget idea and interview prompt in a source either appears in the new lesson or is deliberately dropped with a reason in your
report (wrong, obsolete, or duplicated elsewhere in the chain — name where).

The exemplar for page structure, voice and widget code is the MoE series: `all_lessons/moe/01_more_parameters_same_flops.html`
and its `tools/moe_qa/BIBLE_moe.md` §1–2 (red lines and page skeleton) — apply them here with these substitutions:
- crumbs: `../index.html` "all_lessons" / `index.html` "LLM Serving" (or "RL for LLMs"); step pill `lesson N / 19` (or `/ 20`);
- verifier: `node tools/consolidate/verify_track.js llm_serving tools/serving_qa/lessons.json "LLM Serving, from first principles" NN`
  (or `rl_for_llms tools/rlllm_qa/lessons.json "RL for LLMs, from first principles" NN`);
- no shared lab file is required; each lesson's widget is self-contained in its page (port and improve the best widget among its
  sources where one exists). Deterministic, one `.widget`, a canvas, "Show the core JS".
- check scripts: `tools/serving_qa/checks/NN.js` or `tools/rlllm_qa/checks/NN.js` print every computed number the prose quotes.

## Facts
- The fact base is `tools/serving_qa/FACTS_serving.md` or `tools/rlllm_qa/FACTS_rlllm.md` (written by a research pass), plus claims
  already in the source lessons. A claim carried over from a source lesson must be checked if it is a number about a real
  system, model or paper: confirm it in the primary source or the FACTS file, or drop it. Mark nothing as fact that you have not
  confirmed. Add new verified facts to the FACTS file under `## Addenda (writer NN)` with URL and a short quote.
- Hardware: H100/H800, GB200/GB300 NVL72 only. No Vera Rubin. Constants as in BIBLE_moe §5.
- vLLM is described as the **V1 engine** (separate EngineCore process, unified token-budget scheduler with chunked prefill on by default,
  prefix caching on by default, preemption by recompute). V0 appears only as history ("the original engine did X; V1 does Y").

## What is new relative to the sources (must be covered)
Serving: V1 engine structure (07, 11); recompute vs swap (08, already rewritten in vllm/11 — reuse it); KV tiering and KV-aware
routing (10: LMCache, Mooncake, NIXL, llm-d / Dynamo — only what FACTS confirms); EAGLE-3 and MTP heads as drafters (12); MLA and
FP8 KV (03); wide-EP MoE serving + EPLB (16, link `../moe/12_serving_moe.html`); block-scaled FP4 (18).
RL for LLMs: GSPO and CISPO (06); k1/k2/k3 KL estimators (04); rubric rewards and LLM judges (08); pass@k vs pass@1 (10);
cold start and the mid-training ceiling (11, link `../cs336/lessons/15b_midtraining.html`); length control and thinking budgets (12);
async with staleness bound, partial rollouts, TIS (16); training–inference mismatch incl. MoE routing replay (17, link
`../moe/13_moe_meets_rl.html`); on-policy distillation (19); the recipe (20) consistent with the updated
`../reinforcement_learning/lessons/51_why_rl_today.html` table.

## Seams
Copy `forcedBy`, `thisStep`, `forces` verbatim into the `.chain` callout. Lesson 1's prev is `index.html`; the last lesson's next is
`index.html`. "Where this points next" lands on the next lesson's "Forced by" sentence. Serving 01 may link back to
`../cs336/lessons/18_inference.html` and `../llm_from_scratch/lessons/index.html`; RL 01 links back to the classical track
`../reinforcement_learning/lessons/index.html` for the MDP and policy-gradient background.

## House rules
Pronoun-neutral. No LaTeX. No TODO/FACTS/BIBLE words in pages. Do not edit files outside the lessons you own and their check
scripts (not the old source lessons, not the master index, not other tracks). Do not commit; do not start servers or browser
tabs; do not spawn sub-agents.
Machine rule (this Mac has 16 GB): run every heavy check through `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command>
[args...]`, one heavy command per call; never in the background or in parallel to get around the lock. One verify run or one
check script is light.
