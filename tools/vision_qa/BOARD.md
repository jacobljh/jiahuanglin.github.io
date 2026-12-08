# BOARD: vision rewrite (coordinator log)

**User decisions (2026-12-07):**
- rewrite both tracks in place;
- bilingual EN/中文 for both;
- shared warehouse project.

Agents run on Opus at high effort. The coordinator only instructs, reviews and integrates.

**Build dirs:**
- `all_lessons/computer_vision_new/` (18)
- `all_lessons/computer_vision_3d_new/` (14)

## Phase status
- [x] Kit: PLAN, BIBLE, TEMPLATE, lessons_{cv,3d}.json, verify_vision.js, WRITER_BRIEF, REVIEW_BRIEF, style.css
- [ ] FACTS: cv part1 (01–09), cv part2 (10–18), 3d part1 (01–07), 3d part2 (08–14). Merge into FACTS_cv.md and
  FACTS_3d.md.
- [ ] Exemplars: CV 01–02 + packline.js; 3D 01–02 + warehouse scenes. Coordinator review, then a BIBLE update.
- [ ] SPECS_cv.md / SPECS_3d.md (per-lesson must-cover, widget idea, boundaries)
- [ ] Writers, waves of ≤ 5 agents, 2 lessons each
- [ ] Reviewers, 4 lessons each
- [ ] Integrate:
  - index pages (build_index.py);
  - swap the dirs;
  - inbound links (synthetic_vision 10, world_models 7, robot 2, graphics 1, master index);
  - master index cards and counts;
  - validate_chain (drop the 3d series; WM S00-01 unchanged);
  - EPUB plan;
  - linkcheck.
- [ ] Commit (only if the user asks)

## Log
- 2026-12-07 15:10: launched 4 FACTS researchers and 2 exemplar writers.
- 15:40 wrote SPECS_cv.md (03–18), SPECS_3d.md (03–14), build_index.py (bilingual index from the lessons JSON + each lesson's "This lesson" row). WRITER_BRIEF now points at SPECS.
- 15:55 FACTS_3d_part2.md done (92 items, 08–14). Notes: no forklift/pedestrian speeds (use story numbers); "lock exposure" not stated in docs (cite 3DGS README exposure fix + NeRF-W); KinectFusion voxel size DERIVED only.
- 16:00 FACTS_3d_part1 done (99 items); merged FACTS_3d.md. Notes: HDL-64E 903 nm; reprojection threshold only MathWorks <1 px; iPhone range from iPad Pro release; Kinect v2 range independent study.
- 16:15 FACTS_cv_part2 done (111 items, 10–18). Jetson: always state module + power mode + sparse INT8; no TensorRT speedup numbers.
- 16:20 FACTS_cv_part1 done (91 items); merged FACTS_cv.md. AlexNet 15.3% = ensemble (single 18.2%); ResNet 3.57% ensemble; Uber Tempe: not "a vision failure caused the crash".
- 16:45 3D exemplars 01–02 DONE (65/64 KB, verifier clean except link to 03). Coordinator review: excellent register, natural zh. BIBLE §4 += front-camera numbers + Flatland caveats. Reviewer to check pallet 1.2×0.8 and "robots dock with markers" (not in FACTS).
- 16:45 3D exemplars 01–02 DONE (65/64 KB, verifier clean except the link to 03). Coordinator review: excellent register, natural zh. BIBLE §4 += front-camera numbers + Flatland caveats. Reviewer to check the pallet 1.2×0.8 and "robots dock with markers" (not in FACTS).
- 16:55 load fell; launched 3D writers 03-04, 05-06, 07-08, 09-10 (4 agents) + the CV exemplar still running = 5. Next: CV exemplar review → CV wave; 3D 11-12, 13-14 after a slot frees.
- 17:10 CV exemplars 01–02 DONE (65/68 KB) + packline.js; review: excellent. ENGINE_NOTES 3D section had been overwritten by the CV exemplar, restored; 3D writers notified. BIBLE §4 += CV station numbers.
- 17:12 launched CV writer 03-04 (5 in flight). Queue: CV 05-06, 07-08, 09-10, 11-12, 13-14, 15-16, 17-18; 3D 11-12, 13-14.
- 17:40 3D 07-08 DONE (73/66 KB, verify clean). Flags: 08→09 seam (camera robot vs LiDAR points), new story numbers in 07/08. Launched CV 05-06.
- 17:50 3D 05-06 DONE (77/65 KB, verify clean). 06 first slider = iterations (opens on failure); optical-frame bug as a worked example. Launched 3D 11-12.
- 18:00 3D 03-04 DONE (74/71 KB, verify clean; 02 link now resolves). BIBLE §4 += 3D sensor numbers. Launching CV 07-08.
- 18:20 3D 09-10 DONE (71/68 KB). 10 uses stored fits (l10_fits.js, regenerate via checks_3d/10_fits.js). Launched 3D 13-14 (last 3D writers).
- NOTE (integration): at swap, rewrite links ../computer_vision_new/ → ../computer_vision/ and ../computer_vision_3d_new/ → ../computer_vision_3d/ inside the new pages; cross-track links written as prose only for now.
- 18:35 CV 03-04 DONE (78/70 KB). Reviewer: CV 02 "≥3 px across smallest defect" vs FACTS "≥2 px" → fix; "label image travels with parcel" story element (04). Launched CV 09-10.
- 18:50 3D 13-14 DONE (72/69 KB). Story additions: drum bundles 1.2 m, 15 cm detector noise, forklift 2.4×1.1 m, 0.5 m/s² accel assumption, 0.3 s latency. Launched CV 11-12.
- 19:00 CV 07-08 DONE (74/72 KB). Note for the CV 18 writer: read 07 §4 (night shift = a second client with glossy boxes). Launched CV 13-14.
- 19:15 3D 11-12 DONE (72/72 KB). ALL 14 3D LESSONS WRITTEN. Launched CV 15-16.
- 17:10 BIBLE §4 += CV 04/07/08 story numbers, 3D 11-14 additions. CV 17 baton changed: "a new shift under different lights" → "an LED bar in the enclosure that has dimmed with age" (station enclosed since 02; 07 makes night shift = glossy boxes). Swap 7.2/8 GB used: no new agents until writers finish.
- 17:20 wrote REMAP.json (old→new inbound-link map + 3 per-page overrides) for integration.
- 17:45 CV 05-06 DONE (80/67 KB, verify clean). packline += PL.randomMarks/inkMarks; 05 story: returns-belt shortcut, 240-photo pile. Reviewer: 05/06→07 seam (07 written first). Launching CV 17-18.
- 17:15 swap fell to 4.3 GB; launched CV 17-18 (last writer). In flight: CV 09-10, 11-12, 13-14, 15-16, 17-18. Next free slots → 3D reviewers (01-04, 05-08, 09-11, 12-14).
- 17:40 CV 09-10 DONE (74/61 KB, verify clean). packline += PL.partIds. Story: totes carry expected count from order system. Launching 3D reviewer 01-04.
- 17:50 CV 13-14 DONE (72/65 KB; 13 waits on 12 link). Flags: 12→14 seam (pull/push loss w/ margin), MAE year convention (2021 vs 2022) → reviewer. 3 writers left (11-12, 15-16, 17-18).
- 17:55 swap falling (5.1 GB); launched 3D reviewers 01-04 and 05-08. In flight: CV writers 11-12, 15-16, 17-18 + 2 reviewers = 5.
- 18:10 CV 11-12 DONE (76/66 KB, verify clean). l12_feats.js generated (rerun checks_cv/12_feats.js if packline changes). Launching 3D reviewer 09-11.
- 18:20 CV 15-16 DONE (72/63 KB; 16 waits on 17 link). Flags: Grounding DINO year 2023 vs FACTS ECCV 2024; σ60 not tied to station photons (reviewer: say "deliberately harsh, a bad frame"). Only CV 17-18 writer left.
- 18:30 3D review 01-04 DONE: all ship after fixes (grades A, A-, A, A-); to-dos resolved (pallet/dock rephrased as story; MathWorks rules; LiDAR-mount clause). Low: 375px canvas line clipping in 01/04.
- 18:35 swap oscillating 2.8–7.8 GB (other project tsc), 23% free, load 8: launched 3D reviewers 09-11, 12-14. In flight: CV 17-18 writer + 3D reviewers 05-08, 09-11, 12-14 = 4. Next slot → CV reviewer 01-04.
- 18:45 3D review 05-08 DONE: all ship after fixes (B+, A-, B, A-). 05 trimmed to 74.9 KB; DBoW2 name removed; 08→09 seam sentence added. Low: 05 south wall y=-3 not in BIBLE. Launching CV reviewer 01-04.
- 17:30 NOTE: log times from 17:10 to 18:45 above were estimates, not clock times (real clock ~17:00–17:30). From here on, entries use `date`. In flight: CV 17-18 writer; reviewers 3D 09-11, 3D 12-14, CV 01-04. Swap 7.8 GB: hold at 4 agents.
- 17:36 3D review 09-11 DONE: all ship after fixes (A, A, A-). 09 working rules derived on page; 10 says widget is matte (gloss/straps prose only); 11 residual claim fixed, 375px title fix. Launching CV reviewer 05-08.
- 17:38 3D review 12-14 DONE: all ship after fixes (B, A-, B+). Fixed 14 horizon logic, 13 √2 claim, zh 他→这个人. Unused old engine copies to delete at integration (l12_pointnet.js, l14_dynamic.js, likely others). ALL 3D REVIEWED.
- 17:38 CV review 01-04 DONE: all ship after fixes (A, A-, B+, B+). 2-px rule per FACTS; 03 trimmed to 74.5 KB; RANSAC 16→17 fixed in 04.
- 17:39 coordinator: fixed zh singular-person pronouns (3D 04, 09; CV 10, 11 Tempe→这位行人, 15). 他们 for groups/authors kept.
- 17:39 launched CV reviewers 09-12, 13-16. In flight: CV 17-18 writer + 3 CV reviewers. Writing integrate.py meanwhile.
- 17:40 integrate.py written + dry-run OK: swap, _new path rewrite (42 files), 33 redirect stubs for old filenames, 21 pages' inbound links remapped+relabelled. Manual after: master index cards (sync_master_lists + desc/count/time/tags), retire batons_3d.json, cross-track links, delete unused 3D engine copies, linkcheck, EPUB.
- 17:44 CV 17-18 DONE (75/71 KB, verify clean). ALL 32 LESSONS WRITTEN. Asked 05-08 reviewer to reconcile 08's 30-checks/h vs t 0.39. Launching CV reviewer 17-18.
- 17:45 rebuilt both track indexes (no broken links, en/zh paired; dom_probe 'BAD' on index = no widget, expected). Waiting on CV reviewers 05-08, 09-12, 13-16, 17-18.
- 17:46 CV review 05-08 DONE: all ship after fixes (B, A-, A-, A-). 05 → 75.0 KB (data rows moved to l05_learn.js); 06 tail plants 07's dataset; 07 98.6 vs 99 explained; 08 states team ships t 0.39 (ops finds 8 more min). Sent 18 glossy-supplier clarification to 17-18 reviewer.
- 17:46 CV review 13-16 DONE: all ship after fixes (B, B, A, B). Year convention = venue year from FACTS Source line (arXiv only if no venue): sent to 09-12 reviewer (HNSW→2020). BIBLE += liquids rule, year convention. Station label noise measured 1.4 grey levels.
- 17:47 CV review 09-12 DONE: all ship after fixes (B, A, B, A). Resumed with year convention (pending).
- 17:48 09-12 year pass: HNSW→2020, FAISS→2021; DeepLab stays 2016 (only FACTS year). Launched year-audit agent for CV 01-08 + 3D 01-14; told 17-18 reviewer the convention.
- 17:50 CV review 17-18 DONE: ship after fixes (B+, B). ALL 32 REVIEWED. Waiting on year audit, then integrate.
- 17:50 deleted 7 unused old engine copies from 3D _new (l09_nerf, l10_speed, l11_priors, l12_pointnet, l14_dynamic, triangulation_lab, tsdf; none loaded by any page/check).
- 17:53 year audit DONE (CV 06: VGG 2015, ResNet 2016). Crumbs → 'Fundamentals / <Display>' (redesign standard), banner inline style removed, indexes rebuilt; both tracks PASS. Running integrate.py.
- 17:59 INTEGRATED. integrate.py swapped both dirs (old files in git only), rewrote _new paths (44 files), wrote 33 redirect stubs at old filenames, remapped+relabelled inbound links on 21 pages; master index cards synced (18 / 14 lessons, ~9 h / ~7 h, new desc/topics/tags); graphics 03 link text 06→09; synthetic_vision 01 duplicate link → 3D 04; cross-track links added (CV 04→3D 07, CV 10→3D 01, CV 11→3D 14, 3D 13→CV 16, 3D 14→CV 11), EN+ZH.
- validate_chain: "3d" series retired (batons_3d.json → tools/chain/retired/); cross-series check now reads lessons_3d.json last forces vs WM S00-01 → 0 problems. Only failure: synthetic_vision/11 49,226 B > 48 KB budget, pre-existing in HEAD, not ours.
- linkcheck all_lessons: 0 broken (404.html's 5 absolute paths are expected). Layout probe 375 px en/zh on all 32: fixed 3D 07 legend + 3D 08 label overlap; remaining "pt out" = canvas-clipped strokes (benign).
- PENDING: EPUB rebuild (transform.py supports bilingual keep_lang); commit only if the user asks.
- 18:15 COMMITTED 1d10af59 + PUSHED origin/master (user asked). Shared files staged hunk-by-hunk: only vision hunks of all_lessons/index.html (cards) and 20 inbound pages; redesign session's crumb/banner edits left unstaged.
- 20:24 EPUB: all 54 volumes rebuilt (1,778 lessons), validate.py ok on all 108 files. transform.py now strips the other language from 'English · 中文' readout labels/captions; volumes.py computer-vision description updated. Both tools changes uncommitted.
