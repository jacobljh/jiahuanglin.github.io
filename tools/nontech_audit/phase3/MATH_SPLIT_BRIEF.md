# Brief: split math Part II into its own track, 《机器学习的数学》 (phase 3, 2026-12-07)

Repo root: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`. No Skill applies; your first action is a Read.
**Do not spawn agents; do the work yourself.** Do not commit. Do not run `tools/consolidate/apply_moves.py` (the
coordinator runs it after you finish). Do not start `http.server`, a browser or headless Chrome.

Machine rule (16 GB Mac): heavy checks (full test suites, builds, the EPUB build) go through
`bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command>`, one per call, never in the background. The node
probes and `python3 tools/consolidate/linkcheck.py` on one folder are light.

## Why

`all_lessons/math/` (《数学的逻辑》, 46 files) runs on two engines. Lessons 00–18 (with 08b, 10b) are the 通识 math
track: 「危机 → 发明 → 新危机」, extending objects until the operations always work, then asking what can be proved
or computed. Lessons 19–43 are the mathematics of machine learning, driven by "learning = minimise a loss over
data". No tech track links into them. The audit (`tools/nontech_audit/reports/science.md` §1, read it) says: split
Part II out as the prerequisite at the head of the tech LLM path.

## What to do

1. **New track** `all_lessons/ml_math/lessons/`: for NN = 19…43, `math/lessons/NN_<slug>.html` →
   `ml_math/lessons/MM_<slug>.html` with MM = NN − 19, same slug after the number (`19_learning_problem` →
   `00_learning_problem`, …, `43_synthesis` → `24_synthesis`). Other tracks' architects are already told to link to these
   exact paths, so do not rename slugs. Copy `math/lessons/style.css` into the new folder. **Leave the old math files
   in place**; the coordinator turns them into redirect stubs with apply_moves.
2. In every new file:
   - `<title>`, crumbs (track name 《机器学习的数学》 linking to `index.html`; `all_lessons` linking to
     `../../index.html`), step pill 「第 MM+1 课 / 共 25 课」, kicker part names (renumber the parts: Part II's old
     第七…第十一部分 become 第一…第五部分 of the new track), footer prev/next (00's prev → `index.html` 课程总览;
     24's next → `index.html`).
   - **Every lesson-number reference**, in prose, chain strips, mini-flows, self-checks, widget text and JS strings:
     a reference to old 19–43 becomes the new number MM (and its href the new file); a reference to Part I
     (00–18, 08b, 10b) becomes a cross-track reference `<a href="../../math/lessons/<file>">《数学的逻辑》第 NN 课《h1》</a>`
     (h1 copied from the file) or 「《数学的逻辑》第 NN 课」. Read, do not blindly regex: the FOUND list in
     `tools/nontech_audit/FOUND.md` shows how many of these were already wrong once. Counts like 「44 课」「46 课」 change.
   - Relative hrefs: to other Part II files → the new names; to Part I files → `../../math/lessons/…`; to other tracks
     unchanged (same folder depth).
3. **New 00 opening.** `00_learning_problem` becomes the track's entry point. Add, near the top (keep the lesson's own
   content): the track's engine stated plainly (「学习＝在数据上把一个损失函数压到最低；这门课把这句话需要的数学一块块补齐：
   表示（向量与几何）→ 优化（梯度）→ 不确定（概率与信息）→ 拼成学习器 → 现代网络」 or better, in the lesson's own voice), the
   prerequisites as links (math 07, 08, 08b, 10, 10b, 11), and where it leads (the tech LLM path: 
   `all_lessons/llm_from_scratch/`, plus `reinforcement_learning`, `generative_continuous`, `world_models`; read their index
   titles). `24_synthesis` gets a closing hand-off to the same tracks.
4. **Track index** `ml_math/lessons/index.html`: build it from math's `index.html` parts 7–11 (same card markup), with
   the new numbers, a short intro (what this track is, its engine, prerequisites, where it leads), and a link back to
   《数学的逻辑》.
5. **The math track** (`math/lessons/`):
   - `index.html`: remove parts 7–11 and say, where they were, that the ML half is now its own track 《机器学习的数学》
     (link). Fix the lesson count everywhere (21 files: 00–18 plus 08b and 10b; check the step pills: the pill counts
     reading positions, so 08b and 10b each take one; currently 「共 46 课」 → 「共 21 课」).
   - Every Part I lesson: step pill total → 21; prose that counts lessons (「44 课」「46 课」「38 课的全图」…) or points to
     19–43 → fix (point to the new track). `00_orientation`'s map of the course and 15's recap must match the new shape.
   - `18_turing_computability.html` becomes the last lesson: its 下一步 and footer next hand off to two roads —
     《机器学习的数学》 (`../../ml_math/lessons/index.html`) for the tech side, and the 通识 path B
     (`../../physics/lessons/index.html`, 《物理的逻辑》, being built now; that link will resolve later) — and its footer
     next goes to `index.html` 课程总览.
6. **Other tracks**: grep `all_lessons/` (excluding math and ml_math) for prose references to math lessons 19–43
   (「《数学的逻辑》第 NN 课」, 「数学第 NN 课」, 「math 第 NN 课」 and similar, and link text next to `math/lessons/[1-4][0-9]_`
   hrefs). Rewrite the **text** to 《机器学习的数学》第 MM 课《h1》. Leave the hrefs alone: apply_moves rewrites them.
   Touch nothing else in those files. Skip `criminal_psychology`, `computational_mind`, `biology`, `physics`, `religion`
   and any `*_next` folder (other agents own them).
7. **Moves file** `tools/nontech_audit/phase3/moves_ml_math.json` in the `tools/consolidate/moves/` format:
   `[{"from": "math/lessons/19_learning_problem.html", "to": "ml_math/lessons/00_learning_problem.html", "why": "math Part II split into 机器学习的数学 (2026-12)"}, …]` (25 entries).

## Checks before you report

- `python3 tools/consolidate/linkcheck.py all_lessons/ml_math` and `… all_lessons/math` (read the script for its
  arguments): 0 broken, apart from the physics link in math 18.
- A script of your own over `ml_math/` that checks: every step pill 1…25 / 25; footer prev/next chain correct; every
  「第 NN 课」 in prose resolves to the h1 of the right file (in-track) or carries the 《数学的逻辑》 prefix; no 「第 19–43 课」
  left in math Part I; `<div>` balance per file; no 他/她 for generic people.
- Widgets: `node tools/cooking_qa/kpi.js <file>` on every ml_math lesson prints no NaN/undefined and no JS error.

## Final reply (one paragraph)

What you created and changed (counts), the moves file, the cross-track text references you rewrote (file list), anything
you could not resolve, and the check results.
