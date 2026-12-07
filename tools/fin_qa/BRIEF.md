# Writer brief: 《金融的逻辑》, the finance merge (phase 2, 2026-12)

Repo: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`.

Five tracks are one subject split by authoring order: valuation, financials, markets, trader and investing (115
lessons). They become one forced chain, **《金融的逻辑》**, in `all_lessons/finance/lessons/`: 91 lessons, 00–84 plus an
appendix A1–A6. You write one contiguous range of it; the range is in your prompt.

Read, in this order:
1. this brief;
2. `tools/fin_qa/lessons.json`, the plan: number, file, title, part and the source lessons of every new lesson;
3. `tools/nontech_audit/reports/money.md` §7 (the mapping and its reasons) and the section on each source track you
   draw from (sections 2–6), for any problem phase 1 left open;
4. every source lesson of your range, **in full**, before you write the lesson it feeds.

The old lessons stay in place until the coordinator turns them into redirect pages. **Never edit them.**

## The engine
「资产是对未来现金的索取权；价值是它的折现，价格是最后一笔成交；你的结果是二者之差乘以尺寸减去成本——前提是你活过路径。」

Each part derives one clause:

| Part | Lessons | Clause |
|---|---|---|
| 1 | 01–09 | 折现 |
| 2 | 10–21 | 证据 |
| 3 | 22–36 | 价值区间 |
| 4 | 37–50 | 价格的形成 |
| 5 | 51–64 | 价格的驱动 |
| 6 | 65–77 | 尺寸与生存 |
| 7 | 78–84 | 时间与组合 |
| A | A1–A6 | 拆掉护栏 |

Every lesson must be forced by the open question of the lesson before it, and must hand the next lesson its question.

## How to build each lesson
**A single source** (most of parts 2 and 6):
- Carry the lesson over whole: prose, widget and sources.
- Then re-thread it into the chain: new number, new opening, new batons.
- Rewrite every reference to another lesson as the new 「第 NN 课《title》」, using `tools/fin_qa/old_to_new.json`.
- Re-point every link to an old finance lesson at the new file, using the same map.
- Rewrite every prose mention of the five old track names (《估值的逻辑》 etc.) as 「本课程第 NN 课」 or a plain description.

**Several sources:**
- The first source is the spine.
- Fold in only what the others add: an argument, a case, a better example, a widget mode.
- Cut repetition; the merge exists to stop teaching one idea five times.
- At most two widgets per lesson; prefer one that does the job of both.
- A source that carries a section mark (e.g. `m13 §1`) gives only that section.

**New lessons** (07 信用利差, 80 分散的数学) and new sections (the ETF creation/redemption arbitrage in 45):
- Build them to the same skeleton.
- Confirm every fact in a primary or authoritative source with web search, cite it in the sources note, and date it
  (「截至 2026 年 12 月」).
- If you cannot confirm a fact, leave it out and say so in your report.

**Where another track owns a concept** (audit §4.5), link and do not re-teach:
- economics 16–19 owns money, banks, central banks and what sets the long rate (18b);
- 《心理学》 owns biases;
- 《数学的逻辑》 owns present value and expectation;
- 《反脆弱》 owns the philosophy of asymmetry.

Part 1 lesson 03 links to economics 18 and 18b for how rates are set and takes the rate as an input.

## Page skeleton (the checker enforces it)

```
<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" ...>
<title>NN · <title from lessons.json> | 金融的逻辑</title>
<link rel="stylesheet" href="style.css"></head><body>
<header class="topnav"><div class="inner"><a class="crumb-link" href="../../index.html">all_lessons</a><span class="crumb">/</span><a class="crumb-link" href="index.html">金融的逻辑</a><span class="crumb">/</span><span class="crumb">NN</span><span class="step-pill">第 POS 课 / 共 91 课</span></div></header>
<main>
<p class="kicker"><part_title from lessons.json></p>
<h1><title></h1>
<p class="subtitle">the hook</p>
<div class="chain">
  <span><b>被什么逼出</b>the question the previous lesson left open</span>
  <span class="this"><b>本课</b>the one new idea</span>
  <span><b>逼出下一课</b>the question this lesson cannot answer → NN+1</span>
</div>
<div class="callout source-note"><div class="label">出处</div>sources, with dates</div>
… sections (h2), widget(s), 常见误解, 一句话带走 …
<section class="self-check"><h2>自测</h2>
  <details><summary>question</summary><p>answer</p></details>  (2–4 of them)
</section>
<div class="callout"><div class="label">下一步</div>… → 第 NN+1 课《title》 …</div>
</main>
<footer class="lesson-nav"><a href="PREV.html"><span class="dir">上一课</span><span class="ttl">← PP · title</span></a><a class="next" href="NEXT.html"><span class="dir">下一课</span><span class="ttl">NN+1 · title →</span></a></footer>
<script>…</script></body></html>
```

**Skeleton rules:**
- POS is the lesson's `pos` in lessons.json; 00 is 1 and A6 is 91.
- 00 has no previous link, and A6 has no next.
- For 84 the next lesson is A1; its 逼出下一课 hands off to the optional appendix.
- `style.css` already exists. It inherits every component of the five old sheets (kicker, callout, widget, controls,
  kpi-grid, ledger and the rest), plus `.chain` and `.self-check`. Do not edit it; if you need a new class, put a small
  `<style>` in your page.

**Self-check:**
- 2–4 questions that make the reader *use* the lesson's move: compute, predict, or explain why.
- They are not recall of a sentence.
- Answers are 1–3 sentences and add no new facts.

**Seams at your range's edges:**
- **First lesson:** its 被什么逼出 states the question that the previous lesson's title answers or leaves open. Read
  that lesson's source, because another writer is writing it now.
- **Last lesson:** its 逼出下一课 asks the question that the next lesson's title answers.
- The coordinator reconciles the seams afterwards.

## House rules
- **Language and voice:** Chinese, in the voice of the source tracks.
- **No** LaTeX, and **no** TODO, FACTS or BIBLE words in pages.
- **Pronoun-neutral:** a generic person is 「他们」, 「对方」 or 「这个人」, or the sentence is restructured. Keep 他/她 only for
  named people.
- **Deterministic widgets:**
  - seeded LCG `seed=(seed*1103515245+12345)&0x7fffffff`;
  - no `Math.random`, no `Date`;
  - the first range slider has an `id`;
  - the widget draws to a `<canvas>`.
- **Parts 6, 7 and the appendix** say 「不是投资建议」 once, near the top. Phase 1 removed calls to action such as
  「用很小的仓位下场」 and 「散户可以把钱存进 HLP」; keep them out.

## Ownership
- **Yours:**
  - the files of your range in `all_lessons/finance/lessons/`;
  - your scratch folder, `/private/tmp/claude-501/s/393037397943/scratchpad/fin_<range>/`.
  - The writer of 00–09 also writes `all_lessons/finance/lessons/index.html`: the parts, the engine, every lesson
    from lessons.json with link and one-line blurb, and a note that the five old tracks were merged here.
- **Not yours (coordinator):**
  - the old five tracks;
  - every other track and the master index;
  - `tools/epub/`, the moves files, lessons.json, `style.css`, `check.py`.
- If you need a change there, write `NEEDS <file>: <edit>` in your report.

## Checks (all light; no lock needed)
- `python3 tools/fin_qa/check.py NN NN …` on your lessons must report 0 errors. Every warning needs a reason in your
  report.
- `node tools/chain/dom_probe.js all_lessons/finance/lessons/NN_*.html …`: explain any remaining BAD line.
- Read each finished lesson once, top to bottom, as a reader who has just finished the previous lesson.

Do not commit, start servers or browser tabs, or spawn sub-agents.

**Machine rule** (this Mac has 16 GB): run any heavy check through
`bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command> [args...]`, one per call, never in the background or
in parallel. None of the checks above is heavy.

## Report (your final message, at most 50 lines)
- Per lesson:
  - built from what;
  - what was folded or cut;
  - new facts with their source.
- Facts you could not confirm.
- Seams: the exact text of your first 被什么逼出 and your last 逼出下一课.
- Check results: check.py and dom_probe.
- `NEEDS` lines.
