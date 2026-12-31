# RESEARCH.md — facts for 《场馆的逻辑》 (arenas & stadiums, Chinese lesson track)

Repo root: this repository. Today is 2026-12-30.
You are a fact researcher. You produce exactly ONE file, the `tools/venue_qa/facts/FACTS_*.md` named in your task. Writers may use only
what is in that file, so an item you did not check must be marked, and an item you get wrong goes straight into a lesson.

No skill applies. Do not spawn agents. Do not edit any other file. No servers, no browsers. Never put anything about this repo's owner in a web request.
Machine rule (16 GB Mac): no heavy checks (full test suites, builds, whole-repo lint); you should not need any.

## Method
- Read `tools/venue_qa/lessons.json` first (h1s and batons), so you know what each lesson argues.
- Load WebSearch / WebFetch with ToolSearch if they are deferred. Budget: about 45 searches/fetches. Do ★ items first.
- WebSearch "standard" by default; "extended" only for 2025–2026 items that standard results leave unclear.
- Prefer primary sources: venue/operator sites, company 10-K (MSG Entertainment, Sphere Entertainment, Live Nation), codes and official guides, journals, city auditor / budget office documents, Pollstar/Billboard Boxscore, then trade press (SportBusiness, SBJ, IQ, VenuesNow), then major newspapers. Wikipedia is fine for dates and dimensions.
- Write as you go: create the file with headings in your first 8 tool calls and save after every section.
- The presets in your task come from memory or from an unverified chatbot answer the user pasted. They may be WRONG. Check each one; write 「更正：…」 when it is.
- 2025–2026 facts move fast (openings, sales, naming deals, charts). Give the state **as of the date of your source**, and look for anything later.

## Format
Header: title, date, 「写课人只可使用本文件内容」. One section per lesson: `## 课 NN　{h1}`. One item per bullet:
`- [V|~] 事实（中文，关键术语附英文；数字带单位、年份、口径）。 — 来源名, URL`
`  - 建议教学措辞：…`（不强于证据）
`  - 它没有说明什么：…`（有必要时）
- [V] = you opened the page and saw the claim there. [~] = snippet only, secondary, or sources disagree (say how).
- End with `## COULD NOT VERIFY` (banned from lessons) and `## 时效性` (items likely to go stale, with as-of dates).
- Quotes: under 15 words, with source. Do not copy passages.
- Always name the metric: capacity for which event (basketball / hockey / centre-stage concert); gross ticket sales vs venue revenue; reported construction cost vs budget; nominal contract total vs per year; tickets sold vs attendance. Never mix them.
- Crowd disasters: official inquiry findings only, plain and respectful, no graphic detail.
- Public subsidy: give the economists' evidence AND the arguments supporters make, attributed.
- Allegations about living people: skip. No investment advice, no stock prices.
- Include at least a few checked examples from mainland China / Hong Kong where natural (readers are Chinese).

## Final reply (short)
Path, counts of [V]/[~]/CNV, ★ items you could not verify, presets you corrected, anything that contradicts the argument of a lesson.
