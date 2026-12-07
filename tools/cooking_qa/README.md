# cooking_qa — QA kit for 《烹饪的逻辑》 and 《从零学会做饭》

Checks for the two cooking series in `all_lessons/cooking/lessons/` (logic, 40 lessons) and
`all_lessons/cooking_play/lessons/` (practice, 26 lessons). All paths are resolved relative to
this folder, so the scripts work from any working directory. Run from the repo root:

| script | what it does | usage |
|---|---|---|
| `verify.js` | Structure (kicker/h1/subtitle, callouts, one widget, 常见误解 → 一句话带走 → 下一步 → footer, reviewed marker), tag balance, chrome (title/crumb/pill/footer), every `第 NN 课《title》` cross-reference (incl. 《烹饪的逻辑》, 《从零学会做饭》 and 《酒的逻辑》 siblings), local hrefs, and a headless run of each widget in its own process. | `node tools/cooking_qa/verify.js` (logic series) · `node tools/cooking_qa/verify.js --dir all_lessons/cooking_play/lessons [NN_file.html …]` · `--structure-only` skips widgets |
| `seams.py` | Prints each lesson's 下一步 next to the following lesson's subtitle and 线性回顾, and flags a 下一步 that doesn't name `第 NN+1 课《h1》`. | `python3 tools/cooking_qa/seams.py --dir all_lessons/cooking_play/lessons [N …]` |
| `kpi.js` | Runs one widget headless, applies actions, and prints every KPI / note text after each step — use it to check that a lesson's hint and prose describe what the model really computes. | `node tools/cooking_qa/kpi.js FILE set:ID=V click:ID chk:ID …` |
| `layout.js` | Runs a widget at a given canvas width and reports text drawn outside the canvas (rotated axis labels are false positives). | `node tools/cooking_qa/layout.js FILE 320 [actions…]` (also check 700) |
| `sync_play.py` | Wires 《从零学会做饭》 into the site from its `LESSONS` table: `--chrome` regenerates every lesson's title/header/kicker/footer; `--index` rewrites the 第 0 部分 section of the logic index; `--site` rewrites the cooking card's lesson rows and count in `all_lessons/index.html`. `--skip N,M` leaves files that are still being written alone. | `python3 tools/cooking_qa/sync_play.py --chrome --index --site` |
| `renumber_play.py` | Record of the 2026-10-05 renumber (21 → 26 lessons): `git mv` via temp names, remaps hrefs, in-track `第 N 课` refs (skipping 《烹饪的逻辑》 refs) and widget ids `wNN-`. Kept as a template — edit `OLD2NEW` / `NEW_FILES` before reusing; never re-run as is. | `python3 tools/cooking_qa/renumber_play.py --dry` |

Things the scripts don't count by themselves (grep after any renumber): lesson-count words
(「21 课」「前八课」「从 00 读到 20」), `<span class="n">NN</span>` numbers in mini-flows and
`<div class="num">NN</div>` in the indexes, and implicit 「上一课 / 下一课」 mentions in lesson bodies.

`briefs/` holds the writing briefs used to build the series: `BIBLE_play.md` (lessons 00–07),
`BIBLE_materials.md` (materials and flavourings), `BIBLE_tools.md` (cookware and tools), `BIBLE_grocery.md`
(dairy, rice and flour, dried goods, oils, cooking wine), and `BIBLE_harden.md` / `BIBLE_mexico.md` (logic-series
hardening). Their canonical-facts sections are the reference for shared numbers. The shell commands inside them point
at an old scratchpad location; use the paths above instead.
