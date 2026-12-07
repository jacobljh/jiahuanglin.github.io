# Coordination board — consolidation + MoE (2026-12-06)

Rollback: git ref `refs/backup/pre-consolidation-2026-12-06` (snapshot of all_lessons + tools, not on any branch).
Rule: one owner per file set. Master index (`all_lessons/index.html`), `tools/epub/`, `apply_moves.py` runs, banner scripts: coordinator only.
Machine rule in every brief: heavy checks through `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh`, one per call.

| Unit | Owner files | Brief | Status | Review |
|---|---|---|---|---|
| MoE 02–04 | moe/02–04, moe_qa/checks/02–04 | moe_qa/WRITER_BRIEF.md | done | reviewed: ship after fixes; busiest-load averages + F-02a qualifier sent back |
| MoE 05–07 | moe/05–07, checks/05–07 | same | done | reviewed: ship after reviewer fixes (05 seed-spread rewrite, 06 assumptions stated, 07 γ freeze fix); 3 low/medium items sent back |
| MoE 08–10 | moe/08–10, checks/08–10 | same | done | reviewed: ship after fixes; lesson-10 chain sentence changed in lessons.json+page+index (coordinator) |
| MoE 11–13 | moe/11–13, checks/11–13 | same | done | reviewed: ship after fixes (12 ridge bug w/ replicas fixed; ST-MoE dup removed from 11) |
| MoE 14 | moe/14, checks/14 | same | done | reviewed: ship after fixes (HF counts phrased; Kimi gap open); coordinator fixed 08/14 memory-law wording |
| L2 gpu | gpu_kernels, triton_kernels, ai_compilers, system_ml (+indexes); moves/gpu.json | consolidate/MERGE_BRIEF.md | done (13 moves, 18b created) | 669 links resolve per agent; probe failures = HEAD; master index + epub owed |
| L2 gpt | llm_from_scratch, gpt_mini; moves/gpt.json | same | done | 0 broken links (195), 16–18 widgets clean, seams read; master index + epub edits owed by coordinator |
| L2 distill | generative_continuous, distillation; moves/distill.json | same | done (Part D = gc 24–28; distill 02 kept → absorbed by RL-for-LLMs 19) | 6 moves dry-run OK; master index + epub owed |
| L2 systems | system_design, data_intensive_systems, data_engineering; moves/systems.json | same | done (8 moves F0–F7; DDIA 00a/00b; SD theory lessons → interview bridges) | 59 files 0 broken links; master index synced (DDIA 37, SD, LLM DE 13) |
| L2 rlapps | rl_applications (new), RL index; moves/rlapps.json | coordinator | done | links resolve |
| L3 serving facts | serving_qa/FACTS_serving.md | prompt | done (55 items) | KV 2.68 GB hand-checked |
| L3 RL facts | rlllm_qa/FACTS_rlllm.md | prompt | done (73 items, 17 corrections) | — |
| L3 serving writers | llm_serving/01–19 (5 groups) | consolidate/RECHAIN_WRITER_BRIEF.md | done | all 19 reviewed: ship after fixes; full verify PASS 19/19 |
| L3 RL writers | rl_for_llms/01–20 (5 groups) | same | done | all 20 reviewed: ship after fixes; full verify PASS 20/20 |
| Reviews | per REVIEW_BRIEF.md | consolidate/REVIEW_BRIEF.md | done (MoE 14, serving 19, RL 20) | MoE full verify PASS 14/14 |
| Finish | apply_moves, banners re-run, master index, epub volumes, QA | coordinator | done 2026-12-06 ~19:50 | see log |

Review protocol (coordinator, per finished unit): read the agent report; run its verifier / dom_probe / link check myself;
spot-read 2+ pages fully; diff moved-vs-source for lost content where content was merged; send fixes back to the same agent
(SendMessage) rather than fixing silently; mark Review column.

## Coordinator log
- Master index: mini-gpt + distillation articles removed; Path 1 / Path 6 order + counts; lesson lists re-synced from track indexes for llm-from-scratch (19), gpu (32), triton (18), system-ml (19), ai-compilers (20), gc (28) via `sync_master_lists.py`. Paths 4–5 (serving, RL split, rl_applications) wait for the writers.
- EPUB: build.py skips `consolidated-stub` pages; volumes: LLM volume = llm_from_scratch + cs336 + moe; RL I = reinforcement_learning (stubs skipped → 00–21) + rl_for_llms; RL II = rl_applications; serving volume = llm_serving + system_ml.
- Moves prepared: llm_serving.json (35: vllm, sglang, gpu 10–17, system_ml 14–15; dup sources vllm/06 → 07, gpu/15 → 11), rl_for_llms.json (33: RL 22–53 + distillation/02). apply_moves NOT run yet.
- Finish still owed: gpu_kernels index drop 10–17 + 09→18 nav; system_ml index/pills after 14–15 retire; RL index + RL 21 footer → rl_for_llms; path 4/5 articles; banners re-run (dup_banners mapping update); linkcheck all; hero counts.
- Serving writers: 01–04, 05–08, 13–16, 17–19 done (verify PASS on coordinator re-run); 09–12 running. Reviews: 01–04 done (ship after fixes; 04§4↔09 prefix-caching dup to resolve after 09); 05–08 running (+ trim 05 dups). Redirects retargeted: gpu/12→serving 05, gpu/13→04, gpu/16→18 (filenames lie about content).
- RL writers: 05–08, 09–12, 13–16 done (verify PASS); 01–04, 17–20 running. Reviews pending (held: swap growing from other sessions' tests).
- 19:22 all serving writers done (01–19 exist). Reviews running: serving 05–08, 09–12 (+ owns 04§4→09 dedup), 13–16, 17–19; RL 01–04, 05–08, 09–12, 13–16. RL 17–20 writer still running. FACTS_rlllm A10 annotated (k2 bias exact 0.0025).
- 19:40 reviews closed: serving 01–08, 13–16; RL 05–16 (all ship after fixes; RL 16 KV-rebuild cost ~80× understated → fixed). Open: serving 09–12 (+04 dedup), 17–19; RL 01–04, 17–20; RL 05 trim.
- 19:35 coordinator finish prep (no agent owns these files): RL classical track = 00–21 (index rewritten, orientation rewritten for 3-track split, pills /21, 21→rl_for_llms 01, text refs to old 54–87 renumbered to RL Applications); gpu_kernels Part II replaced by pointer to llm_serving, 09↔18 nav, pills by index order (24); system_ml 14–15 removed from index/nav, pills (17); master index: Path 4 = llm-serving + k8s-genai (vllm, sglang articles removed), Path 5 = RL classical → rl-for-llms → rl-applications; lists synced. Remaining: reviews → apply_moves (all 8 moves files) → dup_banners remap + path_banners → linkcheck all → hero counts → epub dry-run.
- ~19:45 last reviews closed: serving 09–12 (+04§4 dedup into 09; fused sampler added to 11; Little's law already in 06), RL 01–04, RL 17–20. Coordinator: RL 16 TIS sentence fixed (verl caps π_old/π_rollout outside the clip); serving lessons.json sources aligned with llm_serving.json.
- ~19:50 FINISH: apply_moves APPLIED — 136 moves, 211 links rewritten in 102 files (pre-apply tarball: scratchpad all_lessons_pre_apply.tgz; git HEAD + refs/backup/pre-consolidation-2026-12-06 also hold the old pages). MoE 12/13 link labels retargeted to LLM Serving 15 / RL for LLMs 16, 17, 20. Master lists re-synced (sync_master_lists.py now strips h1 badge spans). dup_banners.py: clusters remapped (gpt_mini/01 → BaG 08, gpu/11+vllm/03 → serving 05, torch.compile cluster dropped, disagg → serving 15), skips stubs, strips banners from pages no longer clustered → 53 banners; path_banners 27. Linkcheck: 1943 files, 25 broken, all pre-existing in sports/finance tracks (targets absent in HEAD), 0 in tech tracks. Hero: 76 tracks · ~1,640 lessons · ~626 h · 8 paths; group counts match. EPUB plan: 43 volumes, every part resolves, no empty part, no page in two volumes, no retired track referenced. NOT done: heavy EPUB rebuild; nothing committed.
- Open low items (not blocking): DeepSeek 56.3% quoted in serving 09 and 10; serving 18 drops a few gpu/16 rows (INT8 W8A16, 2-bit) without reason; serving 05 online-softmax widget dropped; RL 20 could add a MiniMax-M1 pipeline row; RL 19 two paper details not in FACTS; RLOO's KL penalty not in FACTS A5.
