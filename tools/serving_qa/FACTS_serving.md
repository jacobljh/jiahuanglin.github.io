# FACTS_serving.md — the only permitted fact base for "LLM Serving, from first principles"

Built 2026-12-06 by reading primary sources: arXiv PDFs converted to text, USENIX pages, official GitHub READMEs and
source at a named tag, official docs in the vLLM repo at tag v0.34.0, vendor pages and blogs, Hugging Face config.json.
Rule for writers: if a number or claim is not in this file (or in `../moe_qa/FACTS_moe.md` where referenced), do not state it
as fact. Cite items as "FACTS A4". Add new verified facts under `## Addenda (writer NN)` with URL and a short quote.

Tags
- [VERIFIED] read in the primary source named on the item.
- [SECONDARY] only seen in a reliable secondary source (named), or read from a config mirror / search result rather than the
  primary page.
- [CORRECTED] a common or source-lesson value is wrong; the right value is given (also listed in CORRECTIONS).
- [UNVERIFIED] could not confirm; what was found is stated.
- "Derived:" lines are arithmetic on verified inputs; the inputs carry the tag, the arithmetic is reproducible.

Conventions
- Software facts are dated. "vLLM v0.34.0" means the release tagged 2026-11-16. Defaults change often: always say
  "as of vLLM v0.34.0 (Nov 2026)" or "in the original paper (2023)".
- A config.json value describes the released checkpoint. Units: KiB = 1024 B, kB = 1000 B. Say "about" for rounded values.
- Paper speedups are against the paper's own baselines, hardware and workloads. Always name the baseline when quoting one.
- MoE serving items are NOT repeated here: DeepEP = FACTS_moe B12, EPLB = FACTS_moe B13, DeepSeek-V3/R1 inference
  system = FACTS_moe B14, DeepGEMM = FACTS_moe D26. Use them by reference ("FACTS_moe B14").

---------------------------------------------------------------------

## A. Engines and scheduling

**A1. Orca: iteration-level scheduling and selective batching (OSDI 2022)** [VERIFIED]
- Problem: request-level batching keeps finished requests in the batch and makes new ones wait until the whole batch ends.
- Iteration-level scheduling: "schedules execution at the granularity of iteration (instead of request) where the scheduler
  invokes the execution engine to run only a single iteration of the model on the batch."
- Selective batching: batch all operations except attention; attention is split per request because its tensors have
  variable shapes.
- Memory: Orca reserves `max_tokens` KV slots for each request when it is first scheduled (Algorithm 1, lines 23-26), i.e.
  contiguous worst-case reservation, no paging.
- Headline: on GPT-3 175B, "36.9× throughput improvement at the same level of latency" vs NVIDIA FasterTransformer
  (0.185 req/s vs 6.81 req/s at a median normalised latency of 190 ms). Hardware: Azure ND96asr A100 v4 VMs, 8×A100 40 GB.
- Name: Orca says "iteration-level scheduling"; "continuous batching" is the later common name (do not attribute that
  phrase to the Orca paper).
- Source: Yu, Jeong, Kim, Kim, Chun, "Orca: A Distributed Serving System for Transformer-Based Generative Models", OSDI 2022.
  https://www.usenix.org/conference/osdi22/presentation/yu (PDF https://www.usenix.org/system/files/osdi22-yu.pdf)

**A2. PagedAttention / vLLM paper (SOSP 2023)** [VERIFIED]
- KV cache stored in fixed-size blocks mapped by per-request block tables, like OS pages; blocks allocated on demand;
  copy-on-write with reference counts for sharing.
- Waste in existing systems (Fig. 2, average share of KV memory holding actual token states): Orca (Max) 20.4%,
  Orca (Pow2) 26.8%, Orca (Oracle) 38.2%, vLLM 96.3%. Text: "only 20.4% - 38.2% of the KV cache memory is used to store
  the actual token states in the existing systems." Three waste types named: reserved slots, internal fragmentation,
  external fragmentation.
- Headline: "improves the throughput of popular LLMs by 2-4× with the same level of latency compared to the
  state-of-the-art systems, such as FasterTransformer and Orca." ShareGPT: 1.7×–2.7× higher request rates than
  Orca (Oracle), 2.7×–8× than Orca (Max); up to 22× vs FasterTransformer. OPT-13B: 2.2× more requests batched than
  Orca (Oracle), 4.3× more than Orca (Max).
- Sharing: parallel sampling saves 6.1%–9.8% (Alpaca) / 16.2%–30.5% (ShareGPT) of blocks; beam search 37.6%–55.2% /
  44.3%–66.3%. Shared-prefix translation: 1.67× (1-shot) and 3.58× (5-shot) throughput vs Orca (Oracle).
- Kernel cost of paging: "20–26% higher attention kernel latency, compared to the highly-optimized FasterTransformer
  implementation"; they argue the overhead is small because it touches only attention.
- Block size: ShareGPT best at 16–128; Alpaca best at 16–32; "block size 16 is large enough to efficiently utilize the
  GPU and small enough to avoid significant internal fragmentation" → default 16 (in 2023).
- Swap vs recompute (§7.3): swapping "incurs excessive overhead with small block sizes" (many small PCIe transfers);
  recompute overhead is constant across block sizes and "never higher than 20% of swapping's latency"; comparable for
  block sizes 16–64.
- Hardware in the paper: A100 (40 GB and 80 GB). Not H100.
- Source: Kwon, Li, Zhuang, Sheng, Zheng, Yu, Gonzalez, Zhang, Stoica, "Efficient Memory Management for Large Language
  Model Serving with PagedAttention", SOSP '23 (ACM DOI 10.1145/3600006.3613165). https://arxiv.org/abs/2309.06180

**A3. vLLM launch blog (20 June 2023)** [VERIFIED]
- "vLLM achieves 14x - 24x higher throughput than HF and 2.2x - 2.5x higher throughput than TGI" (one completion per
  request); 8.5x–15x vs HF and 3.3x–3.5x vs TGI (three parallel completions). The famous "24x" is vs HuggingFace
  Transformers, not vs another serving engine.
- "existing systems waste 60% – 80% of memory due to fragmentation and over-reservation"; with PagedAttention "a mere
  waste of under 4%"; sharing cuts sampling memory "by up to 55%", "up to 2.2x improvement in throughput".
- Source: https://github.com/vllm-project/vllm-project.github.io/blob/main/_posts/2023-06-20-vllm.md (blog.vllm.ai)

**A4. vLLM V1 architecture (alpha announced 27 Jan 2025)** [VERIFIED]
- EngineCore process separation: V1 builds on v0.6.0's multiprocessing API server and creates "an isolated `EngineCore`
  execution loop that focuses exclusively on the scheduler and model executor", overlapping tokenization, multimodal
  preprocessing, detokenization and streaming with the core loop.
- Unified scheduler: "removes the traditional distinction between 'prefill' and 'decode' phases by treating user-given
  prompt tokens and model-generated output tokens uniformly. Scheduling decisions are represented as a simple dictionary,
  e.g., `{request_id: num_tokens}`"; "chunked-prefill scheduling is seamlessly implemented: with a fixed token budget, the
  scheduler dynamically decides how many tokens to allocate to each request". Same representation covers prefix caching
  and speculative decoding.
- Prefix caching: hash-based with LRU eviction (as in V0); V0 had it off by default because of CPU overhead; V1 has
  "less than 1% decrease in throughput even when the cache hit rate is 0%", so "we now enable prefix caching by default in V1."
- TP: scheduler no longer co-located with worker 0; workers cache request state and receive only diffs each step.
- Persistent Batch: "caches the input tensors and only applies the diffs to them at each step" (technique credited to
  LMDeploy); NumPy instead of Python for updates.
- torch.compile + piecewise CUDA graphs; FlashAttention 3 integrated as the attention kernel for mixed prefill/decode batches.
- Headline: "up to 1.7x higher throughput compared to V0 (without multi-step scheduling)", attributed to lower CPU
  overhead (kernels "almost identical"); measured on Llama 3.1 8B and Llama 3.3 70B (ShareGPT), and Qwen2-VL.
- Motivating number from the post: for Llama-8B on H100, GPU execution per step "as low as ~5ms".
- Source: "vLLM V1: A Major Upgrade to vLLM's Core Architecture", vLLM blog, 27 Jan 2025.
  https://github.com/vllm-project/vllm-project.github.io/blob/main/_posts/2025-01-27-v1-alpha-release.md

**A5. vLLM V1 timeline** [VERIFIED]
- v0.8.0 (published 2025-03-18): "We have now enabled V1 engine by default (#13726) for supported use cases."
- v0.10.0 (2025-07-24): "This release begins the cleanup of V0 engine codebase."
- v0.11.0 (2025-10-02): "This release completes the removal of V0 engine ... V1 is the only engine in the codebase now."
  Same release: "turns on FULL_AND_PIECEWISE as the CUDA graph mode default".
- v0.34.0 (2026-11-16): "Model Runner V1 is gone. Model Runner V2 is now the only GPU runner." (The model runner is the
  per-GPU worker component; this is not the V0/V1 engine distinction.)
- Source: GitHub release notes, https://github.com/vllm-project/vllm/releases/tag/v0.8.0 , .../v0.10.0 , .../v0.11.0 ,
  .../v0.34.0

**A6. vLLM defaults as of v0.34.0 (Nov 2026)** [VERIFIED, read in source at tag v0.34.0]
- Prefix caching: `enable_prefix_caching: bool = True`; hash `prefix_caching_hash_algo = "sha256"` (options sha256,
  sha256_cbor, xxhash (128-bit, non-cryptographic), xxhash_cbor). Docs: "As of v0.11, the default hashing algorithm is
  `sha256`". (vllm/config/cache.py; docs/design/prefix_caching.md)
- Block size: `DEFAULT_BLOCK_SIZE = 64` in v0.34.0. It was 16 up to and including v0.32.0 (checked v0.20.0, v0.25.0,
  v0.30.0, v0.31.0, v0.32.0). v0.34.0 notes: "default block size is now 64" (#63231). Attention backends may impose their
  own page size (e.g. FlashMLA's paged KV used block size 64 at release, FACTS B6).
- Memory: v0.34.0 turned on the "extensible KV cache" by default: "vLLM sizes the KV cache from memory actually free after
  warmup"; `gpu_memory_utilization` defaults to 1.0 in that mode, 0.92 otherwise (0.9 in v0.11.0). Notes report a
  trade-off: "TPOT +6–18% on some H200 models at concurrency 128".
- Chunked prefill: `enable_chunked_prefill = True` in SchedulerConfig; disabled for encoder-decoder models. It is a default
  that can be switched off, not an invariant.
- Token budget: `max_num_batched_tokens` default comes from EngineArgs by GPU memory: ≥160 GB GPUs (B200/B300): 16384 for
  both the `LLM` class and the OpenAI server; ≥70 GB non-A100 (H100/H200): 16384 offline (`LLM`), 8192 server; other GPUs:
  8192 / 2048. `max_num_seqs`: 1024 on the two large tiers, 256 otherwise. SchedulerConfig's own fallback is 2048/128
  ("mainly for convenience when testing").
- Scheduler policy default "fcfs" (alternative "priority"). Async scheduling: `async_scheduling=None` resolves to enabled
  unless incompatible (pooling models, unsupported executor backends, some ROCm cases).
- CUDA graphs: `cudagraph_mode` default FULL_AND_PIECEWISE: "Capture full cudagraph for decode batches and piecewise
  cudagraph for prefill and mixed prefill-decode batches." Piecewise mode keeps "cudagraph incompatible ops (i.e. some
  attention ops) outside the cudagraph". Capture sizes when not given: [1, 2, 4] + range(8, 256, 8) + range(256, max+1, 16),
  max capped at 512 by default (1024 on data-centre Blackwell); a "interactivity" performance mode captures every size 1..32.
  The docstring says `max_cudagraph_capture_size` is deprecated with Model Runner V2.
- KV offloading: `kv_offloading_size` (GiB) + `kv_offloading_backend` "native" or "lmcache"; off unless the size is set.
- KV cache dtypes include "auto", "fp8" (= fp8_e4m3), "fp8_e5m2", plus model-specific formats ("fp8_ds_mla",
  "nvfp4_ds_mla"); docs note "Some models (namely DeepSeekV3.2) default to fp8".
- Sources: https://github.com/vllm-project/vllm/blob/v0.34.0/vllm/config/cache.py ; .../vllm/config/scheduler.py ;
  .../vllm/config/compilation.py ; .../vllm/config/vllm.py ; .../vllm/engine/arg_utils.py ;
  release notes https://github.com/vllm-project/vllm/releases/tag/v0.34.0

**A7. vLLM V1 preemption = recompute** [VERIFIED]
- Docs: "In vLLM V1, the default preemption mode is `RECOMPUTE` rather than `SWAP`, as recomputation has lower overhead in the
  V1 architecture." (docs/configuration/optimization.md, v0.34.0)
- Code (v1/core/sched/scheduler.py, v0.34.0): when a running request cannot get blocks, the victim is `self.running[-1]`
  under FCFS (the most recently admitted running request), or the max (priority, arrival_time) under the priority policy.
  `_preempt_request` frees its blocks, sets `num_computed_tokens = 0`, status PREEMPTED, and `self.waiting.prepend_request`
  (front of the waiting queue). There is no swap path in the V1 scheduler.
- On resume, the prefix cache can return blocks of the victim that were not yet evicted (blocks freed with ref count 0 go to
  the free queue and stay hashable until reused, A8).
- Source: https://github.com/vllm-project/vllm/blob/v0.34.0/vllm/v1/core/sched/scheduler.py ;
  https://github.com/vllm-project/vllm/blob/v0.34.0/docs/configuration/optimization.md

**A8. V0 preemption policy (history)** [VERIFIED]
- v0.6.0 `_preempt`: "We use recomputation by default since it incurs lower overhead than swapping. However, when the
  sequence group has multiple sequences (e.g., beam search), recomputation is not currently supported. In such a case, we
  use swapping instead."
- Source: https://github.com/vllm-project/vllm/blob/v0.6.0/vllm/core/scheduler.py

**A9. vLLM automatic prefix caching design (V1)** [VERIFIED]
- Each block's hash covers: parent block hash, the tuple of tokens in the block, and extra hashes (LoRA IDs, multimodal input
  hashes, cache salts for multi-tenant isolation). "We only cache full blocks."
- Free blocks sit in a doubly linked free queue; allocation pops the head; if the head block is cached it is evicted then.
  Eviction is LRU; freed blocks are appended to the tail in reverse order. Hits "touch" blocks (ref count +1, removed from
  the free queue).
- Consequence (derived from "full blocks" + parent-hash chaining): a hit must be a block-aligned prefix starting at token 0;
  a shared middle segment at a different offset does not hit.
- Source: https://github.com/vllm-project/vllm/blob/v0.34.0/docs/design/prefix_caching.md

**A10. Sarathi (2023) and Sarathi-Serve (OSDI 2024): chunked prefill** [VERIFIED]
- Sarathi (arXiv Aug 2023): "chunked-prefills, which splits a prefill request into equal sized chunks, and decode-maximal
  batching, which constructs a batch using a single prefill chunk and populates the remaining slots with decodes"; decodes
  "piggyback" at up to an order of magnitude lower cost than decode-only batches. LLaMA-13B on A6000: decode throughput up
  to 10×, end-to-end up to 1.33×; LLaMa-33B on A100: 1.25× end-to-end, up to 4.25× decode; GPT-3 with PP: bubbles reduced
  6.29×, 1.91× end-to-end. https://arxiv.org/abs/2308.16369
- Sarathi-Serve: chunked prefills + "stall-free schedules that adds new requests in a batch without pausing ongoing decodes";
  a fixed per-iteration token budget (examples: 256 for Mistral-7B on one A100, 512 for LLaMA2-70B on four A100s). Headline
  vs vLLM under tail-latency SLOs: Mistral-7B on one A100 2.6× higher serving capacity; Yi-34B on two A100s up to 3.7×;
  Falcon-180B with PP up to 5.6× end-to-end capacity. Shows multi-second "generation stalls" in (2024) vLLM.
- Source: Agrawal, Kedia, Panwar, Mohan, Kwatra, Gulavani, Tumanov, Ramjee, "Taming Throughput-Latency Tradeoff in LLM
  Inference with Sarathi-Serve", OSDI 2024. https://www.usenix.org/conference/osdi24/presentation/agrawal ;
  https://arxiv.org/abs/2403.02310

**A11. SGLang paper: RadixAttention, cache-aware scheduling, frontend, compressed FSM (NeurIPS 2024)** [VERIFIED; venue SECONDARY]
- RadixAttention: after a request finishes, "our system retains the cache for prompts and generation results in a radix
  tree, enabling efficient prefix search, reuse, insertion, and eviction"; LRU eviction; compatible with continuous
  batching, paged attention and TP; "negligible memory and time overhead when there is no cache hit".
- Cache-aware scheduling: sort waiting requests by matched prefix length (longest-shared-prefix-first). Theorem 3.1: for a
  batch, DFS order over the radix tree achieves the optimal hit rate when cache ≥ max request length; LSPF is equivalent to
  DFS. Caveat stated by the authors: greedy cache-aware scheduling "can lead to starvation" (fairness left to future work).
- Hit rate definition: cached prompt tokens / prompt tokens. Benchmarks: 50%–99%; scheduling reaches "96% of the optimal hit
  rate on average". Production (Chatbot Arena, one month): 52.4% hit rate for LLaVA-Next-34B, 74.1% for Vicuna-33B.
- Frontend primitives (the paper's list): gen (with optional regex), select, "+=" / extend, [variable] fetch, fork, join,
  image, video. Interpreter runs a prompt as an asynchronous stream. An OpenAI-API-style version of their example program
  "would take 2.1× as many lines of code".
- Headline: "up to 6.4× higher throughput" (and up to 3.7× lower latency) vs Guidance, vLLM, LMQL on their multi-call
  benchmarks (Llama 7B/70B, Mixtral 8x7B, LLaVA; A10G and A100). Footnote: an earlier vLLM version was used because
  RadixAttention had been partially integrated into newer vLLM.
- Compressed FSM ablation: "increases the throughput by 1.6×" on JSON decoding; redoing preprocessing per request makes
  throughput 2.4× lower.
- Sources: Zheng et al., arXiv 2312.07104 (v2 Jun 2024), https://arxiv.org/abs/2312.07104 ; NeurIPS 2024 proceedings page
  (via search) https://proceedings.neurips.cc/paper_files/paper/2024/hash/724be4472168f31ba1c9ac630f15dec8-Abstract.html

**A12. SGLang v0.4 (4 Dec 2024): cache-aware load balancer, zero-overhead scheduler, DP attention** [VERIFIED]
- Zero-overhead batch scheduler (CPU scheduling overlapped with GPU): "1.1x increase in throughput".
- Cache-aware load balancer (router across data-parallel workers that predicts prefix hit rates): "up to 1.9x throughput
  increase and 3.8x hit rate improvement"; table: hit rate 20% → 75% on a workload with multiple long prefix groups.
- DP attention for MLA models: "DeepSeek models use MLA and only have one KV head. If we use tensor parallelism on 8 GPUs, it
  will lead to duplicated KV cache"; DP for attention, all-gather before the MoE layer; "1.9x decoding throughput compared to
  SGLang v0.3" on 8×H100.
- xgrammar backend: "up to 10x faster than other open-source solutions for JSON decoding".
- Source: https://github.com/lm-sys/lm-sys.github.io/blob/main/blog/2024-12-04-sglang-v0-4.md (lmsys.org/blog)

**A13. SGLang at scale: large-scale EP (May 2025) and HiCache (Sept 2025)** [VERIFIED]
- 12 nodes × 8 H100 (96 GPUs), PD disaggregation + large-scale EP with DeepEP, DeepGEMM, EPLB: "52.3k input tokens per
  second and 22.3k output tokens per second per node for 2000-token input sequences"; up to 5× output throughput vs vanilla
  TP on the same resources. https://github.com/lm-sys/lm-sys.github.io/blob/main/blog/2025-05-05-large-scale-ep.md
- HiCache: extends RadixAttention with a "HiRadixTree" page table over GPU and CPU memory plus external layers (disk, remote:
  3FS, Mooncake backends); layer-wise overlapped loading from CPU; write-through policies. Reported: "up to 6× throughput
  improvement and up to 80% reduction in TTFT". https://github.com/lm-sys/lm-sys.github.io/blob/main/blog/2025-09-10-sglang-hicache.md

**A14. Disaggregated prefill in vLLM (status as of v0.34.0)** [VERIFIED]
- Docs title: "Disaggregated Prefilling (experimental)"; "This feature is experimental and subject to change."
- Stated purposes: tune TTFT and ITL separately (different TP/PP per phase), control tail ITL. Stated non-goal:
  "Disaggregated prefill DOES NOT improve throughput."
- KV connectors listed (9): ExampleConnector, LMCacheConnectorV1 (can use NIXL underneath), NixlConnector (UCX/GDS
  backends), MooncakeConnector, MoRIIOConnector (ROCm), MultiConnector, OffloadingConnector (CPU, multi-tier),
  FlexKVConnectorV1, and the decode-side token-id reuse note.
- Source: https://github.com/vllm-project/vllm/blob/v0.34.0/docs/features/disagg_prefill.md

---------------------------------------------------------------------

## B. Kernels, attention variants and KV size

**B1. FlashAttention (2022)** [VERIFIED; venue SECONDARY]
- IO-aware exact attention: tiling so the N×N score matrix never goes to HBM; recompute in backward. IO complexity
  O(N²d²M⁻¹) HBM accesses (M = SRAM size) vs Ω(Nd + N²) for standard attention.
- Headlines: 15% end-to-end speedup on BERT-large (seq 512) vs the MLPerf 1.1 record; 3× on GPT-2 (seq 1K); 2.4× on
  long-range arena; attention itself "up to 7.6x on GPT-2" vs PyTorch.
- Source: Dao, Fu, Ermon, Rudra, Ré (Stanford, Buffalo), arXiv May 2022, https://arxiv.org/abs/2205.14135 (NeurIPS 2022
  per common citation; not checked in the PDF).

**B2. FlashAttention-2 (July 2023)** [VERIFIED]
- Says FA1 gives "2-4× compared to optimized baselines" but reaches "only 25-40% of the theoretical maximum FLOPs/s".
- Changes: fewer non-matmul FLOPs; parallelise "even for a single head, across different thread blocks"; split work between
  warps to reduce shared-memory traffic. "around 2× speedup compared to FlashAttention, reaching 50-73% of the theoretical
  maximum FLOPs/s on A100"; GPT-style training up to 225 TFLOPs/s per A100 (72% MFU).
- Source: Tri Dao, https://arxiv.org/abs/2307.08691

**B3. FlashAttention-3 (July 2024)** [VERIFIED]
- FA2 reaches "only 35% utilization on the H100". FA3 uses Hopper asynchrony (warp specialisation, TMA, interleaved matmul
  and softmax) and FP8 with block quantisation and incoherent processing.
- "speedup on H100 GPUs by 1.5-2.0× with FP16 reaching up to 740 TFLOPs/s (75% utilization), and with FP8 reaching close to
  1.2 PFLOPs/s"; FP8 FA3 has "2.6× lower numerical error than a baseline FP8 attention".
- Source: Shah, Bikshandi, Zhang, Thakkar, Ramani, Dao, https://arxiv.org/abs/2407.08608

**B4. Flash-Decoding = split-K over the KV length for decode (Oct 2023)** [VERIFIED]
- Problem: at decode the query length is 1, and FlashAttention parallelises over batch and query length; if batch is smaller
  than the SM count (108 on A100), most of the GPU idles; "With a batch size of 1, FlashAttention will use less than 1% of
  the GPU!"
- Method, 3 steps: split K/V into chunks; attend to each chunk in parallel, writing one extra scalar per row per split (the
  log-sum-exp); reduce across splits rescaling by the log-sum-exps.
- Results: "up to 8x faster generation for very long sequences"; attention itself "up to 50x faster than FlashAttention";
  near-constant attention time up to 32k context. Benchmarked on CodeLlama-34B.
- Source: Dao, Haziza, Massa, Sizov, "Flash-Decoding for long-context inference", Stanford CRFM blog, 12 Oct 2023.
  https://crfm.stanford.edu/2023/10/12/flashdecoding.html

**B5. FlashInfer (MLSys 2025)** [VERIFIED]
- Represents heterogeneous KV storage (paged, radix-shared) as block-sparse row (BSR) matrices with composable formats;
  supports block sizes with arbitrary column width (vector-sparse); JIT-compiled attention templates; a load-balanced
  scheduler "compatible with CUDAGraph which requires static configuration". Integrated in SGLang, vLLM, MLC-Engine.
- Headline: "29-69% inter-token-latency reduction compared to compiler backends", "28-30% latency reduction for long-context
  inference", "13-17% speedup for LLM serving with parallel generation".
- Authors' affiliations: University of Washington, NVIDIA, Perplexity AI, Carnegie Mellon University, and others (lead author
  UW / NVIDIA), not "CMU".
- Source: Ye et al., arXiv 2501.01005 ("Accepted by MLSys 2025"). https://arxiv.org/abs/2501.01005

**B6. FlashMLA (dated)** [VERIFIED]
- Released Day 1 of DeepSeek's open-source week (24 Feb 2025): "Efficient MLA Decoding Kernel for Hopper GPUs", BF16, "Paged
  KV cache (block size 64)", "3000 GB/s memory-bound | BF16 580 TFLOPS compute-bound on H800". Apr 2025 update: up to
  660 TFLOPS on H800 SXM5.
- Date caveat: the README as of Nov 2026 says the 2026-09-30 release "removed support for the Hopper architecture and for
  earlier models (including DeepSeek V3 / V3.2 / V4.0)" and changed the FP8/FP4 KV format. Say "the 2025 release" when
  quoting the H800 numbers.
- Sources: https://github.com/deepseek-ai/open-infra-index (Day 1) ; https://github.com/deepseek-ai/FlashMLA

**B7. Multi-query attention (Shazeer 2019)** [VERIFIED]
- K and V "shared across all of the different attention 'heads'", cutting the bandwidth cost of incremental decoding.
- WMT14 EN-DE (h = 8, d_k = 128): ln(PPL) 1.424 (MHA) vs 1.439 (MQA); dev BLEU 26.7 vs 26.5; test BLEU beam-4 28.4 vs 28.5.
  Incremental decoder cost per output token (TPUv2 µs): 46 (MHA) vs 3.8 (MQA); beam-4 203 vs 32.
- Source: Noam Shazeer, "Fast Transformer Decoding: One Write-Head is All You Need", arXiv Nov 2019.
  https://arxiv.org/abs/1911.02150

**B8. Grouped-query attention (Ainslie et al., EMNLP 2023)** [VERIFIED]
- GQA uses "an intermediate (more than one, less than number of query heads) number of key-value heads"; also a recipe for
  uptraining MHA checkpoints to MQA/GQA "using 5% of original pre-training compute".
- T5-XXL results (Table 1): inference time per sample 1.51 s (MHA-XXL), 0.24 s (MQA-XXL), 0.28 s (GQA-8-XXL); average score
  47.2 / 46.6 / 47.1. "uptrained GQA achieves quality close to multi-head attention with comparable speed to MQA."
- Source: Ainslie, Lee-Thorp, de Jong, Zemlyanskiy, Lebrón, Sanghai (Google), https://arxiv.org/abs/2305.13245

**B9. Multi-head latent attention (DeepSeek-V2/V3)** [VERIFIED]
- MLA caches a compressed latent c_KV (dim d_c) plus a decoupled RoPE key (dim d_h^R) per token per layer:
  (d_c + d_h^R)·l elements. DeepSeek-V2: d_c = 4·d_h = 512, d_h^R = d_h/2 = 64, so 576 elements per layer; "equal to GQA with
  only 2.25 groups, but its performance is stronger than MHA". V2 vs DeepSeek 67B: 93.3% smaller KV cache (FACTS_moe B9).
- DeepSeek-V3 config.json: 61 layers, 128 attention heads, kv_lora_rank 512, qk_rope_head_dim 64, qk_nope_head_dim 128,
  v_head_dim 128.
- Derived: V3 KV per token in BF16 = 576 × 2 B × 61 = 70,272 B ≈ 68.6 KiB; ×8192 tokens ≈ 0.58 GB.
- MLA has one latent shared by all heads, so TP over heads duplicates the cache (SGLang's reason for DP attention, A12).
- Sources: https://arxiv.org/abs/2405.04434 (§2.1.4, Table 1) ; https://huggingface.co/deepseek-ai/DeepSeek-V3/blob/main/config.json

**B10. FP8 KV cache in vLLM** [VERIFIED]
- `--kv-cache-dtype fp8` (= fp8_e4m3) or fp8_e5m2 (CUDA 11.8+). Scales: per-tensor (default 1.0 without calibration) or
  per-attention-head (Flash Attention backend, needs llm-compressor calibration); calibration with a dataset is the
  recommended path. With the FA3 backend and FP8 KV, "queries are quantized to FP8 in addition to keys and values".
- `--kv-cache-dtype-skip-layers` keeps sensitive layers (e.g. sliding-window) at native dtype.
- Derived: FP8 halves bytes per token relative to BF16/FP16.
- Source: https://github.com/vllm-project/vllm/blob/v0.34.0/docs/features/quantization/quantized_kvcache.md

**B11. Model shapes and the worked KV-per-token table**
- Llama 3 (paper Table 3) [VERIFIED]: 8B: 32 layers, model dim 4096, FFN 14,336, 32 heads, 8 KV heads; 70B: 80 layers, 8192,
  28,672, 64 heads, 8 KV heads; 405B: 126 layers, 16,384, 53,248, 128 heads, 8 KV heads; vocabulary 128K (128,256 in
  config); GQA "with 8 key-value heads". Head dim = model dim / heads = 128 for all three.
  https://arxiv.org/abs/2407.21783
- Llama-3.1 config.json [SECONDARY: official meta-llama repos are gated (HTTP 401); read from mirrors
  NousResearch/Meta-Llama-3.1-8B, -70B and unsloth/Meta-Llama-3.1-8B, -70B]: 8B num_hidden_layers 32, hidden_size 4096,
  num_attention_heads 32, num_key_value_heads 8, head_dim 128 (unsloth copy), intermediate_size 14336; 70B 80 / 8192 / 64 / 8,
  intermediate 28672; both torch_dtype bfloat16, max_position_embeddings 131072, rope_type "llama3" (factor 8).
  https://huggingface.co/NousResearch/Meta-Llama-3.1-70B/blob/main/config.json
- Other configs [VERIFIED unless marked]: Llama-2-70B (mirror NousResearch, SECONDARY) 80 layers, 64 heads, 8 KV heads;
  Llama-2-7B (mirror) 32 layers, 32 heads, 32 KV heads; Mistral-7B-v0.1 32 layers, 32 heads, 8 KV heads, sliding_window 4096;
  Gemma-2-9B (mirror unsloth, SECONDARY) 42 layers, 16 heads, 8 KV heads, head_dim 256, sliding_window 4096;
  Falcon-40B 60 layers, 128 heads, hidden 8192 (head dim 64), num_kv_heads 8 (new_decoder_architecture); Falcon-7B 71 heads,
  multi_query true (MQA, 1 KV head); Qwen3-235B-A22B 94 layers, 64 heads, 4 KV heads, head_dim 128; gpt-oss-120b 36 layers,
  64 heads, 8 KV heads, head_dim 64, sliding_window 128; Kimi-K2 MLA with kv_lora_rank 512, rope dim 64, 61 layers.
- Derived KV bytes per token = 2 · layers · KV heads · head dim · bytes (BF16 = 2):
  | model | per token | ×8,192 tokens | ×131,072 tokens |
  |---|---|---|---|
  | Llama-3.1-8B | 131,072 B = 128 KiB | 1.07 GB (1.0 GiB) | 17.2 GB |
  | Llama-3.1-70B | 327,680 B = 320 KiB | 2.68 GB (2.5 GiB) | 42.9 GB |
  | Llama-3.1-405B | 516,096 B = 504 KiB | 4.23 GB | 67.6 GB |
  | Llama-2-7B (MHA) | 524,288 B = 512 KiB | 4.29 GB | — |
  | Mistral-7B | 128 KiB | 1.07 GB | — |
  | Gemma-2-9B (ignoring sliding window) | 336 KiB | 2.82 GB | — |
  | Falcon-40B | 122,880 B = 120 KiB | 1.01 GB | — |
  | DeepSeek-V3 (MLA, B9) | 70,272 B ≈ 68.6 KiB | 0.58 GB | 9.2 GB |
  FP8 KV halves every row. Weight bytes: about 2 B per parameter in BF16 (a 70B model ≈ 140 GB).

**B12. Hardware constants (H100 / H800 / GB200 NVL72 only)** [VERIFIED unless marked]
- H100 SXM datasheet: BF16/FP16 Tensor Core 1,979 TFLOPS and FP8 3,958 TFLOPS "with sparsity" → dense 989 / 1,979;
  80 GB HBM3; 3.35 TB/s; NVLink 900 GB/s (total, i.e. ~450 GB/s per direction); PCIe Gen5 128 GB/s (64 GB/s per direction).
  https://www.nvidia.com/en-us/data-center/h100/
- Hopper tuning guide: "shared memory capacity per SM is 228 KB"; max 227 KB per thread block; L2 "50 MB in the H100".
  https://docs.nvidia.com/cuda/hopper-tuning-guide/index.html
- Ridge point (derived): 989e12 / 3.35e12 ≈ 295 FLOP/byte (BF16 dense, H100).
- H800: same compute/HBM class as H100 with NVLink cut to ~400 GB/s; DeepSeek reports ~160 GB/s achievable NVLink and IB
  ~50 GB/s (FACTS_moe B11, BIBLE_moe §5). [SECONDARY for the 400 GB/s figure]
- GB200 NVL72 spec page: 72 Blackwell GPUs + 36 Grace CPUs; rack 13.4 TB HBM3E, 576 TB/s, NVLink 130 TB/s; per superchip
  (2 GPUs) 372 GB, 16 TB/s, NVLink 3.6 TB/s; FP16/BF16 10 PFLOPS, FP8 20 PFLOPS, NVFP4 40 PFLOPS per superchip, all sparse
  ("Dense is one-half sparse spec"). Derived per GPU: 186 GB, 8 TB/s, 1.8 TB/s NVLink, ~2.5 PFLOPS dense BF16,
  ~5 PFLOPS dense FP8, ~10 PFLOPS dense NVFP4. https://www.nvidia.com/en-us/data-center/gb200-nvl72/
- GB300 NVL72: same 72-GPU NVLink-domain idea; no numbers verified here — do not quote any.
- InfiniBand NDR 400 Gb/s ≈ 50 GB/s per NIC per direction [SECONDARY, BIBLE_moe §5].

---------------------------------------------------------------------

## C. Speculative decoding

**C1. Leviathan, Kalman, Matias (ICML 2023): speculative decoding** [VERIFIED]
- Exactness: sample x ~ q (draft); keep it if q(x) ≤ p(x); otherwise reject with probability 1 − p(x)/q(x) and resample from
  norm(max(0, p − q)). Outputs have the target distribution p ("identical outputs" / "without changing the distribution").
- Acceptance: β = Σ_x min(p(x), q(x)) = 1 − D_LK(p, q) (Theorem 3.5); α = E(β).
- Expected tokens per target run with γ drafts (assuming i.i.d. acceptance): (1 − α^(γ+1)) / (1 − α) (Eq. 1, capped geometric
  with cap γ + 1).
- Expected walltime improvement (Theorem 3.8): (1 − α^(γ+1)) / ((1 − α)(γc + 1)), c = draft/target cost per step.
- Headline: T5-XXL (11B), "2X-3X acceleration compared to the standard T5X implementation, with identical outputs".
- Source: https://arxiv.org/abs/2211.17192 ("ICML 2023 Oral" per arXiv comment)

**C2. Chen et al. (DeepMind, Feb 2023): speculative sampling** [VERIFIED]
- Same modified rejection sampling, "preserves the distribution of the target model within hardware numerics". Chinchilla
  70B: "a 2–2.5× decoding speedup in a distributed setup".
- Source: https://arxiv.org/abs/2302.01318

**C3. The expected-accepted-length formula (derived; use this one)**
- P(first i drafts all accepted) = α^i, so E[accepted drafts] = Σ_{i=1..K} α^i = α(1 − α^K)/(1 − α).
- Each round emits one more token (correction or bonus), so E[tokens per round] = 1 + α(1 − α^K)/(1 − α) = (1 − α^(K+1))/(1 − α),
  matching C1. Speedup ≈ that divided by (1 + K·c) (C1, Theorem 3.8).
- Checks: α = 0.7, K = 5 → 2.941 tokens/round; with c = 0.2 → 1.47×. α = 0.6, K = 4, c = 0 → 2.306.
  α = 0.2, K = 4, c = 0.5 → 1.250 tokens, 0.417×. α = 0.4, K = 4, c = 0.2 → 1.650 tokens, 0.92× (a slowdown).

**C4. Medusa (ICML 2024)** [VERIFIED; venue from the PDF header "Proceedings of the 41st International Conference on Machine Learning, Vienna"]
- Extra decoding heads on the target predict several future tokens; tree-based attention verifies candidates in one pass.
  Medusa-1: heads fine-tuned on a frozen backbone, "over 2.2× speedup"; Medusa-2: heads trained with the backbone,
  "2.3-2.8×".
- Acceptance: standard rejection sampling keeps the distribution but "cannot further enhance the acceleration rate"; their
  "typical acceptance" scheme uses a temperature-based threshold and does not preserve the exact distribution
  (EAGLE-2 notes Medusa "relax[es] acceptance conditions under non-greedy settings").
- Source: Cai, Li, Geng, Peng, Lee, Chen, Dao, https://arxiv.org/abs/2401.10774

**C5. EAGLE (2024)** [VERIFIED; venue not checked]
- Draft at the feature level: draft model = target's embedding + target's LM head (frozen) + a trainable "Autoregression
  Head" (one FC layer + one decoder layer) that predicts the next second-to-top-layer feature, fed the token sequence
  advanced by one step. Trainable parameters 0.24B (7B), 0.37B (13B), 0.56B (33B), 0.99B (70B); trainable in 1–2 days on
  an A100 40G server for 70B. Lossless (keeps the target distribution).
- Headline: LLaMA2-Chat 70B "latency speedup ratio of 2.7x-3.5x, doubled throughput". Uses a static draft tree.
- Source: Li, Wei, Zhang, Zhang, https://arxiv.org/abs/2401.15077

**C6. EAGLE-2 (2024)** [VERIFIED]
- Context-aware dynamic draft tree: draft confidence approximates acceptance rate, so the tree grows where acceptance is
  likely. "speedup ratios 3.05x-4.26x, which is 20%-40% faster than EAGLE-1"; lossless.
- Source: https://arxiv.org/abs/2406.16858

**C7. EAGLE-3 (Mar 2025)** [VERIFIED]
- "abandons feature prediction in favor of direct token prediction and replaces reliance on top-layer features with
  multi-layer feature fusion" (low, middle and high-level features of the target) via "training-time test"; benefits from
  more training data where EAGLE did not.
- "speedup ratio up to 6.5x, with about 1.4x improvement over EAGLE-2. In the SGLang framework, EAGLE-3 achieves a 1.38x
  throughput improvement at a batch size of 64."
- Source: Li, Wei, Zhang, Zhang, https://arxiv.org/abs/2503.01840

**C8. DeepSeek-V3 multi-token prediction used as the drafter** [VERIFIED]
- V3 trains with MTP depth D = 1 (FACTS_moe B11). Inference: "the acceptance rate of the second token prediction ranges
  between 85% and 90% across various generation topics" and this "enables DeepSeek-V3 to achieve a significantly improved
  decoding speed, delivering 1.8 times TPS (Tokens Per Second)."
- Source: DeepSeek-V3 Technical Report §5.4.3 "Multi-Token Prediction Evaluation", https://arxiv.org/abs/2412.19437

---------------------------------------------------------------------

## D. Structured output

**D1. Outlines: FSM-indexed guided generation (2023)** [VERIFIED]
- Reformulates generation as transitions of a finite-state machine built from a regex (and extends to CFGs); precomputes a
  map σ: FSM state → set of allowed vocabulary tokens, so each step's mask lookup is "O(1) on average"; σ is built outside
  sampling.
- Source: Willard, Louf, "Efficient Guided Generation for Large Language Models", https://arxiv.org/abs/2307.09702

**D2. SGLang compressed FSM / jump-forward (Feb 2024)** [VERIFIED]
- Compress chains of singular transitions in the FSM and decode them as one multi-token step ("jump-forward").
- Blog: vs guidance+llama.cpp and outlines+vLLM, "reduce the latency by up to 2x and boost throughput by up to 2.5x".
  Paper ablation (A11): 1.6× throughput from the compressed FSM.
- Source: https://github.com/lm-sys/lm-sys.github.io/blob/main/blog/2024-02-05-compressed-fsm.md ; arXiv 2312.07104

**D3. XGrammar (MLSys 2025)** [VERIFIED]
- Pushdown automaton for CFGs; splits the vocabulary at each automaton position into context-independent tokens (decided by
  the position alone, precomputed into an "adaptive token mask cache") and context-dependent tokens (need the stack, checked
  at runtime). "context-dependent tokens account for only a minor proportion, amounting to less than 1% (1134 out of 128k)
  for the Llama-3.1 model using JSON grammar."
- Context expansion transformations reduce the number of context-dependent tokens; a persistent execution stack (a tree that
  shares stack prefixes) enables fast branching and rollback; grammar work overlaps GPU execution.
- Adaptive storage: store rejected (accept-heavy) or accepted (reject-heavy) token lists; bitset only in rare equal cases.
- Numbers: "up to 100x speedup over existing solutions"; per-token mask time "under 40 µs per token for JSON Schema and CFG
  (JSON), and under 200 µs for XML and Python DSL", "up to 3x speedup on JSON Schema and over 100x on CFG" vs the best
  baseline — measured on an AMD Ryzen 9 7950X CPU + RTX 4090 with Llama-3.1-8B-Instruct; end-to-end "up to an 80x speedup
  in end-to-end LLM serving with structured output on the H100 GPU".
- Source: Dong et al., https://arxiv.org/abs/2411.15100 ("MLSys '25")

---------------------------------------------------------------------

## E. Disaggregation, KV tiering and KV-aware routing

**E1. DistServe (OSDI 2024)** [VERIFIED]
- Assigns prefill and decode to different GPUs to remove prefill-decode interference and decouple their resource allocation
  and parallelism; co-optimises per-phase parallelism for TTFT and TPOT SLOs; places phases by cluster bandwidth.
- Metric: per-GPU goodput = "the maximum request rate that can be served adhering to the SLO attainment goal (say, 90%) for
  each GPU provisioned".
- Headline: "7.4× more requests or 12.6× tighter SLO, compared to state-of-the-art systems, while staying within latency
  constraints for > 90% of requests."
- Source: Zhong, Liu, Chen, Hu, Zhu, Liu, Jin, Zhang (PKU, StepFun, UCSD), https://arxiv.org/abs/2401.09670 ;
  https://www.usenix.org/conference/osdi24/presentation/zhong-yinmin

**E2. Splitwise (ISCA 2024)** [VERIFIED; venue SECONDARY via search/DOI 10.1109/ISCA59077.2024.00019]
- Splits prompt (compute-intensive) and token (memory-intensive) phases onto separate machines, possibly different hardware;
  KV transferred over the back-plane (InfiniBand), layer by layer during the prompt phase.
- Headline: "up to 1.4× higher throughput at 20% lower cost", or "2.35× more throughput under the same power and cost budgets".
- KV-transfer cost: serialized transfer grows to ~3% of end-to-end latency with large prompts; Splitwise's layer-wise transfer
  "only incurs 0.8% of E2E"; adds 16.5% to second-token latency.
- Source: Patel, Choukse, Zhang, Shah, Goiri, Maleki, Bianchini (UW, Microsoft), https://arxiv.org/abs/2311.18677

**E3. Mooncake: KVCache-centric disaggregated architecture (FAST 2025, Best Paper)** [VERIFIED]
- Kimi's (Moonshot AI) serving platform: separate prefill and decode clusters plus a disaggregated KV cache pooled from the
  cluster's CPU DRAM, SSD and NIC resources; a KVCache-centric global scheduler ("Conductor") targeting SLO-bound throughput;
  prediction-based early rejection under overload; chunked pipeline parallelism (CPP) across nodes for long prefills.
- FAST '25 abstract: "increases the effective request capacity by 59%~498% when compared to baseline methods"; "operational
  across thousands of nodes, processing over 100 billion tokens daily"; Kimi handles "115% and 107% more requests on NVIDIA
  A800 and H800 clusters". arXiv abstract (earlier numbers): "up to a 525% increase in throughput in certain simulated
  scenarios", "75% more requests" under real workloads. Quote one set and name its source.
- USENIX page marks it "Awarded Best Paper!".
- Sources: https://www.usenix.org/conference/fast25/presentation/qin ; https://arxiv.org/abs/2407.00079 ;
  code https://github.com/kvcache-ai/Mooncake

**E4. LMCache (arXiv Oct 2025; MLSys 2026 oral per search)** [VERIFIED; venue SECONDARY]
- Open-source KV caching layer that extracts KV from vLLM and SGLang and stores/shares it across queries and engines: CPU
  offloading for prefix reuse and cross-engine transfer for PD disaggregation; tiers include CPU memory, local disk, remote
  storage. Stores/loads in configurable chunks larger than the engine page ("default size of 256 tokens per chunk"; a vLLM
  page = 16 tokens for one layer in their text), batched data movement, compute/I-O pipelining (load next layer while
  computing the current one), zero-copy between tiers; a modular "KV cache connector"; a control API (pin, lookup, move,
  compress).
- Headline: with vLLM "up to 15× improvement in throughput" on multi-round QA and document analysis; "at least 2× lower
  latency". Field finding: context truncation "can greatly reduce prefix cache hit ratio by half".
- vLLM integration: `kv_offloading_backend="lmcache"` and LMCacheConnectorV1 (A6, A14).
- Source: Liu, Yao, Cheng et al. (Tensormesh, UChicago), https://arxiv.org/abs/2510.09665 ; https://github.com/LMCache/LMCache

**E5. NVIDIA Dynamo** [VERIFIED for the blog and README text]
- Announced 18 Mar 2025 (GTC): open-source distributed inference framework above engines (SGLang, TensorRT-LLM, vLLM).
  Components then: disaggregated prefill/decode; "Smart Router" that "tracks KV cache across large fleets of GPUs" — it
  "hashes incoming requests and stores them in a Radix Tree" and "computes an overlap score" to route; KV Cache Manager that
  offloads older KV to cheaper tiers ("up to petabytes"); NIXL for transfers.
- Launch claims: "increases requests served by up to 30x" (DeepSeek-R1 on GB200 NVL72, with disaggregation) and "more than
  doubles throughput for Llama 70B on NVIDIA Hopper GPUs" (vendor numbers).
- README (Nov 2026): "Dynamo is the orchestration layer above inference engines"; Rust core; KV-aware routing, SLA-based
  Planner autoscaler, multi-tier KV caching, storage-tier KV offload; "Dynamo 1.0" announced. The README's "Key Results"
  table cites third-party/partner benchmarks (e.g. "2x faster time to first token" with KV-aware routing on Qwen3-Coder 480B,
  Baseten); treat them as vendor-reported.
- Sources: https://developer.nvidia.com/blog/introducing-nvidia-dynamo-a-low-latency-distributed-inference-framework-for-scaling-reasoning-ai-models/ ;
  https://github.com/ai-dynamo/dynamo

**E6. NIXL (NVIDIA Inference Xfer Library)** [VERIFIED]
- Point-to-point transfer library for inference frameworks; one API over memory and storage types ("HBM, DRAM, local or
  remote SSDs, and distributed storage"); backend plugins (UCX, GPUDirect Storage, S3, others) selected automatically; a
  Transfer Agent per conductor process with memory sections, a backend interface and a metadata handler (metadata exchanged
  via side channel or etcd/Redis); asynchronous handles. Linux only.
- Used by Dynamo and by vLLM's NixlConnector / LMCache (A14).
- Sources: https://github.com/ai-dynamo/nixl ; https://github.com/ai-dynamo/nixl/blob/main/docs/nixl.md

**E7. llm-d** [VERIFIED for README; launch date SECONDARY]
- Kubernetes-native distributed inference stack above vLLM/SGLang: prefix-cache- and load-aware routing ("Intelligent
  Routing"), tiered KV offloading to CPU or disk with "precise global indexing of the KV cache state", PD disaggregation and
  wide expert parallelism, SLO-aware autoscaling.
- Launched 20 May 2025 at Red Hat Summit by Red Hat with CoreWeave, Google Cloud, IBM Research, NVIDIA (press release, via
  search); joined CNCF as a Sandbox project Mar 2026; v1.0 Oct 2026 (README news).
- README highlights (partner-reported, dated Nov 2026): "3x higher output throughput and 2x faster TTFT with
  prefix-cache-aware routing vs round-robin" (Llama 3.1 70B, 4× MI300X); "13.9x throughput improvement with hierarchical KV
  offloading at 250 concurrent users vs GPU-only, on 4× NVIDIA H100"; wide-EP "~3.1k tok/s per GPU" on B200.
- Sources: https://github.com/llm-d/llm-d ; https://www.redhat.com/en/about/press-releases/red-hat-launches-llm-d-community-powering-distributed-gen-ai-inference-scale

**E8. MoE serving at scale — by reference**
- DeepSeek-V3/R1 inference system (EP32 prefill / EP144 decode, dual micro-batch overlap, 56.3% on-disk KV hits):
  FACTS_moe B14. DeepEP normal vs low-latency kernels: FACTS_moe B12. EPLB hierarchical vs global: FACTS_moe B13.
  DeepGEMM masked layout for CUDA-graph decode: FACTS_moe D26. SGLang's 96-H100 replication: A13 here.

---------------------------------------------------------------------

## F. Multi-LoRA serving

**F1. S-LoRA (2023; MLSys 2024 per common citation, not checked)** [VERIFIED]
- All adapters in host memory, fetched to GPU for running queries; "Unified Paging": one memory pool for adapter weights of
  different ranks and KV tensors of different lengths; custom kernels for heterogeneous batching (MBGMM for prefill, Triton;
  MBGMV for decode); a TP strategy for LoRA.
- Headline: "improve the throughput by up to 4 times" vs vLLM with naive LoRA support and HF PEFT; "up to 30×" vs PEFT;
  "can serve 2,000 adapters simultaneously, maintaining minimal overhead for the added LoRA computation" (single A100 80GB),
  while vLLM-packed "can only serve fewer than 5 adapters". LoRA typically applied to Q, K, V, O projections in their setup.
- Source: Sheng, Cao et al., https://arxiv.org/abs/2311.03285

**F2. Punica (2023)** [VERIFIED]
- Segmented Gather Matrix-Vector multiplication (SGMV): batches requests for different LoRA adapters in one kernel so the GPU
  holds one copy of the base model.
- Headline: "12x higher throughput in serving multiple LoRA models compared to state-of-the-art LLM serving systems while only
  adding 2ms latency per token" (fixed-size GPU cluster).
- Source: Chen, Ye, Wu, Zhuo, Ceze, Krishnamurthy (UW, Duke), https://arxiv.org/abs/2310.18547

---------------------------------------------------------------------

## G. Quantisation for serving

**G1. GPTQ (ICLR 2023)** [VERIFIED]
- One-shot weight quantisation with approximate second-order information; 175B model in ~4 GPU hours to 3–4 bits "with
  negligible accuracy degradation"; first 175B on a single GPU; end-to-end speedups over FP16 "around 3.25x" (A100) and
  "4.5x" (A6000). https://arxiv.org/abs/2210.17323

**G2. AWQ (MLSys 2024 Best Paper)** [VERIFIED]
- Weight-only low-bit quantisation; "Protecting only 1% salient weights can greatly reduce quantization error"; salient
  channels identified from the activation distribution; protected by per-channel scaling (equivalent transformation), no
  backprop or reconstruction; group size 128 in experiments (e.g. INT3-g128, INT4-g128).
- TinyChat runtime: "more than 3× speedup over the Huggingface FP16 implementation". Calibration robustness: cross-domain
  calibration costs AWQ 0.5–0.6 perplexity vs GPTQ 2.3–4.9.
- Source: Lin et al., https://arxiv.org/abs/2306.00978

**G3. SmoothQuant (ICML 2023)** [VERIFIED]
- W8A8 PTQ: "smooths the activation outliers by offline migrating the quantization difficulty from activations to weights
  with a mathematically equivalent transformation"; INT8 for all matmuls; "up to 1.56× speedup and 2× memory reduction" with
  negligible accuracy loss; "serving 530B LLM within a single node". https://arxiv.org/abs/2211.10438

**G4. FP8 formats (2022)** [VERIFIED]
- E4M3 (4 exponent, 3 mantissa bits; no infinities, one NaN mantissa pattern; max normal 448) and E5M2 (IEEE-like; max normal
  57,344). "The recommended use of FP8 encodings is E4M3 for weight and activation tensors, and E5M2 for gradient tensors."
  Some networks "require per-tensor scaling factors".
- Source: Micikevicius et al. (NVIDIA, Arm, Intel), https://arxiv.org/abs/2209.05433

**G5. OCP Microscaling (MX) formats, MXFP4** [VERIFIED]
- An MX block = k elements sharing one scale. Concrete formats: MXFP8 (E4M3/E5M2), MXFP6 (E2M3/E3M2), MXFP4 (E2M1), MXINT8;
  all block size 32, all with an E8M0 (8-bit exponent, power-of-two) scale.
- Derived: MXFP4 = 4 + 8/32 = 4.25 bits per element (matches gpt-oss's "4.25 bits/param", FACTS_moe C19).
- Source: Rouhani et al., "Microscaling Data Formats for Deep Learning", https://arxiv.org/abs/2310.10537 (cites the OCP
  Microscaling Specification).

**G6. NVFP4 (NVIDIA, 24 Jun 2025)** [VERIFIED]
- E2M1 elements; "a fine-grained E4M3 scaling factor to each 16-value micro-block" plus "a second-level FP32 scalar applied per
  tensor"; "4.5 bits per value"; "By reducing the group size from 32 elements to 16 values per block, NVFP4 enables
  finer-grained scaling than MXFP4" (whose scale is a power of two per 32 values). Memory "approximately 3.5x relative to
  FP16, and approximately 1.8x compared to FP8". Accuracy: "1% or less accuracy degradation on key language modeling tasks
  for DeepSeek-R1-0528" (vendor-reported).
- Source: https://developer.nvidia.com/blog/introducing-nvfp4-for-efficient-and-accurate-low-precision-inference/

**G7. Marlin (2024)** [VERIFIED]
- Mixed-precision FP16×INT4 GEMM kernels for Ampere designed to stay memory-bound at batch sizes up to 16–32: "approximately
  3.9× relative to FP16 on an inference-optimized NVIDIA A10 GPU" for large matrices, falling "towards 1.5× at batch size
  128, as the problem becomes compute-bound"; end-to-end "up to 2.8×" in vLLM; Sparse-Marlin (2:4) up to 65% more.
- Authors: Frantar, Castro, Chen, Hoefler, Alistarh (IST Austria / Neural Magic / ETH), not NVIDIA.
- Source: https://arxiv.org/abs/2408.11743
- Machete (Hopper mixed-input GEMM in vLLM) [UNVERIFIED]: not checked; name only, no numbers.

---------------------------------------------------------------------

## H. Inference parallelism

**H1. Megatron-style tensor parallelism: two all-reduces per layer in the forward pass** [VERIFIED + derived]
- Megatron-LM: column-split the first GEMM and row-split the second in both MLP and attention, so "all GEMMs in a simple
  transformer layer" need "only two all-reduces in the forward path and two in the backward path". Inference runs only the
  forward: 2 all-reduces per layer per step (one after attention's output projection, one after the MLP's down projection).
  Source: Shoeybi et al., https://arxiv.org/abs/1909.08053
- All-reduce time (NCCL): t = (S/B)·(2(n−1)/n) for S bytes over n ranks with per-rank link bandwidth B (independent of
  ring/tree for point-to-point algorithms). Source: https://github.com/NVIDIA/nccl-tests/blob/master/doc/PERFORMANCE.md
- Derived for Llama-3.1-70B (hidden 8192, BF16): message per all-reduce = tokens × 8192 × 2 B = 16 KiB per token; per decode
  step 2 × 80 = 160 all-reduces. At TP = 8 each rank moves 2·7/8 = 1.75× the message. Batch 32 → 512 KiB per all-reduce,
  ~0.9 MiB per rank; at ~450 GB/s per direction that is ~2 µs of bandwidth time, so decode all-reduces are dominated by
  per-call latency (not verified here — measure, do not quote a figure).
- TP over KV heads: with 8 KV heads, TP up to 8 shards the KV cache; beyond that heads must be replicated (derived from
  the head counts; for MLA see A12).
- Pipeline parallelism across nodes: vLLM's Llama 3.1 post recommends "FP8 for a single node, and pipeline parallelism for
  multiple nodes" for 405B (FP8 405B "natively on 8xA100 or 8xH100"). https://github.com/vllm-project/vllm-project.github.io/blob/main/_posts/2024-07-23-llama31.md

---------------------------------------------------------------------

## Claims in source lessons

Verdicts: CONFIRMED (item) · CORRECTED → right value · DROP (unverifiable) · TOY (illustrative assumption: keep only if
labelled as an assumption, never as a measured fact) · DATE (true but must carry a date). Paths are under all_lessons/.

### sglang/lessons/01_workload.html (→ 01)
- "50%–95% of FLOPs spent are redundant prefill" — DROP as a general fact; use SGLang's measured hit rates 50–99% on its
  benchmarks and 52.4%/74.1% in Chatbot Arena (A11), and DeepSeek's 56.3% on-disk KV hits (FACTS_moe B14).
- Llama-3-70B KV 320 KB/token, ~160 KB at fp8 — CONFIRMED (B11; 320 KiB = 327,680 B).
- "~140 TFLOPs per 1,000 tokens" (2N rule, 70B) — CONFIRMED as arithmetic (2 × 70e9).
- "H100 sustaining ~700 TF/s fp16" — TOY (≈71% of 989 dense); label as an assumed efficiency.
- ToT 4×3×8 = 96 leaves; self-consistency n = 32 — TOY workload examples (cite Yao 2023 / Wang 2022 only as names).

### gpu_kernels/10_kernel_first_principles.html (→ 01)
- H100: HBM3 80 GB, ~3.35 TB/s, 989 / 1979 TFLOPS dense BF16/FP8, ridge ≈ 295 — CONFIRMED (B12).
- L2 ~50 MB — CONFIRMED (B12). "L2 ~6 TB/s" — DROP (not found in NVIDIA docs).
- "SMEM 228 KB/SM" — CONFIRMED. "~33 TB/s per SM" — CORRECTED/DROP: no primary source; a figure of that size would be the
  aggregate across all SMs, not per SM.
- "kernel launch 5–10 µs; 80–200 kernels per decode token; 0.4–1.0 ms dispatch" — TOY (no primary measurement found).
- "B200 moves them by a constant factor" — out of scope (hardware limited to H100/H800, GB200/GB300 NVL72).

### vllm/lessons/01_kv_cache.html (→ 02)
- LLaMA-2 7B 524,288 B/token; ~1 GB for 2048 tokens — CONFIRMED (B11; 1.07 GB).
- "Wasted KV ~95% → ~6%" — CORRECTED: existing systems used only 20.4–38.2% of KV memory for token states (61.8–79.6%
  waste); vLLM 96.3% used, i.e. ~3.7% waste; blog: "60% – 80%" waste → "under 4%" (A2, A3).
- "Decode utilization 45% → 90%"; "2× cache, ~95% prefill savings" — TOY/DROP.
- "LLaMA-2 70B (GQA) per-token KV smaller than the 7B's" — CONFIRMED (320 KiB vs 512 KiB).

### vllm/lessons/09_gqa_mqa.html (→ 03)
- MQA Shazeer 2019, GQA Ainslie 2023 — CONFIRMED (B7, B8).
- "Falcon-40B (MQA): 60 layers, 64 heads, 1 KV head, d 64, 15 KB/token" — CORRECTED: Falcon-40B has 128 query heads and
  8 KV heads (head dim 64) → 120 KiB/token; the MQA Falcon is Falcon-7B (71 heads, multi_query) (B11).
- LLaMA-1 7B 512 KB, LLaMA-2 70B 320 KB, Mistral 7B 128 KB, Gemma-2 9B 336 KB — CONFIRMED (B11; Gemma ignores its sliding
  window layers; Llama-2/Gemma configs from mirrors).
- "MQA quality cost ~0.5–1 PPL on LLaMA-scale models" — DROP; the only primary numbers are WMT14 ln(PPL) 1.424 → 1.439 and
  T5-XXL averages 47.2 → 46.6 (B7, B8).
- "GQA quality essentially indistinguishable from MHA" — CONFIRMED in the GQA paper's T5 setting (47.1 vs 47.2), not tested
  for LLaMA-2 there.
- "Every modern open model uses it [GQA]" — CORRECTED: DeepSeek-V2/V3 and Kimi K2 use MLA (B9, B11).
- "LLaMA-2 70B on an H100 node at TP=2 ... ~30 GB for KV" — CORRECTED arithmetic: 2 × 80 GB − ~140 GB weights ≈ 20 GB before
  activations and overhead.

### vllm/lessons/02_paged_attention.html (→ 04)
- "vLLM measured the overhead at ~0–3%" — CORRECTED: the paper reports 20–26% higher attention-kernel latency than
  FasterTransformer's kernel, offset end-to-end by larger batches (A2).
- "fitting 4–10× more sequences" — DROP; use 2.2× / 4.3× more requests batched vs Orca (Oracle/Max) for OPT-13B (A2).
- "16 is the sweet spot on H100/A100" — DATE/CORRECTED: the paper (A100) found 16–128 best on ShareGPT and chose 16; vLLM's
  default was 16 until v0.32.0 and is 64 in v0.34.0 (A6).
- Beam/prompt sharing toy (16 vs 12 blocks) — TOY, arithmetic fine; paper's measured savings: up to 55.2%/66.3% for beam (A2).
- "block table for 2048 tokens at block 16 = 128 ints" — CONFIRMED arithmetic.

### gpu_kernels/14_layouts_paged_radix.html (→ 04/09)
- "128-bit hashes" for block hashing — CORRECTED: vLLM's default is sha256 since v0.11; 128-bit xxhash is an opt-in (A6).
- "recomputing a 4K shared prefix costs ~4 GB of weight reads × all 80 layers" — CORRECTED: the cost of a prefix prefill is
  compute, about 2 × 70e9 × 4096 ≈ 5.7e14 FLOP; one forward reads the ~140 GB of weights once, not "4 GB × 80".

### vllm/lessons/03_flash_attention.html (→ 05)
- FlashAttention by Dao et al., Stanford — CONFIRMED (B1; NeurIPS 2022 venue SECONDARY).
- "~2–4× wall-clock at long context" — CONFIRMED as FA2's description of FA1 ("2-4× compared to optimized baselines") (B2).
- "FlashAttention-2 ... the version vLLM uses" — DATE/CORRECTED: V1 integrated FlashAttention 3 (A4); backend choice depends
  on GPU and features.
- "~75× less I/O at T = 8192, h = 32" — TOY arithmetic from the lesson's own byte model; fine if labelled as such.
- "vLLM's 24× throughput claim" — CORRECTED context: 14×–24× vs HuggingFace Transformers in the 2023 blog; vs serving systems
  the paper claims 2–4× (A2, A3).

### gpu_kernels/11_attention_kernel_pipeline.html (→ 05)
- "Llama-3 uses K = 8 with H = 64" — CONFIRMED for 70B (8B has H = 32) (B11).
- "For an 8K-context request that is 2.56 MB of KV. For 1024 such requests, 2.56 GB" — CORRECTED: 327,680 B × 8,192 =
  2.68 GB (2.5 GiB) per request; 1,024 requests ≈ 2.7 TB. The lesson's own table (2.6 GB at 8K) is right.
- DeepSeek-V3 "~576 latent, ~70 KB/token, ~0.55 GB at 8K" — CONFIRMED (B9: 70,272 B; 0.58 GB).
- "~137 GB of weights across 80 layers matches ~140 GB" — CONFIRMED approx.

### gpu_kernels/12_vllm_kernel_stack.html (→ 19)
- FlashDecoding splits K across thread blocks and merges partial softmax — CONFIRMED (B4).

### sglang/lessons/08_kernel_stack.html (→ 05)
- "FlashInfer (Ye et al., CMU)" — CORRECTED: UW / NVIDIA lead (B5).
- FlashInfer MLA decode kernel, FP8 KV, FA3 paged support — CONFIRMED in kind (B5, B3); no numbers.
- "wasted FLOPs reduction 1.5–3× on ragged decode batches"; "Python overhead ~50 µs × 80 layers = 4 ms"; "graph replay
  ~10 µs" — TOY/DROP (no primary measurement).

### vllm/lessons/04_continuous_batching.html (→ 06)
- "Continuous batching (Orca, OSDI 2022)" — CONFIRMED (A1; Orca's term is "iteration-level scheduling").
- "~80% of completions 10–50 tokens, ~20% 200–500" — DROP (no source).
- "~45% → 85–95% of peak" — TOY.
- "the 2–4× production gap quoted by vLLM benchmarks" — CORRECTED attribution: 2–4× is PagedAttention vs Orca/FasterTransformer
  (A2), not a continuous-batching measurement. Orca's own number is 36.9× vs FasterTransformer (A1).

### vllm/lessons/10_chunked_prefill.html (→ 07)
- "Empirical sweet spot 2048–8192 tokens per step" — CORRECTED: cite vLLM v0.34.0 defaults (8192 server / 16384 offline on
  H100-class; 2048 on smaller GPUs) and Sarathi-Serve budgets of 256/512 on A100 (A6, A10).
- "Net throughput gain 1.5–2×" — CORRECTED: Sarathi 1.25–1.33× end-to-end; Sarathi-Serve 2.6×–5.6× serving capacity under
  SLOs (A10).
- "~10 GB/s prefill", "8× TTFT win" — TOY.

### vllm/lessons/06_serving_architecture.html (→ 07/11)
- "1000 requests × 2 MB default kernel stack ≈ 2 GB" — DROP (no source; Linux default thread stack size not verified here).
- NVLink ~900 GB/s; IB ~25–50 GB/s — CONFIRMED with direction caveat (B12).
- "Typical 70B: TP=8; 405B: TP=8 + PP=2" — CONFIRMED in spirit (H1; vLLM recommends FP8 on one node or PP across nodes).
- Engine as schedule() / execute_model() loop — CONFIRMED as structure; V1 runs it in EngineCore (A4).

### vllm/lessons/11_preemption_swap.html (→ 08) — already rewritten
- V0 recompute for single-sequence groups, swap for multi-sequence — CONFIRMED (A8). V1 has no swap; frees blocks, zeroes
  computed tokens, front of the queue — CONFIRMED (A7). "V1 default since early 2025" — CONFIRMED (v0.8.0, 18 Mar 2025, A5).
- Paper: small blocks make swap a stream of small PCIe transfers — CONFIRMED (A2).
- "about 50 GB/s achieved over PCIe Gen5", "50% achieved FLOPs" — TOY (assumptions; PCIe Gen5 x16 peak is 64 GB/s per
  direction, B12).
- 4096-token Llama-3-8B victim = 537 MB — CONFIRMED arithmetic (131,072 × 4,096).
- "evicts the newest request" — CONFIRMED (running[-1] under FCFS, A7).

### sglang/lessons/03_kv_recap.html (→ 09)
- "~190K tokens (60 GB / 320 KB)" — CONFIRMED approx (183k with 327,680 B).
- "16 tokens each, by default" — DATE: vLLM default 16 until v0.32.0, 64 in v0.34.0 (A6).
- 25 GB redundant KV, 11 PFLOPs, ~15 s at 700 TF/s — CONFIRMED arithmetic; 700 TF/s is an assumption.

### sglang/lessons/04_radix_attention.html (→ 09)
- Radix tree, LRU, refcounts — CONFIRMED (A11).
- "attention layer ~10–30 µs; decode step ~5–15 ms; admit < 100 µs" — TOY.

### sglang/lessons/05_cache_aware_scheduling.html (→ 09)
- "often 30–60 percentage points above FCFS"; FCFS ~50%, LPM >95%/98% — TOY; measured facts: scheduling reaches 96% of the
  optimal hit rate on average (A11); router 20% → 75% hit rate (A12).
- "FAIRNESS_T tuned ... a few hundred milliseconds" — DROP (not found in the paper or blog; SGLang's current scheduler
  options were not verified).
- Starvation risk of pure LPM — CONFIRMED (A11: "can lead to starvation").

### sglang/lessons/02_frontend_dsl.html (→ 09)
- "five primitives" — CORRECTED: the paper lists gen, select, extend/+=, [var] fetch, fork, join, image, video (A11).
- "50–95% redundant prefill" — see lesson 01 above.
- OpenAI-compatible server — CONFIRMED in kind (not re-checked; low risk).

### gpu_kernels/15_quant_sampling_cuda_graphs.html (→ 11/18)
- CUDA graphs replay a captured launch sequence — CONFIRMED concept (A6).
- "80–200 launches at ~5 µs ≈ 0.4–1.0 ms" — TOY.
- PD disaggregation "pays off mainly for long-prompt, short-output" — DROP as a general rule; DistServe/Splitwise state their
  own conditions (E1, E2); vLLM docs say it does not improve throughput (A14).

### vllm/lessons/05_optimizations.html (→ 18, also 11/12/14)
- "int4 perplexity hit <1% on 7B+" — DROP; use GPTQ "negligible accuracy degradation" at 3–4 bits on 175B and AWQ's 1%
  salient weights (G1, G2).
- AWQ "identify the 1% of weight channels" — CONFIRMED (G2).
- FP8 KV halves bytes; `--kv-cache-dtype fp8` — CONFIRMED (B10). "very long contexts (32k+) start to show it" — DROP.
- "outlier channels 10–100× the median"; "wastes 95% of the range" — DROP (SmoothQuant states the outlier problem; these
  magnitudes not checked).
- NVLink ~900 GB/s, PCIe ~64 GB/s, IB ~50 GB/s — CONFIRMED with direction caveats (B12). "~50 µs vs ~700 µs per all-reduce,
  50 ms/token on PCIe" — TOY.
- CUDA graph capture sizes "(1, 2, 4, 8, 16, 32, …)" — CORRECTED: [1, 2, 4] + every 8 up to 248 + every 16 from 256 to the
  max (512 by default), pre-Model-Runner-V2 (A6).
- Leviathan acceptance rule and exactness — CONFIRMED (C1). "2–3× spec decoding" — CONFIRMED for T5-XXL (C1); Chinchilla
  2–2.5× (C2).

### vllm/lessons/07_speculative_decoding.html (→ 12)
- E[tokens/round] = (1 − α^K)/(1 − α) + 1 and speedup = that/(1 + Kc) — CORRECTED: E[tokens/round] = (1 − α^(K+1))/(1 − α)
  (C1, C3). The lesson's sum starts at α^0 and overcounts by 1 − α^K. Worked example α = 0.7, K = 5, c = 0.2 → 1.47×, not
  1.89×; α = 0.2, K = 4, c = 0.5 → 0.42×, not 0.75×; α = 0.4, K = 4, c = 0.2 → 0.92× (a slowdown), not "≈1.32×". The widget
  code uses the same wrong expression.
- "reported production numbers (1.5–3×)" — DROP; quote paper numbers with their baselines (C1–C7).
- Medusa "trains the heads on top of the frozen target" — CONFIRMED for Medusa-1 only; Medusa-2 trains jointly; typical
  acceptance is not exact (C4).
- EAGLE "takes the target's penultimate-layer features" — CONFIRMED for EAGLE-1/2 (second-to-top layer); EAGLE-3 fuses low,
  mid and high-level features and predicts tokens directly (C5, C7).
- Lookahead (Fu et al. 2024), Sequoia — not verified; names only, no numbers.

### sglang/lessons/10_speculative.html (→ 12)
- E[tokens] = (1 − α^(K+1))/(1 − α); α = 0.6, K = 4 → ≈ 2.3 — CONFIRMED (C3: 2.306).
- "Llama-3 + Llama-3 1B draft α ≈ 0.5–0.7"; "below α ≈ 0.4 speedup vanishes" — DROP / TOY (depends on c, C3).
- "EAGLE generalizes to a tree" — CORRECTED attribution: EAGLE-1 uses a static tree; EAGLE-2 makes it dynamic (C5, C6).
- "EAGLE/-2/-3 ... predicts the next hidden feature" — CORRECTED for EAGLE-3 (C7). "one or two transformer layers" —
  CONFIRMED for EAGLE-1 (FC + one decoder layer, C5).
- "Llama-3-70B target with Llama-3-1B draft" — DROP as a "common pairing" claim (no source); also Llama 3 has no 1B model
  (Llama 3.2 does) [UNVERIFIED].

### sglang/lessons/06_constrained_fsm.html (→ 13)
- "Roughly 2× speedup on JSON-heavy outputs" — CORRECTED: paper ablation 1.6× throughput; blog "up to 2x" lower latency and
  "2.5x" throughput vs guidance+llama.cpp / outlines+vLLM (A11, D2).
- "~128,000 tokens vocabulary" — CONFIRMED for Llama 3 (B11).
- "99.9% invalid", "breaks 20% of the time", "40–80 deterministic tokens of 200" — DROP/TOY.

### sglang/lessons/07_xgrammar.html (→ 13)
- "xgrammar (Dong et al., 2024)" — CONFIRMED (D3; MLSys 2025).
- "Apply mask ~30 µs on H100"; "mask lookup + apply ~10–30 µs on H100" — CORRECTED: the paper's per-token figure is "under
  40 µs per token" for JSON on an RTX 4090 + Ryzen 9 7950X (D3); no H100 per-token mask number found.
- "5–100× lower mask cost on recursive schemas; equivalent on simple ones" — CORRECTED: up to 3× on JSON Schema, over 100× on
  CFG vs the best baseline; up to 80× end-to-end on H100 (D3).
- "≤1% overhead", "~2× speedup when forcing-heavy" — DROP (paper says "near-zero overhead" end-to-end).
- Context-independent precomputation, PDA — CONFIRMED (D3); <1% context-dependent tokens (1134 of 128k) for Llama-3.1 JSON.

### system_ml/lessons/14_inference_tp_vs_replication.html (→ 14)
- 140 GB / 3.35 TB/s ≈ 42 ms, ~24 tok/s — CONFIRMED arithmetic (B12).
- TP capped at KV-head count for honest KV sharding — CONFIRMED by arithmetic (H1).
- Ridge ~295, decode turns compute-bound near B ≈ 200–300 — CONFIRMED as derivation (B12).
- "Per-step comm drops 2× vs training" — CONFIRMED (H1: 2 forward + 2 backward all-reduces).
- E4M3 for weights/activations, E5M2 for gradients — CONFIRMED (G4).
- "fp8 KV halves the ~328 kB/token" — CONFIRMED (327,680 B).
- "60–80% of peak bandwidth in practice", "within a fraction of a point" — TOY/DROP.

### sglang/lessons/09_parallelism.html (→ 14)
- "MLA ~10× smaller KV" — CORRECTED: V2 vs DeepSeek 67B −93.3% (FACTS_moe B9); per layer MLA stores 576 elements vs
  2 × 128 × 128 = 32,768 for MHA of the same head count (≈57×) (B9).
- "~600 GB for V3 at fp8, ~16 GB active per token" — CORRECTED: 671B parameters ≈ 671 GB in FP8 (one byte each); 37B active
  ≈ 37 GB (FACTS_moe B11).
- "TP=8 can't hold 671B at fp8 (~600 GB > 8 × 80 GB)" — CORRECTED arithmetic: 8 × 80 GB = 640 GB < ~671 GB of weights, before
  KV; the inequality as written is false.
- DeepSeek-V3 256 routed experts, top-8 — CONFIRMED (FACTS_moe B11).
- DP attention rationale for MLA — CONFIRMED (A12). "EP overhead >30% without DeepEP; single digits with it"; "NVLink latency
  floor ~10 µs" — DROP.
- "70B fp16 fits on 2× H100 at TP=2" — CORRECTED: ~140 GB of weights in 160 GB leaves ~20 GB for KV and activations; tight.

### vllm/lessons/08_pd_disaggregation.html (→ 15)
- "7B fp16 ~500 KB/tok; ~60 KB/tok GQA with fp8; 8×" — CONFIRMED approx (512 KiB; 64 KiB) (B11).
- Fabric table (NVLink ~800, PCIe 4 ~30, IB ~25–50, 10 GbE ~1 GB/s) — TOY/approximate; NVLink figure should be H100's
  900 GB/s total (B12).
- "Chat system prompts hit 50–90% on production traffic" — DROP; use A11/FACTS_moe B14 measured rates.
- DistServe "first formal analysis", goodput-under-SLO — CONFIRMED that DistServe defines per-GPU goodput (E1); "first" —
  DROP (Splitwise arXiv Nov 2023 precedes DistServe Jan 2024).
- "vLLM disagg (2026) experimental ... NCCL-based KV transport and layer-wise streaming" — CORRECTED: still experimental in
  v0.34.0, but transport is via KV connectors (NIXL, LMCache, Mooncake, offloading ...); "NCCL-based" and "layer-wise
  streaming" are not in the current docs (A14).

### system_ml/lessons/15_disaggregated_serving.html (→ 15)
- "DistServe, SplitWise, Mooncake, 2024" — CORRECTED dates/venues: Splitwise ISCA 2024 (arXiv Nov 2023), DistServe OSDI 2024,
  Mooncake arXiv Jun 2024 / FAST 2025 (E1–E3).
- Llama-70B at T = 2048: 671 MB of KV — CONFIRMED (327,680 × 2,048).
- "~14 NICs at 50 GB/s for 671 GB/s" — CONFIRMED arithmetic.
- "H100 uses ~1% of compute on decode"; "2k prefill ~410 ms at ~5000 tok/s" — TOY.

### vllm/lessons/12_lora_serving.html (→ 17)
- "~160 MB per adapter (r = 16, Q/K/V/O, 80 layers, d = 8192)" — CORRECTED: with GQA the K and V projections are 8192 → 1024,
  so r(8192+8192)×2 + r(8192+1024)×2 per layer × 80 = 65.5M parameters ≈ 131 MB in FP16 (168 MB only if K/V were full width).
- SGMV segment sorting and HBM reuse — CONFIRMED concept (F2). "8–16× reduction in adapter traffic" — TOY.
- "cold miss ~100 ms DRAM → HBM" — DROP (a ~131 MB copy at tens of GB/s is a few ms; not measured here).
- Shared pool, LRU, paging like KV — CONFIRMED in kind (S-LoRA Unified Paging, F1).

### gpu_kernels/16_debug_kernel_system_design.html (→ 18/19)
- "Llama-3-70B ... ~34 GB read per layer-summed forward pass" — CORRECTED: a BF16 70B forward reads ~140 GB of weights
  (~35 GB per GPU only at TP = 4). "Halving that by reading 4-bit instead of bf16" — CORRECTED: 4-bit is a quarter of BF16.
- "Marlin and Machete are NVIDIA-tuned kernels" — CORRECTED: Marlin is from IST Austria / Neural Magic (G7); Machete not
  verified.
- GPTQ/AWQ group size often 128 — CONFIRMED for AWQ (G2).
- "~3.5× decode at ≤10% dequant overhead" — TOY; measured: Marlin ~3.9× per layer at batch ≤ 16–32, 2.8× end-to-end (G7).
- Linear 60% / attention 25% split for 70B — TOY.

### gpu_kernels/13_sglang_kernel_stack.html (→ 04/19)
- "one Llama-3-70B request at 8K context owns 2.56 MB" — CORRECTED: 2.68 GB (B11).
- "max_context = 32K × 100 sequences pre-allocates ~32 GB" — CORRECTED: 100 × 32,768 × 327,680 B ≈ 1.07 TB (impossible on
  one GPU, which is the point).
- "Internal fragmentation 91.6%" (10,800 of 131,072) — CONFIRMED arithmetic.
- "vLLM defaults to 16"; `--gpu-memory-utilization 0.9` — DATE: 16 until v0.32.0, 64 in v0.34.0; utilisation default 0.9
  (v0.11) → 0.92 → unset/1.0 with the extensible KV cache in v0.34.0 (A6).

### gpu_kernels/17_serving_framework_bridge.html (→ 19)
- Component names (paged KV + block manager, radix cache, FlashInfer/FA3/FlashMLA, Marlin, CUDA graphs) — CONFIRMED as names.
- "Decode 200 × (10–50 ms)" — TOY.

### sglang/lessons/11_vs_vllm.html (→ 19)
- "SGLang is 5× faster than vLLM" (framed as a quote to examine) — use the paper's "up to 6.4×" with its baseline caveat (A11).
- "SGLang shipped DP-attention + DeepEP earlier" — CONFIRMED in kind (A12 Dec 2024, A13 May 2025); "slightly ahead at
  H200-class" — DROP.
- "vLLM's APC hashes block-aligned prefixes from token 0; cannot share a middle segment" — CONFIRMED (A9).
- "SGLang ships xgrammar, EAGLE-3, DP attention" — CONFIRMED (A12, C7 mentions SGLang integration).
- "prefix hit rate > 30% pays for itself" — DROP (rule of thumb, no source).

---------------------------------------------------------------------

## CORRECTIONS (to source lessons and common lore)

1. Speculative decoding (vllm/07, text and widget): E[tokens/round] = (1 − α^(K+1))/(1 − α), not (1 − α^K)/(1 − α) + 1.
   Speedups in that lesson are overstated (1.89× → 1.47×; "≈1.32×" at α = 0.4 is actually 0.92×). C1, C3.
2. KV per request (gpu_kernels/11, /13): Llama-3-70B at 8K context is 2.68 GB (2.5 GiB), not 2.56 MB; 100 × 32K reservations
   ≈ 1.07 TB, not 32 GB.
3. Falcon-40B is not MQA: 128 heads, 8 KV heads, head dim 64 → 120 KiB/token. Falcon-7B is the MQA model.
4. PagedAttention's paging overhead: 20–26% higher attention-kernel latency than FasterTransformer's kernel, not "0–3%".
   Waste numbers: existing systems 61.8–79.6% wasted (blog: 60–80%); vLLM ~3.7% (blog: under 4%).
5. "24×" is vLLM vs HuggingFace Transformers (2023 blog); vs serving systems the paper says 2–4×.
6. vLLM block size default is 64 as of v0.34.0 (Nov 2026); it was 16 from 2023 through v0.32.0. Date every block-size claim.
7. vLLM prefix-cache hash default is sha256 (since v0.11), not a 128-bit hash.
8. CUDA graph capture sizes are [1, 2, 4, 8, 16, 24, …, 248, 256, 272, …], not powers of two.
9. XGrammar per-token mask numbers are from an RTX 4090 + Ryzen CPU (<40 µs/token for JSON), not H100; speedups are up to 3×
   (JSON Schema), >100× (CFG), 80× end-to-end on H100.
10. SGLang compressed FSM: 1.6× throughput in the paper's ablation (blog: up to 2× lower latency, 2.5× throughput vs other
    systems), not a flat "2×".
11. SGLang frontend has more than five primitives (gen, select, extend, fetch, fork, join, image, video).
12. FlashInfer is from UW/NVIDIA-led authors (with CMU among others), not "CMU".
13. Marlin is IST Austria / Neural Magic work, not an NVIDIA kernel.
14. DeepSeek-V3 FP8 weights ≈ 671 GB (not ~600 GB); 37B active (not ~16 GB); 8 × 80 GB = 640 GB is less than that.
15. MLA vs MHA: not "~10×"; V2 reports −93.3% vs DeepSeek 67B; per layer 576 vs 32,768 elements for same-head-count MHA.
16. LoRA r = 16 on Q/K/V/O for a GQA 70B is ≈ 131 MB in FP16, not 160 MB.
17. EAGLE-3 does not predict features; it predicts tokens from fused low/mid/high features. EAGLE-1's tree is static; EAGLE-2's
    is dynamic.
18. vLLM disaggregated prefill (v0.34.0) is experimental and uses KV connectors (NIXL, LMCache, Mooncake, ...); the docs state it
    "DOES NOT improve throughput".
19. Chunked prefill in vLLM V1 is on by default (configurable), not literally "always on". The BIBLE wording "always on"
    should be read as "on by default".
20. Sarathi-Serve vs vLLM is 2.6× (Mistral-7B, 1×A100) to 3.7× (Yi-34B, 2×A100) to 5.6× (Falcon-180B, PP) serving capacity,
    not "1.5–2× throughput".

## DO NOT CLAIM

- Any vLLM default without its version and date (block size, token budget, memory utilisation, CUDA graph sizes, hash).
- That vLLM V1 can swap preempted requests to CPU. V1 recomputes; CPU memory appears only as a KV offloading tier (A6, A7).
- That V0 "defaulted to swap". It recomputed single-sequence groups and swapped only multi-sequence groups (A8).
- That the Orca paper coined "continuous batching" or used paged memory. It says iteration-level scheduling and reserves
  max_tokens slots per request.
- That PagedAttention makes attention faster per kernel call. It costs kernel latency; the gain is batch size.
- Any H100 number from the PagedAttention, Orca, Sarathi or SGLang papers: their experiments used A100/A10G/A6000-class GPUs.
- That speculative decoding always speeds up. With low α or a costly draft the ratio falls below 1 (C3); Medusa's typical
  acceptance is not exact.
- That EAGLE-3 is "EAGLE with a bigger tree", or that it predicts hidden features.
- A DeepSeek-V3 MTP speedup other than "1.8 times TPS" with 85–90% second-token acceptance, and do not attribute it to a
  specific engine.
- Production prefix-cache hit rates beyond the measured ones here (SGLang Chatbot Arena 52.4%/74.1%; DeepSeek 56.3% on-disk;
  SGLang router benchmark 20% → 75%).
- Dynamo's "30x" or the README's "7x" / "750x" as independent facts: they are vendor/partner-reported on specific setups.
- llm-d / LMCache / Mooncake headline gains without naming the baseline and workload (E3, E4, E7).
- That disaggregation improves throughput in general. DistServe measures goodput under SLOs; vLLM's docs say it does not
  improve throughput; Splitwise reports throughput per cost/power.
- That Mooncake was the first disaggregated system, or that DistServe was the first formal analysis (Splitwise's preprint is
  earlier).
- Any FlashMLA H800 number as current: the late-2026 FlashMLA dropped Hopper support.
- That MXFP4 and NVFP4 are the same format: MXFP4 = 32-element blocks, E8M0 power-of-two scale (4.25 bits); NVFP4 =
  16-element blocks, E4M3 scale + per-tensor FP32 scale (4.5 bits).
- Any GB300 NVL72 number, and anything about Vera Rubin.
- Kernel-launch latencies, CUDA-graph replay costs or NVLink all-reduce latency floors as facts: none were verified.
- That Machete or Lookahead decoding have specific speedups (not verified).

---------------------------------------------------------------------

## Addenda (writers)

(empty — writers add `### Addenda (writer NN)` blocks here with URL and a short quote)

### Addenda (writer 01–04)

**W01-1. Falcon-7B config (MQA shape)** [VERIFIED]
- config.json: "num_hidden_layers": 32, "hidden_size": 4544, "num_attention_heads": 71, "multi_query": true,
  "new_decoder_architecture": false. Derived: head dim 4544 / 71 = 64; KV per token BF16 = 2 · 32 · 1 · 64 · 2 = 8,192 B
  = 8 KiB; MHA with 71 heads would be 568 KiB (71×).
- Source: https://huggingface.co/tiiuae/falcon-7b/raw/main/config.json

**W01-2. DeepSeek-V2 MLA: absorption and decoupled RoPE (§2.1.2–2.1.3)** [VERIFIED, PDF text]
- Absorption: "during inference, since W^UK can be absorbed into W^Q, and W^UV can be absorbed into W^O, we even do not need
  to compute keys and values out for attention."
- RoPE: "RoPE is incompatible with low-rank KV compression" — a position-sensitive RoPE matrix would sit between W^Q and
  W^UK, so "we must recompute the keys for all the prefix tokens during inference"; fix: "the decoupled RoPE strategy that
  uses additional multi-head queries q^R_{t,i} ∈ R^{d^R_h} and a shared key k^R_t ∈ R^{d^R_h} to carry RoPE".
- Derived (lesson 03): absorbed MLA decode attention ≈ 2·576 + 2·512 = 2,176 FLOPs per head per cached token; × 128 heads
  = 278,528 FLOPs per 1,152 B (BF16) ≈ 242 FLOP/byte (≈ 484 in FP8). GQA decode attention = h / h_kv FLOP/byte in BF16.
- Source: https://arxiv.org/abs/2405.04434

**W01-3. GQA uptraining converts heads by mean pooling** [VERIFIED, PDF text]
- "Key and value projection matrices from all heads are mean pooled into a single head" (MQA case); for GQA the original
  heads within each group are mean-pooled; "Mean pooling appears to work best" among the conversions tried.
- Source: Ainslie et al., https://arxiv.org/abs/2305.13245

### Addenda (writer 05–08)

**W05-1. H100 SXM5 has 132 SMs** [VERIFIED]
- "The H100 SXM5 GPU has 132 SMs, and the PCIe version has 114 SMs." Shared memory configurable up to 228 KB per SM (B12).
- Source: NVIDIA, "NVIDIA Hopper Architecture In-Depth", https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/

**W05-2. MLA up-projection absorption (DeepSeek-V2 §2.1)** [VERIFIED, PDF text]
- "during inference, since W^UK can be absorbed into W^Q, and W^UV can be absorbed into W^O, we even do not need to compute
  keys and values out for attention"; decoupled RoPE exists because with RoPE "W^UK cannot be absorbed into W^Q any more".
- Derived (lesson 05): absorbed decode attention per cached token per layer = 128 heads × (2·576 + 2·512) = 278,528 FLOP
  over 576 × 2 B = 1,152 B → ≈ 242 FLOP/byte (BF16), near the H100 ridge (~295). GQA decode attention = H/K FLOP/byte in BF16
  (4 for Llama-3.1-8B, 8 for 70B).
- Source: https://arxiv.org/abs/2405.04434

**W05-3. FlashInfer's ragged/paged API uses CSR-style index arrays** [VERIFIED, PDF text]
- Paper code listing: "IdType* qo_indptr, kv_indptr, kv_indices, kv_seq_lens;"; "we compute the indices and index pointer
  arrays for the" block-sparse (BSR) representation.
- Source: https://arxiv.org/abs/2501.01005

**W07-1. vLLM V1 scheduler: no phases; running requests scheduled before waiting ones (v0.34.0)** [VERIFIED, source]
- Comment in `Scheduler.schedule()`: "There's no 'decoding phase' nor 'prefill phase' in the scheduler. Each request just has
  the num_computed_tokens and num_tokens_with_spec. ... This is general enough to cover chunked prefills, prefix caching,
  speculative decoding". Order: "# First, schedule the RUNNING requests." then "# Next, schedule the WAITING requests."
- `long_prefill_token_threshold: int = Field(default=0, ...)`: "a request is considered long if the prompt is longer than this
  number of tokens. 0 disables the cap (default)"; "The cap is not applied when the request is the only one in the batch,
  since there is no other request for it to starve."
- `_preempt_request` also handles the case where the request that needed blocks is itself the victim (`if preempted_req ==
  request`), i.e. it preempts itself.
- Sources: https://github.com/vllm-project/vllm/blob/v0.34.0/vllm/v1/core/sched/scheduler.py ;
  https://github.com/vllm-project/vllm/blob/v0.34.0/vllm/config/scheduler.py

**W07-2. Sarathi-Serve classifies vLLM (2024) and Orca as prefill-prioritizing** [VERIFIED, PDF text]
- "Current iteration-level batching systems such as vLLM [23] and Orca [75] use prefill-prioritizing schedules that eagerly
  admit new requests in a running batch at the first available opportunity, e.g., whenever GPU memory becomes available."
  "prefill-prioritizing schedulers lead to an undesirable phenomenon that we refer to as generation stalls"; "a generation
  stall in vLLM can last over several seconds." Budgets: "Mistral-7B on one A100s with token budget of 256", "LLaMA2-70B on
  four A100s with token budget of 512".
- Source: https://arxiv.org/abs/2403.02310

**W07-3. vLLM multi-GPU worker backends (v0.34.0)** [VERIFIED, source]
- `distributed_executor_backend`: "Backend to use for distributed model workers, either "ray" or "mp" (multiprocessing)";
  "mp" is used when the GPUs are on a single host; "ray" must be set manually.
- Source: https://github.com/vllm-project/vllm/blob/v0.34.0/vllm/config/parallel.py

**W06-1. Napkin model used by lessons 06–08 (derived, not measured)**
- Llama-3.1-8B weights from config shapes (32 layers × [2D(D+2Kd) + 2D² + 6DF] B + embedding and output 2 × 128,256 × 4096
  × 2 B) = 16.06 GB (8.03 B params); 70B the same way = 141.1 GB (70.55 B). Step time = max(FLOPs / (0.5 × 989 TFLOPS),
  bytes / 3.35 TB/s); 50% MFU and 50 GB/s achieved PCIe are labelled assumptions in the pages. Scripts:
  tools/serving_qa/checks/05.js–08.js.

### Addenda (writer 17–19)

**W17-1. LoRA paper (Hu et al., 2021)** [VERIFIED, PDF text]
- W0 + ΔW = W0 + BA, B ∈ R^{d×r}, A ∈ R^{r×k}; "random Gaussian initialization for A and zero for B"; "We then scale ∆Wx by α/r";
  "we simply set α to the first r we try and do not tune it".
- Deployment: "No Additional Inference Latency ... explicitly compute and store W = W0 + BA"; switch tasks "by subtracting BA and
  then adding a different B′A′". Limitation: "it is not straightforward to batch inputs to different tasks with different A and B
  in a single forward pass, if one chooses to absorb A and B into W".
- https://arxiv.org/abs/2106.09685

**W17-2. S-LoRA details** [VERIFIED, PDF text] (adds to F1)
- Unified Paging: "Both KV caches and adapter weights are stored in this memory pool in a paged manner, with each page corresponding
  to a vector of H. Thus, a KV cache tensor with a sequence length of S uses up S pages, while a LoRA weight tensor of rank R takes
  up R pages." Fig. 3: "The page size is H elements."
- Prefetch: "While running the current decoding batch, we predict the adapters required for the next batch based on the current
  waiting queue. This prediction allows us to prefetch".
- Kernels: MBGMM ("Multi-size Batched Gather Matrix-Matrix Multiplication", prefill, Triton) and MBGMV (decode; a modified Punica
  kernel was faster and used). Merging: "merging the weights into the base model leads to multiple weight copies and missed
  batching opportunities"; xAB "substantially lower than xW", "the savings far exceed the additional overhead".
- vLLM-packed = one vLLM worker per merged model on one GPU (NVIDIA MPS); "can only serve fewer than 5 adapters".
- https://arxiv.org/abs/2311.03285

**W17-3. Punica details** [VERIFIED, PDF text] (adds to F2)
- SGMV "groups requests corresponding to the same LoRA model to increase the operational intensity"; kernels split into
  SGMV-shrink (xA) and SGMV-expand (vB). Roofline I/O = [s_n × (h_i + h_o) + n × h_i × h_o] × 2 bytes (n = distinct LoRA models).
- Loading: "On PCIe Gen4 x16, it takes around 50µs to load a layer and 2ms to load the entire model"; "each decode step takes around
  30ms" (their setup); asynchronous copy while the batch keeps running; requests migrated to consolidate GPUs.
- https://arxiv.org/abs/2310.18547

**W17-4. vLLM LoRA settings at v0.34.0 (Nov 2026)** [VERIFIED, source]
- LoRAConfig: max_lora_rank default 16 (allowed 1, 8, 16, 32, 64, 128, 256, 320, 512); max_loras default 1 ("Max number of LoRAs in
  a single batch"); max_cpu_loras defaults to max_loras; fully_sharded_loras False. GPU path: vllm/lora/punica_wrapper/punica_gpu.py
  ("Based on: ... Punica") calling Triton lora_shrink / lora_expand. Runtime load/unload: /v1/load_lora_adapter with
  VLLM_ALLOW_RUNTIME_LORA_UPDATING=True. Block hash includes LoRA IDs (A9).
- https://github.com/vllm-project/vllm/blob/v0.34.0/vllm/config/lora.py ; .../docs/features/lora.md ; .../vllm/lora/punica_wrapper/punica_gpu.py

**W18-1. DeepSeek-V3 FP8 block scaling** [VERIFIED, report text + config.json]
- "(1) for activations, we group and scale elements on a 1x128 tile basis (i.e., per token per 128 channels); and (2) for weights,
  we group and scale elements on a 128x128 block basis". Per-tensor scaling "highly sensitive to activation outliers".
- Hardware note: "Current GPUs only support per-tensor quantization"; partial results copied from Tensor Cores to CUDA cores for
  scaling; recommend chips that let "Tensor Cores ... receive scaling factors and implement MMA with group scaling".
- config.json quantization_config: {"fmt": "e4m3", "quant_method": "fp8", "weight_block_size": [128, 128],
  "activation_scheme": "dynamic"}.
- https://arxiv.org/abs/2412.19437 (§3.3) ; https://huggingface.co/deepseek-ai/DeepSeek-V3/blob/main/config.json

**W18-2. Blackwell FP4 support (NVIDIA NVFP4 blog)** [VERIFIED, blog text] (adds to G6)
- Blackwell Tensor Cores "can automatically handle the microscaled FP4 data including the grouping of elements, dynamic scaling";
  "three primary 4-bit floating point formats supported in NVIDIA Blackwell" (FP4, MXFP4, NVFP4). E2M1 range "approximately -6 to 6",
  values "0.0, 0.5, 1.0, 1.5, 2, 3, 4, 6". No MXFP4-specific throughput figure found: the lesson assumes the NVFP4 rate (labelled).
- https://developer.nvidia.com/blog/introducing-nvfp4-for-efficient-and-accurate-low-precision-inference/

**W18-3. vLLM quantization methods at v0.34.0** [VERIFIED, source]
- QuantizationMethods includes "awq", "fp8", "modelopt_fp4", "gptq", "gptq_marlin", "awq_marlin", "compressed-tensors", "mxfp4",
  "gpt_oss_mxfp4", and online shorthands (e.g. "fp8_per_block", "nvfp4_per_token").
- gpt-oss-120b config.json: quant_method "mxfp4"; attention, router, embeddings and lm_head not converted.
- https://github.com/vllm-project/vllm/blob/v0.34.0/vllm/model_executor/layers/quantization/__init__.py ;
  https://huggingface.co/openai/gpt-oss-120b/blob/main/config.json

**W19-1. SGLang v1.0.0 (released 4 Dec 2026) defaults and structure** [VERIFIED, source at tag v1.0.0]
- Engine docstring: TokenizerManager (main process with HTTP server), Scheduler (subprocess), DetokenizerManager (subprocess);
  "Inter-process communication is done through IPC ... via the ZMQ library". (python/sglang/srt/entrypoints/engine.py)
- arg_groups: schedule_policy default "fcfs" (choices lpm, random, fcfs, dfs-weight, lof, priority, routing-key, hrrn,
  shortest-prefill-first); LPM falls back to FCFS when the waiting queue exceeds WAITING_QUEUE_PREFIX_MATCH_MAX = 128
  (managers/schedule_policy.py); disable_radix_cache False; enable_hierarchical_cache False; hicache_storage_backend choices include
  file, mooncake, hf3fs, nixl; enable_mixed_chunk False ("Enabling mixing prefill and decode in a batch when using chunked prefill");
  disable_overlap_schedule False ("overlaps the CPU scheduler with GPU model worker"); grammar_backend None → resolved to "xgrammar"
  (choices xgrammar, outlines, llguidance, none); speculative_algorithm builtins EAGLE, EAGLE3, NEXTN, STANDALONE, NGRAM, …;
  disaggregation_mode null|prefill|decode; disaggregation_transfer_backend default "mooncake" (choices mooncake, nixl, ascend, fake);
  LoRA: max_loras_per_batch 8, lora_eviction_policy "lru", lora_backend "csgmv" (ChunkedSGMV), max_loaded_loras (CPU cap),
  enable_lora_overlap_loading option; page_size None, forced to 64 for FlashMLA, 32/64 for TRT-LLM MLA.
- Memory pressure: ScheduleBatch.retract_decode "Retract the decoding requests when there is not enough memory" (back to the queue).
- https://github.com/sgl-project/sglang/tree/v1.0.0/python/sglang/srt/arg_groups ; .../srt/entrypoints/engine.py ;
  .../srt/managers/schedule_batch.py ; .../srt/managers/schedule_policy.py

**W19-2. vLLM v0.34.0: structured outputs, speculation, DP/EP** [VERIFIED, source/docs]
- StructuredOutputsConfig.backend default "auto" ("we will make opinionated choices based on request contents"); "auto",
  "xgrammar", "guidance" named. SpeculativeMethod includes "ngram", "draft_model", "suffix", "eagle", "eagle3", "mtp", others.
- Data-parallel deployment docs: for MLA MoE models "it can be advantageous to use data parallel for the attention layers and
  expert or tensor parallel (EP or TP) for the expert layers"; EP docs list DeepEP high-throughput (prefill) and low-latency (decode)
  backends and EPLB via --enable-eplb.
- https://github.com/vllm-project/vllm/blob/v0.34.0/vllm/config/structured_outputs.py ; .../vllm/config/speculative.py ;
  .../docs/serving/data_parallel_deployment.md ; .../docs/serving/expert_parallel_deployment.md

**W19-3. Correction to "Claims in source lessons" (gpu_kernels/13)** [derived]
- The 91.6% fragmentation figure uses 128K = 128,000; with 32K = 32,768 per request, 1 − 10,800/131,072 = 91.8%. Lesson 19 quotes 91.8%.
- sglang/11 "SGLang: cache-aware LPM-first by default" — CORRECTED: default schedule_policy is "fcfs" in v1.0.0 (W19-1).

### Addenda (writer 13–16)

- D2+ Jump-forward mechanics (lm-sys compressed-FSM blog, https://github.com/lm-sys/lm-sys.github.io/blob/main/blog/2024-02-05-compressed-fsm.md):
  "identify all the singular transition edges"; forced strings are prefilled: "we can directly prefill (extend) them,
  jumping forward until the next branching point"; tokenization seams are handled by "appending the string instead of
  the tokens, followed by a re-tokenization of the entire text". Used in lesson 13 §5 (forced tokens cost one prefill pass,
  not zero passes).
- D+ XGrammar details (https://arxiv.org/html/2411.15100): "In the preprocessing phase, we generate an adaptive token mask
  cache" (precomputed, not lazy); context-independent tokens: validity "only relies on the stack top node";
  context-dependent ones "requires inspecting the entire running stack"; "we can parallelize the mask generation process on
  the CPU with the LLM inference process on the GPU"; hardware for the <40 µs/token figure: "AMD Ryzen 9 7950X CPU and an
  NVIDIA RTX 4090 GPU". Lesson 13 keeps that qualifier.
- E+ DistServe details (https://arxiv.org/html/2401.09670): "adding a single prefill job to a batch of decoding requests
  significantly slows down both processes"; "KV cache size of a single 512-token request on OPT-66B is approximately
  1.13GB"; at 10 req/s that means "transfer 11.3GB data per second", needing "90Gbps bandwidth to render the overhead
  invisible"; with placement on NVLink the transfer is "less than 0.1% of the total latency" (OPT-175B, ShareGPT);
  "prefill phase ... benefits from more intra-op parallelism"; testbed 4 nodes × 8 A100-80GB, 25 Gbps cross-node.
  Used in lesson 15 §3–§4.
- H+ vLLM expert-parallel deployment guide, v0.34.0
  (https://github.com/vllm-project/vllm/blob/v0.34.0/docs/serving/expert_parallel_deployment.md):
  `--enable-expert-parallel`; EP size = TP × DP, attention replicated across DP ranks when TP = 1; `--enable-eplb` with
  `--eplb-config` keys `num_redundant_experts` (default 0), `window_size` (default 1000 steps), `step_interval`
  (default 3000); `--all2all-backend` choices include `deepep_high_throughput` (multi-node prefill) and
  `deepep_low_latency` (multi-node decode; CUDA graphs, masked layout), default `allgather_reducescatter`; pairs with
  disaggregated prefill via NIXL / `--kv-transfer-config`. Used in lesson 16 §6.

### Addenda (writer 09–12)

**W09-1. SGLang v1.0.0 schedule policy default and the 128-request fallback** [VERIFIED, source @ v1.0.0, 2026-12-04]
- `--schedule-policy` default "fcfs" (choices include lpm, dfs-weight). In `schedule_policy.py`: `WAITING_QUEUE_PREFIX_MATCH_MAX = 128`,
  "Turn off the expensive prefix matching and sorting when the #queue is large" (falls back to FCFS). Used in lesson 09 §5.
- Source: https://github.com/sgl-project/sglang/blob/v1.0.0/python/sglang/srt/managers/schedule_policy.py

**W09-2. RadixAttention granularity and eviction (SGLang paper)** [VERIFIED, arXiv 2312.07104v2]
- "paged layout, where the size of each page is equivalent to one token"; "evicts the least recently used leaf first";
  "A node is evictable if its reference counter is zero". Theorem 3.1: longest-shared-prefix-first = DFS order is optimal for hit rate (offline).
- Source: https://arxiv.org/abs/2312.07104

**W10-1. DeepSeek 3FS as a KV-cache tier** [VERIFIED, 3FS README]
- KVCache is "a cost-effective alternative to DRAM-based caching"; "read throughput of all KVCache clients (1×400Gbps NIC/node)
  ... peak throughput reaching up to 40 GiB/s"; a 180-node cluster reaches ~6.6 TiB/s aggregate read. Used in lesson 10 §3.
- Source: https://github.com/deepseek-ai/3FS
- Derived (lesson 10 §2, checks/10.js): move beats recompute when link BW > BW* = bytes/token × efficiency × peak FLOPS / (2N + a·L);
  at 50% of 989 TFLOPS and L = 32,768: Llama-3.1-8B 1.3 GB/s, 70B 0.52 GB/s, DeepSeek-V3 (MLA) 0.09 GB/s.

**W11-1. vLLM V1 process layout** [VERIFIED, docs/design/arch_overview.md @ v0.34.0]
- API server "handles HTTP requests ..., performs input processing (tokenization, multi-modal data loading), and streams results back
  ... via ZMQ sockets"; engine core "runs a busy loop that continuously schedules requests and dispatches work to the GPU workers",
  one per DP rank; one worker per GPU. TP=4 → 6 processes; TP=2, DP=4 → 17 (incl. 1 DP coordinator).
- Source: https://github.com/vllm-project/vllm/blob/v0.34.0/docs/design/arch_overview.md

**W11-2. CUDA graph modes, dispatch and the MRV2 capture grid** [VERIFIED, v0.34.0]
- FULL_AND_PIECEWISE: "full CUDA Graph for uniform decode, piecewise CUDA Graphs for others"; piecewise leaves "attention or other
  CUDA Graphs-incompatible operations" eager; spec-decode uniform batches have query length 1 + num_spec_tokens; "If no graph fits,
  it returns a descriptor with CUDAGraphMode.NONE for eager execution". (docs/design/cuda_graphs.md)
- `config/compilation.py`: the old capture-size list is "Deprecated with model runner V2"; MRV2 `decode_cudagraph_capture_grid`:
  "every count up to 6, then a step of the largest power of two not above 0.65 * n^(2/3) (2 from 8, 4 from 16, 8 from 48, 16 from 128,
  32 from 352): 64 sizes at 1024"; "More and wider graphs take memory from the KV cache and lengthen startup." This supersedes the
  "1, 2, 4, 8, 16 …" list in A6 for v0.34.0. Derived (checks/11.js): 48 sizes up to 512; worst-case padding 18% (vs 78% old list).
- Sources: https://github.com/vllm-project/vllm/blob/v0.34.0/docs/design/cuda_graphs.md ,
  https://github.com/vllm-project/vllm/blob/v0.34.0/vllm/config/compilation.py

**W11-3. Model Runner V2: async-first, persistent state, Triton Gumbel sampler** [VERIFIED, docs/design/model_runner_v2.md @ v0.34.0]
- async: "prepare inputs for step N+1 while the GPU executes step N"; the execution loop is "a CUDA stream with no CPU synchronization
  points"; sampler is a Triton Gumbel kernel that "avoids explicit softmax materialization and uses stateless in-kernel RNG from seed
  input"; persistent request state decoupled from per-step inputs.
- Source: https://github.com/vllm-project/vllm/blob/v0.34.0/docs/design/model_runner_v2.md

**W12-1. vLLM speculative decoding guide (v0.34.0)** [VERIFIED]
- Methods include EAGLE, MTP, Draft Model, N-Gram (`ngram`, `prompt_lookup_max`), Suffix Decoding, plus adaptive variants and FLy.
  "Model-based methods such as EAGLE, MTP and draft models provide the best latency reduction, while simpler methods such as n-gram
  and suffix decoding provide modest speedups without increasing workload during peak traffic"; target regime "medium-to-low QPS
  (queries per second), memory-bound workloads"; "theoretically lossless up to the precision limits of hardware numerics"; FLy
  "is not distribution preserving"; batch-size changes "may cause variations in logprobs".
- `draft_sample_method` default `greedy` ("uses target-only acceptance for random requests"); `probabilistic` "retains the full draft
  distribution for probability-ratio acceptance".
- Sources: https://github.com/vllm-project/vllm/blob/v0.34.0/docs/features/speculative_decoding/README.md ,
  https://github.com/vllm-project/vllm/blob/v0.34.0/docs/features/speculative_decoding/n_gram.md

**W12-2. KV slots for speculative tokens** [VERIFIED, vllm/v1/core/kv_cache_manager.py @ v0.34.0]
- `allocate_slots(..., num_lookahead_tokens)`: "The number of speculative tokens to allocate."
- Source: https://github.com/vllm-project/vllm/blob/v0.34.0/vllm/v1/core/kv_cache_manager.py

**W12-3. Speculation numbers re-derived (checks/12.js)** [DERIVED]
- E[tokens/verify] = (1 − α^(K+1))/(1 − α); old (1 − α^K)/(1 − α) + 1 overcounts by 1 − α^K. α=0.7, K=5, c=0.2: 2.941 → 1.47×
  (old 3.773 → 1.89×). α=0.4, K=4, c=0.2: 0.92× (old 1.46×); α=0.2, K=4, c=0.5: 0.42× (old 0.75×). Best K at c=0.2: α 0.7 → 3 (1.58×),
  0.9 → 7 (2.37×). Roofline batch effect (ridge 295): α=0.7, K=5 is 1.47× to B=32, 1.28× at 64, 0.82× at 128.
  MTP K=1 at α 0.85–0.90 → 1.85–1.90 tokens/round, consistent with DeepSeek-V3's 1.8× TPS.

### Addenda (coordinator, from the 13–16 review) — DistServe parallelism, exact conditions
The writer 13–16 DistServe quote ("prefill phase ... benefits from more intra-op parallelism") omits its conditions. Verified wording (arXiv 2401.09670, §3.1–3.2), which lessons 14 and 15 rely on:
- Prefill: "intra-op parallelism is more efficient at lower arrival rates"; "A more stringent SLO will make intra-op parallelism more advantageous".
- Decode: "intra-op parallelism reduces latency with diminishing returns"; "Inter-op parallelism can almost linearly scale the throughput".
https://arxiv.org/abs/2401.09670

### Addenda (coordinator, from the 17–19 review)
- SGLang v1.0.0 `max_loras_per_batch` default 8 counts the base model as one slot (python/sglang/srt/server_args fields/lora.py).
- S-LoRA's Llama-70B experiments "did not employ group-query attention" (S-LoRA paper), so its 70B adapter sizes are multi-head sizes.
