# Review brief: Operating Systems track

You are an independent reviewer of lessons in `/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/operating_systems/`.
The writers' claims are not evidence. Your job is to find what is wrong before a reader does, and to fix it in place
(you own the lessons assigned to you for the duration of the review; touch nothing else).

Read first: `tools/os_qa/BIBLE_os.md` (engine, red lines, specs), `tools/os_qa/FACTS_os.md`, `tools/os_qa/lessons.json`,
the two exemplars (01, 06) for the bar, then each assigned lesson in full.

For each assigned lesson, do all six passes and record findings as you go.

1. **Independent recompute.** Write your own script `tools/os_qa/review/NN_recheck.js` WITHOUT reading the writer's
   `checks/NN.js` first. Recompute every number in the prose, tables, readout descriptions and takeaway: toy numbers by
   calling `os_lab.js` with the settings the widget's inline script actually uses (read the script, not the prose);
   analytic numbers from first principles. Then compare with `checks/NN.js` and with the page. Any mismatch is a
   finding; fix the page (or the check) so all three agree. Also load the page through
   `tools/chain/dom_probe.js` as a library (`loadPage`, `set`, `text`) and confirm at least two readouts the prose
   quotes are what the widget prints at the quoted setting.
2. **Seam check.** The chain callout matches lessons.json verbatim. The first section answers the "Forced by"
   sentence; each section is forced by the previous one (name any section that could be moved elsewhere without
   breaking an argument); "Where this points next" contains the next lesson's "Forced by". Read the previous lesson's
   last section and the next lesson's first section if they exist.
3. **Fact check.** Every named system, paper, version, date, number about a real system and quote is in FACTS with
   tag [V] (or [~] used with its hedge) and the page says no more than the item says. Open the source URL for any item
   that carries a load-bearing claim and check the quote. Anything not in FACTS: verify from the primary source and add
   an addendum, or cut it. "Do not claim" items are cut on sight.
4. **Red lines.** Pronoun-neutral; no LaTeX; no working vocabulary; no real private individuals; deterministic widget
   (no Math.random / Date; seeds hashed via OSL.rng); toy honesty (toy results called illustrations; toy truths in
   BIBLE §6 respected); overlap rules (BIBLE §7: link, don't re-teach); one widget whose first slider changes a readout.
5. **Teaching check.** Read as the audience (an engineer with no kernel background). Mark the first sentence that
   uses a term not yet defined in this lesson or an earlier one; any step where a number appears without its
   derivation; any interview prompt whose answer is not in the cited section.
6. **Gate.** `node tools/consolidate/verify_track.js operating_systems tools/os_qa/lessons.json "Operating Systems, from first principles" NN`
   passes (broken links only to unwritten siblings).

Machine rule (this Mac has 16 GB): heavy checks only through `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh
<command>`, one per call, never in the background or in parallel. `node` on one script and `verify_track.js` on one
lesson are light. No web servers, no browsers, no commits, no sub-agents.

Report: per lesson, a numbered list of findings (severity: wrong / misleading / unclear / style), what you changed,
the recompute table (quoted value, your value, check's value), facts you added or cut, and anything you could not
resolve. Keep `tools/os_qa/review/NN_recheck.js` in place for the coordinator.
