# Auditor brief: non-tech tracks (2026-12-06)

Repo: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`. The lessons are in `all_lessons/<track>/lessons/*.html` and the
site index is `all_lessons/index.html`. These are the 通识 (science and humanities) and 运动 (sports) tracks. All are
written in Chinese, and they exist **to teach**. A reader should finish a track able to reason about the subject from
its first principles, not just recall facts about it.

You audit one cluster of tracks. **Do not edit any lesson, index or tool file.** Your only output files are your
report and your scratch.

## The two lenses
1. **First principles.** Every track should rest on one small engine: a few premises the whole subject can be derived
   from. Examples are 「主角是水＋那一小撮」 for beverages and "scarcity → prices → incentives" for economics.
   Questions to answer:
   - Is the engine stated?
   - Is it actually *used* to derive later lessons, or are they a catalogue of facts?
   - Is it the right engine? Name a better one if there is one.
2. **Linearized thinking (the forced chain).** Each lesson should be *forced* by an open problem that the previous
   lesson leaves behind, and should leave one behind for the next. Read the lesson titles in order, then the opening
   and the closing of every lesson. Recent tracks carry a 「线性位置 / Linear position」 callout naming what forced the
   lesson and what it forces next; older tracks mostly do not. Find:
   - breaks, where a lesson does not follow from the one before;
   - misordering, where a concept is used before it is taught;
   - lessons that do not earn their place;
   - concepts taught twice;
   - the missing link that would make a jump a chain.

## Per track, report
1. **Engine:** state it in one line, say whether it is used, and propose a better one if there is one.
2. **Chain:** one line per break or misorder, with the lesson file, plus the order you would use if different.
3. **Correctness:** read at least the orientation, the densest lesson and the last lesson in full, and spot-check
   claims and numbers in the others. List each error with evidence: file, quoted phrase, what is true, and a source.
4. **Staleness as of Dec 2026:** any dated fact, such as rules, records, rosters, champions, regulations, prices, market
   data, policies, laws, elections, rankings, or "latest research". Give the file and the phrase, and the current fact
   if you can confirm it. You may use web search for the items that matter most. Mark anything you could not confirm
   **(verify)**.
5. **Widgets:** run `node tools/chain/dom_probe.js all_lessons/<track>/lessons/*.html` (light) and report failures. Also
   flag any widget that does not teach the point its lesson is making.
6. **Teaching quality:**
   - jargon used before it is defined;
   - walls of text that should be a table or a worked example;
   - missing worked examples or self-checks;
   - English or Chinese mixing inconsistencies;
   - pronoun-neutral prose (flag gendered pronouns for unspecified people).
7. **Overlaps:** with any other track in the library, by file pairs. Say which one should own the topic.
8. **Gaps:** what a first-principles learner of this subject needs that the track lacks. Name lessons to add, with a
   one-line "forced by / forces" each. Name whole tracks to add if the subject calls for them.
9. **Verdict:** pick one of the following:
   - **keep**: minor fixes only;
   - **update**: list the changes;
   - **re-chain**: rewrite as a forced chain with a kit, as economics, law, energy and regimes were built (see
     `tools/econ_qa/`);
   - **merge into X**;
   - **retire**.

   Give the effort in lessons touched.

Also cover any practice track (`<sport>_play`, `cooking_play`, `psychology_play`) and any orphan folder named in your
assignment. For each, say whether it fits its parent, and whether it should be kept, merged or retired.

## Report
Write `tools/nontech_audit/reports/<cluster>.md` with the following parts:
- one section per track, in the order above;
- a cluster section on cross-track consolidation, overlaps and the reading order between your tracks;
- a top-10 list of changes ranked by educational value per unit of effort.

Your final message should be a summary of at most 40 lines: verdict per track, the top 5 changes, and the
consolidation ideas.

Be factual. Quote phrases, do not paraphrase them into errors. A claim you think is wrong but cannot source goes under
"(verify)", not "error".

## Rules
- Read only: no edits outside your report file.
- Do not commit.
- Do not start servers or browser tabs.
- Do not spawn sub-agents.
- Machine rule (this Mac has 16 GB): run every heavy check through
  `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command> [args...]`, one heavy command per call, never in the
  background or in parallel to get around the lock. dom_probe on one track, grep and reading files are light.
