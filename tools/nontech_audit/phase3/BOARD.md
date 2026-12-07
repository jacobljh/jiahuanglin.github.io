# Phase 3 board (started 2026-12-07)

Scope (audit §6, §4.6, BOARD phase 3): new tracks biology, physics, religion; re-chain criminal_psychology and
computational_mind; split math Part II into ml_math. Rollback point: b88ce65 (HEAD at start).

Recipe: architect per track (research → FACTS, kit, BIBLE, 2 exemplars; stops) → coordinator review → writers
(disjoint groups) → reviewers (disjoint ranges) → coordinator integration (master index paths, banners, EPUB plan,
moves for re-chain swaps + math split, linkcheck, sibling lists in other kits).

| Unit | Kit / folder | Brief | Status |
|---|---|---|---|
| bio architect | tools/bio_qa, all_lessons/biology | ARCHITECT_BRIEF §8.1 | running |
| phys architect | tools/phys_qa, all_lessons/physics | §8.2 | running |
| rel architect | tools/rel_qa, all_lessons/religion | §8.3 | running |
| crim architect | tools/crim_qa, all_lessons/criminal_psychology_next | §8.4 | running |
| cm architect | tools/cm_qa, all_lessons/computational_mind_next | §8.5 | running |
| math split | all_lessons/ml_math, math/lessons | MATH_SPLIT_BRIEF.md | running |

## Log
| dark theme (side request) | assets/theme.{css,js}, tools/theme/inject.py | tools/theme/BRIEF.md | running; full injection waits for coordinator (after math split + new tracks) |

- 00:45 launched 5 architects + math split + dark-theme agent. Swap ~9 GB and falling, load ~6.
- 01:00 math split done (agent); applied moves nt_ml_math.json (25 stubs, 25 master links); master index: ml-math card at head of Path 1 (74 tracks), math card rewritten 21 lessons; EPUB math volume = math + ml_math. Backup scratchpad/master_pre_mlmath.html
- 01:20 dark theme committed + pushed 80514759 (theme-only commit: index = HEAD + tags via scratchpad/stage_theme.py; math split left unstaged). theme.js: pages whose scripts read CSS vars keep canvases uninverted; live toggle dispatches resize. OWED: python3 tools/theme/inject.py --paths all_lessons/{biology,physics,religion} + swapped crim/cm after they land.
- 01:35 physics architect done (19 lessons, exemplars 00/04, REPORT saved by coordinator). Decisions: keep 19; physics 11 owns statistical entropy (chem 08 trim at integration); physics heads path B. Launched 6 physics writers W1 01–03, W2 05–07, W3 08–10, W4 11–14, W5 15–17, W6 18.
- 01:45 cm architect done (13 lessons; REPORT saved by coordinator). Accepted 13; swap after review; dropped ml_math pending. Launching cm writers A 01–03, B 05–06, C 07–09, D 10–12.
- 01:50 bio architect done (21 lessons; REPORT saved). Accepted 21, no 3rd research pass. Launching cm writers A–D and bio writers G1–G6.
- 02:00 crim architect done (20 lessons; REPORT saved). Approved order/先读/accent. Crim writers G1–G3 launched now; G4–G6 as slots free (≤20 concurrent).
- cm writers all done (00–12 in staging). Physics 01–10,15–18 written; W4 11–14 running. Reviewers: phys R1 00–04, R2 05–07, R3 08–10, R5 15–17 running; cm R1–R3 launching.
- rel architect done (19; REPORT saved; decisions recorded). bio G2, G5 done.
- physics all 19 written. phys R4 (11–14) launching; R6 (18) after R1–R5 finish.

## 2026-12-07 — physics R2 (05–07) + R5 (15–17) done, bio G6 (17–20) written
- phys R2: 05 Newton brachistochrone hedged 据说; 06 Noether 3rd example; 07 build-up derivation written out. Coordinator
  call: 06 pulsar 16 km radius from 716 Hz × ~70,000 km/s — possibly circular (Wikipedia's 24% c may assume a radius) → CUT.
- phys R5: 15 bad 「见第 14 课」 Hertz xref removed; 17 Shockley–Queisser attribution fixed (1961 = 30% @1.1 eV; 33% modern);
  glass/copper ratio 10¹⁹–10²³. Kept textbook facts w/o FACTS entry (Si/P/B valence, diamond sparkle, lattice scattering).
- bio G6 flags in WRITER_FLAGS (17–20). Bio 20 links 《计算心智》00 by current path → recheck after cm swap.
- phys R3 (08–10) done: 09 Torricelli "最有名的一次" (Berti earlier), toy-model-beats-vacuum note fixed; 10 "独立" removed.
  Kept: ear-pain general knowledge, Perrin 此后几年.
- cm R3 (07–09) done: 07 setup matched FACTS (flat surface, 8 directions); 08 Lillicrap "first" removed, replay badged B;
  09 他心 title restored, Othello probe non-linear→Nanda linear. Calls: keep 一百多倍 (correct arithmetic); Frank 2023/BabyLM
  stay .cite-def (data estimates, not brain findings).
- phys R1 (00–04) done: 03 drag integrator → semi-implicit (NaN at extreme settings fixed; quoted numbers unchanged);
  01 3 m/s = 慢跑; 04 symmetry wording. Calls: keep constants→unit column (now derived on page); 「古老的直觉」 w/o Aristotle OK.
- cm R2 (04–06) done: 04 off-by-one γ⁴/γ⁵ fixed (reward 6 cells ahead); 05 Wald 1950 removed (COULD NOT VERIFY),
  widget params 示意. Calls: Trommershäuser 2005/2008 under trommershauser-2003 key OK (rationale cites them); Gold&Shadlen
  .cite-def OK; sunburst maze unbadged OK (illustration); FACTS_decision latent-learning pointer annotated → psych 12.
- cm R1 (00–03) done: 00 width-40 explanation corrected (mass outside 0–100); 01 untrue psych-03 hollow-mask xref fixed,
  preset instructions fixed; 02 rat vs human energy split. Call: keep 2-sentence energy recap in 02 (linked, badged).
- cm R4 (10–12) done: 10 ρ/β equivalence condition added; 12 self-check fixed points corrected. CM fully reviewed.
- phys R4 (11–14) done: 11 statistical definition derived in full, ΔS = Q/T bridge; 13 R 0.053 Ω. Calls: keep Ørsted
  myth as a debunk (misconception list); FACTS 13 「10¹⁹ 倍以上」 wrong at low end → lesson uses computed figure.
  INTEGRATION: energy 01 「熵的严格定义留给化学课」 → point to physics 11; chemistry 08 + cosmos 14 link physics 11.
- CM SWAPPED 2026-12-07: _next copied into computational_mind/lessons, moves cm_rechain.json applied (13 links, 6 files),
  7 stubs; verify --live 13 files 0 errors (verify now skips consolidated stubs). TODO: psych inbound anchor texts, master card.
- crim G1 (01–03), G2 (04–06) done; flags + rulings in tools/crim_qa/briefs/WRITER_FLAGS.md.
- bio R2 (06–10) done: 08 heritability definition confirmed careful (+ G/E as deviations, PKU figure cut); 09 unsourced
  details cut. Calls: keep pesticide-resistance common knowledge (06), Nₑ < census argued from definition (10), G×E 0.63 示意.
- Launched rel G3 (08–10), rel G4 (11–14), phys R6 (18), crim R1 (00–05).
- bio R1 (00–05) done. Calls: keep bridge sentences (non-coding DNA as switch sites; 存款 = sugar/fat; vitalism line) and
  correct given names in source notes. Coordinator added bio 01 → physics 11, bio 02 → physics 10 (random walk).

## 2026-12-07 — user: "skip the review and start commit and push" → COMMITTED + PUSHED 453b87b
- Reviewers stopped (bio 11–16 partly reviewed, phys 18 unreviewed, crim reviews barely started). Rulings applied by
  hand: Wolfgang 6% removed (crim 05/06); Mayfield name KEPT (case name in the OIG report title; FACTS wording).
- Committed: physics (19), biology (21), crim swap (20, crim_rechain.json), cm swap (13, cm_rechain.json), ml_math split,
  master cards/paths (B: physics first; C renamed 生命与心智, biology first), banners, EPUB volumes physics + life,
  theme tags, anchor-text fixer, verifier stub-skip + new siblings.
- NOT committed: all_lessons/religion (writers G3 08–10, G4 11–14, G5 15–18 still running; 00–07 on disk), tools/rel_qa,
  the two *_next staging folders (redundant now), dist/.
- Religion still owes: finish writing → (review?) → master card in 通识 D after history, PATHS, banners, EPUB, theme
  inject, inbound links (anthropology/history/philosophy), commit.

## 2026-12-07 — user: "let's commit and push" (religion) → all 19 religion lessons written (no review pass)
- Wired: track index rebuilt (build_index), master card in 通识 D after history, PATHS, banners, EPUB volume (人类与文明 #3),
  theme tags, inbound links from anthropology 10 + history 09. verify 0 errors (2 warnings = 「正信」 inside the verbatim
  08-09 baton); linkcheck 0 broken site-wide. Writer flags for a later review in tools/rel_qa/briefs/WRITER_FLAGS.md.
