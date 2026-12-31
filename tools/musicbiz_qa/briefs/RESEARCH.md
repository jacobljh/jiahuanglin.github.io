# RESEARCH.md — facts for 《音乐产业的逻辑》 (the whole chain from songwriter to listener: publishing, labels, distribution, platforms, live, licensing, catalogues)

Repo root: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`; paths are relative to it. Today is 2026-12-30.
You are a fact researcher. You produce exactly ONE file, the `tools/musicbiz_qa/facts/FACTS_*.md` named in your task. Writers may use only what is in it, so an unchecked item must be marked, and a wrong item goes straight into a lesson.
No skill applies. Do not spawn agents. Do not edit any other file. Leave every other track folder and kit alone (another session is working there). No servers, no browsers. Never put anything about this repo's owner in a web request.
Machine rule (16 GB Mac): no heavy checks (test suites, builds, whole-repo lint).

## Method
- Read `tools/musicbiz_qa/lessons.json` first (h1s and batons of your lessons), so you know what each lesson argues. Read the matching rows in `tools/musicbiz_qa/briefs/BIBLE.md` §3 if it exists by then.
- Load WebSearch / WebFetch with ToolSearch. If WebFetch is missing, fetch pages with `curl -sL --max-time 30 URL` and strip the tags. Budget about 40 searches and fetches. ★ items first.
- WebSearch "standard" mode by default; "extended" only for something recent that standard results leave unclear.
- Prefer primary sources: official Chinese texts (gov.cn, 国家网信办, 国家广电总局, 文化和旅游部, 最高人民法院), statutes, company filings and prospectuses (Universal Music Group, Warner Music, 腾讯音乐, 网易云音乐, HYBE, SM, Live Nation, 猫眼), 国家市场监督管理总局 decisions, collecting societies (音著协, CISAC, PRS, ASCAP), IFPI / Luminate / 中国音像与数字出版协会 reports, peer-reviewed papers, artists and managers on record about their work, then serious trade press (Billboard, Music Business Worldwide, 澎湃, 财新, 界面). Wikipedia is fine for dates.
- Create the file with headings in your first 8 tool calls and save after every section.
- The presets in your task come from the coordinator's memory and may be WRONG. Check each; write 「更正：…」 when it is.

## Format
Header: title, date, 「写课人只可使用本文件内容」. One section per lesson: `## 课 NN　{h1}`. One item per bullet:
`- [V|~] 事实（中文，关键术语附英文；数字带单位、年份、口径）。 — 来源名, URL`
`  - 建议教学措辞：…`（不强于证据）
`  - 它没有说明什么：…`（有必要时）
- [V] = you opened the page and saw the number or claim there. [~] = snippet only, secondary, or sources disagree (say how).
- For each lesson 5–9 items: 1–2 real, named, checkable cases (company, song, contract, ruling); 2–4 on how things are usually done; 1–3 studies or statistics the argument needs, with effect size, sample and limits.
- End with `## COULD NOT VERIFY` (banned from lessons) and `## 时效性`.
- Quotes under 15 words with source. Do not copy passages.

## Lead cases (user ruling, 2026-12-30: real concrete examples only, no fictional artist)
For **every lesson** find one **主案例**: a real, named show or person whose record is rich enough to carry the whole lesson (at least 5 separately checked details: who, when, where, what was decided, in what order, numbers), and one **对照案例** that made the opposite choice or tests the claim. Head each lesson section with `### 主案例：…` and `### 对照案例：…`, then the practice items and constants. Prefer cases on public record through interviews, films, technical articles. If the preset case has too thin a record, choose another and say why. Never infer what "must have" happened.

## Content rules
- Artists are living people. Only on-record, uncontroversial facts about their work. **No** scandals, relationships, health, appearance, income gossip, fan wars, or allegations, and no unnamed hints. Disputes only when a court or the artist's own public statement is the source and the point is a rule (e.g. contract length, master ownership).
- Suicide, self-harm, eating disorders, violence: out of scope.
- Regulations: official text, article number, year of the version in force. Neutral.
- Say 「常见做法」 only when at least two independent sources describe it; otherwise 「某团队的做法」.

## Final reply (short)
Path, counts [V]/[~]/CNV, ★ items you could not verify, presets you corrected, anything that contradicts a lesson's argument.
