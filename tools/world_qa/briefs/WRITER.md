# Writer brief — one lesson of 《世界的逻辑》

There is NO applicable Skill — ignore any skill system-reminder. Do not spawn sub-agents. Write exactly ONE file:
`all_lessons/world_regions/lessons/NN_slug.html` (NN/slug/h1 from `tools/world_qa/lessons.json`). Do not edit any other
file (not the index, not other lessons, not the briefs, not FACTS). Repo root: /Users/jacob/Desktop/Interview/jiahuanglin.github.io

## Read first (in this order, fully)
1. `tools/world_qa/briefs/BIBLE.md` — red lines, engine, skeleton, widget conventions, dedup, sibling titles, QA.
2. `tools/world_qa/briefs/SPECS.md` — the "Final-facts amendments" block at the top, then YOUR lesson's section
   (and Appendix A if your widget uses the shared station map).
3. Exemplars — copy their structure, tone and density: region lessons
   `all_lessons/world_regions/lessons/07_mainland_sea.html` and `08_maritime_sea.html`; tool lesson `01_the_hand.html`.
4. Your FACTS file section(s) under `tools/world_qa/facts/` (named in your SPECS section), including its
   COULD NOT VERIFY (write-ban) list, and `tools/world_qa/facts/tables/NN.html` (pre-built 国家速览 table: keep its numbers
   and caption, fill the TODO language/religion cells from the FACTS 国家速览 table).
5. `tools/world_qa/lessons.json` — your incoming baton (`"NN-1→NN"` key, written "MM-NN") and outgoing baton must appear
   VERBATIM in the `.chain` strip and the 下一步 callout.

## Hard rules (the lead's fact-check of 07/08 caught exactly these)
- **FACTS-only.** Every name, date, number, quotation and causal claim must be traceable to your FACTS file (or another
  FACTS file in `tools/world_qa/facts/`). Do NOT add colour from memory — not a profession ("政治学家"), not "shallow
  seas", not "the lingua franca", not "the galleons carried silver". If a sentence needs a fact that is not in FACTS, cut
  or generalise the sentence. Keep every hedge the FACTS item carries ([~] → 约 / 一般认为 / give the range and who says it).
- Write-ban items are banned even if you "know" them.
- Casualties: range + who estimated + period. Recent events: "截至 2026 年 X 月" style, no predictions.
- Disputes (BIBLE §0): control → each party's stated position → ruling/resolution/recognition with dates. No side-taking
  adjectives; never draw a disputed border in a widget.
- No 他/她 for people (use names or roles); avoid 他们 (verify.js warns above 3). No LaTeX. Second person, linear.
- One widget that COMPUTES the lesson's mechanism (BIBLE §4): vanilla JS IIFE, `var`, no Math.random/Date, ids prefixed
  `wNN-`, DPR-aware canvas, `hFor(w)` narrower layout under ~480–560 px, labelled 示意. Every number your prose or hint
  quotes from the widget must be what the widget actually shows (check with kpi.js).
- Region lessons: the fixed h2 prefixes (一、发牌 / 二、出牌 / 三、沉淀 / 四、今天的牌面 / 五、动手 / 六、这一站的机制),
  `.hand-card` (热河海墙邻), `.force-strip`, a `.callout warn` 「同一手牌，不同打法」, `.board-card` (权钱人盟),
  the countries table, `.mech` — exactly like 07/08. Then 常见误解 (4–6 items, each myth corrected from FACTS),
  一句话带走, 下一步, lesson-nav footer, `<!-- reviewed:v1 -->`.
- Cross-refs inside the series: `第 NN 课《exact h1》`; sibling refs per BIBLE §7 with links; cite, don't re-teach (§6).
- Size 26–50 KB.

## QA before you finish (must all pass)
```
node tools/world_qa/verify.js all_lessons/world_regions/lessons/NN_slug.html      # errors=0
node tools/cooking_qa/kpi.js all_lessons/world_regions/lessons/NN_slug.html set:wNN-x=V click:wNN-y   # every quoted number
node tools/cooking_qa/layout.js all_lessons/world_regions/lessons/NN_slug.html 320   # and 700, after each state; out-of-bounds=0
```
Then re-read your file once against FACTS, sentence by sentence, and fix anything untraceable.

## Final reply (short)
File path; size; the widget's default KPI values; the 同一手牌 moment you chose; and a list of facts you WANTED but
could not use because they were missing from FACTS (the lead may research them).
