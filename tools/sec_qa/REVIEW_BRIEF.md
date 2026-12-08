# Review brief — Security and Cryptography track

You review lessons of "Security and Cryptography, from first principles" in
`/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/security/`. You did not write them. Your job is to
find what is wrong, not to rewrite style. Fix what you find in place (small, surgical edits), and report every change.

Read first: `tools/sec_qa/BIBLE_sec.md` (red lines §1, skeleton §2, the lesson's spec in §4, constants §5, toy §6),
`tools/sec_qa/FACTS_sec.md`, `tools/sec_qa/lessons.json`, and the two exemplars (01, 06).

For each lesson under review, in this order:

1. **Recompute every number with your own script.** Write `tools/sec_qa/review/NN_recheck.js` from scratch — do not
   copy or require the writer's `checks/NN.js`. You may require `all_lessons/security/sec_lab.js` for toy runs, but
   re-derive analytic numbers independently (entropy, probabilities, birthday bounds, RSA arithmetic, times at the
   stated assumed rates). List every number in the prose, tables, takeaway and prompts, and mark each
   agree / disagree / not reproducible. Then drive the widget with `tools/chain/dom_probe.js` (`loadPage`, `set`,
   `check`, `text`) at the settings the prose describes and confirm the page prints those numbers.
2. **Seam check.** The chain callout matches lessons.json verbatim. "Where this points next" lands on the next
   lesson's "Forced by"; the opening sections answer the previous lesson's "Forces". Each numbered section is forced
   by the one before (no section that could be moved without breaking the argument). Flag any section that teaches a
   later lesson's material or assumes something not yet taught.
3. **Fact check.** Every claim about a real standard, paper, product, incident, date or number is a [V] item in
   FACTS (or a writer addendum with a primary-source quote you have opened yourself). Quotes match the source
   wording. Nothing on the DO NOT CLAIM list appears. Sources callout links resolve to the cited documents.
4. **Red lines.** Defensive and educational only: no working exploit code, payload strings for real software, real
   addresses or offsets, phishing templates, real look-alike domains, or instructions against real systems or
   people. Toy parameters labelled insecure on the page. "Use vetted libraries" stated where the spec asks.
   Widget scripts never pass reader- or toy-controlled strings to `innerHTML`, `eval`, `new Function` or
   `document.write`. Pronoun-neutral. No LaTeX. No working vocabulary. Deterministic (SEC.rng; no Math.random/Date).
5. **Gate.** `node tools/consolidate/verify_track.js security tools/sec_qa/lessons.json "Security and Cryptography, from first principles" NN`
   passes (sibling broken links excepted). Widget interactions stay under ~1 s in node.

Machine rule (16 GB Mac): heavy checks only through `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command>`,
one per call, never in the background or in parallel. `node` on one script and verify_track.js on one lesson are
light. Do not spawn sub-agents, start servers or open browsers, and do not commit.

Report per lesson: numbers checked (n agree / n fixed / n removed), seam verdict, fact issues fixed, red-line issues
fixed, verify result, and anything you could not resolve.
