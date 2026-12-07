# Writer brief — MoE series (read fully before writing)

You are writing lessons of "Mixture of Experts, from first principles", a 14-lesson forced-chain series in
`/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/moe/`. Work in that repo. English.

Read, in this order, before writing a word:
1. `tools/moe_qa/BIBLE_moe.md` — red lines, page skeleton, your lessons' specs (§4), napkin constants, the toy.
2. `tools/moe_qa/FACTS_moe.md` — the ONLY permitted source of facts about real models/papers/systems. Obey its
   CORRECTIONS and DO NOT CLAIM lists literally.
3. `tools/moe_qa/lessons.json` — exact seam text for the chain callout of every lesson.
4. `all_lessons/moe/01_more_parameters_same_flops.html` — the exemplar. Match its skeleton, voice, density,
   widget code style (fit() with devicePixelRatio, css() colour lookup, cache, `$()` helper) and its prompts format.
   Also `tools/moe_qa/checks/01.js` — the pattern for your number-check scripts.
5. `all_lessons/moe/moe_lab.js` — the shared toy. **Do not edit it** (other writers depend on it). If you need
   something it lacks, implement it in your own page's inline script.

For each lesson you own:
- Write `all_lessons/moe/NN_*.html` (file name from lessons.json) and `tools/moe_qa/checks/NN.js` that prints every
  number your prose or tables quote (toy runs with the widget's exact settings; analytic numbers recomputed).
  Run it with `node tools/moe_qa/checks/NN.js` and make the page agree with its output.
- Run `node tools/moe_qa/verify_moe.js NN` (≈30 s; light, no lock needed). It must pass except for
  "broken link" errors pointing at sibling lessons that other writers have not written yet.
- Widget training per interaction must stay under ~1 s in node (time it); cache by setting.
- Re-read the page top to bottom once: one argument, section to section; "Where this points next" must land on the
  next lesson's "Forced by" sentence.
- If you need a fact not in FACTS, read the primary source (arXiv abs/HTML, official GitHub README, official HF
  config.json), then append it to FACTS under `## F. Addenda (writer NN)` with tag, URL and a short quote.

House rules: pronoun-neutral ("they", "the DeepSeek team"); no LaTeX; no Math.random/Date; no "Rubin"; no
TODO/FACTS/BIBLE words in pages; do not touch files you do not own (other lessons, index.html, style.css,
moe_lab.js, the master index); do not commit; do not start web servers or browser tabs. Do the writing yourself:
do not spawn sub-agents.

Machine rule (this Mac has 16 GB; parallel heavy jobs have crashed it): run every heavy check through the shared
lock, `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command> [args...]`, one heavy command per call; a
heavy check is a full test suite, full lint, typecheck or build. `node` on one check script or `verify_moe.js NN`
is light and needs no lock. Never use background runs, `&` or a second thread to get around the lock.

Finish with a short report: files written, verify result per lesson, every number you quote that is NOT produced
by a check script (should be none except FACTS quotes), anything in the spec you changed and why, and any FACTS
addenda you made.
