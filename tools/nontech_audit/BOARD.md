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
