# BIBLE — "Mixture of Experts, from first principles"

Series folder: `all_lessons/moe/` (flat: lessons, `index.html`, `style.css`, `moe_lab.js` all side by side).
Kit: `tools/moe_qa/` — `lessons.json` (the chain, exact seam text), `FACTS_moe.md` (the only fact base),
`verify_moe.js` (structure + widget gate), `checks/NN.js` (one per lesson: recomputes every number the prose quotes).
Exemplar: `all_lessons/moe/01_more_parameters_same_flops.html` — copy its skeleton exactly.

## 0. What this series is

A forced chain of 14 lessons. Each lesson exists because the previous one left a problem it could not solve,
and each ends by naming the problem it cannot solve. The reader should be able to rebuild a 2025–26 frontier
MoE (DeepSeek-V3, Kimi K2, Qwen3, gpt-oss, GLM-4.5) from nothing, and know *why* each design choice is there.

Selection rule (the user's): include techniques that **started in papers and became frontier-lab standard**.
History is told only as far as it explains a choice that survives. Noisy top-k, CV² importance losses,
expert-choice routing: mention as the road not taken, in a sentence or two, never as current practice.

Audience: an engineer who knows a Transformer block, softmax, backprop, Adam, data/tensor parallelism at the
level of cs336 lessons 08–09. English. Plain, concrete, derivation-first. Numbers over adjectives.

## 1. Red lines (a lesson that breaks one is rejected)

1. **Facts only from `FACTS_moe.md`.** Any number about a real model, paper, library or system must be in that
   file. Respect its CORRECTIONS and DO NOT CLAIM lists literally. If you need a fact that is not there, read the
   primary source yourself (arXiv / official README / official HF config.json), then append it to FACTS under a
   new heading `## F. Addenda (writer NN)` with tag, source URL and one-line quote. Never cite FACTS item codes in
   the HTML (the verifier rejects "FACTS B11"); cite the paper by name and link it in the Sources callout.
2. **No Vera Rubin.** Hardware stops at H100 / H800 and GB200 / GB300 NVL72. The verifier rejects "Rubin".
3. **Every number you compute is node-checked.** Toy results come from running `moe_lab.js` in node with the
   exact settings the widget uses; analytic numbers from a script. Put the script in `tools/moe_qa/checks/NN.js`
   (it must run with `node tools/moe_qa/checks/NN.js` from the repo root and print every quoted number). Do not
   round in a way that changes meaning; do not quote a toy number the widget cannot reproduce.
4. **Deterministic widgets.** No `Math.random`, no `Date`. Seeds via `MOE.rng`. Same input, same picture.
5. **Pronoun-neutral.** Researchers and readers are "they" or named teams ("the DeepSeek team"). Never "he/she".
6. **No LaTeX.** Math is HTML: `<span class="math">f<sub>i</sub> · P<sub>i</sub></span>`, block formulas with
   `<p class="math block">…</p>`. Use real symbols (·, ×, Σ, ≈, ≤, →, ∂).
7. **Toy honesty.** The toy is a toy. When a toy result agrees with the literature, say the toy *illustrates* it.
   When it does not (see §6 "toy truths"), say so and teach from the analytic argument or the published evidence.
8. **No working vocabulary in the page:** no TODO, BIBLE, FACTS, "spec", "writer".
9. **Heavy checks on this Mac go one at a time** through `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh
   <command>`. A `node` run of one lesson's check script or `verify_moe.js NN` is light and needs no lock.
   Never run checks in the background or in parallel to get around the lock.

## 2. Page skeleton (copy from lesson 01; the verifier enforces it)

```
<!doctype html> … <title>NN · Short title | Mixture of Experts, from first principles</title>
<link rel="stylesheet" href="style.css">
<header class="topnav"><div class="inner"><a class="crumb-link" href="../index.html">all_lessons</a><span class="crumb">/</span>
  <a class="crumb-link" href="index.html">Mixture of Experts</a><span class="crumb">/</span><span class="crumb">NN · short</span>
  <span class="step-pill">lesson N / 14</span></div></header>
<main>
<h1>…</h1>
<p class="subtitle">two or three sentences: the problem and the answer</p>
<div class="callout source-note"><div class="label">The thesis, here</div>one paragraph</div>
<div class="callout"><div class="label">Linear position</div>
  <div class="chain"><span><b>Forced by NN</b>{forcedBy}</span><span class="this"><b>This step</b>{thisStep}</span><span><b>Forces NN</b>{forces}</span></div>
</div>
<div class="callout"><div class="label">The plan</div>numbered moves (1)…(n)</div>
<h2>1 · …</h2> … at least 3 numbered sections, typically 5–7
<div class="widget" id="wNN"> .title .hint .controls (label.inline + input + span.val) <canvas id="wNN-canvas">
  .readout (.metric > .k + .v) <details><summary>Show the core JS</summary><pre><code>…</code></pre></details></div>
<h2>Where this points next</h2> one or two paragraphs that land exactly on lessons.json "forces"
<div class="callout ok"><div class="label">Takeaway</div>…</div>
<h2>Interview prompts</h2><ul class="prompt-list"> 6–8 <li>question <em>(§n — the answer in one line)</em></li></ul>
<div class="callout source-note"><div class="label">Sources</div>linked papers / READMEs used</div>
<footer class="lesson-nav"><a href="PREV"><span class="dir">Previous</span><span class="ttl">…</span></a>
  <a class="next" href="NEXT"><span class="dir">Next</span><span class="ttl">…</span></a></footer>
</main>
<script src="moe_lab.js"></script>   (only if the widget trains or samples)
<script> … </script>
```

- Chain text: copy `forcedBy`, `thisStep`, `forces` from `lessons.json` verbatim (lesson 14 has no "Forces";
  use `<span><b>Closes</b>the series</span>`). Lesson 1's prev is `index.html`; lesson 14's next is `index.html`.
- Exactly one `.widget`, with a canvas. The **first range slider** must visibly change the output (dom_probe).
- Size 22–45 KB. Callouts available: `callout`, `callout ok`, `callout bad`, `callout source-note`.
  Other classes in style.css: `topic-grid/topic-card(.k .v .s)`, `chips/chip`, `math`, `math block`, tables.
- Widget scripts: ids prefixed `wNN-`. Use `devicePixelRatio` for a crisp canvas (see lesson 01 `fit()`).
  Training in the browser must stay under ~1.5 s per interaction: cache results per setting; train on `change`
  for expensive sliders and only redraw on `input`. If a sweep is needed for a curve, compute it once at load.
- "Show the core JS" shows the 10–30 lines that carry the idea (escape `<`, `>`, `&`).

## 3. The chain (see lessons.json for exact seam text)

| # | file | the problem it inherits → what it builds |
|---|------|-------------------------------------------|
| 01 | 01_more_parameters_same_flops | dense couples params and FLOPs → E experts, k active |
| 02 | 02_the_router | discrete choice has no gradient → gates carry the gradient |
| 03 | 03_collapse_and_the_aux_loss | rich-get-richer loop → f·P aux loss, z-loss, straggler cost |
| 04 | 04_capacity_and_dropless | per-batch imbalance vs fixed blocks → capacity factor, drops, dropless grouped GEMM |
| 05 | 05_fine_grained_experts | expert shape → many small experts, combinatorics |
| 06 | 06_shared_experts | duplicated common knowledge → always-on shared experts, and the accounting |
| 07 | 07_aux_loss_free_balancing | aux gradient interferes → bias balancing; sequence vs global-batch scope |
| 08 | 08_how_sparse | how sparse → scaling laws, activation ratio, memory |
| 09 | 09_expert_parallelism | experts don't fit → EP, dispatch/combine all-to-all, node-limited routing |
| 10 | 10_hiding_the_all_to_all | GPUs idle during comms → two-micro-batch overlap, DualPipe, DeepEP |
| 11 | 11_stability_at_scale | low precision flips discrete choices → fp32 router, z-loss, init, upcycling |
| 12 | 12_serving_moe | decode is memory-bound → B·k/E, wide EP, redundant experts (EPLB) |
| 13 | 13_moe_meets_rl | two engines route differently → routing replay (R3), GSPO |
| 14 | 14_capstone | assemble → rebuild published configs and their bill |

## 4. Per-lesson specs

Section counts are suggestions; the seams, the facts to use, and the widget idea are requirements.
"Use" lists FACTS items; anything you state about them must match that item.

### 01 — More parameters, same FLOPs (written; the exemplar)

### 02 — The router
- Sections: (1) the job: pick k of E per token, from a linear score z = R·x; (2) why argmax has no gradient and
  how the gate value fixes it: y = Σ<sub>i∈S</sub> g<sub>i</sub>·E<sub>i</sub>(x), ∂y/∂z flows only through g, only
  for selected experts (derive ∂L/∂z<sub>j</sub> for softmax-over-all); (3) three gate styles used today:
  softmax over all experts then keep top-k weights (Switch k=1; Qwen3 renormalises the top-k, OLMoE does not),
  softmax over only the selected logits (Mixtral, gpt-oss), sigmoid scores normalised over the selected
  (DeepSeek-V3, Kimi K2, GLM-4.5, MiniMax-M2); (4) **the k = 1 trap**: with softmax over the selected only, or with
  sigmoid-normalised gates, k = 1 makes g ≡ 1 and the router gets zero gradient from the task loss — derive it, show
  it in the toy (router weights do not move), and note Llama 4 is reported (HF code only) to apply a sigmoid to its
  top-1 logit, i.e. it does not normalise — keep that hedged; (5) roads not taken in one paragraph: noisy top-k
  (2017) and expert choice (2022), and why decoders avoid expert choice (causality; A7).
- Widget: gate style select (softmax-all / top-k softmax / sigmoid-normalised) × k slider (1–4); train the toy;
  canvas = loss curve + router-weight-change curve; readouts: eval loss, ‖ΔR‖ (router movement), mean gate of top-1.
- Use: A1 (brief), A3, A7, B11 gating, C15, C16, C19, C22 normalisation bullet, C18 (SECONDARY, hedged).

### 03 — Collapse and the auxiliary loss
- Sections: (1) the loop: router prefers experts that help; experts improve only on tokens they get; show in toy
  with `balance:'none'` (count dead experts at topics &lt; experts); (2) what to measure: f<sub>i</sub> (count,
  not differentiable) and P<sub>i</sub> (mean probability, differentiable); derive why Σ f<sub>i</sub>P<sub>i</sub> is
  minimised by uniform routing at 1/N and why Switch multiplies by N (so the value is 1 when balanced);
  the gradient pushes down P<sub>i</sub> most where f<sub>i</sub> is largest; (3) α is a trade: too small → collapse,
  too large → the router stops following the task (toy sweep of α; Switch used 10⁻², OLMoE 0.01); (4) z-loss: the
  formula, why logits grow, what it costs (OLMoE ~2% throughput) and what it bought (ST-MoE stability table);
  (5) the systems cost of imbalance: with experts on different GPUs the step waits for the busiest expert, so step
  time ∝ max load; translate the toy's max-load number into "the step takes ×N longer than balanced".
- Widget: balance (none / aux) + log-α slider + world topics; canvas = per-expert load bars (and a line at 1.0);
  readouts: loss, max load (= straggler factor), dead experts.
- Use: A1 (CV² loss, history only), A2 (GShard loss form, no coefficient), A3, A4, C21.

### 04 — Capacity, dropping, dropless
- Sections: (1) why fixed blocks: static shapes, one dense matmul per expert, all-to-all buffers of known size;
  capacity C = CF · T·k/E; (2) what overflow does (token skips the layer via the residual — GShard, Switch);
  (3) two wastes as a function of CF and the load distribution: dropped tokens (CF too small) and padding FLOPs
  (CF too large); derive both from a load histogram; (4) the evidence: Switch CF 1.0–1.25 and &lt;1% drops;
  ST-MoE train 1.25 / eval 2.0; DeepSeek-V2 device-level dropping with 10% of sequences never dropped;
  (5) dropless: block-sparse (MegaBlocks) and grouped GEMM (Megatron-Core default; DeepGEMM contiguous vs masked
  layouts) — the matmul shapes become variable, so the waste moves from FLOPs to kernel efficiency; DeepSeek-V3
  and OLMoE drop nothing.
- Widget: CF slider + balance on/off; uses `capacity` in moe_lab; canvas = load histogram with the capacity line,
  dropped part in red, padding hatched; readouts: drop %, padding %, eval loss vs dropless.
- Use: A2, A3, A4, A5, B9, B11, C21, D26.

### 05 — Fine-grained experts
- Sections: (1) the shape question at fixed params and FLOPs: split each expert into m, route to m·k;
  (2) combinatorics: C(16,2) = 120 vs C(64,8) = 4,426,165,368 (DeepSeekMoE's own example), and why more
  combinations means each token's map can be assembled more precisely; (3) the toy: E8 r4 k1 → E16 r2 k2 →
  E32 r1 k4 at equal params and FLOPs (re-run; earlier runs gave 0.063 → 0.045 → 0.046 on world seed 3 —
  diminishing returns); (4) the scaling-law evidence: Krajewski et al. (G = 1 is "not optimal at almost any
  budget"; G = 8 best in one wall-clock test, routing cost dominated at 16), Ling's optimum 8–12 under its own
  definition, OLMoE 8 → 32 → 64 with diminishing returns; warn the definitions differ; (5) what granularity
  costs: router FLOPs ∝ E·d, more (smaller) matmuls, k·d bytes per token in the all-to-all grows with k;
  frontier picks: DeepSeek-V3 256 experts of width 2048 top-8, Qwen3 128 top-8, Kimi K2 384 top-8.
- Widget: granularity m ∈ {1, 2, 4, 8} at fixed total params and active FLOPs; canvas = loss vs m (sweep at load)
  plus the combinations count on a log axis; readouts: experts, k, rank per expert, combinations, eval loss.
- Use: B8, C16, C17, B11, C21, D24, D25.

### 06 — Shared experts
- Sections: (1) the duplication argument: if every token needs a common component, each routed expert must
  store a copy (E copies) — count the parameters; (2) the shared expert: one copy, always on, so it costs FLOPs
  on every token; write both costs as formulas and find the break-even; (3) the evidence is split: DeepSeekMoE
  2 shared + 64 routed; DeepSeek-V2 2 + 160; V3 and Kimi K2 1 + 256/384; GLM-4.5 1 + 160; Llama 4 (Meta blog:
  shared expert in Maverick's MoE layers); Qwen3 dropped them; OLMoE's ablation found one slightly worse; Ling
  found shared experts a secondary factor; (4) a systems reason that survives either way: a shared expert is a
  dense FFN — it runs without the all-to-all, can overlap with it, and in DeepSeek's serving each GPU holds one
  copy; (5) the toy is honest about it: in moe_lab the shared expert did *not* learn the common component
  and did not lower the loss — say so plainly and explain why a linear toy with few topics may not need it.
- Widget: an **analytic accountant**, not training: sliders for E, k, expert width, shared count, and the
  common fraction c of each expert's job; canvas = stacked bars (unique params, duplicated params, shared params)
  and FLOPs per token for "no shared" vs "shared"; readouts: params saved, FLOPs added, break-even c.
- Use: B8, B9, B11, B14, C16, C17, C18 (blog statement only), C20, C21, D25.

### 07 — Balancing without a loss
- Sections: (1) the interference: the aux gradient moves the router for reasons unrelated to the task (B10's
  argument); show the α trade from lesson 03 as the motivation; (2) the bias rule: selection uses s + b, gates use
  s; b<sub>i</sub> ← b<sub>i</sub> + u·sign(mean load − load<sub>i</sub>); why sign (bounded step), why only selection;
  (3) why it needs sigmoid-style scores (the toy: bias balancing is weak with softmax-logit selection) and k ≥ 2;
  (4) results: B10's perplexity and MaxVio numbers; V3's schedule (γ = 0.001 then 0 for the last 500B tokens)
  plus the tiny sequence-wise loss α = 0.0001 — DeepSeek-V3 is not aux-free in the strict sense; GLM-4.5 same
  pattern; MiniMax-M2 `use_routing_bias`; (5) scope matters as much as method: micro-batch LBL is close to
  sequence-level balance and blocks specialisation; Qwen3's global-batch LBL; V3's own ablation shows aux-free ≈
  batch-wise aux (2.253 vs 2.253) and both beat sequence-wise (2.258).
- Widget: method select (none / aux α / bias u) with sigmoid gates, k = 2; canvas = max load over training steps
  for the selected method + final per-expert loads; readouts: eval loss, max load, dead.
- Use: B10, B11, C16, C20, C22 (MiniMax-M2), D26.

### 08 — How sparse?
- Sections: (1) define total N, active N<sub>a</sub>, activation ratio N<sub>a</sub>/N, sparsity E/k; what
  each costs: FLOPs ∝ N<sub>a</sub>, memory ∝ N; (2) what the toy says (lesson 01's sweep, diminishing returns);
  (3) the debate: Clark et al. 2022 predicted diminishing returns and a cutoff; Krajewski et al. 2024 dispute it
  with granularity; 2025 laws: Ling's efficiency leverage (activation ratio is the main lever; 3.1% + G 12 → 7×
  at 1e22), Abnar et al. (sparser is better at fixed compute, caveat on reasoning), the joint memory law (E ≤ 8
  rule of thumb), Kimi K2's own small-scale sparsity law (48 chosen as a cost trade, not a general law);
  (4) the frontier: table of total / active / ratio for Mixtral, DeepSeek-V3, Qwen3-235B, Kimi K2, gpt-oss-120b,
  GLM-4.5, Llama 4 Maverick, Qwen3-Next-80B, MiniMax-M2 (compute the ratios in checks/08.js); the trend from
  ~28% (Mixtral) to 3–5%; (5) what stops sparsity: memory per GPU, all-to-all bytes, and tokens per expert at
  decode (forward pointer to 09 and 12).
- Widget: scatter (log total vs log active) of the frontier configs with iso-ratio lines; sliders for a
  hypothetical model's total and active params; readouts: ratio, weight memory at BF16 and FP8, FLOPs per
  token, GPUs (80 GB) needed just for weights.
- Use: C15–C22, D23, D24, D25.

### 09 — Expert parallelism and the all-to-all
- Sections: (1) the memory arithmetic that forces sharding experts (DeepSeek-V3 at FP8 vs 80 GB); EP: expert
  e lives on GPU e mod G, attention stays data-parallel; (2) dispatch and combine: per MoE layer each token sends
  its hidden vector to k experts and receives k results back; bytes per token per layer ≈ 2·k·d·b (b = bytes per
  element; FP8 dispatch, BF16 combine in DeepEP); (3) which link: inside a node NVLink, across nodes InfiniBand;
  expected number of distinct nodes a token touches under random top-k (derive 8·(1 − C(224,8)/C(256,8)) ≈ 5.3
  for 256 experts on 8 nodes) vs node-limited routing (V3: at most 4 nodes; V2: device-limited M = 3);
  (4) time: comm time vs expert compute time per layer for H800 (NVLink ~160 GB/s effective, IB 50 GB/s per the
  V3 report) and for a GB200 NVL72 domain (72 GPUs on NVLink); (5) why the ratio is uncomfortable: it can be ≈ 1,
  which forces 10.
- Widget: tokens per GPU, k, d, EP size, nodes, node limit M, hardware preset (H800 cluster / GB200 NVL72);
  canvas = per-layer time bars (expert compute vs dispatch vs combine, NVLink vs IB parts); readouts: bytes per
  token, distinct nodes per token, comm/compute ratio.
- Use: B9, B11, B12 (bandwidth numbers), napkin constants (§5).

### 10 — Hiding the all-to-all
- Sections: (1) the idle GPU: compute and communication serialise inside one micro-batch; (2) two
  micro-batches: compute one while the other's tokens are in flight; when overlap is perfect the layer costs
  max(compute, comm) not the sum; derive the speed-up as a function of the comm/compute ratio; (3) the hidden
  cost: communication kernels run on SMs, so overlap steals compute (V3: 20 SMs for communication; DeepEP normal
  kernels' SM count is configurable); DeepEP's low-latency receive hook uses no SMs — only that path, and the
  current README withdraws zero-SM RDMA EP (date the claim); (4) training: DualPipe overlaps forward and backward
  chunks' computation and communication (describe at the level the V3 report does; no invented details);
  (5) inference: DeepSeek's dual-batch overlap and the 5-stage decode pipeline (B14).
- Widget: a timeline (Gantt) canvas with a compute lane and a comm lane for "no overlap" vs "two micro-batches";
  sliders: comm/compute ratio, fraction of SMs given to comm kernels; readouts: layer time each way, speed-up,
  idle %.
- Use: B11, B12, B14.

### 11 — Stability at scale
- Sections: (1) a discrete choice amplifies tiny errors: if two logits differ by less than the rounding step,
  top-k is decided by rounding; derive bf16's relative step (2⁻⁸ ≈ 0.4%) and so the absolute step grows with the
  logit size; (2) fixes that became standard: fp32 router (Switch "selective precision"; Megatron-Core recommends
  fp32 router at high expert counts), z-loss to keep logits small (ST-MoE: float32 router alone was insufficient
  at the largest scale; the stability table), smaller init (Switch s = 0.1); (3) FP8 everywhere else (V3: <0.25%
  loss error vs BF16) and MXFP4 at post-training (gpt-oss) — the router stays in high precision; Kimi K2's
  MuonClip and zero loss spikes as the optimizer-side fix (say only what C17 says); (4) a good start: sparse
  upcycling and its counter-evidence (OLMoE: from-scratch overtook at ~600B tokens); do not claim Mixtral was
  upcycled; (5) what to monitor: per-expert load, max violation, router logit norm, dead experts.
- Widget: **bf16 flip demo** (no training): generate seeded router logits at a chosen scale for 4,096 tokens
  and E experts; compute top-k in float64 vs after rounding logits to bf16 (implement round-to-nearest-even via
  Float32Array/Uint32Array bit ops); canvas = fraction of tokens whose top-k set changes vs logit scale (curve,
  computed at load) with the current setting marked; sliders: logit scale, E, k; select: precision (bf16 / fp16 /
  fp32). Readouts: flipped %, bf16 step at the current logit size.
- Use: A3, A4, A6, B11, C17, C19, C21, D26.

### 12 — Serving MoE
- Sections: (1) decode reads every active expert's weights each step; arithmetic intensity of one expert matmul
  ≈ tokens it receives (2 FLOPs per param per token, 2 bytes per BF16 param); (2) tokens per expert = B·k/E
  — the "shrinking batch" problem, named already in 2017; the batch B needed to reach the H100 ridge
  (~989 TFLOPS / 3.35 TB/s ≈ 295 FLOP/byte) is ≈ 295·E/k tokens (derive for E = 256, k = 8); (3) wide EP: spread
  experts across many GPUs so the whole cluster's batch feeds each expert; DeepSeek's serving: prefill EP32,
  decode EP144 with 2 routed + 1 shared expert per GPU, 32 redundant experts (288 = 144 × 2), prefill/decode
  disaggregated — keep the V3 report's earlier EP320 description separate; (4) hot experts: EPLB replicates
  heavily loaded experts and packs replicas (hierarchical for prefill, global for decode); (5) the other route:
  shrink the bytes — gpt-oss MXFP4 expert weights fit 120b on one 80 GB GPU; LatentMoE's motivation (memory-bound
  at low batch, communication-bound at high throughput); (6) the economics, with DO NOT CLAIM respected
  (theoretical margin is not profit).
- Widget: roofline-style: sliders batch B, E, k, EP size; hardware preset (H100 / H800 / GB200);
  canvas = time per MoE layer vs B (memory-bound line, compute-bound line, current point); readouts: tokens per
  expert, intensity, bound (memory / compute), weight bytes per GPU, B at the ridge.
- Use: A1, B12, B13, B14, C19, C22 (LatentMoE), napkin constants.

### 13 — MoE meets RL
- Sections: (1) the setup: a fast inference engine samples, a training engine computes log-probs; same weights,
  different kernels → slightly different router logits (link `../reinforcement_learning/lessons/51_why_rl_today.html`
  and `47_async_weight_sync.html`); (2) a flip changes a token's computation, not just its numerics: if a fraction
  p of routers flip per layer, the chance a token differs somewhere in L layers is 1 − (1 − p)<sup>L</sup>; R3's
  Qwen3-30B-A3B measurements (~10% of routers, 94% of tokens, ~6 routers per token) and the KL numbers;
  (3) why token-level ratios break: GRPO's per-token ratio sees routing noise; after each update ~10% of the experts
  used for the same rollout change (GSPO); (4) fix one, routing replay: record the rollout's routing and reuse it
  (R3 keeps the softmax over the replayed experts so the router still learns; cost ~3.45%); fix two, GSPO's
  sequence-level length-normalised ratio; they combine (GSPO 66.76 → GSPO+R3 69.00 in one setting);
  (5) where this sits in the recipe (TIS, async staleness — link the RL lesson rather than re-teach it).
- Widget: seeded simulation, no training: L layers, E experts, k, and a numeric noise ε between the two engines
  (router logits are seeded Gaussians; engine B adds ε-scaled noise); canvas = per-token count of layers that
  flipped (histogram) and the per-token log-ratio spread vs the sequence-level (length-normalised) ratio spread;
  toggle replay on/off. Readouts: % routers flipped, % tokens with ≥ 1 flip, token-ratio std, sequence-ratio std.
- Use: E27, E28; RL lesson 51 cross-link.

### 14 — Capstone: a frontier MoE, rebuilt
- Sections: (1) the bill of materials for an MoE layer: expert params = 3·d·d<sub>e</sub> (SwiGLU), router E·d;
  (2) rebuild DeepSeek-V3 from its config: 58 MoE layers × (256 + 1) experts × 3·7168·2048 ≈ 656.5B expert
  params; total 671B leaves ≈ 14.5B for attention, dense layers, embeddings; active ≈ 58 × 9 × 3·7168·2048 +
  that remainder ≈ 37.5B vs the stated 37B — the books balance; (3) do the same for Kimi K2 (60 MoE layers,
  384 + 1, top-8, 7168 / 2048), Qwen3-235B-A22B, gpt-oss-120b, GLM-4.5 where FACTS (or an addendum you verify
  from the official config.json) gives the needed fields. Warning: "stated total − expert params" does not
  always balance (Kimi K2: 60 × 385 × 3·7168·2048 ≈ 1,017B of experts against a stated 1.04T leaves ~23B, but
  its 32.6B active implies a remainder of only ~9B — the stated total may count something else, e.g. rounding
  or extra layers). When the books don't balance, show it and say what is unknown; do not force them; (4) the bill per model: FLOPs per token ≈ 2·active,
  weight memory at BF16/FP8/MXFP4, all-to-all bytes per token per layer, B needed at the decode ridge;
  (5) the design space as a map: every decision in lessons 01–13 as one row (choice, the problem it answers,
  who uses it).
- Widget: preset select (models) + editable sliders (layers, E, k, shared, d, d<sub>e</sub>); canvas = stacked bar
  of total vs active params by part; readouts: expert params, total check vs stated, active, FLOPs/token,
  memory at FP8, decode B at ridge.
- Use: B11, C15–C22 (+ addenda). Every derived number in checks/14.js.

## 5. Napkin constants (approximate; say "about" in prose)

| | dense BF16 | HBM | HBM BW | scale-up link | scale-out |
|---|---|---|---|---|---|
| H100 SXM | ~989 TFLOPS | 80 GB | ~3.35 TB/s | NVLink 4, ~450 GB/s per direction | IB NDR ~50 GB/s per NIC |
| H800 | ~989 TFLOPS | 80 GB | ~3.35 TB/s | NVLink cut to ~400 GB/s bidirectional; DeepSeek report: ~160 GB/s achievable | IB ~50 GB/s (V3 report) |
| GB200 NVL72 (per GPU) | ~2.5 PFLOPS | ~186 GB | ~8 TB/s | NVLink 5, 1.8 TB/s per GPU (bidirectional), 72 GPUs in one domain | — |

FP8 dense ≈ 2× BF16 on these parts. GB300 NVL72: same NVLink domain idea; do not quote numbers for it.
Ridge point (BF16, H100) ≈ 989e12 / 3.35e12 ≈ 295 FLOP/byte.

## 6. moe_lab.js — the shared toy

`<script src="moe_lab.js"></script>` exposes `MOE`. In node: `const MOE = require('…/all_lessons/moe/moe_lab.js')`.

- `MOE.makeWorld({d, topics, atoms, atomsPerTopic, atomRank, zipf, shared, noise, spread, sep, seed})` — tokens
  x = μ<sub>c</sub> + spread·N(0, I) for a Zipf-distributed topic c; target y = A<sub>c</sub>(x − μ<sub>c</sub>) +
  noise; A<sub>c</sub> = sum of `atomsPerTopic` random rank-`atomRank` atoms (+ `shared`·common atom).
- `MOE.makeModel({d, experts, k, rank, shared, gate:'softmax'|'sigmoid', routerInit, seed})`.
- `MOE.step(M, batch, {lr, routerLr, balance:'none'|'aux'|'bias', alpha, gamma, zloss, capacity})` → `{loss,
  load (f_i = E·count/(kT), 1.0 = balanced), maxLoad, dead, drop, aux, topicLoss, sel, count}`.
- `MOE.train(W, M, opt, steps, T, seed)` → `{hist, evalLoss, evalLoad, evalMax, evalDead, evalDrop, topicLoss}`
  (eval on 2,048 fresh tokens, seed 999). ~0.35 s for 800 steps × 256 tokens at E = 1; ~2.4 s at E = 32.
- Calibrated world: `{d:8, topics:16, atoms:12, atomsPerTopic:2, atomRank:2, sep:3, spread:0.3, seed:3}`.
  Lesson 01's sweep (rank 4, k 1, aux α 0.01, 800 steps, T 256, train seed 11, model seed 7):
  E = 1 → 0.1378, 2 → 0.1177, 4 → 0.0929, 8 → 0.0645, 16 → 0.0397, 32 → 0.0359.

Toy truths (re-run before quoting; numbers drift with settings):
- More experts at fixed active compute lowers loss, with diminishing returns (above).
- Fine-grained at equal params and FLOPs helps: E8 r4 k1 ≈ 0.063 → E16 r2 k2 ≈ 0.045 → E32 r1 k4 ≈ 0.046 (world 3).
- No balancing leaves dead experts when topics &lt; experts (up to 8–9 of 16); at topics = experts collapse is
  mild (max load ~3, 1–2 dead) because Adam is forgiving. Teach the straggler cost with the max-load number.
- α too large hurts: softmax k = 1, α 0.01 ≈ 0.105, α 1 ≈ 0.148, α 10 ≈ 0.28 (an earlier world; re-run).
- With sigmoid gates and k = 2, bias balancing beats aux (≈ 0.19 vs 0.21–0.22 in one world, 0.30 vs 0.33–0.35 in
  another). Bias balancing is weak with softmax-logit selection.
- **Traps:** sigmoid-normalised (or top-k-softmax) gates with k = 1 give the router zero gradient — use it as the
  lesson 02 teaching point. Shared experts did not help in the toy, and the shared expert did not learn the
  common component — lesson 06 teaches from accounting and published evidence instead.

## 7. Cross-links that exist

- `../cs336/lessons/10_moe.html` (the one-lesson MoE overview in CS336), `../cs336/lessons/09_model_parallel.html`
- `../vllm/lessons/index.html`, `../vllm/lessons/08_pd_disaggregation.html`
- `../reinforcement_learning/lessons/51_why_rl_today.html`, `../reinforcement_learning/lessons/47_async_weight_sync.html`

## 8. Done means

`node tools/moe_qa/verify_moe.js NN` prints PASS for your lessons; `node tools/moe_qa/checks/NN.js` prints every
number your prose quotes, and they match; you re-read the page once top to bottom for one argument flowing
section to section, and the last paragraph lands exactly on the next lesson's "Forced by".
