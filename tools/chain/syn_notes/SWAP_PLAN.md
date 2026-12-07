# SWAP PLAN — synthetic_vision_new → synthetic_vision (lead's checklist; nothing here is done until marked)

Old series (7 lessons, git-tracked, recoverable): 01_data_generating_process, 02_sim_ready_scenes_scenarios, 03_sensor_measurement_models, 04_labels_sync_provenance_qa, 05_blender_image_model_pipeline, 06_sim2real_hybrid_training, 07_world_model_trajectories_evaluation, index.html, style.css.
New series: 12 lessons (slugs in tools/chain/batons_syn.json), engines/data files next to the pages.

## Order of operations
1. All twelve lessons exist; each `validate_chain.py --series syn --only N --widgets --oracles` OK; lead review (REVIEW.md) done; `<!-- reviewed:v1 -->` added.
2. `python3 tools/chain/gen_index.py --series syn` → index.html of synthetic_vision_new; revise its hand-written text (read time, claims); `qa_layout.py --series syn --index`.
3. Full pass: `python3 tools/chain/validate_chain.py --series syn --widgets --oracles --final --engines`.
4. Swap: `git mv`-free — move the old dir aside only as a recoverable copy: `mv all_lessons/synthetic_vision /tmp/...` is NOT needed (git has it); do `rm -r all_lessons/synthetic_vision/*` of the 7 old pages + index.html (keep style.css only if the new dir has its own), then `mv` new files in; remove `synthetic_vision_new`. Re-run the validator with `--series syn` pointing at the final dir (the oracles accept either dir name).
5. `python3 tools/chain/syn_notes/apply_master_index.py --apply` (series card, hero count).
6. Remap inbound links (below). 7. tools/epub/volumes.py `_p("synthetic_vision", …)`. 8. memory + STATUS update. 9. No commit unless the user asks; never `git add -A`.

## Inbound links to the OLD lessons (found 2026-10-06) and where they go
| file | old target / wording | new |
|---|---|---|
| world_models/16_evaluation_failures_capstone.html (companion reads) | `synthetic_vision/07_world_model_trajectories_evaluation.html` "Synthetic Vision · 07 World-model trajectories and evaluation (the closed-loop harness)" | `11_what_braking_changes.html` "Synthetic Vision · 11 What braking changes (the closed-loop harness)" |
| world_models/30_training_side_eval.html | "synthetic_vision/07 owns the closed-loop evaluation harness in full" | `11_what_braking_changes.html` ("synthetic_vision/11") |
| world_models/27_data_mixture.html (×3: §1 "how much sim can I get away with", §4 held-out real set + "label-preservation gate", footer Q&A) | `synthetic_vision/06_sim2real_hybrid_training.html` | `10_a_little_reality.html` (what a few real frames are worth, and the held-out real set) — REWRITE the "label-preservation gate" clause to what L9/L10 actually say (read them first) |
| world_models/02_partial_observability_beliefs.html; computer_vision_3d/12_networks_for_3d.html (companion reads) | `synthetic_vision/03_sensor_measurement_models.html` "03 Sensor measurement models" | `03_the_camera_is_a_measurement.html` "03 The camera is a measurement" |
| robot_model_training/11_simulation_gap.html (companion reads) | `synthetic_vision/06_sim2real_hybrid_training.html` "06 Sim-to-real and hybrid training (the same gap for rendered images)" | `02_where_the_gap_lives.html` "02 Where the gap lives" |
| world_models/17_two_seats_one_tuple.html (tally rows) | "synthetic_vision/01–06", "synthetic_vision/07" | "synthetic_vision/01–10", "synthetic_vision/11–12" (check the row labels still match) |
| world_models/index.html ~line 374 | "the closed-loop evaluation harness (07)" | "(11)" |
| world_models/29_distillation_realtime.html | link to `synthetic_vision/index.html` "generates trajectories in batch with no deadline" | keep the link; check the wording against what the series now is (it still generates frames and episodes in batch) |
| computer_graphics/index.html (en + zh), computer_vision/index.html (en + zh), computer_vision/07_training_cv_models.html (en + zh), computer_vision_3d/index.html, robot_model_training/index.html | links to `synthetic_vision/index.html` with descriptions of the OLD series ("calibrated sensor trajectories, synchronized truth, and sim-to-real evidence", "controlled, synchronized training trajectories from a 3D engine", "engine-to-dataset loop", "where the training scenes come from", "the simulated data that lesson 11 asks for") | keep the links, re-word the descriptions to the new series (what a model learns from pictures a program drew, and how to tell whether it learned the street or only the program); keep the zh lines in step |
| all_lessons/index.html | series card (7 rows) + hero count | `apply_master_index.py --apply` |
| tools/epub/volumes.py | `_p("synthetic_vision", "Synthetic Vision Data")` names the track only; lessons are auto-discovered (`*.html` minus index.html, numeric order; sibling *.css/*.js are copied per lesson) | NO change needed; an e-book rebuild is optional and not run |
| tools/chain/rob_dat_notes/linkcheck.py | lists `synthetic_vision/07_…` | historical; leave |

Also grep (after the swap) for the old slugs anywhere, for "Synthetic Vision" in RL 56/57/58/75 and other index pages: `python3 - <<EOF` over all_lessons/**/*.html for `synthetic_vision/0[1-7]_` and the old titles.
Run `python3 tools/chain/rob_dat_notes/linkcheck.py`-style link check on every touched file (relative hrefs resolve).

## UPDATE (lead, 2026-10-06 evening): the remap is scripted
`python3 tools/chain/syn_notes/remap_inbound.py` (dry run: 21 exact replacements in 15 pages, all found once) and `--apply` at swap time. It also covers pages not in the table above: computer_vision_3d/02, 04, 11, 12 (the old lesson 03 was LiDAR/ToF: those companion links are DROPPED, the new 03 is the camera only; 11 retargets to the new 01), computer_graphics/index (en + zh), computer_vision/index (en + zh), computer_vision/07 (en + zh). `apply_master_index.py` now sets "~7 h" (12 lessons x ~35 min, 62k words). Order at swap: validate --final -> swap dirs -> `apply_master_index.py --apply` -> `remap_inbound.py --apply` -> link check (every relative href in the touched files resolves) -> re-run the validator on the final dir.
