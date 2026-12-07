# Writer brief, phase 1: fix the non-tech tracks (2026-12-06)

Repo: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`. You own one cluster of tracks; the list is in your prompt.

Read, in this order:
1. this brief;
2. `tools/nontech_audit/NONTECH_AUDIT_2026-12.md` (§3 errors, §4.5 owners, §5 staleness, and your tracks' rows);
3. your cluster's report in `tools/nontech_audit/reports/`, which gives file-level evidence and sources;
4. each lesson you change, in full, before you change it.

A rollback exists (git HEAD a28c6d8). Still, never delete content without moving it somewhere.

## Scope: do all of these in your tracks
1. **Every error** your report and audit §3 list: wrong facts, cross-track contradictions, safety and health items.
2. **Every stale fact** (audit §5 and your report). First confirm the current fact in a primary or authoritative
   source using web search, then write it with a date, e.g. 「截至 2026 年 12 月」. If you cannot confirm an item, leave
   the old text and list it as unconfirmed in your report. Never write an unconfirmed fact.
3. **Every broken link and wrong lesson-number reference** in your tracks, in hrefs and in prose
   (「第 NN 课」, 「《X》NN」). Check the target's real file and title.
4. **Widget bugs.**
   - Replace `Math.random` with a seeded LCG (`seed=(seed*1103515245+12345)&0x7fffffff`), and remove `Date` from widget
     logic.
   - Fix init-order and no-draw bugs.
   - Give the first range slider of every widget an `id`, so the EPUB builder can sweep it.
   - Make sure the widget draws to its `<canvas>`.
   - Make the widget teach what its lesson claims.
5. **In-track structure** your report recommends: reorders, merging two lessons of one track, moving a section,
   fixing a double finale, restating a track's engine in 00 and its finale.
   - To reorder or rename a lesson, copy it to its new filename (keep the slug), fix nav, pills and in-text references
     across your tracks, and record `{"from","to","why"}` in `tools/consolidate/moves/nt_<cluster>.json`.
   - Leave the old file in place. The coordinator runs `tools/consolidate/apply_moves.py`, which turns old paths into
     redirect stubs and rewrites inbound links site-wide.
   - Update each track index: counts, part blurbs, lesson list.
6. **Concept owners (audit §4.5).** Where your track re-teaches a concept another lesson owns:
   - if the owner fully covers it, cut your copy to a short recap and a link to the owner;
   - otherwise add only the link.

   Where your track *is* the owner, make sure the lesson can stand as the reference.
7. **Targeted new lessons** named for your tracks in audit §3 and §6, and in your report. Examples: the drinks lesson
   on how the body handles ethanol, regimes 11b, the hockey goalie pull. Build each to the house skeleton of its track:
   - the 「线性位置」 callout (Forced by / New idea / Forces next) where the track uses one;
   - one deterministic widget;
   - sources, and a footer nav.

   Insert it in the chain (nav and pills), update the index, and re-seam its neighbours.
8. **Pronoun-neutral sweep of your tracks.** Rewrite generic 「他」 for unspecified people as 「他们」, 「对方」, 「这个人」,
   or restructure the sentence. Keep 他/她 for named people. Read every change in context; never replace blindly.
9. **Owner-side cross-links** your report lists, e.g. world_regions → regimes, law → economics.

**Not yours (later phases, do not start):**
- the finance 5→1 merge;
- the shared sports spine track;
- new whole tracks (biology, physics, religion);
- full re-chains of criminal_psychology and computational_mind (but do fix their errors);
- the music audio overhaul of lessons 07–12;
- self-check questions.

## Language and house rules
- Pages are written in Chinese with the track's own voice; keep it.
- No LaTeX.
- No TODO, FACTS or BIBLE words in pages.
- Pronoun-neutral prose.
- Deterministic widgets.
- **Kit tracks:** these have a kit in `tools/<x>_qa/` (energy, regimes, world_regions, law, economics, psychology,
  beverages, cooking). Follow the kit's BIBLE, and add each newly confirmed fact to its FACTS file under
  `## Addenda (fix pass 2026-12)` with the URL and a short quote.
- **Other tracks:** cite new facts in the lesson's sources section.

## Ownership
- Edit only files in your tracks, plus your own moves file and your own scratch folder:
  `/private/tmp/claude-501/s/393037397943/scratchpad/<cluster>/`, which other writers do not touch.
- The coordinator alone edits: `all_lessons/index.html` (the master index), `tools/epub/`, every track not in your
  list, and the apply_moves runs.
- If a fix needs a file you do not own, put it in your report as `NEEDS <file>: <edit>`.

## Checks
All of these are light, except the kit verifiers.
- Run `node tools/chain/dom_probe.js <page> [...]` on every page you changed or created. Remaining "BAD" lines must be
  explained.
- Run a relative-link check on every page you changed: every href and src must resolve. A short python script in your
  scratch folder is fine.
- Run the kit verifier (e.g. `node tools/world_qa/verify.js`) through the lock:
  `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh node tools/<kit>/verify.js`, once at the end. If it waits more
  than 20 minutes, cancel it and say so.
- Read each structurally changed lesson top to bottom once.

**Machine rule** (this Mac has 16 GB): run every heavy check through
`bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command> [args...]`, one heavy command per call. Never run it
in the background or in parallel to get around the lock.

Do not commit, start servers or browser tabs, or spawn sub-agents.

## Report (your final message, at most 60 lines)
- Per track:
  - items done (one line each);
  - items skipped, with the reason;
  - facts you could not confirm.
- Files created and moved, and the moves file path.
- `NEEDS` lines for the coordinator.
- Check results: dom_probe, link check, kit verifier.
