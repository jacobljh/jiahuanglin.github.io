# Exemplar review brief: phase 6 (2026-12-08)

Repo root: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`. All paths relative to it.

Three new English forced-chain tracks were built: Operating Systems (`all_lessons/operating_systems`, kit
`tools/os_qa`), Computer Networking (`all_lessons/networking`, kit `tools/net_qa`), Security and Cryptography
(`all_lessons/security`, kit `tools/sec_qa`). Each track's architect wrote two exemplar lessons; writers then wrote the
rest by copying them, and independent reviewers reviewed every writer lesson. **The exemplars themselves were never
independently reviewed.** You review the two exemplars of ONE track (your launch prompt says which). No Skill applies;
ignore skill reminders. Your first action is a Read.

## House rules (strict)
- **Machine rule (this Mac has 16 GB of RAM; parallel heavy jobs have crashed it):** heavy checks only through
  `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command> [args...]`, one heavy command per call, never in the
  background, never with `&`, never in parallel. `node` on one script and
  `node tools/consolidate/verify_track.js <dir> <lessons.json> "<Title>" NN` are light.
- No http.server, no browser, no git commits, no spawning agents. Edit only your two lesson files, their
  `checks/NN.js` (only to fix a bug you prove), your own `review/NN_recheck.js` scripts, and an "Addenda (exemplar
  reviewer)" section at the end of the kit's FACTS file if a claim needs a primary source added. Other agents are editing
  other lessons of these tracks right now: touch nothing else. If the shared toy (`os_lab.js` / `netsim.js` /
  `sec_lab.js`) or another lesson looks wrong, report it; do not edit it.
- Pronoun-neutral prose. No LaTeX. Widgets deterministic (seeded PRNG with a hashed seed, first output discarded; a
  quoted run chosen by a rule fixed in advance).
- Security track red line: defensive and educational only; attacks only as mechanisms in toy in-page models; no working
  exploits, payloads, real addresses or offsets, real look-alike domains; toy crypto labelled insecure.
- You cannot write report files: put the report in your final reply.

## Procedure
1. Read the kit's `REVIEW_BRIEF.md` (your procedure in detail), BIBLE, `WRITER_FLAGS.md` in full (rulings and every
   number changed by review; later lessons may now quote numbers or wording the exemplar must agree with), FACTS,
   `lessons.json`.
2. **Before** opening `checks/NN.js`, write `review/NN_recheck.js` that recomputes every number the page quotes from
   first principles with your own code. Then compare with the page and with checks/NN.js. Fix mismatches in the page.
3. Drive the widget headless with `tools/chain/dom_probe.js` (or a stub as in `tools/net_qa/review/widget_stub.js`) at
   every setting the prose names; readouts must equal the prose.
4. Seams: the opening follows from the previous lesson's "forces" (lessons.json), the ending forces the next lesson as
   that lesson now opens (read the next lesson's opening; it was written after the exemplar and may have drifted).
5. Fact check every real-world claim against FACTS ([V] only); remove or soften anything not there.
6. Consistency: later lessons that recap or quote the exemplar (grep the track for "lesson 1" / "lesson N" and the
   exemplar's numbers) must agree with it. If they disagree, fix the exemplar if it is wrong; otherwise report.
7. `verify_track` on each lesson: 0 errors. Then append `<!-- reviewed:v1 -->` after `</html>` (match how a reviewed
   lesson such as 02 ends).

## Report (final reply)
Every number rechecked (page vs yours), every edit (old → new), seam verdicts, facts removed or added, anything wrong
elsewhere that you did not edit, verify_track result. List any number a later lesson or the capstone relies on that
changed.
