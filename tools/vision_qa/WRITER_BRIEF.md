# Writer brief: vision tracks rewrite (beginner-first, engineering-first, bilingual)

You write one or more lessons of a rewritten lesson track in the static site at
`/Users/jacob/Desktop/Interview/jiahuanglin.github.io`. You were given lesson numbers and a series (cv or 3d).

## Read first (in this order)
1. `tools/vision_qa/BIBLE.md`: the house rules, the shared warehouse world and its numbers. Binding.
2. `tools/vision_qa/lessons_cv.json` or `lessons_3d.json`: the whole chain.
   - Your lesson's job is its `thisStep`.
   - It must open on the previous lesson's `forces` and close on its own `forces`, verbatim in both languages.
   - Read the neighbours' `thisStep`, so you neither repeat them nor pre-empt them.
2b. `tools/vision_qa/SPECS_cv.md` or `SPECS_3d.md`: your lesson's section (must-cover, widget idea, In-the-field seeds, boundaries, what to absorb). Guidance, not law: improve on it and say how in your report.
3. `tools/vision_qa/TEMPLATE.html`: copy its skeleton exactly (classes, order, the toggle script).
4. The exemplar lessons already written in the target directory. Match their structure, tone and density. They are
   the bar.
   - CV exemplars: `all_lessons/computer_vision/01_*.html`, `02_*.html`.
   - 3D exemplars: `all_lessons/computer_vision_3d/01_*.html`, `02_*.html`.
5. `tools/vision_qa/FACTS_cv.md` or `FACTS_3d.md`. Every real-world claim (a sensor spec, a dataset size, a model's
   year or result) must be an item there, cited by name and year. If you need a fact that is not there, phrase it
   without the number, or flag it (see below). Respect its DO NOT CLAIM list.
6. The old lessons listed in your lesson's `sources` (under `all_lessons/`). They are raw material:
   - keep what a beginner-engineer needs;
   - simplify the presentation;
   - drop the rest deliberately.
   - Read them with the text extractor to save tokens:
     `python3 tools/vision_qa/txt.py all_lessons/<path> | grep -v '[一-龥]'`.
7. The engine header (`computer_vision/packline.js` or `computer_vision_3d/flatland.js`, and the helper
   engines) and `tools/vision_qa/ENGINE_NOTES.md`.

## What "good" means here
- **A reader who knows less:** high-school algebra and a little code (BIBLE §1). Every step is followable by someone
  who has read only the earlier lessons of the track.
- **Linearized:** section 1 is the concrete failure on the warehouse floor that the previous lesson left. Each section
  exists because the next one needs it. The lesson ends on the next failure.
- **Practice and engineering:**
  - the In the field table, the rules of thumb, the costs, and what you would measure;
  - the interview prompts are mostly "you see X; what do you check?".
  - Show the trade-off and its price, not just the mechanism.
- **First principles:** derive the idea from the failure ("we need something that does not care about rotation, so…"),
  with the tiniest example that shows it. Do not list methods.
- **A widget that runs the mechanism** and opens on the failure (BIBLE §6).

## Process
1. Plan in `$SCRATCH/notes.md` (use your own scratch dir under
   `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/vision/<series>_<NN>/`). Write:
   - the failure;
   - the 4–6 sections;
   - the widget's experiment and its opening state;
   - the numbers you will quote.
   Keep the notes updated, so an interruption is cheap.
2. **Prototype the widget's numerics in node first**, then write the check script
   `tools/vision_qa/checks_<series>/NN.js`. It prints every computed number the prose will quote and, where the prose
   says the widget shows a number, asserts it via `require('../../chain/dom_probe.js').loadPage(<abs path>)`
   (see the top of `tools/chain/dom_probe.js`).
3. Write the English page, fully. Then write the Chinese twins, natively, block by block, right after each English
   block.
4. Run `node tools/vision_qa/verify_vision.js <series> NN` until it passes. Fix warnings when they are real.
5. Re-read the page once as the beginner in each language. Cut what does not serve the chain, and add the missing
   step where you lose them.

## Limits
- Write only:
  - your lesson files;
  - your check scripts;
  - per-lesson engine files `lNN_*.js`;
  - additions to the shared engine (add functions only, never change behaviour, and log them in `ENGINE_NOTES.md`).
- Do not touch other lessons, the track index, the master index, other tracks, or git.
- Do not spawn sub-agents. Do not start servers or open browser tabs.
- **Machine rule (16 GB Mac):** heavy commands go through
  `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command> [args...]`, one per call, never in the background.
  The verifier, dom_probe and check scripts are light; run them directly.
- **Token discipline:**
  - read big files with `sed -n`/`grep` and the text extractor, not whole;
  - do not re-read files you just wrote;
  - aim for ≤ 80 tool calls per lesson.

## Flags and final report
- Problems you cannot fix inside your files go to `tools/vision_qa/WRITER_FLAGS.md` as one appended line each:
  `[<series> NN] <issue>`. Examples: a baton that reads badly, a missing FACTS item, an engine bug, a conflict with a
  neighbour.
- Your final message, short:
  - per lesson: file, size, verifier result;
  - the sections, in one line each;
  - the widget's experiment;
  - **absorption audit**: for each source lesson, what was kept, what was deferred to which lesson, and what was
    dropped and why;
  - open flags.
