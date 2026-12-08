# Writer brief — Computer Networking series (read fully before writing)

You are writing lessons of "Computer Networking, from first principles", a 17-lesson forced-chain series in
`/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/networking/`. Work in that repo. English.
The user's standing request: "apply linearized thinking, think from first principles, this is for educational purpose."
Each lesson is one argument: inherit an unreliable or shared thing, build a promise on it, count what the promise costs.

Read, in this order, before writing a word:
1. `tools/net_qa/BIBLE_net.md` — engine, red lines (§1), page skeleton (§2), chain (§3), napkin constants (§4), the
   toy and its known truths (§5), your lessons' specs (§6), existing cross-link paths (§7).
2. `tools/net_qa/FACTS_net.md` — the ONLY permitted source of facts about real protocols, RFCs, papers and systems.
   Obey its CORRECTIONS and DO NOT CLAIM lists literally. Quote only [V] items.
3. `tools/net_qa/lessons.json` — exact seam text for the chain callout of every lesson.
4. The exemplars `all_lessons/networking/01_one_wire.html` and `all_lessons/networking/10_congestion_control.html`.
   Match their skeleton, voice, density, widget code style (`fit()` with devicePixelRatio, `css()` colour lookup,
   cache keyed by setting, `$()` helper) and prompt format. Also `tools/net_qa/checks/01.js` and `checks/10.js` —
   the pattern for your number-check scripts.
5. `all_lessons/networking/netsim.js` — the shared toy (`NET.run`, `NET.hol`, `NET.rng`, helpers). **Do not edit
   it**: other writers depend on it and `node tools/net_qa/test_netsim.js` pins its behaviour. If you need something
   it lacks, implement it in your own page's inline script (and in your check script).
6. Your lessons' prototypes in `tools/net_qa/proto/` — the architect's node model of each widget, with the numbers
   it produced. Start from them; re-run before quoting anything.

For each lesson you own:
- Write `all_lessons/networking/NN_*.html` (file name from lessons.json) and `tools/net_qa/checks/NN.js` that prints
  every number your prose, tables and prompts quote (toy runs with the widget's exact settings; analytic numbers
  recomputed). Run it from the repo root with `node tools/net_qa/checks/NN.js` and make the page agree with it.
- Run `node tools/consolidate/verify_track.js networking tools/net_qa/lessons.json "Computer Networking, from first principles" NN`
  (light, no lock needed). It must pass except for "broken link" errors pointing at sibling lessons that other
  writers have not written yet.
- Widget work per interaction must stay under ~1 s in node (time it with your check script); cache by setting.
- Toy honesty: say "the toy shows" when a number comes from netsim.js, and say where the toy differs from real
  stacks when it matters (one bottleneck, lossless acks, fixed packet size, no reordering; see BIBLE §5).
- TLS is the security track's: count its round trips, never teach its internals. Refer to the operating-systems
  and security tracks in prose, without links.
- Re-read the page top to bottom once: one argument, section to section; "Where this points next" must land on the
  next lesson's "Forced by" sentence.
- If you need a fact not in FACTS, read the primary source (RFC text at rfc-editor.org, the paper, kernel or browser
  source, official docs), then append it to FACTS under `### Addenda (writer NN)` with tag, URL and a short verbatim
  quote. Never cite FACTS item codes in a page.

House rules: pronoun-neutral ("they", "the authors"); no LaTeX; no Math.random/Date (randomness only from
`NET.rng(seed)`); no TODO/FACTS/BIBLE/spec words in pages; breadcrumb `Fundamentals / Computer Networking / NN · Short`
and step pill `lesson N / 17`; no page-level layout CSS; do not touch files you do not own (other lessons,
index.html, style.css, netsim.js, test_netsim.js, the master index, EPUB tooling, other tracks); do not commit; do
not start web servers or browser tabs. Do the writing yourself: do not spawn sub-agents.

Machine rule (this Mac has 16 GB; parallel heavy jobs have crashed it): run every heavy check through the shared
lock, `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command> [args...]`, one heavy command per call; a
heavy check is a full test suite, full lint, typecheck or build. `node` on one check script or `verify_track.js` on
your lessons is light and needs no lock. Never use background runs, `&` or a second thread to get around the lock.

Finish with a short report: files written, verify result per lesson, every number you quote that is NOT produced by
a check script (should be none except FACTS quotes), anything in the spec you changed and why, and any FACTS addenda
you made.
