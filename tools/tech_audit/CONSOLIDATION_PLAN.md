# Consolidating the tech tracks — plan (2026-12-06, not yet executed)

Scope: the 30 technical tracks (AI/ML, GPU, systems, vision, programming). The 通识 and sports tracks are untouched.

## What is wrong today

1. **One topic, many homes.** The same lesson exists in 3–6 tracks, written separately:
   - Tokenization: cs336/01, llm_from_scratch/01, interview_questions/deep_learning/07.
   - The Transformer: cs336/02, gpt_mini/01, llm_from_scratch/04–08.
   - FlashAttention: cs336/07, vllm/03, gpu_kernels/11 + 29, triton_kernels/12, modern_gpu/11–12.
   - Training kernels: gpu_kernels/26–28 and triton_kernels/19–21 are the same three lessons. These are the
     closest text matches on the site (cosine 0.50–0.59).
   - torch.compile: gpu_kernels/23, system_ml/21, ai_compilers/02–05.
   - Data/FSDP parallelism: cs336/08–09, system_ml/04–07, ml_system_design/07a–07c.
   - Disaggregated serving: vllm/08, system_ml/15, kubernetes_genai/10, gpu_kernels/17.
   - Replication, consensus, transactions, storage: system_design/04–12 and data_intensive_systems/04–17.
     8 lesson pairs score ≥ 0.35 in text similarity.
2. **Tracks that are really several tracks:**
   - gpu_kernels (33 files) is three courses numbered on top of each other:
     - 01–09 CUDA basics;
     - 10–17 serving kernels;
     - 18–33 PyTorch → kernels and training kernels.
   - reinforcement_learning (88) is classical RL + RL for LLMs + applications, and its numbering collides.
   - data_engineering is F0–F7 foundations + 00–11 LLM data.
3. **Grouping in the site index is off.** "Foundations" holds computer vision, 3D, world models, robotics, graphics
   and synthetic vision. "Model compression" is one 6-lesson track about diffusion distillation.
4. **No reading order across tracks.** A reader cannot tell that llm_from_scratch → cs336 → system_ml is a path,
   or that vllm and sglang are two halves of one subject.

## Target: 8 paths, each one chain, deep dives hanging off it

| Path | Spine (read in order) | Merged in | Deep dives (branch, keep as tracks) |
|---|---|---|---|
| **1 · Build an LLM** | *On-ramp* "Build a GPT" = llm_from_scratch 00–15 + gpt_mini 02–06 as its tail (pretrain → SFT → CoT → DPO → RLVR) → **cs336** (21) | gpt_mini (6) folds into the on-ramp; its 01 architecture duplicates llm_from_scratch | **moe** (new, 14) · future "Attention is the KV bill" · interview_questions/deep_learning (stays as interview prep, each item links to its cs336 lesson) |
| **2 · Train at scale** | **system_ml** 01–13, 17, 24–26 (why distributed → collectives → DDP → FSDP → TP → PP → CP → EP → overlap → precision → stability → checkpointing) | system_ml 16, 18–23 (PyTorch internals, CUDA memory, kernels, Triton, torch.compile, CUDA graphs, profiling) move to path 3 | ray (as the framework case) |
| **3 · GPU programming & compilers** | CUDA model (gpu_kernels 01–09) → Triton (triton_kernels 00–17) → PyTorch→kernel and profiling (gpu_kernels 18–21, 24) → training kernels (ONE copy of matmul / cross-entropy / norm / FA backward + fused optimizer: gpu_kernels 25–30 merged with triton 18–21) → modern GPU (modern_gpu 00–14) | gpu_kernels 22 (writing Triton) into triton_kernels; gpu_kernels 23 + system_ml 21–22 into ai_compilers; gpu_kernels 31–33 (CUDA snippets) to interview prep | **ai_compilers** (20) |
| **4 · Serve an LLM** | One "LLM serving" track: KV cache → paged attention → prefix/radix reuse → continuous batching + chunked prefill → scheduling + preemption → speculative decoding → constrained decoding → disaggregation → kernel stack → parallelism + MoE serving → multi-LoRA → engines compared (vLLM vs SGLang) | vllm (12) + sglang (11) + gpu_kernels 10–17 (serving kernels) + system_ml 14–15 | **kubernetes_genai** (deploying it) |
| **5 · Post-train with RL** | Split reinforcement_learning into **Classical RL** (00–21) → **RL for LLMs** (the 22–53 block, modernised per the audit §5) | gpt_mini 05–06 already in path 1; LLM on-policy distillation lesson goes here | **RL applications** (54–86, as a case library) |
| **6 · Generate images & video** | generative_continuous (23) with distillation (6) folded in as its "fast sampling" part (after 17 · Fast & deterministic sampling) | distillation | future video series (audit §9) |
| **7 · See and act in the world** | computer_vision → computer_vision_3d → world_models → robot_model_training; synthetic_vision and computer_graphics as branches | — (regroup only) | synthetic_vision, computer_graphics |
| **8 · Systems & data** | data_intensive_systems (theory spine) → system_design (method + case studies; its 04–13 theory lessons become short bridges linking DDIA lessons) → ml_system_design | data_engineering F0–F7 into DDIA's front; data_engineering 00–11 (LLM data) beside cs336/13 in path 1 | kubernetes, ray, agentic_systems |

Programming tracks (cpp, rust, go, functional_programming, sicp_javascript), traditional ML, math and search_ads_recsys
stay as they are, regrouped under "Programming" and "Classical ML & recsys".

Net effect: about 30 tech tracks become 8 paths with about 20 tracks, and roughly 25 duplicate lessons are folded
into one copy each.

## Three levels of doing it (pick one)

| Level | What changes | Reversible? | Cost |
|---|---|---|---|
| **1 · Re-shelve** | Master index regrouped into the 8 paths with a stated reading order; every duplicate lesson gets a one-line banner "the full version is X"; track index pages get "before / after this" links. No file moves. | Fully | ~1 session |
| **2 · Physical merge** | Level 1, plus: move files into merged tracks (gpu_kernels split + triton dedup, vllm+sglang → llm_serving, llm_from_scratch+gpt_mini → build_a_gpt, distillation → generative_continuous, RL split). For each duplicate pair, keep the better lesson and fold in what only the other one has. Leave a redirect stub at every old URL. Rewrite inbound links (gpu_kernels has 57 inbound pages, RL 119, vllm 36, gpt_mini 35). Rebuild the EPUB volumes. | Via git; old URLs keep working through stubs | ~3–5 sessions |
| **3 · Re-chain** | Level 2, plus rewrite each merged track as a forced chain (baton seams, validator, widget oracles), the way world_models / moe were built. | Via git | per track, like a new series |

Recommendation: do Level 1 now (cheap, fixes discoverability). Do Level 2 in this order:
1. gpu_kernels/triton dedup (the clearest duplicates).
2. vllm + sglang → serving.
3. The RL split.
4. Build a GPT.
5. Distillation fold.
6. system_design ↔ DDIA bridges.

Level 3 is only worth it for serving and RL-for-LLMs, which also need content updates per the audit.

## Risks
- Uncommitted work in the tree: cs336 15b and edits, vllm/11, RL/51, all of moe/. Commit or stash before any move.
- EPUB pipeline (`tools/epub/volumes.py`) maps tracks to volumes; Level 2 must update it.
- Old URLs may be bookmarked or indexed: Level 2 keeps a meta-refresh stub at each.
