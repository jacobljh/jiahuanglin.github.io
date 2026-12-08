# Writer brief: Operating Systems track (read fully before writing)

You are writing lessons of "Operating Systems, from first principles", an 18-lesson forced chain in
`/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/operating_systems/`. Work in that repo. English.
The user's standing request: "apply linearized thinking, think from first principles, this is for educational purpose."

Read, in this order, before writing a word:
1. `tools/os_qa/BIBLE_os.md`: the engine, red lines, page skeleton, your lessons' specs (§4), constants (§5), the toy
   (§6), overlap rules (§7).
2. `tools/os_qa/FACTS_os.md`: the ONLY permitted source of facts about real systems, papers and incidents. Use [V]
   items freely and [~] items only with their stated hedge. Obey "Do not claim" literally.
3. `tools/os_qa/lessons.json`: exact seam text for each chain callout.
4. Both exemplars, `all_lessons/operating_systems/01_one_machine_two_programs.html` and
   `06_when_memory_runs_out.html`: match their skeleton, voice, density, widget code style (fit() with
   devicePixelRatio, css() colour lookup, cache, `$()` helper) and prompts format. Also `tools/os_qa/checks/01.js` and
   `06.js`: the pattern for your check scripts.
5. `all_lessons/operating_systems/os_lab.js`: the shared toy. **Do not edit it** (other writers depend on it). If you
   need something it lacks, implement it in your page's inline script and say so in your report.
6. `tools/os_qa/proto/NN.js` for your lessons: the architect's prototype of your widget model and the numbers it
   printed. Start from it; improve it if the spec asks.

For each lesson you own:
- Write `all_lessons/operating_systems/NN_*.html` (file name from lessons.json) and `tools/os_qa/checks/NN.js` that
  prints every number your prose, tables and takeaway quote (toy runs with the widget's exact settings and seeds;
  analytic numbers recomputed). Run `node tools/os_qa/checks/NN.js` and make the page agree with its output.
- Run `node tools/consolidate/verify_track.js operating_systems tools/os_qa/lessons.json "Operating Systems, from first principles" NN`
  (light, no lock needed). It must pass except for "broken link" errors pointing at sibling lessons nobody has written yet.
- Each widget interaction must stay well under a second in node (time it); cache per setting.
- Re-read the page top to bottom once: one argument, each section forced by the previous one; "Where this points next"
  must contain the next lesson's "Forced by" sentence.
- A fact not in FACTS: read the primary source (man7.org, docs.kernel.org, kernel source on GitHub, the paper, the
  OSTEP chapter PDF), then append it to `FACTS_os.md` under `### Addenda (writer NN)` with tag, URL and a short quote.

House rules: pronoun-neutral ("they", "the authors"); no LaTeX; no Math.random or Date in widgets (seed with
`OSL.rng`); no TODO / FACTS / BIBLE / spec / proto words in pages; no real private individuals (paths use
`/home/user`); do not touch files you do not own (other lessons, index.html, style.css, os_lab.js, the master index,
other tracks); do not commit; do not start web servers or browser tabs. Do the writing yourself: do not spawn
sub-agents.

Machine rule (this Mac has 16 GB; parallel heavy jobs have crashed it): run every heavy check through the shared lock,
`bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command> [args...]`, one heavy command per call; a heavy check
is a full test suite, full lint, typecheck, build or link check of the whole site. `node` on one check script or
`verify_track.js` on your lessons is light and needs no lock. Never use background runs, `&` or a second thread to get
around the lock.

Finish with a short report: files written, verify result per lesson, every number you quote that is NOT produced by a
check script (should be none except FACTS quotes), anything in the spec you changed and why, toy features you had to
implement inline, and any FACTS addenda you made.
