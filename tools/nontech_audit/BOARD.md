# Coordination board: non-tech fix pass (2026-12-06)

The user asked to "fix all". Rollback point: commit a28c6d8 (HEAD before this pass).

**Phases**
1. Cluster writers: errors, staleness, links, widgets, in-track structure, owner links, pronoun sweep, targeted new
   lessons, politics re-chain, orphan retirement.
2. Finance 5→1 merge, shared sports spine, music 07–12 audio overhaul, self-check sweep.
3. New tracks: biology, physics, religion. Re-chain criminal_psychology and computational_mind.

**Rules**
- One owner per file set.
- The coordinator alone edits: the master index, `tools/epub/`, the apply_moves runs, the banner scripts, and
  cross-cluster link text.
- Machine rule in every brief: run heavy checks through
  `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh`, one per call.

| Unit | Owner files | Brief | Status | Review |
|---|---|---|---|---|
| science | math, cosmos, chemistry, energy (+energy_qa), geography | FIX_BRIEF.md | done | spot-checked |
| humanities | history, anthropology, philosophy, liu_zhongjing, antifragile; orphan folds; moves nt_humanities | same | done | spot-checked |
| society | politics, regimes, law, world_regions (+kits) | same | done | spot-checked |
| mind | psychology(+_play), computational_mind, criminal_psychology, reconnaissance, training (+psy_qa) | same | done | spot-checked |
| money-A | markets, trader (no reorders) | same | done | spot-checked |
| money-B | financials, investing, valuation, economics (+econ_qa, validator) (no reorders) | same | done | spot-checked |
| living | film, cooking(+_play), drinks, beverages, travel (+kits); small music fixes | same | done | spot-checked |
| team sports | soccer, basketball, baseball, american_football, hockey | same | done | spot-checked |
| individual sports | tennis, golf, f1, snowboard + all 8 sports `_play` | same | done | spot-checked |

## Coordinator log
- **20:30 master index:**
  - The 通识 group is split into paths A–G (reason, matter, mind, civ, society, money, craft), and sports became path
    H (`tools/consolidate/split_tongshi.py`, idempotent).
  - Old anchors are kept as spans.
  - Path chips got a second row.
  - The index now reads 16 reading paths.
  - `path_banners.py` writes Chinese banners on Chinese paths; 67 banners.
- **20:35 epub:**
  - The humankind volume is now anthropology only.
  - The civilization volume is now history only (world_history removed), and retitled.
- **Owed after the writers finish:**
  - apply_moves over all `nt_*.json` files;
  - re-run path_banners and dup_banners;
  - fix the 《人类简史》/《世界文明史》 link text in other clusters' files;
  - site link check;
  - re-sync the master lists (counts) for every changed track;
  - EPUB plan check;
  - review the writers' reports.
- **Phase 1 closed (21:45):** all 9 writers done and spot-checked.
  - **Moves:** apply_moves ran over the `nt_*.json` files: 228 moves, 64 links rewritten.
  - **Master lists:** re-synced all 40 non-tech cards. `sync_master_lists.py` now takes `--extra <play index>`
    with part labels, which restored the `_play` parts on 10 cards.
  - **Card text:** fixed stale counts and part ranges in 13 card descriptions. Hero reads ~1,650 lessons.
  - **Banners:** path_banners (67) and dup_banners (53) re-run.
  - **Link check:** 2010 files, 0 broken.
  - **Kit verifiers:** all 0 errors and 0 warnings.
    - cooking 40, cooking_play 26, beverages 23, econ 25, energy 18, world 27, regimes 18, law 22, psy --final 28.
    - econ 18b was reviewed by the coordinator; its FRED figures were checked.
  - **EPUB plan:** 48 volumes, 1696 lessons, no empty parts, no duplicates, every lesson folder covered.
    - New volumes: economics, regimes, law and world-regions (series 社会如何运转, with politics), and
      robot-model-training.
    - Energy joined the natural-sciences volume; psychology_play joined the mind volume.
  - **Not rebuilt:** the EPUBs themselves (heavy).
- **Left from phase 1 (optional):**
  - an EPUB capture fallback for widgets with no slider or no canvas;
  - philosophy 14/15 back-links to politics 03/08;
  - writer-skipped items that need facts (travel visa and rail; Hormuz flow status).
- **Next:** phase 2 (finance 5→1, sports spine, music 07–12 audio, self-checks), then phase 3.

## Phase 2 (started 2026-12-06 evening; phase 1 committed as 52c2913)

**Wave A** — finance merge, sports spine, music 07–12:

| Unit | Owner files | Brief | Status |
|---|---|---|---|
| fin-1 | finance 00–09 + finance/lessons/index.html | tools/fin_qa/BRIEF.md | done |
| fin-2 | finance 10–21 | same | done |
| fin-3 | finance 22–36 | same | done |
| fin-4 | finance 37–50 | same | done (review running) |
| fin-5 | finance 51–64 | same | done |
| fin-6 | finance 65–77 | same | done (21 errs = links to unwritten lessons) |
| fin-7 | finance 78–84, A1–A6 | same | done (review running) |
| spine | all_lessons/sports_logic/ | tools/nontech_audit/SPINE_BRIEF.md | done (00–08 + index; map in SPINE_REPORT.md) |
| music-A | music 07–09 + shared engine | tools/music/BRIEF_07_12.md | done (16 samples; swing-end fix in musickit.js, 57 pieces + 90 oracles pass) |
| music-B | music 10–12 | same | done (19 samples, 57 pieces verify) |

**Wave B** (after wave A):
- sports trim (brief: SPORTS_TRIM_BRIEF.md; map: SPINE_REPORT.md), started 22:20, four writers:

| Unit | Tracks | Status |
|---|---|---|
| team-A | soccer, hockey + their play tracks | done (55 self-checks; hockey 16 widget removed) |
| team-B | basketball, baseball, american_football + their play tracks | done (72 self-checks; no widgets removed) |
| ind-A | tennis, golf + their play tracks | done (47 self-checks; 4 widgets removed: tennis 15, golf 14, tennis_play 00, golf_play 00) |
| ind-B | f1, f1_play, snowboard | done (39 self-checks; f1 00/11/12/13/15 trimmed; 15 widget removed) |

- self-check sweep over every other non-tech track;
- a sweeps writer: the errata guard, recovering the lzj kit, a lesson-number linter.

**Coordinator after wave A:**
- reconcile the finance seams;
- copy `tools/fin_qa/moves_pending.json` into `tools/consolidate/moves/` and run apply_moves;
- a prose sweep of 《估值的逻辑》…第 NN 课 references in other tracks;
- master index: path F becomes one card; add a sports_logic card;
- EPUB: finance as three volumes by `only` regex, plus sports_logic;
- a review pass.

**Self-check sweep** (started with wave A, because the files do not overlap):

| Unit | Tracks | Brief | Status |
|---|---|---|---|
| S1 | math, psychology_play | SELFCHECK_BRIEF.md | done (54) |
| S2 | cosmos, chemistry, geography, energy | same | done (64; FOUND fixed by coordinator) |
| S3 | psychology, reconnaissance, training | same | done (64) |
| S4 | anthropology, history, philosophy | same | done (53) |
| S5 | antifragile, liu_zhongjing, politics, regimes | same | done (67) |
| S6 | economics, law | same | done (47) |
| S7 | world_regions, travel, music 00–06 | same | done (54) |
| S8 | cooking, cooking_play | same | done (66) |
| S9 | beverages, drinks, film | same | done (66) |

Not in the sweep:
- finance, music 07–12 and sports_logic: their writers add self-checks;
- the 9 sports tracks and their play tracks: the trim writers, in wave B;
- criminal_psychology and computational_mind: they get self-checks in their phase-3 re-chain.

**Coordinator:** `tools/epub/transform.py` gained `open_details()`, which flattens `<details>`/`<summary>` into plain
blocks so e-readers show both the questions and the answers. `epub.css` gained `div.details`.

**Finance review** (tools/fin_qa/REVIEW_BRIEF.md): reviewers for 00–09, 10–21, 22–36, 51–64 and 65–77 are running.
37–50 and 78–A6 get reviewers when their writers finish.

**FOUND fixer:** the math part II, cosmos and travel items in FOUND.md. Done. The coordinator also renumbered the stale `<title>` tags of cosmos 04–15.
- finance review 10–21: done. Fixed 14 issues, including a broken widget in lesson 11 and a misconception in lesson 12 that contradicted the lesson. All 12 lessons are marked reviewed:v1.
- finance review 00–09: done. Fixed a stray </div> in 00, wrong part references, two widget-vs-prose number mismatches, and jargon in 05/06/09. FRED, Fridson and CRS facts verified.
- finance review 65–77: done. Fixed: 70 arithmetic (70% win rate was claimed to lose), over-hedging called a "pure loss", a 68 widget that could not reach delta-neutral, 66/67/68 re-teaching cut to recaps, the Lynch quote. McLean & Pontiff figures confirmed and added to 74.
- finance review 22–36: done. Settled Graham, Buffett, Lynch/PEG, Black–Scholes, Nareit FFO and REIT 90% citations; cut repetition in 25 and 31; fixed stale references. 34 has a click-only widget.
- finance review 37–50: done. Fixed a broken paragraph in 37, the GME margin facts, a 10^11 vs 10^12 error, the 47 self-check, and the 48 passive-investing claim (now hedged). Verified the 45 ETF facts. NEEDS: master psychology card title.
- finance review 51–64: done. Re-tuned the 52 and 59 widgets to match their prose, fixed the passive-inflow misconception in 54 and 61, raw JS leaking into 62, and psychology lesson pointers. The check.py cross-track case is already skipped by its 》 guard.
- music-A: swing-end fix done (each event records `endNotated`, so swung notes end where the next starts). Lesson 11 keeps its triplet blues, which still verifies.
- wave B sports trim: four writers started. apply_moves waits until they finish, because it rewrites links in every page.
- finance review 78–A6: done. All 91 lessons are now reviewed:v1; check.py --all shows 0 errors and 9 warnings, each a named-person 他. A3's perps/spot figure was corrected to 3–4×, A2's CFTC rule to five categories, and 84's economics-18 link title fixed.
- coordinator, integration (sports-independent part):
  - master index: the five finance cards were replaced by one 《金融的逻辑》 card (91 lessons); a 《运动的逻辑》 card heads path H; split_tongshi PATHS money is now ['finance'] and sports starts with 'sports-logic'; the sports blurb was rewritten for nine sports plus the spine; hero totals are 73 tracks, ~1,640 lessons, ~627h. Backup: scratchpad/master_pre_finance.html.
  - EPUB: three finance volumes (finance-1-value 00–36, finance-2-price 37–64, finance-3-survival 65–84+A), split by `only` regex (37+28+26 = 91); a new sports-logic volume heads series 竞技的逻辑; 49 volumes; README updated.
  - prose sweep: 30 old-track lesson references in economics, energy and law were rewritten to 《金融的逻辑》第 NN 课《…》, with duplicate links collapsed; antifragile, cooking, reconnaissance and the track-level links were fixed by hand; spine 06 now links finance 53.
  - `tools/consolidate/moves/fin_merge.json` is staged; the dry run gives 348 moves and 77 link rewrites. NOT applied yet: the sports trim writers are editing pages that link old finance lessons.
- pending after trim: apply_moves (snapshot first), the prose sweep over the 9 sports tracks (sweep script at scratchpad/finsweep/sweep.py), path_banners, linkcheck, kit verifiers.
- ind-B: done. The coordinator fixed its two FOUND items: f1 14 now gives 11 teams and 22 drivers for 2026, and f1 13 links its 「NFL/NHL 硬帽」 to spine 07. F1 15 no longer has a widget, so the e-book has no image to capture there; that needs no change.
- team-A: done. The coordinator fixed hockey 00 (00 → 15 is now 00 → 16; there was no 「后面 15 课」) and cut the hockey 11 「期望值革命的四个版本」 callout to the hockey cell plus a link to spine 03. Left as they are: hockey 14 互补>叠加 and hockey 15 §三, which overlap spine 07 only partly; and soccer 11 §六, which uses 「我」 as the author's voice.
- ind-A: done; it also trimmed golf 07 §四, 11 §七 and 12 §三. The coordinator fixed its four FOUND items: a div closer in golf 06 (</p> → </div>); an extra </div> in golf 00; tennis_play 03 「手臂那截几乎不变 / 增量全在大肌肉链」 rewritten to match spine 08, with a link; tennis_play 05 misconception now 「上臂内旋与前臂旋前」.
- team-B: done. The coordinator fixed its FOUND items: the baseball 14 typo; unmatched </p> in american_football_play 01–05 and baseball_play 03/05; spine 07's dated box now has id="dated-box", and the three 「第四节的日期框」 links point to it.
- **Integration done (2026-12-06 late):**
  - snapshot at scratchpad/pre_finmoves.tgz;
  - apply_moves: 348 moves, 62 links rewritten in 37 files; the five old finance tracks (120 pages) are redirect stubs;
  - prose sweep in the sports tracks: 4 lesson references remapped, and 51 track-level 《市场的逻辑》 mentions renamed 《金融的逻辑》. No old track name remains outside the finance index's merge note.
  - the econ/energy/law lessons.json siblings now list 金融的逻辑 in place of the five old tracks; cooking verify.js SIBS gained 金融的逻辑;
  - path_banners: 64; linkcheck: 2112 files, 0 broken;
  - verifiers: econ, energy, law and cooking report 0 errors; fin check reports 0 errors (9 named-person 他 warnings); 222 sports lessons have a self-check.
- **Left in phase 2:** rebuild the EPUBs (49 volumes; heavy, through the lock); optionally rewrite the music 11 blues with swing now that the engine supports it. Nothing is committed.
