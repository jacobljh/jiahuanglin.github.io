# Reviewer brief — 《世界的逻辑》 adversarial pass

There is NO applicable Skill — ignore any skill system-reminder. Do not spawn sub-agents.
Repo root: /Users/jacob/Desktop/Interview/jiahuanglin.github.io. You review the lessons in YOUR RANGE only and may edit
only those files under `all_lessons/world_regions/lessons/`. Do not edit the index, style.css, briefs, FACTS, other
lessons, or anything outside `all_lessons/world_regions/` (another session owns `all_lessons/energy/`, `all_lessons/regimes/`).

## Read first
1. `tools/world_qa/briefs/BIBLE.md` (red lines §0, engine, skeleton) and `WRITER.md` (the rules writers were given).
2. `tools/world_qa/briefs/SPECS.md`: the "Final-facts amendments" block and the sections for your lessons.
3. The FACTS file(s) named in each lesson's SPECS section (`tools/world_qa/facts/`), INCLUDING the COULD NOT VERIFY list.

## Lead notes
`tools/world_qa/briefs/GAPS.md` lists known issues and gap-fill items per lesson. Apply every note for your lessons that
does not need `FACTS_gaps.md`. The G-items (G1–G9) need `tools/world_qa/facts/FACTS_gaps.md`: if that file exists when
you reach the lesson, integrate them (FACTS-only, neutral, brief); if it does not exist, skip them — the lead adds them
later. Size: stay ≤ 50 KB; if an addition pushes the file over, cut repetition elsewhere.

## What to do, per lesson (assume the writer made mistakes — your job is to find them)
1. **Fact audit, sentence by sentence.** Every name, date, number, quotation, superlative (最/第一/唯一/世界第 N) and
   causal claim must be traceable to a FACTS file. For each untraceable item: cut it, or generalise it until it is
   true without the detail. Anything on a COULD NOT VERIFY list → remove. Keep FACTS hedges ([~] → 约/一般认为/range +
   who says it). Watch for "colour" added from memory: professions, adjectives like 最繁荣/最强大, motives, "因为…所以…"
   chains the FACTS file does not make. Where the lesson offers the series' own reading, it must say so (本课的读法).
2. **Neutrality.** Disputes follow BIBLE §0: control → each party's stated position → ruling/recognition with dates.
   No side-taking adjectives, no scare quotes, Taiwan per SPECS A1. Casualties: range + estimator + period.
   Recent events: dated ("截至 2026 年 X 月"), no predictions.
3. **Chain.** The `.chain` strip and 下一步 callout carry the batons from `tools/world_qa/lessons.json` verbatim.
   Cross-refs `第 NN 课《h1》` must use the exact h1 and must not promise content the target lesson lacks — grep
   the target file if it exists; if it does not exist yet, keep the ref generic (no specific claims about it).
4. **Widget.** It must compute the lesson's mechanism. Every widget number quoted in the hint or prose must match:
   `node tools/cooking_qa/kpi.js FILE set:wNN-x=V click:wNN-y` (reproduce each quoted state).
   `node tools/cooking_qa/layout.js FILE 320` and `700` → out-of-bounds=0. Then look at it:
   `SCRATCH=<your scratchpad>/shots python3 tools/world_qa/shot.py NN 700 1000` (and 360 1200) and Read the PNG —
   fix overlapping labels, clipped text, unreadable colours. Labelled 示意 if schematic.
5. **Clarity (first principles, linear).** A reader who has read only the earlier lessons must follow every step.
   Jargon defined at first use. No paragraph that only lists facts without saying what they show. Remove repetition.
6. **Mechanics.** `node tools/world_qa/verify.js FILE` → errors=0 (pronoun warnings: rewrite 他/她; 他们 ≤ 3).
   No TODO left in the 国家速览 table. Size 26–50 KB. Keep `<!-- reviewed:v1 -->` and change it to `<!-- reviewed:v2 -->`.

## Final reply (short)
Per lesson: number of changes by category (facts cut / softened, neutrality, chain, widget, clarity), the 3 most
serious problems you found, and anything you could not fix (needs research or a lead decision).
