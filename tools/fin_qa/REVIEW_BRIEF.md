# Reviewer brief: 《金融的逻辑》 (phase 2, 2026-12)

Repo: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`.

Seven writers merged five finance tracks (115 lessons) into one chain of 91 lessons in `all_lessons/finance/lessons/`.
Read `tools/fin_qa/BRIEF.md` for what they were asked to do. You review one range (in your prompt), with fresh eyes.
The writers checked structure; you check **meaning**.

## Read each lesson in your range top to bottom, as a reader who has just finished the previous one

Check, and fix in place:
1. **The chain.**
   - Does 被什么逼出 follow from the previous lesson's 逼出下一课, and does this lesson answer it?
   - Does 逼出下一课 ask exactly what the next lesson answers?
   - Read the neighbours on both sides of your range too, but do not edit them. If the seam on the far side of the
     boundary is wrong, report it.
2. **References.**
   - Every 「第 NN 课《…》」 names the right lesson and the right title (`tools/fin_qa/lessons.json`).
   - It refers back only to what that lesson actually taught.
   - No sentence says 「前面讲过」 about something that is taught later, or not at all.
3. **Repetition.**
   - The merge exists so that each idea is taught once.
   - If your lesson re-teaches what an earlier lesson in the chain already taught (discounting, duration, margin of
     safety, moats, biases, the EMH), cut it to a one-line recap with a reference.
4. **Facts.**
   - Numbers, dates, attributions, quotes.
   - Check anything that looks wrong, or that is dated before 2026 and could have changed, with web search in a
     primary source, and date it. Writers flagged some citations as unconfirmed; settle them.
   - Misattributed quotes are marked 「常被归于…」.
5. **Widgets.**
   - Does the widget show what the prose says it shows?
   - Do the prose numbers match the widget's defaults?
   - Run `node tools/chain/dom_probe.js` on the page.
6. **Self-check.**
   - Each answer is right: recompute the numbers with a script.
   - It uses only what the lesson taught.
7. **Voice and rules.**
   - Readable Chinese.
   - No generic 他.
   - No LaTeX.
   - Parts 6, 7 and the appendix carry 「不是投资建议」, with no calls to action.

When a lesson is done, add `<!-- reviewed:v1 -->` just before `</body>`.

## Ownership
- **Yours:** only the lessons of your range, plus your scratch folder,
  `/private/tmp/claude-501/s/393037397943/scratchpad/finrev_<range>/`.
- **Not yours:** `index.html`, `style.css`, `lessons.json`, `check.py` and the old tracks. Report what they need as
  `NEEDS` lines.

## Checks
- `python3 tools/fin_qa/check.py <your lessons>`: 0 errors, and no warning other than a named-person 他.
- `dom_probe` on every page you changed.

Do not commit, start servers or browser tabs, or spawn sub-agents.

**Machine rule** (this Mac has 16 GB): run heavy checks through
`bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command> [args...]`, one per call, never in the background or
in parallel. None of the checks above is heavy.

## Report (at most 40 lines)
- Per lesson: what you changed, in one line each.
- Facts you verified or corrected, with source.
- Seam problems at your edges.
- `NEEDS` lines.
- Anything you could not settle.
