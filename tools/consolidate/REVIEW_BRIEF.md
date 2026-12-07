# Reviewer brief — forced-chain tracks (MoE, LLM Serving, RL for LLMs)

You review one track (or one half of a track) that other agents wrote. You did not write it: read it as a skeptical expert
who will be asked the interview prompts at the end of each lesson. Repo: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`.

Read first: the track's bible (MoE: `tools/moe_qa/BIBLE_moe.md`; Serving/RL: `tools/consolidate/BIBLE_rechain.md`), its
`lessons.json`, its FACTS file, and the lessons you review, in full, in order, including widget code.

## What to check, per lesson
1. **The chain.** Does the lesson start from the previous lesson's "forces" sentence and end exactly on the next lesson's "Forced by"?
   Is every section needed by the next one? Is anything taught twice in the track, or used before it is taught?
2. **Correctness.** Re-derive every formula. Recompute every number the prose quotes: run the lesson's check script
   (`node tools/<kit>/checks/NN.js`) and compare it with the page, and recompute anything the script does not print. Every claim
   about a real model, paper, library or system must match the FACTS file (including its CORRECTIONS and DO NOT CLAIM lists).
   A claim not in FACTS is an error unless it is common knowledge (e.g. what softmax is).
3. **The widget.** Run `node tools/chain/dom_probe.js <page>`. Then read the code: does it compute what the hint and readouts say?
   Do the numbers the prose says the widget shows actually appear at the stated settings? Is the first slider meaningful?
4. **Absorbed lessons (Serving / RL only).** For each source lesson in lessons.json, list what it taught and confirm each item is in
   the new lesson or deliberately dropped for a stated reason. Unexplained loss of content is an error.
5. **Clarity.** Would a reader who has only read the previous lessons follow each step? Flag jargon used before it is defined,
   hand-waves ("clearly", "it can be shown") where a line of derivation is needed, and walls of text that a table would fix.
6. **House rules.** Pronoun-neutral; no LaTeX; no Vera Rubin; no TODO/FACTS/BIBLE words; one widget; deterministic.

## Fix or report
Fix directly anything local and certain: a wrong number, a broken link, a typo, a sentence that contradicts FACTS, a widget bug
with an obvious fix, a missing seam sentence. Re-run the verifier after fixing
(`node tools/moe_qa/verify_moe.js NN` or `node tools/consolidate/verify_track.js <dir> <lessons.json> "<title>" NN`).
Report, without fixing, anything structural (a lesson that should be split or reordered, a missing concept, a section to
rewrite): the coordinator decides. Do not touch files outside your assigned lessons and their check scripts.

## Report (your final message)
Per lesson: verdict (ship / ship after my fixes / needs rework), the fixes you made (one line each), the open issues (one line
each, with severity). Then the track-level issues (seams, duplication, ordering). Keep it factual and short.

Do not commit, start servers or browser tabs, or spawn sub-agents. Machine rule for this 16 GB Mac: run every heavy check
through `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command> [args...]`, one per call, never in the background or
in parallel to get around the lock. A verifier run on a few lessons, dom_probe or a check script is light.
