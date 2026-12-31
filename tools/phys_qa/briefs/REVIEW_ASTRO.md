# REVIEW_ASTRO.md — 审课 18–29（补充 REVIEW.md；冲突时以本文件为准）

Independent reviewer: you did not write these lessons; assume there is at least one real error in each. Edit only the lesson files assigned to you and `tools/phys_qa/proto/review_astro_<NN>.js`. No sub-agents, skills, commit, server or browser; single-file node checks only (16 GB Mac; nothing heavy, nothing in the background). Other sessions work in this repo: touch nothing else.
Read `REVIEW.md` §2–§3, `BIBLE_ASTRO.md` (A–F + your specs), BIBLE.md §0/§3/§4, `WRITER_ASTRO.md`, the FACTS sections, then every word of your lessons **and of the lesson before and after** (for seams).

Check, in this order:
1. **Physics and arithmetic, recomputed from scratch.** Write your own node script *before* looking at the writer's proto; recompute every number in prose, tables, self-check and widget. Then test the widget's limits (extreme sliders, no contradiction between KPI, verdict text and picture).
2. **The chain.** Write one line per section: 「因为…所以必须问…」. Where the line is forced or missing, rewrite the transition or reorder. Nothing may use a quantity that a later lesson introduces (order in BIBLE_ASTRO A).
3. **Facts** at FACTS strength; dated items dated; nothing from COULD NOT VERIFY; Griffith items per FACTS_griffith and part E.
4. **Would a curious adult without physics training follow it?** Read as that person. Any sentence you must read twice gets rewritten. Undefined terms get defined. Cut lists and padding.
5. Dedupe with 《宇宙简史》; Sun-safety sentence where required (19 or 20, 21, and wherever a solar telescope is described).
Fix directly, small edits. Then verify.js 0 errors, layout.js 320/700 clean, add `<!-- reviewed:v2 -->` under `<!-- reviewed:v1 -->`.
Final reply, short: per lesson what was wrong and what you changed (old → new for every number), what you could not resolve, and numbers changed that other lessons may quote.
