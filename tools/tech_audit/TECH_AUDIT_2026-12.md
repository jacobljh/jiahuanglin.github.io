# Tech-series audit — 2026-12-06

Scope: the 37 tech series under `all_lessons/` (~950 lessons). Method: lesson titles and section headings for every
AI/infra series, a term-coverage scan over the lesson text (script: lesson text with tags stripped, whole-word
counts), spot reads of the lessons that claim to be "current" (cs336/03, cs336/17, RL 48/51/52, vllm/06/11), and a
web check for what changed after mid-2026. Items marked **(verify)** came from that web check and need a primary
source before they go into a lesson.

## 0. The one-line diagnosis

Most AI series were *written* in Jun–Jul 2026 but *describe* the state of late 2024 to early 2025: an H100 as the
reference machine, the Llama recipe as "modern", warmup→cosine with AdamW, GRPO as the frontier, SD3 as the end of
the image lineage, the vLLM V0 engine. The 2026-10 rewrites (world_models, robot_model_training, cv3d,
synthetic_vision) are current. The non-AI series (system_design, data_intensive_systems, kubernetes, cpp, rust, go,
functional_programming, sicp_javascript, computer_graphics, math) are evergreen: no action.

## 1. The chain: every change since 2024 answers one of five bottlenecks

Read the field as a forced chain. Each link is the bottleneck the previous link exposes.

1. **FLOPs got cheap faster than bytes.** Compute per GPU rose roughly 2× a generation; HBM bandwidth and
   interconnect rose less. → low-precision numbers (FP8 → MXFP8 → NVFP4) and larger NVLink domains (8 → 72 GPUs).
2. **So the KV cache became the bill.** Decode is memory-bound, and long contexts / long reasoning / agents make the
   cache huge. → MLA, sliding-window interleave, sparse attention (NSA, DSA), linear/hybrid attention (Gated DeltaNet,
   KDA, Mamba-2 hybrids), KV tiering and KV-aware routing in serving.
3. **High-quality tokens ran out (the data wall).** → rewriting and synthetic data, model-based filters, and putting
   the best data where it counts most: the LR-decay phase. That phase got a name: **mid-training**.
4. **So the signal moved from imitation to verification.** → RL with verifiable rewards, then rubric and generative
   reward models for the non-verifiable parts, then on-policy distillation as a dense, cheap teacher signal.
5. **Then the horizon grew.** Single answers → long reasoning → multi-turn agents → long video and interactive
   worlds. → async RL systems, environments as the new dataset, harness and context engineering, autoregressive
   (causal) video diffusion with self-forcing, real-time world models.

Every recommendation below is placed on this chain. A lesson is stale when it teaches a link without the bottleneck
that produced the next one.

## 2. Compute and infra

### Stale — update
| Where | What is stale | Replace with |
|---|---|---|
| cs336/06_gpus ("~1,000 TFLOP/s"), system_ml (989 ×6), ml_system_design (H100 ×46), kubernetes_genai (H100 ×22) | H100 hard-wired as *the* machine | Make the machine a parameter: H100/H800 8-GPU island · GB200/GB300 NVL72. Recompute the napkin tables for both. (Vera Rubin is deliberately out of scope for the lessons.) |
| cs336/09, system_ml/06–09, 12 | "TP inside a node, PP/DP across nodes" as a law | The law is "TP/EP inside the NVLink domain". With 72-GPU domains, wide expert parallelism fits without InfiniBand. This changes the 3D mesh lesson's conclusion, not just its numbers. |
| cs336/04 §7 "bf16 over fp16" | Stops at bf16 | Add FP8 training (block-scaled, the DeepSeek-V3 recipe) and NVFP4/MXFP4 (16- or 32-element blocks with a shared scale). |

### Add
- **New lesson (cs336 or system_ml): "The number format is a design variable".** Chain: bits/element ↔ dynamic
  range → why one scale per tensor fails → block scaling (MX, NVFP4's two-level scale) → which tensors tolerate it
  (weights, activations, gradients, optimizer state) → what breaks (outliers, the need for stochastic rounding,
  Hadamard rotations). Widget: quantise a tensor with outliers at different block sizes and watch the error.
- **Kernel-language landscape (triton_kernels/15 or ai_compilers/18).** Today Triton, CuTe DSL (Python CuTe),
  TileLang, ThunderKittens, Helion and Gluon all exist; the series name only Triton and CUTLASS. One lesson on what
  abstraction level each picks (tile vs warp vs thread) and when you drop down.
- **Non-NVIDIA (one lesson, low priority):** TPU (systolic array, ICI torus), AMD MI3xx, Trainium. ai_compilers
  already touches TPU (13 mentions).

## 3. Architecture (what the FLOPs buy)

| Where | Status | Action |
|---|---|---|
| cs336/03_modern_recipe | Teaches the Llama-2/3 recipe: RMSNorm, RoPE, SwiGLU, GQA, QK-norm | **Update.** Add: interleaved sliding-window / global layers, partial RoPE or NoPE layers, attention output gating / sinks, multi-token prediction (MTP) as both an objective and a speculative drafter. Rename the "GPT-2 vs Llama" comparison to "GPT-2 → Llama → 2025–26 frontier". |
| cs336/10_moe | Coarse experts, aux-loss balancing | **Update.** Fine-grained + shared experts (DeepSeekMoE), aux-loss-free bias balancing, sparsity scaling (active/total ratio), MoE instability under RL (→ §5). |
| *(missing everywhere)* | Linear / hybrid / sparse attention: Mamba appears once (interview_questions), Gated DeltaNet and DSA zero times | **Add a lesson: "Attention is the KV bill".** Chain: full attention = growing cache → fixed-size recurrent state (linear attention → delta rule → gated delta rule) → it cannot retrieve exactly → keep 1 full layer in k (hybrids: Qwen3-Next / Qwen3.5 Gated DeltaNet, Kimi Linear KDA, Nemotron-H / Nemotron 3 Mamba hybrids, MiniMax lightning attention) → or keep full attention but read only selected tokens (NSA, DeepSeek DSA). Widget: cache bytes vs context length for each family. |
| generative_continuous/12 | Masked discrete diffusion for images | Add one section: the same idea for text (LLaDA, Gemini Diffusion, Mercury) and why it has not displaced AR (KV caching, variable length). |

## 4. Pre-training

| Where | Status | Action |
|---|---|---|
| cs336/04_training | AdamW + warmup→cosine | **Update.** (a) WSD (warmup–stable–decay): already in system_ml and interview_questions, missing from the one series meant to teach it. WSD matters because its decay phase *is* where mid-training lives (§4a). (b) **Muon**: zero mentions in the whole site. Orthogonalised (Newton–Schulz) updates for matrix parameters; MuonClip / QK-clip at trillion scale (Kimi K2). Derive it: Adam is per-coordinate, Muon is per-matrix (steepest descent under the spectral norm). |
| cs336/12_scaling_laws | Chinchilla, IsoFLOP, over-training for serving | **Update.** Add data-constrained scaling (repeating epochs), MoE scaling (sparsity as a third axis), and a bridge to test-time and RL compute scaling (the "third scaling law"). |
| cs336/13_data | Funnel, dedup, synthetic data | **Update.** Model-based quality classifiers (FineWeb-Edu, DCLM), *rephrasing* web text rather than generating from scratch, and an explicit data-wall arithmetic. |

### 4a. Mid-training — **add (the biggest single gap in the LLM chain)**
No lesson covers it (3 passing mentions in RL). Proposed: new cs336 lesson between 13_data and 15_long_context,
"Mid-training: the decay phase is a curriculum". Chain:
1. The LR-decay phase moves the weights the most per token of "quality" (show with WSD: loss drops sharply during decay).
2. So spend the best data there: math, code, reasoning traces (long CoT), instruction-format data, tool-call formats,
   agent trajectories.
3. Long-context extension is a mid-training stage, so fold cs336/15 in or make it the next lesson.
4. Mid-training sets the RL ceiling: a base model that has seen reasoning-shaped data improves under RL; one that
   has not, does not (the "RL-readiness" results of 2025).
5. Failure modes: forgetting general ability, contaminating benchmarks with synthetic data, format lock-in.

## 5. Post-training

| Where | Status | Action |
|---|---|---|
| cs336/16_sft, llm_from_scratch/13, gpt_mini/03 | Classic SFT | Add the *cold-start* role: long-CoT SFT from a reasoning teacher before RL. |
| cs336/17_preferences | RLHF → DPO → GRPO | **Update.** Add a section "the signal for what cannot be verified": rubric rewards, generative reward models and LLM judges, and their hacking modes. |
| reinforcement_learning/51 "2026 reference recipe" | Is the **early-2025** recipe (GRPO/Dr.GRPO + token loss + vLLM rollout + FSDP + NCCL sync); its own text says "every open-source reasoning model in 2025" | **Replace** the box with the current recipe: async off-policy pipeline with bounded staleness; importance correction for the rollout–trainer mismatch (truncated IS; zero mentions now); sequence-level ratios (GSPO) and CISPO-style clipping; routing replay for MoE (zero mentions); multi-turn agent rollouts in sandboxes; rubric rewards for the non-verifiable mix; on-policy distillation stage. |
| reinforcement_learning/48_recipes | Ends at "read any 2025 RL paper" | Add 1–2 recipes from 2025–26 open reports (Kimi K2 agentic RL, a GSPO/Qwen3 recipe, MiniMax CISPO). |
| reinforcement_learning/52_missing_concepts | A published TODO list (and gap #16 is missing from the numbering) | **Delete or fold.** Fill the gaps it names (KL estimators k1/k2/k3, PRMs, FP8 in RL, MoE under RL) into the lessons they belong to; don't ship a list of what the course lacks. |
| *(missing)* | pass@k vs pass@1 ("does RL add capability or sharpen it?"), overthinking / length control / thinking budgets | Add as one lesson in the LLM-RL part. |
| distillation/02 | On-policy distillation is a sub-section | **Promote to its own lesson** in the post-training chain. Chain: SFT = dense but off-policy; RL = on-policy but ~1 bit per episode; OPD = on-policy *and* dense (teacher log-probs on student rollouts, reverse KL). This is now how small models are made and an active agentic-RL topic (2026 preprints: SDAR, SEED, RetireOPD **(verify)**). |

### Structural fix: split reinforcement_learning (89 files)
The index numbering collides (three "01"s, two "21"s, "19 · recsys" after "27 · bottlenecks", applications 67–86
renumbered 01–20). A reader cannot follow one line. Split into three series:
1. **Classical RL** (00–21): MDP → value → policy gradient → TRPO → offline RL.
2. **RL for LLMs** (22–53): what is post-training RL → rollout → … → bottlenecks. This is the one to modernise (above).
3. **RL applications** (54–86): keep as a case library, or retire; it is the least first-principles part.

## 6. Inference and serving

| Where | Status | Action |
|---|---|---|
| vllm (whole series) | Describes the **V0 engine**. The word "V1" never appears. | **Rewrite 04, 06, 10, 11.** V1: EngineCore in its own process, a unified token-budget scheduler (no prefill/decode phases; chunked prefill always on), prefix caching on by default, persistent batch. |
| vllm/11_preemption_swap | Section "Why vLLM defaults to swap" | **Factually wrong today.** V1 preempts by *recompute*; swap-to-CPU preemption was dropped. Rebuild the lesson around recompute vs KV offload. |
| vllm/07, sglang/10 | EAGLE, Medusa | Add MTP heads as built-in drafters, EAGLE-3. |
| *(missing in vllm/sglang)* | KV as a tiered store: LMCache, Mooncake, NIXL, CPU/SSD offload, KV-aware routing (llm-d, Dynamo) | **New lesson.** system_ml/15 and kubernetes_genai/10 touch this; the serving series do not. |
| sglang (last edit 2026-05) | DeepEP named | Add wide-EP serving with disaggregated MoE (the DeepSeek inference-system design) and EPLB. |
| *(missing)* | Serving hybrid models: the Mamba/linear state is not paged like KV | One section in the new KV lesson: hybrid cache managers. |

## 7. Agents — agentic_systems

It is an adaptation of a patterns book (the capstone cites "Appendix C/G"): prompt chaining, routing, reflection,
multi-agent. That framing predates the shift in which **the model is RL-trained to be the agent and the leverage
sits in the harness**.
- **Keep** 00–10 as the vocabulary.
- **Update** 12_mcp (keep), 17_a2a (shorten: adoption has been far smaller than MCP's).
- **Add** (chain): the agent is a while-loop over a trained policy → the context window is the scarce resource
  (compaction, files as memory, sub-agents to fork context, skills loaded on demand) → tools are an interface you
  design for a model (agent–computer interface) → sandboxes, permissions and prompt injection → long-horizon evals
  (SWE-bench Verified, Terminal-Bench, τ-bench, OSWorld) and their cost → computer use.
- **Replace** 24_capstone with a coding-agent harness built from those pieces, linked to RL track 29_agentic (the
  same loop, seen from training).

## 8. Image and diffusion — generative_continuous, distillation

| Where | Status | Action |
|---|---|---|
| 22_sd_lineage | Ends at SD3 | **Update** to Flux (MMDiT + single-stream blocks), open 2025–26 models (Qwen-Image), and native image generation inside LLMs (GPT-4o / Gemini image; ties to 13–14). |
| 19_vae_latent | VAE latents | Add representation alignment (REPA) and representation autoencoders (diffusion in a semantic-encoder latent, RAE) — the 2025 answer to "the tokenizer is the ceiling". |
| *(missing)* | Post-training a generator | **New lesson:** Diffusion-DPO → RL on flow models (Flow-GRPO, DanceGRPO) → reward hacking in images. Reuses the LLM RL chain, which makes it a strong first-principles lesson. |
| distillation/04–06 | Consistency, DMD, rectified flow | Add MeanFlow / shortcut models: one-step generators trained from scratch rather than distilled. |

## 9. Video — **add a series (largest missing area)**

Coverage today is scattered: CV/16 (understanding only), two mentions of Sora in generative_continuous,
world_models/11 and 21. Wan, HunyuanVideo, LTX-Video, CogVideoX, CausVid: zero mentions. Proposed forced chain,
"Video generation, from first principles" (~12 lessons):
1. Video is a tensor with 30× redundancy → a 3D causal VAE (4× time, 8–16× space). The tokenizer is the ceiling.
2. Spatiotemporal DiT: full 3D attention and its quadratic bill; factorised vs full.
3. Conditioning: MMDiT, LLM text encoders; recaptioning as the data engine.
4. The data pipeline: shot cuts, motion and aesthetic filters, captioning.
5. Stage training: image → low-res short → high-res long; bucketing by resolution and length; flow matching.
6. Inference cost: sparse and sliding-tile attention, feature caching, step distillation.
7. Long video: chunked autoregression → diffusion forcing → the exposure-bias gap → Self Forcing → causal
   distillation from a bidirectional teacher (CausVid) → a KV cache for video.
8. Real-time streaming generation (the bridge to interactive world models; 2026 work such as Matrix-Game 3.0 **(verify)**).
9. Control: image-to-video, camera, motion, editing.
10. Joint audio–video generation (Veo 3, Sora 2).
11. Post-training and evaluation: preference and RL, physics, VBench and its limits.
12. Capstone: the bill for one minute of 720p, and the hand-off to world_models.

## 10. World models, robotics, vision

- **world_models (rewritten 2026-10): current.** Small adds: real-time interactive models, V-JEPA 2-AC style
  planning, world models as robot evaluation environments.
- **robot_model_training (2026-10): current.** Add RL from deployment experience for VLAs (π*0.6 / Recap-style),
  "thinking" VLAs (Gemini Robotics 1.5).
- **computer_vision (2026-10 bilingual pass, content older):** 14_ssl stops at contrastive + MAE → add the
  self-distillation line (DINO → DINOv2 → DINOv3, and why it wins dense features). 15_multimodal's
  "encoder → projector → LLM" → add native-resolution encoders (NaViT, SigLIP 2) and native multimodal pretraining.
  10_segmentation → SAM 2 (video memory) and SAM 3 (concept prompts).
- **computer_vision_3d:** current (DUSt3R, MASt3R, VGGT, splats).

## 11. Other series

- **search_ads_recsys (2026-06):** missing **generative recommendation**: sequential transducers (HSTU), semantic
  IDs as item tokens (7 passing mentions), end-to-end generative retrieval-plus-ranking (OneRec). Add 2 lessons;
  this is the largest shift in recsys since two-tower.
- **ml_system_design:** re-base the napkin math on §2's parameterised machine; add a case "serving a hybrid/MoE
  reasoning model with long thinking traces" and "an RL environment farm".
- **interview_questions/deep_learning:** add questions for Muon, MTP, hybrid attention, NVFP4, GSPO, OPD.
- **kubernetes_genai:** already has DRA, Gateway API Inference Extension, LeaderWorkerSet, Kueue — current; only
  the H100 re-basing.
- **data_engineering:** add "environments and trajectories as data" (sandbox images, verifier versions, trajectory stores).

## 12. Areas with no coverage at all

In priority order:
1. **Video generation** (§9).
2. **Speech and audio models**: neural audio codecs, TTS, full-duplex speech LLMs. "TTS" appears in no lesson.
3. **LLM evaluation science**: contamination, judge bias, agent evals, statistical power. Today: cs336/14 plus agentic/21.
4. **Vision-language model training**: data mixtures, resolution, native multimodality (could be 3–4 lessons in CV).
5. *(Optional)* **Interpretability and alignment**: sparse autoencoders, circuits, reward hacking, scalable oversight.

## 13. Priority order (what to do first)

1. Fix the factual errors: vllm/11 "defaults to swap"; RL/51 "2026 recipe".
2. Add cs336 mid-training + Muon/WSD + "Attention is the KV bill" — the core LLM chain is missing three links.
3. Modernise the RL-for-LLM part (split the series, replace the recipe, add OPD, mismatch correction, GSPO, MoE routing replay).
4. vLLM V1 rewrite + KV-tiering lesson.
5. Numbers lesson (FP8/MX/NVFP4) and the parameterised-hardware re-base across cs336/system_ml/ml_system_design.
6. New video-generation series.
7. agentic_systems harness half.
8. Image post-training + lineage update; recsys generative recommendation; CV self-distillation and SAM 2/3.
9. Speech series; eval series.

## 14. Paper → frontier standard: the checklist beyond MoE (added 2026-12-06)

Criterion: started as a paper, now in the published recipe of several frontier open-weight models (DeepSeek-V3/V3.2,
Kimi K2, Qwen3/Qwen3-Next, gpt-oss, GLM-4.5, MiniMax, Llama 4) or in every mainstream training/serving framework.
"Site mentions" = whole-word hits across the 18 tech series (scripts and CSS stripped), counted 2026-12-06.
Ordered as one chain: what a token passes through, then how the weights get trained, then how they get served.

| # | Technique (origin) | Why it became standard (the bottleneck it removes) | Site mentions | Action |
|---|---|---|---|---|
| 1 | **Muon / MuonClip** (Jordan et al. 2024; Kimi K2 at 1T scale, QK-Clip) | Adam is per-coordinate; matrices want steepest descent in the spectral norm. Fewer tokens to the same loss; QK-Clip kills logit blow-ups | **0** | New lesson in cs336 after 04 ("The optimizer is a geometry"). Highest priority: zero coverage of a standard |
| 2 | **Multi-token prediction** (Gloeckle et al. 2024; DeepSeek-V3 MTP D=1, GLM-4.5 MTP layer) | Denser training signal per token, and the MTP head doubles as a free speculative drafter at serving | **0** | Section in cs336/03 + vllm/07 (MTP drafters, EAGLE-3) |
| 3 | **MLA** (DeepSeek-V2 2024; V3, Kimi K2) | KV cache is the decode bill; compress K/V into a latent, absorb up-projections | 46 (sglang, cs336, kernels) | Covered as a kernel topic; add the *why* to the KV lesson (#4) |
| 4 | **Local/global interleave + attention sinks** (Longformer/Mistral SWA; StreamingLLM 2023; gpt-oss alternates 128-token windows with dense layers and learns a sink bias) | Most layers do not need the whole context; sinks keep softmax stable when the window drops early tokens | sliding window 62, **sinks 0** | Part of "Attention is the KV bill" (§3) |
| 5 | **Linear / hybrid attention** (Mamba 2023, Gated DeltaNet 2024; Qwen3-Next 3:1 hybrid, Kimi Linear KDA, MiniMax lightning attention, Nemotron hybrids) | A fixed-size state instead of a growing cache; keep 1 full-attention layer in k to retrieve exactly | **DeltaNet 0, Mamba 1** | New forced-chain series (10–12 lessons), same recipe as MoE |
| 6 | **Trainable sparse attention** (NSA 2025; DeepSeek-V3.2 DSA) | Keep full attention but read only the selected blocks/tokens | **0** | Last lessons of the series in #5 |
| 7 | **Block-scaled low precision**: FP8 training (DeepSeek-V3), MXFP4 / NVFP4 (OCP MX spec; gpt-oss MXFP4 experts), Hadamard rotations for outliers | Bytes moved and FLOPs per element; one scale per block survives outliers | FP8 244, **MXFP4/NVFP4 5, Hadamard 1** | "The number format is a design variable" lesson (§2 Add) |
| 8 | **WSD schedule + decay-phase curriculum + checkpoint souping** (MiniCPM 2024; OLMo 2, Llama 3 annealing) | Train once, decay many times; the decay phase is where quality data moves weights | WSD 33, souping 3 | Done: cs336/15b. Still: WSD in cs336/04 |
| 9 | **Model-based data filtering + rephrasing** (FineWeb-Edu, DCLM 2024; WRAP, Nemotron-CC) | Web text is finite; select with a classifier, then rewrite rather than discard | classifiers 9, rephrase 4 | Update cs336/13 |
| 10 | **Intra-document masking + packing** (Llama 3) | Packing wastes nothing; masking stops tokens attending across documents | 17 | One section in cs336/04 or 15 |
| 11 | **GRPO-family RL with verifiable rewards** (DeepSeekMath 2024 → DAPO, GSPO, CISPO) | No value network; group baseline; clipping fixes for long CoT and MoE | GRPO 296, GSPO 3 | Mostly covered; RL/51 updated |
| 12 | **Rollout–trainer mismatch correction** (truncated IS 2025; MoE routing replay R3) | Inference and training kernels disagree; async makes RL off-policy | TIS 2 | Lesson in RL-for-LLMs + MoE lesson 13 |
| 13 | **On-policy distillation** (GKD 2023; Qwen3 small models) | Dense per-token teacher signal on the student's own samples | 7 | Promote to its own lesson (§5) |
| 14 | **Rubric rewards / generative judges** | The non-verifiable half of post-training | judges 60 (mostly agentic) | Section in cs336/17 + RL |
| 15 | **Reasoning budgets and length control** (gpt-oss reasoning levels; thinking on/off in Qwen3) | Test-time compute becomes a user-facing dial; overthinking costs serving money | 9 | One lesson in RL-for-LLMs (with pass@k vs pass@1) |
| 16 | **Speculative decoding with built-in drafters** (Leviathan 2022 → EAGLE-3, MTP heads) | Decode is memory-bound; verify several tokens per weight read | 118, EAGLE 28 | Update vllm/07, sglang/10 |
| 17 | **Disaggregated prefill/decode + KV tiering** (DistServe/Splitwise 2024; Mooncake, LMCache) | Prefill and decode want different hardware; KV reuse across requests | PD 173 | Covered; add KV-tiering lesson (§6) |
| 18 | **Wide-EP MoE serving + EPLB** (DeepSeek 2025) | Tokens per expert = B·k/E | — | MoE lesson 12 |

Already standard *and* covered well (no action): GQA (199), RoPE (126) + YaRN (41), QK-norm (24), z-loss (27),
FlashAttention (339), FSDP/ZeRO, context/ring parallelism (60), prefix caching (165), chunked prefill, CUDA graphs,
torch.compile, LoRA, DPO, PRMs, KL estimators.

Build order after MoE: (1) Muon + WSD into cs336 (two lessons, small); (2) "Attention is the KV bill" as a forced-chain
series covering #3–#6; (3) number-format lesson (#7); (4) MTP + drafter sections (#2, #16); (5) post-training
lessons #13–#15; (6) data update #9–#10.

## Sources used for post-mid-2026 items
- Hybrid-attention adoption: https://magazine.sebastianraschka.com/p/beyond-standard-llms ; https://developer.nvidia.com/blog/introducing-nemotron-3-super-an-open-hybrid-mamba-transformer-moe-for-agentic-reasoning/ ; https://arxiv.org/html/2611.06133v1
- Agentic OPD preprints: https://arxiv.org/abs/2605.15155v1 ; https://arxiv.org/pdf/2607.14777 ; https://arxiv.org/pdf/2609.20784 ; https://github.com/chrisliu298/awesome-on-policy-distillation
- Real-time AR video: https://arxiv.org/pdf/2604.08995 ; https://openaccess.thecvf.com/content/CVPR2026/papers/Zhang_Endless_World_Real-Time_3D-Aware_Long_Video_Generation_CVPR_2026_paper.pdf
