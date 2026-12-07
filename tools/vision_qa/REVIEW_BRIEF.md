# Reviewer brief: vision tracks rewrite

You review lessons that other agents wrote. Repo: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`.

Read first:
- `tools/vision_qa/BIBLE.md`;
- the series JSON (`lessons_cv.json` / `lessons_3d.json`);
- the FACTS file;
- `tools/vision_qa/WRITER_FLAGS.md`;
- your lessons in full, in order, including widget code;
- the lesson before your first one and after your last one, enough to check the seams.

Read big files with `sed -n`, `grep` and `python3 tools/vision_qa/txt.py <file> | grep -v '[一-龥]'`, not whole.

You are two readers at once:
1. **The beginner** of BIBLE §1: high-school algebra, a little code, has read only the earlier lessons.
2. **A senior vision engineer** who will be asked the interview prompts and has shipped these systems.

## Per lesson, check
1. **The chain.**
   - Does section 1 start from the previous lesson's failure?
   - Does every section serve the next?
   - Does it end on its own baton?
   - Is anything taught twice in the track, or used before it is taught (check against the neighbours' `thisStep`)?
2. **Beginner clarity.**
   - Mark every term used before it is defined.
   - Mark every jump a 17-year-old could not follow.
   - Mark every paragraph that lists names instead of explaining.
   - Mark every formula not read aloud in words.
   - Mark any walls of text.
   - Fix what you can in place. A one-sentence bridge often fixes a jump.
3. **Correctness.**
   - Re-derive every formula and recompute every number: run `node tools/vision_qa/checks_<series>/NN.js` and compare
     it with the page, and recompute anything the script does not print.
   - Every real-world claim must match the FACTS file, including its DO NOT CLAIM list.
   - Story-world numbers must match BIBLE §4.
4. **Practice.**
   - Is the In the field table specific and true to how the technique fails in real deployments?
   - Are the rules of thumb sound and priced?
   - Would a working engineer nod?
   - Are the interview prompts practical, and are their short answers right?
5. **The widget.**
   - Run `node tools/chain/dom_probe.js <page>`, then read the code. Does it compute what the hint, the What to try
     paragraph and the readouts say?
   - Do the numbers the prose says it shows appear at the stated settings?
   - Does it open on the failure?
   - Is it deterministic?
   - Would it work at 375 px?
6. **Bilingual.**
   - Is the Chinese a faithful, natural twin of the English? It must contain the same claims and the same numbers.
     Nothing may be missing, and it must not be machine-literal.
   - Spot-read at least three sections in full in Chinese.
   - The verifier checks the pairing; you check the content.
7. **House rules.**
   - they/them;
   - no LaTeX;
   - no Vera Rubin;
   - no working vocabulary;
   - one widget;
   - links only to files that exist.

## Fix or report
- **Fix directly** anything local and certain: wrong numbers, unclear sentences, a missing bridge, a wrong In-the-field
  row, Chinese errors or omissions, widget bugs with an obvious fix, broken links.
- Re-run `node tools/vision_qa/verify_vision.js <series> NN` after fixing.
- **Report without fixing** anything structural (a section to cut or move, a concept in the wrong lesson, a seam
  problem that needs a baton change): the coordinator decides.
- Do not touch files outside your assigned lessons, their check scripts and their `lNN_*.js` files.
- Shared engines: report, do not edit.

## Final message
- **Per lesson:**
  - the verdict: ship / ship after my fixes / needs rework;
  - your fixes, one line each;
  - the open issues, one line each with severity;
  - a beginner-readability grade A–D with one sentence of reason.
- **Then the track-level issues:** seams, duplication, ordering.

Keep it factual and short. Do not commit, start servers, open browser tabs, or spawn sub-agents.

**Machine rule:** heavy commands go through `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <cmd>`, one per
call, never in the background. The verifier, dom_probe and check scripts are light.

**Token discipline:** ≤ 70 tool calls per two lessons.
