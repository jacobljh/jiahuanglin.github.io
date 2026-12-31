# WRITER_ASTRO.md — 课 18–28 写作指令（补充 WRITER.md；冲突时以本文件为准）

You write only the lesson files assigned to you: `all_lessons/physics/lessons/NN_slug.html` (slugs in lessons.json) plus your prototypes `tools/phys_qa/proto/wNN.js`. No sub-agents, no skills, no commit, no server, no browser. Other sessions work in this repo: touch nothing else, never run repo-wide scripts (apply_moves, sync, inject).

Machine rule (user's, for every thread): 16 GB Mac. Only focused single-file node checks (verify.js on one file, kpi.js, layout.js, your proto). No full test, lint or build; nothing in the background; never cat/tail a task output file by glob or "newest".

Read, in order:
1. `tools/phys_qa/briefs/BIBLE_ASTRO.md` — all of A–F, plus the specs of your lessons and of their neighbours.
2. `tools/phys_qa/briefs/BIBLE.md` §0, §1, §3, §4, §6; `tools/phys_qa/briefs/WRITER.md` §2–§5 (style, self-check, widget, QA). Overrides: 30 lessons, finale is 29; biology etc. may still not be linked.
3. Exemplars: `16_photons.html` (closest in kind) and `04_momentum.html`; `17_semiconductors.html` for the exact head/topnav/footer chrome.
4. Your FACTS sections + `FACTS_griffith.md` sections named for your lesson in BIBLE_ASTRO part E. FACTS are the only source of empirical numbers, dates, names, quotes. Items graded `[~]` at their suggested wording. COULD NOT VERIFY = banned.
5. The relevant functions of `tools/phys_qa/proto/spec_check_astro.js`; re-derive them yourself, fix the spec if it is wrong, and report it.
6. The cosmos lessons that BIBLE_ASTRO names for your lesson, so you do not repeat them.

What the reader wants: they saw the exhibits in an observatory and want to **understand**, step by step, from first principles. So:
- Every section opens with the question the last one left; no section can be removed without breaking the next. Before writing, put the chain in your proto file as a comment: one line per section, 「因为…所以必须问…」. If a line does not follow, fix the plan first.
- Derive in ≤ 5 short lines, then one plugged-in number, then what it means in plain words. Short sentences, no translationese, no lists of facts, no hype.
- Explain each term at first use (中文＋英文). Define arcminute/arcsecond units again in half a sentence if your lesson relies on them.
- Widget numbers quoted in prose must be read back with kpi.js at that preset. All widget numbers labelled 示意.
- 1 inline SVG where geometry is the argument (18, 20, 21, 24, 25…): `viewBox`, `width="100%"`, `role="img"` + aria-label, text ≥ 11 px at 320 px width, colours from BIBLE §4. Wrap in `<figure>`. No ids without the `wNN-` prefix.

Done = `node tools/phys_qa/verify.js all_lessons/physics/lessons/NN_slug.html` 0 errors; layout.js clean at 320 and 700 in every preset; 22–47 KB; tags balanced.
Final reply, short: per lesson — file size, verify result, any spec you corrected and why, `[~]` facts used, the points a reviewer should check hardest, and every number a later lesson or the finale might quote.
