# FACTS_moe.md — the only permitted fact base for "Mixture of Experts, from first principles"

Built 2026-12-06 by reading primary sources (arXiv PDFs converted to text, official GitHub READMEs, official Hugging Face config.json / model cards, vendor blogs).
Rule for writers: if a number or claim is not in this file, do not state it as fact. Cite items as "FACTS B11".

Tags
- [VERIFIED] read in the primary source named on the item.
- [SECONDARY] only seen in a reliable secondary source (named), or inferred from official code/config rather than prose.
- [CORRECTED] the draft list was wrong; the right value is given (details also in "CORRECTIONS TO THE DRAFT").
- [UNVERIFIED] could not confirm; what was found is stated.
A config.json value describes the released checkpoint for inference. It is not a statement about how the model was trained unless the report says so.

---------------------------------------------------------------------

## A. Foundations

**A1. Sparsely-gated MoE layer, noisy top-k gating** [VERIFIED]
- A gating network picks k of n expert feed-forward networks per example; outputs are mixed with the gate weights. Noisy top-k: G(x) = Softmax(KeepTopK(H(x), k)), with H(x)_i = (x·W_g)_i + StandardNormal()·Softplus((x·W_noise)_i); KeepTopK sets all but the top k to −∞.
- Balance: Importance(X) = Σ_x G(x); L_importance = w_importance · CV(Importance(X))²; a second smooth L_load = w_load · CV(Load(X))² (defined in their Appendix A). w_importance = w_load = 0.1 in the 1-billion-word LM appendix; 0.01 in the machine-translation appendix.
- k = 4 for flat MoE layers, k = 2 at each level of hierarchical MoEs. Largest LM: 131,072 experts ≈ 137B parameters in the MoE layer; best result at 65,536 experts (68B params, 39% lower perplexity than the compute-matched baseline after 100B words), degrading at 131,072.
- Also names the "shrinking batch problem": each expert sees about k·b/n of a batch of b.
- Source: Shazeer, Mirhoseini, Maziarz, Davis, Le, Hinton, Dean, "Outrageously Large Neural Networks: The Sparsely-Gated Mixture-of-Experts Layer", arXiv Jan 2017 (PDF header: ICLR 2017 submission). https://arxiv.org/abs/1701.06538

**A2. GShard: top-2 gating, capacity, aux loss, random routing** [VERIFIED]
- MoE replaces every other Transformer FFN layer, with top-2 gating, in encoder and decoder.
- Expert capacity: with N tokens per batch and each token going to at most two experts, capacity is O(N/E); tokens arriving when both chosen experts are full are "overflowed" and pass on through the residual connection.
- Local group dispatching: tokens split into G groups of S tokens; each group gets fractional capacity 2N/(G·E).
- Aux loss: ℓ_aux = (1/E) Σ_e (c_e/S)·m_e, where c_e/S = fraction of tokens routed to e (not differentiable) and m_e = mean gate for e (differentiable stand-in). Added as L = ℓ_nll + k·ℓ_aux; the coefficient value is not given in the method section.
- Random routing: the 2nd-best expert is used only with probability proportional to its normalised weight g2 (Algorithm 1 dispatches if 2·g2 > uniform(0,1)).
- Largest model: 600B parameters, 2048 experts, 36 layers, trained on 2048 TPU v3 cores in 4 days, translating 100 languages to English.
- Source: Lepikhin et al. (Google), "GShard: Scaling Giant Models with Conditional Computation and Automatic Sharding", arXiv June 2020. https://arxiv.org/abs/2006.16668

**A3. Switch Transformer: top-1, the f·P balance loss, capacity factor, selective precision** [VERIFIED]
- Routes each token to a single expert (k = 1); argues this preserves quality, cuts router compute, and at least halves needed expert capacity.
- loss = α · N · Σ_i f_i · P_i, f_i = fraction of tokens whose argmax is expert i, P_i = mean router probability for i over the batch. Multiplying by N keeps the loss constant as N changes (uniform routing gives Σ f_i P_i = 1/N). α = 10⁻² used throughout; swept 10⁻¹ to 10⁻⁵.
- expert capacity = (tokens per batch / number of experts) × capacity factor; overflow tokens are "dropped" (skip the layer via the residual); dropped rate typically < 1%; capacity factors 1.0–1.25 performed best.
- Selective precision: cast the router input to float32 inside the router only, then back to bfloat16. Also: initialisation scale reduced 10× (s = 0.1) for stability.
- Results: up to 7× pre-training speedup over T5-Base/Large at equal compute; 4× over T5-XXL; Switch-C 1571B parameters with 2048 experts.
- Source: Fedus, Zoph, Shazeer, "Switch Transformers: Scaling to Trillion Parameter Models with Simple and Efficient Sparsity", JMLR 23 (2022) (arXiv Jan 2021). https://arxiv.org/abs/2101.03961

**A4. ST-MoE: router z-loss and stability findings** [VERIFIED]
- Router z-loss: L_z(x) = (1/B) Σ_{i=1..B} (log Σ_{j=1..N} e^{x_j^{(i)}})², B = tokens, N = experts, x = router logits. Total loss L = L_CE + c_B·L_B + c_z·L_z with c_z = 0.001.
- Finding: float32 router (selective precision) was "insufficient" at the largest scales. In their table, baseline was stable in 4/6 runs; update clipping (0.1) 3/3 stable but quality collapsed (−4.206 vs −1.755); router z-loss 3/3 stable with slightly better quality (−1.741).
- Design recommendation (their setup): top-2 routing, train capacity factor 1.25, at most one expert per core; eval capacity factor can be changed (they use 2.0).
- ST-MoE-32B: 269B parameters at roughly the compute cost of a 32B dense encoder-decoder.
- Source: Zoph, Bello, Kumar, Du, Huang, Dean, Shazeer, Fedus, "ST-MoE: Designing Stable and Transferable Sparse Expert Models", arXiv Feb 2022. https://arxiv.org/abs/2202.08906

**A5. MegaBlocks: dropless MoE via block-sparse kernels** [VERIFIED; venue SECONDARY]
- Reformulates MoE computation as block-sparse matrix products with new GPU kernels, so it "never drops tokens" and avoids padding; models are called dropless MoEs (dMoEs).
- Reported end-to-end training speedups of up to 40% over MoEs trained with Tutel and 2.4× over dense models trained with Megatron-LM.
- Source: Gale, Narayanan, Young, Zaharia, "MegaBlocks: Efficient Sparse Training with Mixture-of-Experts", arXiv Nov 2022; MLSys 2023 (venue from proceedings.mlsys.org listing). https://arxiv.org/abs/2211.15841

**A6. Sparse upcycling** [VERIFIED]
- Initialise an MoE from a dense checkpoint: every non-router weight is copied; each expert starts as a copy of the original MLP; the router is newly (randomly) initialised. They replace half of the MLP layers with MoE layers.
- Upcycled T5 (Base/Large/XL) and ViT (B/L) beat dense continuations using ~50% of the original dense pretraining cost, and beat MoEs trained from scratch on 100% of that budget.
- They used Expert Choice routing in encoders but Top-K (K = 2) in the T5 decoder "to avoid train time versus inference time discrepancies".
- Counterpoint (OLMoE, FACTS C21): upcycling OLMo-1B (2T tokens) into 8 experts top-2, a from-scratch MoE caught up after ~500B tokens and overtook it at ~600B, i.e. ~25% of the dense budget rather than the 120% Komatsuzaki et al. reported; OLMoE notes setup differences (EC routing, encoder-decoder vs token choice, decoder-only, overtrained dense start).
- Source: Komatsuzaki, Puigcerver, Lee-Thorp, Riquelme, Mustafa, Ainslie, Tay, Dehghani, Houlsby, "Sparse Upcycling: Training Mixture-of-Experts from Dense Checkpoints", ICLR 2023 (arXiv Dec 2022). https://arxiv.org/abs/2212.05055

**A7. Expert-choice routing, and why decoder LLMs avoid it** [VERIFIED]
- Experts pick their top-k tokens instead of tokens picking experts: each expert gets a fixed bucket, tokens get a variable number of experts. Reported >2× faster training convergence than Switch top-1 / GShard top-2 at equal compute.
- The paper's own Limitations section: it "might not immediately apply to auto-regressive text generation" because the implementation uses past and future tokens for the top-k selection; also awkward at very small inference batches.
- Loss-free balancing paper (FACTS B10) states EC "violates" the causal constraint and causes future-token leakage; OLMoE found token choice beat EC at equal token budget (EC ~20% faster: 29,400 vs 24,400 tokens/s/device) and kept TC.
- Observation (not a source's claim): every frontier decoder config checked in this file (Mixtral, Qwen3, DeepSeek-V3, Kimi K2, gpt-oss, GLM-4.5, Llama 4, MiniMax) is token-choice top-k.
- Source: Zhou, Lei, Liu, Du, Huang, Zhao, Dai, Chen, Le, Laudon (Google), "Mixture-of-Experts with Expert Choice Routing", arXiv Feb 2022 (venue not checked). https://arxiv.org/abs/2202.09368

---------------------------------------------------------------------

## B. DeepSeek line

**B8. DeepSeekMoE: fine-grained experts + shared experts** [VERIFIED]
- (1) Fine-grained segmentation: split N experts into mN smaller ones and activate mK, keeping compute equal. (2) Shared-expert isolation: K_s experts every token always uses; routed top-k drops to mK − K_s.
- Combinatorial example (verbatim numbers): N = 16 with top-2 gives C(16,2) = 120 combinations; splitting each expert into 4 (64 experts, top-8) gives C(64,8) = 4,426,165,368.
- DeepSeekMoE 16B: all FFNs except the first layer are MoE; each MoE layer = 2 shared + 64 routed experts (each 0.25× a standard FFN), token uses 2 shared + 6 routed; ≈16.4B total, ≈2.8B active; 2T tokens; expert-level balance factor 0.001; no token dropping and no device-level balance loss (all experts of a layer on one device).
- Claims: 2B model ≈ GShard 2.9B; 16B ≈ LLaMA2 7B with about 40% of computations; 145B preliminary ≈ DeepSeek 67B with 28.5% (maybe 18.2%) of computations.
- Source: Dai et al. (DeepSeek-AI), "DeepSeekMoE: Towards Ultimate Expert Specialization in Mixture-of-Experts Language Models", arXiv Jan 2024. https://arxiv.org/abs/2401.06066

**B9. DeepSeek-V2** [VERIFIED]
- 236B total / 21B active; 60 layers, hidden 5120; all FFNs except the first layer are MoE; each MoE layer = 2 shared + 160 routed experts (expert intermediate dim 1536), 6 routed active per token. Pretrained on 8.1T tokens.
- Device-limited routing: pick the M devices holding the highest-affinity experts, then top-K among experts on those devices; M ≥ 3 "roughly aligned" with unrestricted top-K. Training used D = 8 devices per layer's routed experts and M = 3.
- Three balance losses: expert-level (α1 = 0.003), device-level (α2 = 0.05), communication (α3 = 0.02).
- Token dropping: yes, device-level dropping during training (per-device capacity factor 1.0, drop lowest-affinity tokens), but tokens from ~10% of training sequences are never dropped; no dropping at evaluation.
- Headline vs DeepSeek 67B: 42.5% lower training cost, 93.3% smaller KV cache, 5.76× max generation throughput.
- Source: DeepSeek-AI, "DeepSeek-V2: A Strong, Economical, and Efficient Mixture-of-Experts Language Model", arXiv May 2024. https://arxiv.org/abs/2405.04434

**B10. Auxiliary-loss-free load balancing** [VERIFIED]
- Add a per-expert bias b_i to the routing score only when choosing the top-K; gate weights still use the unbiased score. After each batch: count load c_i, error e_i = (mean load − c_i), update b_i ← b_i + u·sign(e_i) (overloaded experts get their bias pushed down). Initial b_i = 0.
- Update rate: u = 0.001 chosen (u = 0.0001 balances poorly early; u = 0.01 worse late). The variant b_i += u·e_i balanced slightly better but did not improve perplexity.
- Results (sigmoid gating, 1B on 100B tokens, 3B on 200B tokens; baseline aux coefficient α = 0.001): perplexity 9.56 → 9.50 (1B), 7.97 → 7.92 (3B); MaxVio_global 0.72 → 0.04 and 0.52 → 0.04.
- Argues aux losses add "interference gradients" (small α → collapse, large α → worse quality).
- Source: Wang, Gao, Zhao, Sun, Dai (DeepSeek-AI / PKU), "Auxiliary-Loss-Free Load Balancing Strategy for Mixture-of-Experts", arXiv Aug 2024. https://arxiv.org/abs/2408.15664

**B11. DeepSeek-V3** [VERIFIED]
- 671B total / 37B active; 61 layers, hidden 7168; all FFNs except the first 3 layers are MoE; each MoE layer = 1 shared + 256 routed experts, expert intermediate dim 2048, 8 routed active.
- Gating: sigmoid affinity s = Sigmoid(uᵀe_i); top-K; normalise among selected scores to get gate values. (Config also has routed_scaling_factor 2.5, n_group 8, topk_group 4, topk_method "noaux_tc" — config values.)
- Aux-loss-free balancing (B10) with bias update speed γ = 0.001 for the first 14.3T tokens, 0.0 for the last 500B; plus a complementary sequence-wise balance loss with α = 0.0001 "just to avoid extreme imbalance within any single sequence".
- Node-limited routing: each token goes to at most M = 4 nodes (chosen by the sum of the highest K_r/M scores per node); with IB 50 GB/s vs NVLink 160 GB/s, they say routing could scale to 13 experts (4 nodes × 3.2 experts/node) at the same communication cost; 20 SMs suffice for communication.
- No token dropping in training or inference. FP8 mixed-precision training, "for the first time" validated at extremely large scale; relative loss error vs BF16 stays below 0.25%. DualPipe pipeline schedule overlaps compute and communication.
- 14.8T tokens; MTP depth D = 1 (MTP loss weight 0.3 for first 10T, 0.1 after). Cost: 2,664K (pre-train) + 119K (context extension) + 5K (post-train) = 2.788M H800 GPU hours, $5.576M at an assumed $2/GPU-hour, excluding prior research and ablations.
- Ablation: on 1B MoEs, validation loss 2.258 (sequence-wise aux loss) vs 2.253 (aux-free) vs 2.253 (batch-wise aux loss); 3B: 2.085 vs 2.080 vs 2.080 — the gain tracks batch-wise vs sequence-wise scope.
- Source: DeepSeek-AI, "DeepSeek-V3 Technical Report", arXiv Dec 2024. https://arxiv.org/abs/2412.19437 ; config: https://huggingface.co/deepseek-ai/DeepSeek-V3/blob/main/config.json

**B12. DeepEP** [VERIFIED, as described in the README of March 2025]
- Released Day 2 of DeepSeek's open-source week (week starting 24 Feb 2025). An EP communication library: all-to-all "dispatch" and "combine" kernels, with FP8 support.
- "Normal" kernels: high-throughput, forward data from the NVLink domain to the RDMA domain (asymmetric bandwidth), for training and inference prefill; SM count is controllable (example sets 24 SMs). Measured on H800: ~153–158 GB/s intranode NVLink, ~43–47 GB/s internode RDMA (4096 tokens, top-8, FP8 dispatch/BF16 combine).
- "Low-latency" kernels: pure RDMA, for inference decoding; e.g. 163 µs dispatch / 318 µs combine at EP8 up to 194 µs / 360 µs at EP256 (128 tokens per batch).
- Hook-based overlap: the low-latency receive can return a hook so data arrives only when hook() is called, giving double-batch overlap "without any SM occupation". This is a property of that receive path, not of all kernels.
- Caveat: the current README (DeepEP V2, late 2026) removed V1 and says "EP dispatch and combine require GPU SMs; zero-SM RDMA EP is not supported". Date any claim.
- Source: deepseek-ai/DeepEP README at commit 1fc40d5 (2025-03-06): https://github.com/deepseek-ai/DeepEP/blob/1fc40d50f3b199758b57b775e85c1d01080482d9/README.md ; current: https://github.com/deepseek-ai/DeepEP

**B13. EPLB** [VERIFIED]
- Released Day 4 of the open-source week (with DualPipe). Implements the "redundant experts" strategy: duplicate heavily loaded experts, then pack replicas onto GPUs to balance load; tries to keep experts of the same group on one node to cut inter-node traffic. Load prediction is out of scope (README suggests a moving average of history).
- Hierarchical policy: when node count divides the number of expert groups — pack groups to nodes, replicate within nodes, pack to GPUs; suggested for prefill (smaller EP).
- Global policy: replicate globally regardless of groups; suggested for decoding (larger EP).
- Source: deepseek-ai/EPLB README. https://github.com/deepseek-ai/EPLB

**B14. DeepSeek-V3/R1 inference system overview** [CORRECTED]
- Prefill: routed experts EP32, MLA/shared expert DP32; each unit spans 4 nodes with 32 redundant routed experts; each GPU handles 9 routed experts and 1 shared expert.
- Decode: routed experts EP144, MLA/shared expert DP144; each unit spans 18 nodes with 32 redundant routed experts; each GPU manages 2 routed experts and 1 shared expert (not "1 redundant expert").
- Dual-batch (two micro-batch) overlap; in decode the attention layer is split into two steps for a 5-stage pipeline. Matmuls and dispatch in FP8, core MLA and combine in BF16. Prefill/decode disaggregated.
- 24 h stats (UTC+8 27 Feb 12:00 to 28 Feb 2025 12:00): peak 278 nodes, average 226.75 nodes (8 H800 each); cost $87,072/day at $2/GPU-hour; 608B input tokens (342B, 56.3%, on-disk KV-cache hits), 168B output tokens; 20–22 tokens/s output; ~73.7k tokens/s/node prefill input, ~14.8k tokens/s/node decode output. Theoretical revenue at R1 prices $562,027/day, "cost profit margin of 545%" — they state actual revenue is "substantially lower".
- Do not mix with the V3 tech report's earlier description (Dec 2024): prefill 4 nodes/32 GPUs, TP4+SP, DP8, EP32, 32 redundant experts, 8 original + 1 redundant expert per GPU; decode 40 nodes/320 GPUs, EP320, one expert per GPU, 64 GPUs for redundant + shared experts, shared expert treated as a 9th always-selected routed expert; redundant set re-chosen periodically (e.g. every 10 minutes in prefill).
- Source: deepseek-ai/open-infra-index, "Day 6: One More Thing, DeepSeek-V3/R1 Inference System Overview" (published ~1 Mar 2025; exact date [UNVERIFIED]). https://github.com/deepseek-ai/open-infra-index/blob/main/202502OpenSourceWeek/day_6_one_more_thing_deepseekV3R1_inference_system_overview.md ; V3 report §3.4.

---------------------------------------------------------------------

## C. Other frontier MoEs

**C15. Mixtral 8x7B** [VERIFIED]
- 8 experts (SwiGLU FFNs) per layer, router picks 2 per token: y = Σ Softmax(Top2(x·W_g))_i · SwiGLU_i(x), i.e. softmax over the two selected logits. 32 layers, hidden 4096, expert FFN 14336, 32k context (config + paper).
- Mistral blog (11 Dec 2023): "46.7B total parameters but only uses 12.9B parameters per token". The paper (Jan 2024) rounds to 47B / 13B.
- Sources: Jiang et al. (Mistral AI), "Mixtral of Experts", arXiv Jan 2024, https://arxiv.org/abs/2401.04088 ; https://mistral.ai/news/mixtral-of-experts

**C16. Qwen3 MoE and the global-batch balance loss** [VERIFIED]
- Qwen3-235B-A22B: 235B total / 22B active, 94 layers, 64 Q / 4 KV heads, 128 experts, 8 active. Qwen3-30B-A3B: 48 layers, 32 Q / 4 KV heads, 128 experts, 8 active. Fine-grained segmentation; "Unlike Qwen2.5-MoE, the Qwen3-MoE design excludes shared experts"; uses the global-batch load-balancing loss "to encourage expert specialization". Pretrained on ~36T tokens, 119 languages.
- Config: moe_intermediate_size 1536 (235B) / 768 (30B), norm_topk_prob true (top-k weights renormalised).
- Released 2025-04-29 per the Qwen3 GitHub repo [SECONDARY]; tech report arXiv May 2025.
- "Demons in the Detail": LBL = N_E Σ f_i p_i is usually computed per micro-batch and averaged; a micro-batch holds few sequences, so this is nearly sequence-level balance and forces even domain-specific (e.g., code) sequences to spread across all experts, inhibiting specialisation. Fix: synchronise f_i across micro-batches (one extra communication) and compute LBL on the global batch. Tested up to 42.8B total params and 400B tokens: better pre-training perplexity, downstream scores, and domain specialisation.
- Sources: Qwen Team, "Qwen3 Technical Report", arXiv 2505.09388, https://arxiv.org/abs/2505.09388 ; Qiu, Huang, Zheng et al. (Qwen/Alibaba, Edinburgh, Stanford), "Demons in the Detail: On Implementing Load Balancing Loss for Training Specialized Mixture-of-Expert Models", arXiv Jan 2025, https://arxiv.org/abs/2501.11873 ; configs https://huggingface.co/Qwen/Qwen3-235B-A22B , https://huggingface.co/Qwen/Qwen3-30B-A3B

**C17. Kimi K2** [VERIFIED]
- 1.04T total, 32B activated (table: 32.6B); 61 layers; MLA; hidden 7168; expert hidden 2048; 384 experts, 8 active, 1 shared; 64 attention heads (vs DeepSeek-V3's 128); 1 dense layer (vs 3); no expert grouping. Pretrained on 15.5T tokens "with zero loss spike" using MuonClip (Muon + weight decay + RMS matching + QK-Clip, τ = 100).
- Sparsity scaling law: sparsity = total experts / activated experts. In small-scale controlled runs (8 active, 1 shared, vary total), at fixed activated parameters, more experts lowered train and validation loss; to reach validation loss 1.5, sparsity 48 needs 1.69×, 1.39×, 1.15× fewer FLOPs than sparsity 8, 16, 32. They chose 48 (8 of 384) as a cost/complexity trade-off.
- Halving heads: at 128k context, 128 heads instead of 64 (384 experts) means +83% inference FLOPs; doubling heads improved validation loss only ~0.5–1.2%.
- Source: Kimi Team (Moonshot AI), "Kimi K2: Open Agentic Intelligence", arXiv July 2025. https://arxiv.org/abs/2507.20534 ; config https://huggingface.co/moonshotai/Kimi-K2-Instruct

**C18. Llama 4 Scout and Maverick** [VERIFIED for blog text; Scout layout SECONDARY]
- Meta blog (5 Apr 2025): first Llama models to use MoE. Scout: 17B active, 16 experts, 109B total. Maverick: 17B active, 128 experts, 400B total. "We use alternating dense and mixture-of-experts (MoE) layers for inference efficiency. MoE layers use 128 routed experts and a shared expert. Each token is sent to the shared expert and also to one of the 128 routed experts." (Maverick example). Behemoth (preview): 288B active, 16 experts, nearly 2T total, pre-trained in FP8 at 390 TFLOPs/GPU on 32K GPUs. Data: >30T tokens.
- [SECONDARY] From config mirrors (unsloth copies of the gated meta-llama configs) and HF transformers code: both models have 48 layers and top-1 routing; Maverick MoE every 2nd layer (interleave_moe_layer_step 2); Scout MoE in every layer (step 1); every MoE block in the HF implementation has a shared expert; the router applies a sigmoid to the top-1 logit.
- Sources: https://ai.meta.com/blog/llama-4-multimodal-intelligence/ ; https://huggingface.co/unsloth/Llama-4-Maverick-17B-128E-Instruct/blob/main/config.json ; https://github.com/huggingface/transformers/blob/main/src/transformers/models/llama4/modeling_llama4.py

**C19. gpt-oss** [VERIFIED]
- gpt-oss-120b: 36 layers, 116.8B total, 5.1B active (5.13B; unembedding counted as active, embeddings not), 128 experts. gpt-oss-20b: 24 layers, 20.9B total, 3.6B active, 32 experts. Both pick top-4 experts per token and "weight the output of each expert by the softmax of the router projection over only the selected experts". SwiGLU with clamping and a residual connection.
- MoE weights (90+% of parameters) quantised to MXFP4 (4.25 bits/param) "post-trained ... with quantization": 120b fits one 80GB GPU, 20b runs in 16GB. Checkpoints 60.8 GiB / 12.8 GiB.
- Attention alternates banded window (128 tokens) and dense; 64 query heads of dim 64, GQA with 8 KV heads; 131,072 context via YaRN; learned attention-sink bias.
- Source: OpenAI, "gpt-oss-120b & gpt-oss-20b Model Card", 5 Aug 2025 (arXiv 2508.10925). https://arxiv.org/abs/2508.10925 ; configs https://huggingface.co/openai/gpt-oss-120b

**C20. GLM-4.5** [VERIFIED]
- GLM-4.5: 355B total / 32B active; GLM-4.5-Air: 106B / 12B. 23T training tokens. "loss-free balance routing and sigmoid gates". Unlike DeepSeek-V3 and Kimi K2, they "reduce the width (hidden dimension and number of routed experts) ... and increase its height (number of layers)", finding deeper models reason better.
- GLM-4.5 table: 3 dense + 89 MoE layers + 1 MTP layer; hidden 5120; MoE intermediate 1536; 160 experts, 8 active, 1 shared; 96 attention heads (2.5× more heads; did not lower training loss but improved MMLU/BBH); QK-Norm. Air: 1 dense + 45 MoE, 128 experts, 8 active, 1 shared.
- Bias update rate 0.001 for first 15T tokens then 0.0; sequence-level aux balance loss weight 0.0001 (same pattern as DeepSeek-V3).
- Source: GLM-4.5 Team (Zhipu AI & Tsinghua University), "GLM-4.5: Agentic, Reasoning, and Coding (ARC) Foundation Models", arXiv Aug 2025. https://arxiv.org/abs/2508.06471

**C21. OLMoE** [CORRECTED]
- OLMoE-1B-7B: 6.9B total, 1.3B active (not 7B/1B exactly); 16 layers; 64 experts, 8 active (FFN dim 1,024); dropless token-choice routing; trained 5.1T tokens (5.133T). Fully open (weights, data, code, logs).
- Ablations (all at small scale): MoE vs dense at equal active params reached dense quality with ~3× fewer tokens but only ~2× faster wall-clock (23,600 vs 37,500 tokens/s/GPU). Granularity: 8→32→64 experts helped, with diminishing returns (~10% HellaSwag/MMLU at 32 experts, then 1–2% more at 64). Shared expert: 1 shared + 3 of 31 routed did "slightly worse" than 4 of 32 routed, so no shared experts. Token choice beat expert choice. Upcycling: see A6. Load-balancing loss (weight 0.01) improved loss; without it most experts in layer 1 went unused. Router z-loss (weight 0.001) reduced spikes and improved quality at ~2% throughput cost.
- Source: Muennighoff et al. (Ai2, Contextual AI, UW, Princeton), "OLMoE: Open Mixture-of-Experts Language Models", arXiv Sept 2024 (v2 Mar 2025; venue not checked). https://arxiv.org/abs/2409.02060

**C22. Other 2025–26 MoEs (brief; only what was verified)**
- Qwen3-Next-80B-A3B [VERIFIED, model card]: 80B total / 3B active; 512 experts, 10 activated, 1 shared, expert intermediate 512; hybrid layout 12 × (3 × (Gated DeltaNet → MoE) → 1 × (Gated Attention → MoE)). Card: the Base model beats Qwen3-32B-Base "with 10% of the total training cost" and 10× inference throughput beyond 32K context. https://huggingface.co/Qwen/Qwen3-Next-80B-A3B-Instruct
- DeepSeek-V3.2-Exp [VERIFIED, config only]: same MoE fields as V3 (256 routed, 1 shared, top-8, sigmoid, noaux_tc, 3 dense layers, 61 layers). Its novelty is attention, not MoE. https://huggingface.co/deepseek-ai/DeepSeek-V3.2-Exp
- MiniMax-M1 [VERIFIED]: 456B total / 45.9B active, 32 experts (config top-2), lightning attention hybrid (arXiv 2506.13585). MiniMax-M2 [VERIFIED, card + config]: 230B total / 10B active; config 256 experts, top-8, sigmoid scoring, use_routing_bias true (i.e., a DeepSeek-style bias). https://huggingface.co/MiniMaxAI/MiniMax-M2
- Kimi Linear [VERIFIED, card + config]: 48B total / 3B active; 256 experts, 8 per token, 1 shared, sigmoid router; hybrid KDA/full attention. https://huggingface.co/moonshotai/Kimi-Linear-48B-A3B-Instruct
- NVIDIA Nemotron 3 "LatentMoE" [VERIFIED for the white paper's description]: project each token from hidden d down to a smaller latent ℓ, do routing and expert compute there, project back; reinvest the savings by scaling experts N→N·d/ℓ and top-K K→K·d/ℓ (example d = 4096, ℓ = 1024); motivation: MoE is memory-bandwidth-bound at low batch and communication-bound at high throughput. Which Nemotron 3 sizes use it: Super (120B/12B) and Ultra (550B/55B) per search snippets only [SECONDARY]. Source: NVIDIA, "NVIDIA Nemotron 3: Efficient and Open Intelligence", arXiv 2512.20856 (Dec 2025). https://arxiv.org/abs/2512.20856
- Router normalisation across models (config/report): softmax over selected top-k — Mixtral, gpt-oss; softmax then renormalise top-k — Qwen3 (norm_topk_prob true); OLMoE does not renormalise (norm_topk_prob false); sigmoid then normalise over selected — DeepSeek-V3, Kimi K2, GLM-4.5 (report says sigmoid gates), MiniMax-M2, Kimi Linear; Llama 4 sigmoid on top-1 [SECONDARY].

---------------------------------------------------------------------

## D. Scaling laws and systems

**D23. Unified Scaling Laws for Routed Language Models** [VERIFIED]
- Studies three routing methods (S-BASE sparse MoE, RL-routing, HASH layers) up to 200B parameters, with up to 512 experts; loss follows scaling laws in both dense-model size N and expert count E; defines an Effective Parameter Count; S-BASE best, then RL-R, then HASH.
- Routing improved performance at every size tried, but their fits "predict diminishing improvements from routing when increasing scale", with a cutoff N_cutoff beyond which routing stops helping: 937B (S-BASE), 85B (RL-R), 83B (HASH). They note these values are "highly dependent on the number of tokens seen".
- Source: Clark, de las Casas, Guy, Mensch et al. (DeepMind), "Unified Scaling Laws for Routed Language Models", arXiv Feb 2022 (venue not checked). https://arxiv.org/abs/2202.01169

**D24. Scaling Laws for Fine-Grained MoE** [VERIFIED]
- Granularity G = d_ff / d_expert (G = 1 is the standard expert size); for granularity G a token goes to G fine-grained experts, so active parameters stay constant.
- Conclusions: with optimal settings MoE beats dense "at any computing budget", "contrary to" Clark et al.; the efficiency gap widens with model size and training budget; making experts the same size as the dense FFN (G = 1) "is not optimal at almost any computational budget". In one wall-clock experiment G = 8 was best; at G = 16 routing cost dominated.
- Note: Ling (D25) defines granularity as 2·d_model/d_expert, and says Krajewski uses 4·d_model/d_expert; numbers are not interchangeable.
- Source: Krajewski, Ludziejewski et al. (Univ. Warsaw / IDEAS NCBR), "Scaling Laws for Fine-Grained Mixture of Experts", arXiv Feb 2024 (venue not checked). https://arxiv.org/abs/2402.07871

**D25. 2025 scaling laws on sparsity / activation ratio** [VERIFIED]
- Ling "Efficiency Leverage" (Ant Group, July 2025): EL = compute advantage of an MoE over a dense equivalent; >300 models up to 28B. EL is driven mainly by activation ratio (power law: lower ratio, higher EL) and compute budget (EL grows with it); granularity is a non-linear modulator with an optimum "between 8 and 12" (with a standard balance loss); shared experts and dense/MoE layout are secondary. Prediction: 3.1% activation ratio + granularity 12 gives >7× efficiency at 1e22 FLOPs; Ling-mini-beta (0.85B active, 17.5B total, 1T tokens) matched a 6.1B dense model with >7× less compute. https://arxiv.org/abs/2507.17702
- Joint MoE scaling laws (Ludziejewski, Pióro, Krajewski et al., Feb 2025): 280+ runs up to 2.7B active / 5B total. MoE "can be more memory-efficient than dense models". Rule of thumb: for fixed total parameter count, an MoE with E ≤ 8 experts beats a compute-optimal dense model if trained on E times more tokens at the same memory footprint. https://arxiv.org/abs/2502.05172
- Parameters vs FLOPs (Abnar et al., Apple/MIT, Jan 2025): at fixed training compute, larger and sparser models reach lower pretraining loss (ignoring memory/communication); for a fixed total size the optimal sparsity rises with model size toward 1.0 and with compute; but at equal perplexity, sparser models did worse on some "reasoning" downstream tasks. https://arxiv.org/abs/2501.12370
- See also Kimi K2's sparsity law (C17).

**D26. Grouped GEMM as the dropless expert kernel** [VERIFIED]
- Megatron-Core MoE README: "Grouped GEMM ... Batches multiple expert GEMM operations into a single kernel call, improving GPU utilization" (--moe-grouped-gemm). The current default training path is the all-to-all dispatcher with moe_grouped_gemm=True (Transformer Engine grouped experts); the per-expert loop SequentialMLP is deprecated. It also lists dropless MoE, DeepEP dispatch, and recommends keeping router logits in FP32 (--moe-router-dtype fp32) at high expert counts. https://github.com/NVIDIA/Megatron-LM/blob/main/megatron/core/transformer/moe/README.md (read Dec 2026)
- DeepGEMM (DeepSeek, Day 3, Feb 2025): FP8 GEMMs including MoE grouped GEMMs grouped only along M (experts share N and K). "Contiguous" layout for training forward / prefill (variable tokens per expert concatenated); "masked" layout for decoding with CUDA graphs when the CPU does not know per-expert counts. https://github.com/deepseek-ai/DeepGEMM
- Balance options Megatron-Core lists by name: aux_loss (micro-batch), seq_aux_loss, global_aux_loss, sinkhorn, and "aux loss free" (--moe-router-enable-expert-bias --moe-router-bias-update-rate 1e-3). Calling these "standard" is our inference from their presence in a mainstream framework.

---------------------------------------------------------------------

## E. MoE in RL post-training

**E27. GSPO** [VERIFIED]
- Replaces GRPO's per-token importance ratio with a sequence-level, length-normalised ratio s_i(θ) = (π_θ(y_i|x) / π_θold(y_i|x))^(1/|y_i|) = exp((1/|y_i|) Σ_t log(π_θ(y_i,t|…)/π_θold(y_i,t|…))), and clips whole responses. Principle: "the unit of optimization objective should match the unit of reward."
- MoE finding: in the 48-layer Qwen3-30B-A3B-Base, after each RL gradient update roughly 10% of the experts activated for the same rollout change, which makes token-level ratios swing; GRPO needed "Routing Replay" (cache the experts used under π_θold and reuse them when computing π_θ) to converge.
- They say Routing Replay costs extra memory and communication and may limit the model's capacity, and that GSPO converges without it because sequence likelihood is stable; GSPO contributed to the latest Qwen3 models.
- Source: Zheng, Liu, Li, Chen, Yu et al. (Qwen Team, Alibaba), "Group Sequence Policy Optimization", arXiv July 2025. https://arxiv.org/abs/2507.18071

**E28. Rollout Routing Replay (R3)** [VERIFIED]
- Problem: separate inference (SGLang) and training (Megatron) engines route differently. On Qwen3-30B-A3B, ~10% of routers pick different experts, 94% of tokens differ in at least one layer, ~6 routers per token differ on average. Training–inference KL: 1.535×10⁻³ (MoE) vs 6.4×10⁻⁴ (dense Qwen3-8B).
- Method: record the inference engine's routing mask and reuse it in the training forward pass, while still applying softmax to the training logits over those experts so gradients flow to the router.
- Results: KL falls from 1.5×10⁻³ to 7.5×10⁻⁴; tokens with large discrepancies drop ~10×; ~3.45% slowdown; prevented collapse in their runs and was combinable with GSPO and TIS (e.g., GSPO 66.76 → GSPO+R3 69.00 average in one setting).
- Source: Ma, Zhang, Zhao, Song, Wang, Sui, Luo (PKU / Xiaomi), "Stabilizing MoE Reinforcement Learning by Aligning Training and Inference Routers", arXiv Oct 2025 (v3 Nov 2026). https://arxiv.org/abs/2510.11370

---------------------------------------------------------------------

## CORRECTIONS TO THE DRAFT

1. B14: in the inference overview, each decode GPU holds 2 routed experts + 1 shared expert, not "+1 redundant". The 32 redundant experts are spread across the unit (256 + 32 = 288 = 144 × 2). Prefill GPUs hold 9 routed + 1 shared. The V3 tech report describes a different, earlier decode setup (40 nodes, EP320, one expert per GPU); keep the two apart.
2. C21: OLMoE-1B-7B is 6.9B total / 1.3B active (64 experts, top-8). It does not use shared experts (ablation slightly worse), uses dropless token choice, LBL 0.01 and z-loss 0.001.
3. B12 (nuance): "hook-based overlap that uses no SMs" applies to the low-latency receive hook (README of Mar 2025). Normal kernels use SMs (configurable), and the current DeepEP V2 README says zero-SM RDMA EP is not supported.
4. C19 (precision): totals are 116.8B and 20.9B (not exactly 117B/21B). MXFP4 was applied to MoE weights during/for post-training ("post-trained ... with quantization"); the card does not say pre-training used MXFP4.
5. C16 (date): Qwen3 models were released 29 Apr 2025; the tech report is May 2025.
6. C15 (date): Mixtral 8x7B was announced 11 Dec 2023; the paper is Jan 2024 and rounds to 47B/13B.
7. C18 (detail): "alternating dense and MoE layers" fits Maverick's config; Scout's config has MoE in every layer [SECONDARY].
8. A2: GShard's balance loss is ℓ_aux = (1/E) Σ_e (c_e/S)·m_e, and its coefficient value is not stated in the method section; don't quote "0.01" for GShard.

## DO NOT CLAIM

- That Mixtral was upcycled from Mistral 7B. Only OLMoE says "reportedly"; the Mixtral paper does not say it.
- That any frontier decoder LLM uses expert-choice routing. No source found; all configs checked are token-choice top-k.
- That DeepSeek-V3 uses no auxiliary loss at all. It keeps a sequence-wise balance loss with α = 0.0001.
- That the DeepSeek-V3 bias changes the gate weights. It is used only to choose the top-K.
- That DeepSeek-V3 cost $5.576M in total. That figure covers only the official training run at an assumed $2/GPU-hour, excluding prior research and ablations.
- That DeepSeek earns a 545% profit margin. That figure is theoretical: all tokens priced at R1 rates. DeepSeek says actual revenue is substantially lower.
- That HF config `router_aux_loss_coef` values (e.g., gpt-oss 0.9, Mixtral 0.02, Qwen3 0.001, Llama 4 0.001) were the training coefficients. No report states them, except OLMoE's 0.01.
- That shared experts always help. OLMoE found one slightly worse, Qwen3 dropped them, and Ling found shared-expert effects secondary.
- That Clark et al. (2022) show MoE gains grow with scale. They predicted diminishing returns and a cutoff; Krajewski et al. (2024) disagree. Present both sides.
- That Kimi K2's sparsity law is a general law. It comes from their own small-scale controlled experiments.
- That Qwen3 MoE uses aux-loss-free balancing. It uses the global-batch LBL.
- That GSPO alone solves MoE RL instability for every setup. R3 reports gains on top of GSPO.
- That noisy top-k gating or importance/CV losses are used in current frontier LLMs. No source found.
- That all of DeepEP is "zero-SM". See Corrections #3.
- That Llama 4's router is sigmoid, or that Scout has a shared expert, as a Meta statement. Both come only from HF code and config mirrors.
- Any exact date for the "Day 6" inference-overview post beyond "about 1 Mar 2025" (its statistics window ends 28 Feb 2025).
- Any GShard aux-loss coefficient value.

---------------------------------------------------------------------

## F. Addenda (writer 02)

**F-02a. Switch Transformer gate value and the k > 1 conjecture** [VERIFIED, read in the arXiv PDF §2.1]
- Gate: router logits h(x) = W_r·x "are normalized via a softmax distribution over the available N experts"; "The gate-value for expert i is given by" p_i(x) = e^{h_i}/Σ_j^N e^{h_j}; layer output y = Σ_{i∈T} p_i(x)·E_i(x) over the selected set T.
- "Shazeer et al. (2017) conjectured that routing to k > 1 experts was necessary in order to have non-trivial gradients to the routing functions. The authors intuited that learning to route would not work without the ability to compare at least two experts." Switch instead routes to a single expert and notes "Note that for both MoE and Switch Routing, the gate value p_i(x) in Equation 2 permits differentiability of the router." (The qualifier matters: the paper credits the gate value, not the k = 1 choice, and its own description of MoE routing in §2.1 uses the same softmax over all N experts.)
- Source: Fedus, Zoph, Shazeer, "Switch Transformers", arXiv 2101.03961, §2.1. https://arxiv.org/abs/2101.03961

## F. Addenda (writer 09)

**F-09a. DeepSeek-V3 training parallelism and the cross-node EP cost** [VERIFIED, read in the arXiv HTML v1, §3.2]
- Training uses "16-way Pipeline Parallelism (PP)" and "64-way Expert Parallelism (EP)" spanning 8 nodes.
- "the communication overhead introduced by cross-node expert parallelism results in an inefficient computation-to-communication ratio of approximately 1:1" (quoted fragment: "computation-to-communication ratio of approximately 1:1").
- Cross-node all-to-all: "we limit each token to be dispatched to at most 4 nodes, thereby reducing IB traffic"; once a token reaches its target node, "we will endeavor to ensure that it is instantaneously forwarded via NVLink to specific GPUs that host their target experts". "NVLink offers a bandwidth of 160 GB/s, roughly 3.2 times that of IB (50 GB/s)"; "each token can efficiently select an average of 3.2 experts per node without incurring additional overhead from NVLink."
- Source: DeepSeek-AI, "DeepSeek-V3 Technical Report", §3.2. https://arxiv.org/html/2412.19437v1

## F. Addenda (writer 10)

**F-10a. DualPipe as the V3 report describes it** [VERIFIED, arXiv HTML v1, §3.2.1 and Table 2]
- "The key idea of DualPipe is to overlap the computation and communication within a pair of individual forward and backward chunks." "we divide each chunk into four components: attention, all-to-all dispatch, MLP, and all-to-all combine." For backward, "both attention and MLP are further split into two parts, backward for input and backward for weights". "we rearrange these components and manually adjust the ratio of GPU SMs dedicated to communication versus computation", so that "both all-to-all and PP communication can be fully hidden during execution".
- "It employs a bidirectional pipeline scheduling, which feeds micro-batches from both ends of the pipeline simultaneously". "as long as we maintain a constant computation-to-communication ratio, we can still employ fine-grained experts across nodes while achieving a near-zero all-to-all communication overhead."
- Table 2 bubble terms: 1F1B (PP−1)(F+B); ZB1P (PP−1)(F+B−2W); DualPipe (PP/2−1)(F&B+B−3W). F = forward chunk, B = full backward chunk, W = backward-for-weights chunk, F&B = two mutually overlapped forward and backward chunks.
- Source: https://arxiv.org/html/2412.19437v1 §3.2.1

**F-10b. SMs spent on communication (H800)** [VERIFIED, arXiv HTML v1, §3.2.2 and §3.5.1]
- "partition 20 SMs into 10 communication channels" using warp specialization (§3.2.2).
- §3.5.1: "we allocate 20 out of the 132 SMs available in the H800 GPU for this purpose, which will limit the computational throughput"; using SMs for communication is inefficient because the tensor cores sit unused meanwhile.
- Source: https://arxiv.org/html/2412.19437v1

**F-10c. Two-micro-batch overlap in V3 inference (report version, Dec 2024)** [VERIFIED, arXiv HTML v1, §3.4]
- Prefilling: "we simultaneously process two micro-batches with similar computational workloads, overlapping the attention and MoE of one micro-batch with the dispatch and combine of another."
- Decoding (stated as exploration): "we are also exploring processing two micro-batches with similar computational workloads simultaneously in the decoding stage"; "we overlap the attention of one micro-batch with the dispatch+MoE+combine of another."
- Source: https://arxiv.org/html/2412.19437v1 §3.4

## F. Addenda (writer 11–13)

**F-11a. DeepSeek-V3 keeps MoE gating out of FP8** [VERIFIED, read in the arXiv HTML §3.3.1 and §3.3.3]
- "we maintain the original precision (e.g., BF16 or FP32) for the following components: the embedding module, the output head, MoE gating modules, normalization operators, and attention operators." Also: "we store the master weights, weight gradients, and optimizer states in higher precision" (§3.3.1); AdamW moments tracked in BF16, master weights and gradients for accumulation in FP32 (§3.3.3).
- Source: DeepSeek-V3 Technical Report, arXiv 2412.19437 (HTML v1). https://arxiv.org/html/2412.19437v1

**F-11b. gpt-oss-120b released checkpoint leaves the router unquantised** [VERIFIED, official HF config.json]
- `"quantization_config": {"modules_to_not_convert": ["model.layers.*.self_attn", "model.layers.*.mlp.router", "model.embed_tokens", "lm_head"], "quant_method": "mxfp4"}`. This describes the released checkpoint, not training.
- Source: https://huggingface.co/openai/gpt-oss-120b/blob/main/config.json (read 2026-12-06)

**F-11c. MaxVio definition** [VERIFIED, arXiv HTML §4.1]
- "MaxVio = (max_i Load_i − mean Load_i) / mean Load_i", Load_i = tokens assigned to expert i, the mean = expected load under perfect balance. Two variants: MaxVio_global (Load counted on the whole validation set) and MaxVio_batch (counted on each training batch).
- Source: Wang et al., "Auxiliary-Loss-Free Load Balancing Strategy for Mixture-of-Experts", arXiv 2408.15664. https://arxiv.org/abs/2408.15664

**F-12a. Why DeepSeek's actual serving revenue is below the theoretical figure** [VERIFIED, Day 6 overview]
- Margin sentence: "the total daily revenue would be $562,027, with a cost profit margin of 545%." Reasons actual revenue is lower: "DeepSeek-V3's pricing is significantly lower than R1"; "Only a subset of services are monetized (web and APP access remain free)"; "Nighttime discounts are automatically applied during off-peak hours."
- Source: https://github.com/deepseek-ai/open-infra-index/blob/main/202502OpenSourceWeek/day_6_one_more_thing_deepseekV3R1_inference_system_overview.md

## F. Addenda (writer 14)

All config values below were read from the official Hugging Face config.json files on 2026-12-06. A config.json describes the released checkpoint; it does not say how the model was trained.

**F-14a. DeepSeek-V3 config fields beyond B11** [VERIFIED, official config.json]
- `hidden_size 7168, num_hidden_layers 61, first_k_dense_replace 3, intermediate_size 18432` (dense-FFN width), `moe_intermediate_size 2048, n_routed_experts 256, n_shared_experts 1, num_experts_per_tok 8`; MLA: `num_attention_heads 128, q_lora_rank 1536, kv_lora_rank 512, qk_nope_head_dim 128, qk_rope_head_dim 64, v_head_dim 128`; `vocab_size 129280, tie_word_embeddings false, num_nextn_predict_layers 1`.
- HF README: "The total size of DeepSeek-V3 models on HuggingFace is 685B, which includes 671B of the Main Model weights and 14B of the Multi-Token Prediction (MTP) Module weights."
- Source: https://huggingface.co/deepseek-ai/DeepSeek-V3/blob/main/config.json ; https://huggingface.co/deepseek-ai/DeepSeek-V3 (README)

**F-14b. Kimi K2 config fields and model-card totals** [VERIFIED, official config.json and model card]
- `hidden_size 7168, num_hidden_layers 61, first_k_dense_replace 1, intermediate_size 18432, moe_intermediate_size 2048, n_routed_experts 384, n_shared_experts 1, num_experts_per_tok 8`; MLA `num_attention_heads 64, q_lora_rank 1536, kv_lora_rank 512, qk_nope_head_dim 128, qk_rope_head_dim 64, v_head_dim 128`; `vocab_size 163840, tie_word_embeddings false, num_nextn_predict_layers 0`; `scoring_func sigmoid, topk_method noaux_tc, n_group 1`.
- Model card table: "Total Parameters | 1T", "Activated Parameters | 32B" (the paper, C17, says 1.04T and 32.6B).
- Source: https://huggingface.co/moonshotai/Kimi-K2-Instruct/blob/main/config.json ; https://huggingface.co/moonshotai/Kimi-K2-Instruct (README)

**F-14c. Qwen3-235B-A22B config fields** [VERIFIED, official config.json]
- `hidden_size 4096, num_hidden_layers 94, decoder_sparse_step 1, mlp_only_layers []` (every layer MoE), `moe_intermediate_size 1536, num_experts 128, num_experts_per_tok 8, num_attention_heads 64, num_key_value_heads 4, head_dim 128, vocab_size 151936, tie_word_embeddings false`.
- Source: https://huggingface.co/Qwen/Qwen3-235B-A22B/blob/main/config.json

**F-14d. gpt-oss-120b config fields** [VERIFIED, official config.json]
- `hidden_size 2880, intermediate_size 2880` (expert width), `num_hidden_layers 36, num_local_experts 128, num_experts_per_tok 4, num_attention_heads 64, num_key_value_heads 8, head_dim 64, attention_bias true, vocab_size 201088, tie_word_embeddings false`.
- Source: https://huggingface.co/openai/gpt-oss-120b/blob/main/config.json

**F-14e. GLM-4.5 config fields and README totals** [VERIFIED, official config.json and README]
- `hidden_size 5120, num_hidden_layers 92, first_k_dense_replace 3, intermediate_size 12288, moe_intermediate_size 1536, n_routed_experts 160, n_shared_experts 1, num_experts_per_tok 8, num_attention_heads 96, num_key_value_heads 8, head_dim 128, attention_bias true, vocab_size 151552, tie_word_embeddings false, num_nextn_predict_layers 1`.
- README: "GLM-4.5 has 355 billion total parameters with 32 billion active parameters".
- Source: https://huggingface.co/zai-org/GLM-4.5/blob/main/config.json ; https://huggingface.co/zai-org/GLM-4.5 (README)

**F-14f. Mixtral 8x7B config fields beyond C15** [VERIFIED, official config.json]
- `num_attention_heads 32, num_key_value_heads 8` (head dim 4096/32 = 128), `vocab_size 32000, tie_word_embeddings false`.
- Source: https://huggingface.co/mistralai/Mixtral-8x7B-v0.1/blob/main/config.json

**F-14g. Element counts of the released checkpoints** [VERIFIED, Hugging Face model API, field `safetensors.total`, read 2026-12-06]
- DeepSeek-V3 684,489,845,504 (F8_E4M3 680,571,043,840; BF16 3,918,786,560; F32 15,104). Kimi K2 Instruct 1,026,408,235,864 (F8_E4M3 1,023,893,241,856; BF16 2,514,970,968; F32 23,040); Kimi-K2-Base the same total. Qwen3-235B-A22B 235,093,634,560. GLM-4.5 358,337,791,296. Mixtral-8x7B-v0.1 46,702,792,704. gpt-oss-120b 116,829,156,672 (BF16 2,167,371,072; U8 114,661,785,600).
- [CORRECTED by reviewer 11–14, re-read 2026-12-06] The gpt-oss U8 figure is NOT packed bytes: it equals 36 × 128 × 3 × 2880² = 114,661,785,600 exactly, i.e. the API counts the MXFP4 expert weights one per logical parameter (the packed blocks + scales are ~60.9 GB; the repo's model.safetensors.index.json total_size is 65,248,815,744 bytes = 60.77 GiB). The listing total equals the config rebuild plus 40.3 M of biases, norms and attention sinks, to the parameter.
- Scope of `safetensors.total`: it counts weights, not quantisation scales. DeepSeek-V3's repo holds 45,808 `weight_scale_inv` tensors (FP8 block scales) and Kimi K2's 69,608, yet the F32 counts above are only 15,104 (= 59 × 256 routing biases incl. the MTP layer) and 23,040 (= 60 × 384); the V3 total equals main model + MTP module rebuilt from the config, norms and biases included, with zero residual. Call it Hugging Face's parameter count, not "the elements the files hold".
- Sources: https://huggingface.co/api/models/deepseek-ai/DeepSeek-V3 , .../moonshotai/Kimi-K2-Instruct , .../Qwen/Qwen3-235B-A22B , .../zai-org/GLM-4.5 , .../mistralai/Mixtral-8x7B-v0.1
