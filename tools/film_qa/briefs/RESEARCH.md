# RESEARCH.md — facts for 《电影的逻辑》 lessons 19–34 (film production chain and industry)

Repo root: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`. All paths below are relative to it. Today is 2026-12-30.

You are a fact researcher. You produce exactly ONE file, the `tools/film_qa/facts/FACTS_*.md` named in your task. Writers may use only
what is in that file, so an item you did not check must be marked, and an item you get wrong goes straight into a lesson.

No skill applies. Do not spawn agents. Do not edit any other file. No servers, no browsers. Never put anything about this repo's owner in a web request.
Machine rule (16 GB Mac): no heavy checks (full test suites, builds, whole-repo lint); you should not need any.

## Method
- Read `tools/film_qa/lessons.json` (h1s and batons 19–34) first, so you know what each lesson argues.
- Load WebSearch / WebFetch with ToolSearch if they are deferred. Budget: about 45 searches/fetches. Do ★ items first.
- WebSearch: "standard" mode by default; "extended" only for 2025–2026 items that standard results leave unclear.
- Prefer primary sources: 国家电影局, 财政部/国税总局, 中国电影发行放映协会, company 10-K / shareholder letters, court opinions, justice.gov, guild sites
  (SAG-AFTRA, WGA, IATSE), MPA THEME report, BFI, journals, then trade press (Variety, THR, Deadline, 中国电影报, 新华网, 澎湃, 灯塔/猫眼研究院). Wikipedia is fine for dates.
- Write as you go: create the file with headings in your first 8 tool calls and save after every section.
- The presets in your task come from the coordinator's memory and may be WRONG. Check each one; write 「更正：…」 when it is.
- 2025–2026 events move fast (mergers, strikes, laws, box office). Give the state **as of the date of your source**, and look for anything later.

## Format
Header: title, date, 「写课人只可使用本文件内容」. One section per lesson: `## 课 NN　{h1}`. One item per bullet:
`- [V|~] 事实（中文，关键术语附英文；数字带单位、年份、口径）。 — 来源名, URL`
`  - 建议教学措辞：…`（不强于证据）
`  - 它没有说明什么：…`（有必要时）
- [V] = you opened the page and saw the number or claim there. [~] = snippet only, secondary, or sources disagree (say how).
- End with `## COULD NOT VERIFY` (banned from lessons) and `## 时效性` (every item likely to go stale, with its as-of date).
- Reported budgets and "profits" of individual films are almost always estimates by trade press: say so in the item.
- Quotes: under 15 words, with source. Do not copy passages.

## Content rules
- Industry figures: name the metric (gross box office vs rentals vs net; with or without 服务费; production budget vs P&A). Never mix them.
- Allegations and litigation about named living people: skip unless the case itself is the point (e.g. a court ruling on a contract type), and then only the ruling.
- China policy items: official text or official media, stated neutrally. No commentary.
- No investment advice, no stock prices.

## Final reply (short)
Path, counts of [V]/[~]/CNV, ★ items you could not verify, presets you corrected, anything that contradicts the argument of a lesson.
