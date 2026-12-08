# Finale writer brief: 《品味的逻辑》 lesson 14 (2026-12-07)

Repo root: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`. You write **one file**:
`all_lessons/taste/lessons/14_finale.html`, the finale of a 15-lesson Chinese forced-chain track (00–14). Lessons 00–13
are written and reviewed. No Skill applies; ignore skill reminders. Your first action is a Read.

## House rules (strict)

- **Machine rule (this Mac has 16 GB of RAM):** heavy checks only through
  `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command>`, one heavy command per call, never in the background,
  never with `&`, never in parallel. `node tools/taste_qa/verify.js <one file>` and `node` prototype scripts are light and
  need no lock.
- No http.server, no browser, no spawning agents, no git commits. Edit only `14_finale.html` and your own script
  `tools/taste_qa/proto/w14_final.js`. If something in 00–13 looks wrong, **report it; do not edit it**.
- Pronoun-neutral prose (verify errors on 他/她/他们/她们 for a person). No brands, no shopping advice, no encouragement to
  drink; prefer non-alcoholic examples (tea, coffee, music, pictures).
- No snobbery and no relativism; a preference (喜欢) is never called wrong. Describe, don't prescribe.
- **No new studies.** A badge only when re-citing a study already graded in 01–13, with the same grade and that lesson's
  wording.
- You cannot write report files. Put your report in your final reply.

## Read first, in this order

1. `tools/taste_qa/briefs/BIBLE.md` in full: §0 rules, §1 engine (verbatim) and the four questions, the §2 chain, §5
   lesson 14 spec (content, 反直觉, widget W14, checked numbers), §6 dedup, §7 sibling titles.
2. `tools/taste_qa/briefs/WRITER.md` (the house skeleton and markup) and `tools/taste_qa/briefs/REVIEW.md`.
3. `tools/taste_qa/briefs/WRITER_FLAGS.md` in full. **It overrides BIBLE wherever they differ**, especially every line
   marked `FINALE WRITER:`. The review changed numbers and terms; BIBLE §0.B10 and §5 still show some old ones.
4. The two exemplars for markup and voice: `all_lessons/taste/lessons/00_orientation.html` and `02_blind_test.html`.
   Copy 13's header and footer, and its step pill (N+1 = 15 / 15).
5. Every lesson 01–13: read at least its 本课路线, 回到主线, 一句话带走, 逼出下一课 and 模型的边界, so the look-back
   line for each lesson uses **its current wording and numbers**. Your recap of a lesson must not say more than the
   lesson says.
6. `tools/taste_qa/proto/spec_check_c.js` (the W14 check) and `tools/taste_qa/proto/w13.js` (a widget script's shape).

## What 14 must do (BIBLE §5, with the review's changes)

1. **The engine, verbatim** (BIBLE §1), then a look-back: one line per lesson 01–13 through its layer (能分辨 / 喜欢 /
   好), its factor (分辨 / 看对地方) or its impostor (价格、牌子、圈子). Group them by the four throughlines.
2. **The four questions** (BIBLE §1), each with the lessons it comes from.
3. **One fictional review sentence taken apart** with W14: 「这杯乙比甲好多了」 (use tea or coffee).
4. **What this ruler cannot do:** it cannot tell you what to like, cannot settle a purpose nobody stated, and cannot
   turn a preference into an error.
5. **For later tracks:** one paragraph saying the same four questions apply to a picture, a room or a photograph. Make
   no factual claims about those fields.
6. 自测 (2–3 questions, at least one predict-or-apply, never recall; every number from your script), then the footer.
   There is no next lesson: the 下一步 points back to 00 and to the reading path.

## Numbers and terms you must use (from review; never the old ones)

- 01: 75.2% (15 g/L) vs 57.4% (80 g/L), not 84.0 / 57.5.
- 03: label gap on pleasantness, novice 3.2; on intensity 1.2; expert pleasantness 2.6; label covered 0. **Never present
  the model's intensity gap as a finding** (Plassmann 2008 found pleasantness moved and intensity did not). Never cite
  0.4. The expert row is a model prediction that no study has tested.
- 04: experts have recognisable patterns and **learned categories**, not sharper senses, and **not "names"** (Parr 2002
  found experts no better at naming smells).
- 07: 0.25 / 0.18 (not 0.22 / 0.16); 0.95 / 0.60 / 0.85. Shared liking is 「主要」 the shared seen world, 「很可能」
  from exposure; never 「因为」.
- 08: reseeded after review; final numbers: correlation 0.68 vs −0.46, best 3 from 46.2 to 33.0, control +0.07 (not
  −0.50 / 33.1 / +0.11, nor −0.44 / 30.2 / +0.10).
  Shape: chart correlation with nobody looking (from zero) vs after an inverted start (2,000 listeners); the best 3
  climb from 46.2. **Do not set the two correlations against each other as if looking were the only difference.** The
  like-for-like control (inverted start, nobody looks) recovers on its own; following the chart takes it negative.
  Do not write 「只有最好的 3 首在往上爬」.
- 09: stop line 78.1%; buyers willing to pay for price itself above about 22% defeat even perfect discrimination.
- 10: 76.9 → 40.0.
- 11: random copying alone → #1 changes every 8.3 steps; + distinction with slow outsiders → 10.6; fast outsiders → 3.2.
  Not 7.5 / 9.3, not 14 / 3.4.
- 12: 「和抽签一样 10.0%」; presets 83.1 / 22.0 / 10.0 / 56.2. Not 7.8% / 84.0 / 20.8 / 55.5.
- 13: 60 → 70% with 20 trials each: 16% chance to see it; about 280 each for 80%; "not just luck" needs 9 of 10 (about
  1.1%), not 8 of 10 (5.5%). No 10,000 hours, no deliberate practice.
- The G4 review (11/12/13) changes are appended to WRITER_FLAGS.md under `[11/12/13 review]`; use them.

## W14 「拆开一句『更好』」

Build it as BIBLE §5 specifies and recompute every number in `tools/taste_qa/proto/w14_final.js` before you quote it
(spec_check_c gives 3.20 / 15.6% / sd 1.00 / 69.1%; blind only 2.00 / 25.0%; all three 0.50 / 100% / 69.1%; + n = 9 →
sd 0.33, 93.3%). The component defaults are illustrative: label them 「示意」 on the canvas and in the prose, and say
that 03's label number (3.2) came from a different model. Use a well-mixed seed (hash the seed and discard the first
draw) if anything is random. Use the standard `.widget > .controls` shell; the first slider is the one an e-book
capture sweeps.

## Checks before you finish

- `node tools/taste_qa/verify.js all_lessons/taste/lessons/14_finale.html` gives 0 errors. Try `--final` if verify
  supports it, and report what it says.
- `node tools/cooking_qa/layout.js FILE 320 [actions]` (read its usage first) at 320 and 700 px across every preset: no out-of-bounds
  text. Also `node tools/cooking_qa/kpi.js` (read its usage): no NaN or undefined.
- Every cross-reference uses `第 NN 课《exact h1》` or bare `第 NN 课`. Other tracks use exact titles from BIBLE §7.
- The file ends with `<!-- reviewed:v1 -->` if verify requires it (check how 13 ends).

## Report (in your final reply)

Report the file's size and its verify/layout/kpi results. Give every number you quote and the script line that
computes it. List anything in 00–13 that contradicts your recap; you have not edited those lessons.
