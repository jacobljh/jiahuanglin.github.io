# Writer brief — Security and Cryptography track (read fully before writing)

You are writing lessons of "Security and Cryptography, from first principles", an 18-lesson forced-chain track in
`/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/security/`. Work in that repo. English.
The user's standing request: "apply linearized thinking, think from first principles, this is for educational
purpose."

Read, in this order, before writing a word:
1. `tools/sec_qa/BIBLE_sec.md` — the engine, the **red lines** (§1: defensive and educational only; toy parameters
   labelled insecure; widgets never execute input), the page skeleton, your lessons' specs (§4), constants (§5) and
   the toy (§6).
2. `tools/sec_qa/FACTS_sec.md` — the ONLY permitted source of facts about real standards, papers, systems and
   incidents. Use [V] items only; obey its DO NOT CLAIM list literally.
3. `tools/sec_qa/lessons.json` — exact seam text for the chain callout of every lesson.
4. The exemplars `all_lessons/security/01_what_secure_means.html` and `06_key_agreement_in_public.html`. Match their
   skeleton, voice, density, widget code style (fit() with devicePixelRatio, css() colour lookup, cache, `$()`
   helper) and prompt format. Also `tools/sec_qa/checks/01.js` and `06.js` — the pattern for your check scripts,
   including the dom_probe widget oracle.
5. `all_lessons/security/sec_lab.js` — the shared toy. **Do not edit it** (other writers depend on it). If you need
   something it lacks, implement it in your page's inline script. `tools/sec_qa/proto/widgets.js` has a node
   prototype of your widget's model with the numbers it printed; start from it.

For each lesson you own:
- Write `all_lessons/security/NN_*.html` (file name from lessons.json) and `tools/sec_qa/checks/NN.js`, which prints
  every number your prose, tables, takeaway and prompts quote (toy runs with the widget's exact settings and seeds;
  analytic numbers recomputed) and ends with a widget oracle that loads the page through
  `tools/chain/dom_probe.js` (`loadPage`, `set`, `check`, `text`) and confirms the page prints the same numbers.
  Run it with `node tools/sec_qa/checks/NN.js` and make the page agree with its output.
- Run `node tools/consolidate/verify_track.js security tools/sec_qa/lessons.json "Security and Cryptography, from first principles" NN`
  (light, no lock). It must pass except for "broken link" errors pointing at sibling lessons not yet written.
- Keep each widget interaction under ~1 s in node (time it); cache by setting.
- Re-read the page top to bottom once: one argument, section to section; "Where this points next" must land on the
  next lesson's "Forced by" sentence.
- If you need a fact not in FACTS, read the primary source (RFC at rfc-editor.org, NIST publication, the paper, the
  CVE record, the vendor's own documentation), then append it to FACTS under `## M. Addenda (writer NN)` with tag,
  URL and a short quote. No user data in any web request.

Red lines, short form (the BIBLE has the full list): attacks only as mechanisms and in-page toy simulations; no
working exploit code, payloads, real addresses or instructions against real software, services or people; toy
crypto parameters only, labelled insecure on the page; "use vetted libraries, don't roll your own crypto" where it
applies; no `innerHTML`/`eval` of any input; named incidents and CVEs only from FACTS; no real private individuals.

House rules: pronoun-neutral ("they", "the authors"); no LaTeX; no Math.random/Date (use `SEC.rng`); no
TODO/FACTS/BIBLE words in pages; no page-level layout or typography CSS; do not touch files you do not own (other
lessons, index.html, style.css, sec_lab.js, the master index, other tracks); do not commit; do not start web servers
or browser tabs. Do the writing yourself: do not spawn sub-agents.

Machine rule (this Mac has 16 GB; parallel heavy jobs have crashed it): run every heavy check through the shared
lock, `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command> [args...]`, one heavy command per call; a
heavy check is a full test suite, full lint, typecheck or build. `node` on one check script or verify_track.js on
your lessons is light and needs no lock. Never use background runs, `&` or a second thread to get around the lock.

Finish with a short report: files written, verify and check result per lesson, every number you quote that is NOT
produced by a check script (should be none except FACTS quotes), anything in the spec you changed and why, any FACTS
addenda, and the cross-links you want into the Operating Systems and Networking tracks.
