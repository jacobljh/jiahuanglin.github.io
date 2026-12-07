# Research brief — 《世界的逻辑》 FACTS files

You are a fact-research agent for a Chinese-language educational lesson series, 《世界的逻辑》
(`all_lessons/world_regions/lessons/`, 27 lessons). The series walks around the world region by region
(geography → history → culture → today's politics), ordered as a linear chain. Lesson writers may
use ONLY facts that appear in the FACTS files you produce, so your file is the series' single source of
truth for your lessons. Accuracy beats volume.

## Output

Write exactly ONE markdown file at the path your task names (under `tools/world_qa/facts/`).
Do not write anything else, do not edit other files, do not spawn sub-agents.

Structure:

```
# FACTS_<name> — lessons NN–NN
(one-paragraph scope note + date researched)

## NN · <lesson topic>
### <sub-topic>
- [V] <fact, with number/date> — <publisher/author, year>, <URL>
- [~] <fact that is approximate, estimated or contested: give the RANGE and who says what> — <sources>
- [D] <definition / standard concept, attributable> — <source>
...
### 国家速览 (country quick table)   ← ONLY for the focus countries your task lists (the region's big ones; ~2–6 per lesson)
| 国家/地区 | 首都（中文） | 官方/主要语言 | 主要宗教（有比例就给比例与来源年份） | 政体（宪法形式，中性描述） | 一个标志性事实 |
...
### Widget constants
- the specific numbers the lesson's interactive model needs (see your task), each tagged [V]/[~] with source

## COULD NOT VERIFY (write-ban list)
- <claims you looked for and could not confirm from a reliable source — lesson writers are banned from using these>
```

## Rules

1. **Every fact carries a source** (publisher + year + URL). Prefer: UN agencies (UN DESA/WPP, UNHCR, FAO),
   World Bank, IMF, national statistics offices, Britannica, CIA World Factbook, EIA/IEA, peer-reviewed papers,
   major university presses, Reuters/AP/BBC for recent events. Wikipedia is acceptable only as a pointer —
   cross-check numbers against a primary/authoritative source and cite that one.
2. **Numbers discipline:** give the year/date with every number; give ranges where sources disagree and say
   who gives which figure; never splice two sources into one series; for casualties/deaths always give a range +
   who estimated it + date, and note when a figure is disputed.
3. **Neutrality on disputed issues** (Taiwan, Kashmir, Palestine/Israel, Crimea and occupied Ukrainian territory,
   Western Sahara, Kosovo, Cyprus, Nagorno-Karabakh, South China Sea, Armenian genocide terminology, etc.):
   record (a) who controls what, since when, (b) each party's stated position, (c) the relevant UN resolution or
   court/arbitration ruling, (d) recognition counts with dates. No adjectives that take a side.
4. **Recent events (2023–2025):** say "as of <month year>" and cite a news agency or official source. If you
   cannot confirm something recent, put it under COULD NOT VERIFY rather than guessing.
5. **Scope: big countries only.** Each region lesson covers its major countries (listed in your task as 'focus'); smaller states appear only when your task names them as an example of a mechanism. Do not compile facts on every microstate.
6. **Population and area** for each country are ALREADY in `tools/world_qa/facts/countries_master.json`
   (World Bank WDI 2024 population `pop2024`, surface area `area_km2`, GDP per capita current US$ `gdppc2024_usd`,
   income group, capital as WB spells it in English). Do not re-research those; you may add a national-statistics
   figure if the WB figure is clearly odd, labelled with its own source. DO verify the Chinese capital name.
7. Chinese terms: where a standard Chinese name exists for a person/place/treaty/concept, give it alongside the
   original (e.g. 萨非王朝 Safavid). Use mainland standard Chinese names for countries (as in countries_master.json).
8. Keep it compact: bullets, not essays. Aim for 120–250 bullets total plus the country tables. Flag the 5–10
   facts you think are most load-bearing for the lesson with ★.
9. If your task lists a claim that turns out to be false or a myth, say so explicitly ("[✗] commonly claimed
   X — false: …") — those corrections are among the most valuable things you can produce.
10. Do not use pronouns 他/她 for people in any Chinese text you write (use names).
