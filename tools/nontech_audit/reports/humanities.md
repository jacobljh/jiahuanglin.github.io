# Humanities cluster audit (2026-12-06)

Tracks: `history` (18), its orphan sources `sapiens` (14) and `world_history` (14), `anthropology` (15), `philosophy` (20),
`liu_zhongjing` (20), `antifragile` (16). This audit was read-only. I read lessons in full where the brief asks for it
(the orientation, the densest lesson and the last lesson of each track, plus every lesson named below). For every other
lesson I read the title, subtitle, 线性回顾 / `.chain` strip, the h2 list and the 下一步 closing, extracted by script.
`dom_probe.js` was run on every lesson file of the seven folders. No heavy checks were needed.

Legend: **error** = wrong, with a source. **(verify)** = I think it is wrong or stale but could not confirm it.
**balance** = true but one-sided.

---

## 1. history: 人类与文明简史 (18 lessons)

Commit eeff5a1e (2026-07-03) built this track by merging Harari-style 人类简史 (the mechanism line) with a chronology
(世界文明史). It is a real merge, not two books stapled together. The lessons are chronological, and every one opens
with a 线性回顾 box (上一课 / 留下的问题 / 本课新增) and closes with a 下一步 that names the next lesson.

### Engine
- **As stated (00):** 「引擎是共同虚构……轨迹是复杂度一级级累积、连接一圈圈扩大」.
- **Is it used?** Only in half of the lessons. Fiction does the work in 01, 02, 07, 08, 09, 13 and 14. The lessons that
  carry the most causal load are driven by other forces, and the fiction engine is not consulted there:
  - 03 and 04: surplus and geography;
  - 06: metal scarcity;
  - 10: connectivity and plague;
  - 11 and 12: Diamond's geography;
  - 15: energy.

  Even so, 17 closes with 「它自始至终只有一个主角——虚构的力量」, which the chain does not earn.
- **Better engine:** three state variables that every lesson updates.
  1. **Energy and surplus per person.** This is the ceiling on how many non-farmers a society can feed (03, 04, 15).
  2. **Cooperation scale**, which shared fictions and institutions raise (01, 02, 07, 08, 09, 14).
  3. **Connectivity**, the network that carries ideas, goods and germs (09–12, 16). This is David Christian's
     "collective learning", which the track already cites in 10.

  Every lesson would then say which variable it moves. That makes 04, 06, 12 and 15 derivations instead of detours.
  Only 00 and 17, plus one sentence in each 线性回顾, need to change.

### Chain
The chain is good overall: 17/17 seams match and every 留下的问题 is the previous 下一步. Problems:
- **06 → 07 misorder.** `07_money.html` places money after Iron-Age coinage and narrates 「从物物交换到通货」. But
  `05_writing_and_numbers.html` has already taught that writing grew out of Sumerian debt and tax accounts. A unit of
  account and credit therefore existed about two thousand years before coins. The chain contradicts itself, and it also
  contradicts `economics/16_money.html`, which presents the barter story as a myth (it cites Graeber and Selgin).
  - Fix: open 07 from 05's ledgers ("credit first, coin later"). Keep the "fiction of trust" mechanism, drop the
    village-barter story, and link economics 16 for the double-coincidence mathematics.
- **12 is a declared "zoom-back".** The lesson says so itself (体例提示). That is fine, but it re-teaches 04's two
  Diamond pillars (domesticable species, continental axes) almost verbatim. Fix: shrink 04 to the river-surplus argument
  and let 12 own Diamond in full.
- **16 → 17 jumps from 1950 straight to futurology.** Nothing covers 1991 to today: the end of the Cold War, China's
  re-emergence, the internet and the climate. Missing link: "1991 之后：一个世界、多个中心". It is forced by 16's
  "single system" and forces 17's "power without direction".
- **Order:** keep the current order, with the 07 fix and the new lesson between 16 and 17.

### Correctness
I read 00, 10 (the densest lesson), 16 and 17 in full, and spot-checked 01–03, 05–07, 11 and 12.

| File | Quoted phrase | Issue | Source |
|---|---|---|---|
| `02_imagined_order_and_flood.html` | 「到大约 1 万多年前，地球上就只剩智人这一种人类了」 | **error / stale.** This is Harari's 2011 dating, which rested on the old *H. floresiensis* date of about 12 ka. The re-dating puts *floresiensis* skeletons at 100–60 ka and its tools at about 50 ka. Neanderthals vanish by about 41–39 ka. The last other humans were therefore gone by roughly 40,000 years ago (Denisovan timing is uncertain). | Sutikna et al. 2016, *Nature* 532:366; Higham et al. 2014, *Nature* 512:306 |
| `10_medieval_eurasia.html` | 「四大汗国（元、察合台、窝阔台/伊利、金帐）」 | **error.** It merges two distinct khanates into one slot. The usual Western list is Yuan, Chagatai, Ilkhanate, Golden Horde; the Chinese 四大汗国 are 钦察、察合台、窝阔台、伊儿 (with the Yuan counted separately). | Standard references (e.g. Britannica, "Mongol empire") |
| `10_medieval_eurasia.html` | table: 「活字印刷（毕昇，11 世纪）……西传后在欧洲引发信息爆炸」 | **error (overclaim).** No transmission of Bi Sheng's movable type to Europe is documented, and Gutenberg's press (c. 1450) is generally treated as an independent invention. Paper's westward path is documented. §6 of the same lesson is more careful (「与欧洲的活字印刷结合」). Label the transmission as a hypothesis. | Britannica, "printing" (verify the wording you adopt) |
| `07_money.html` | 「先设想一个还没有钱的村庄……以物易物」, presented as the historical origin of money | **error (framing).** No society with a barter economy preceding money has been documented. Credit and money of account predate coins (see 05). | Humphrey 1985, *Man* 20(1); `economics/16_money.html` (same library) |
| `01_cognitive_revolution.html` | 0 hedges in the lesson; 「约 7 万到 3 万年前……突变」; Dunbar 150 as 「硬天花板」 | **balance.** The "revolution" as a sudden event is contested: symbolic behaviour accumulates gradually from about 300 ka, and *H. sapiens* is dated to about 300 ka at Jebel Irhoud. Dunbar's 150 has a 95% CI of roughly 2–520 when it is re-estimated. Both claims need the 一家之言 tag the rest of the track uses. | McBrearty & Brooks 2000, *J. Hum. Evol.* 39:453; Hublin et al. 2017, *Nature*; Lindenfors et al. 2021, *Biol. Lett.* 17:20210158 |
| `06_bronze_iron_axial.html` | 印度 「公元前 6—5 世纪 释迦牟尼」 | **(verify).** Most current scholarship puts the Buddha's death around 400 BCE ±20, which means the 5th–4th century. | Bechert (ed.) 1991–97; Gombrich 1992 |
| `16_modern_world.html` | 「幸福却是个体的、几乎持平的」 | **balance.** The text attributes this to Harari, but the Easterlin paradox is contested: life satisfaction rises with income both across countries and within them. Add a "contested" note and link `psychology/13`. | Stevenson & Wolfers 2008, *Brookings Papers* |
| `05_writing_and_numbers.html` | 「印加 quipu 能管帝国财政却记不下叙事」 | **(verify).** Whether khipu could record narrative is an open research question (Urton; Hyland 2017). | Hyland 2017, *Current Anthropology* 58(3) |

### Staleness (Dec 2026)
This track has little dated material. The only items are `02`'s extinction date (above) and `01`'s Peugeot example
(「雇着二十万人」, now part of Stellantis), which is cosmetic.

### Widgets
`dom_probe`: 13/18 clean.
- **Math.random (house rule: widgets must be deterministic):**
  - `02_imagined_order_and_flood.html`: throws at load, so it draws nothing in the probe;
  - `06_bronze_iron_axial.html`: `#w03-cut`;
  - `17_future_of_sapiens.html`: `reseed`.
  - The same widgets fail in the orphan copies `sapiens/02` and `sapiens/13` and `world_history/03`.
- **No range slider with an id (EPUB sweep only):** `09_universal_religions_silk_road.html` and
  `11_age_of_exploration.html`.
- **Teaching value:** 02's widget teaches "a shared rule creates order" but not the lesson's second half (the 「洪水」
  dispersal). `sapiens/03_the_flood.html` had a clean dispersal widget ("扩散波如何推平一片片大陆"). Port it when
  folding the orphans.

### Teaching quality
- **Quote styles are mixed by source book.** Lessons 06, 07, 12, 13, 14 and 16 use "" (from world_history), while the
  other lessons use 「」. Normalize to 「」.
- **No self-checks anywhere** (0/18). There are 常见误解 boxes in all 18, but no question the reader answers.
- **Walls of text:** `16_modern_world.html` §2 (four ideologies) and `13_scientific_revolution.html` §8 (Enlightenment)
  should each become a comparison table.
- **Gendered pronouns for unspecified people:**
  - `03`: 「农民能养活的总人数是 N（含他…」;
  - `15`: 「农民耕一辈子地，他…」;
  - `16`: 「一个人不再被家族村庄死死绑定，他才能…」.

### Overlaps (owner first)
| Topic | Pair | Owner |
|---|---|---|
| Money | `economics/16_money` ↔ `history/07_money` | economics owns the mechanism; history keeps chronology and the "trust" story |
| Credit, growth | `economics/17_banks_credit`, `21_growth` ↔ `history/14_capitalism` | economics |
| Imagined order and obedience | `regimes/01_obedience_coordination`, `politics/04_sovereignty_legitimacy` ↔ `history/02` | history introduces it; regimes formalises it as coordination |
| Geography sets the start | `world_regions/01–02`, `geography/10–12` ↔ `history/04`, `12` | world_regions owns the present; history owns the causal past |
| European fragmentation | `world_regions/19_western_europe` 「分裂为什么成了发动机」 ↔ `history/11` §1, `15` §4 | history (and see liu_zhongjing 13) |
| Nations and ideologies | `politics/09_nation_identity`, `politics/11_ideologies` ↔ `history/16` §1–2 | politics owns the concepts; history keeps the narrative |
| Empires (China, Ottoman) | `world_regions/04`, `15` ↔ `history/08` | history |
| Happiness paradox | `psychology/13`, `15` ↔ `history/16` §6 | psychology |
| Universal religion | `anthropology/10_religion_ritual` ↔ `history/09` | different angles (function vs spread); cross-link both ways |

### Gaps
- **1991–today:** see the Chain section.
- **The non-Eurasian world before contact.** Mesoamerica, the Andes and West Africa (Mali, Songhai) appear only as
  victims in 11–12. Add "美洲与非洲：另起炉灶的文明", placed after 04. It is forced by 04's "geography sets the start"
  and forces 12's comparison. It also makes the Diamond test fair.
- **Demographic transition.** Energy → population → falling fertility. It is forced by 15 and forces 16's Great
  Acceleration.

### Verdict
**update.** Fold in the orphan remnants (section 2), fix the money lesson, re-state the engine in 00 and 17, make five
factual fixes, fix three widgets, add one lesson. About 9 lessons touched, plus 1 new.

---

## 2. Orphans: `sapiens` (14) and `world_history` (14)

Neither folder is in `all_lessons/index.html`, but they are still served and linked.

### Inbound links (grep of `all_lessons/` and `tools/`)
18 lesson or index files across 8 tracks link to them:
- `anthropology/lessons/14_global_present.html` (L169, L171: also the "下一课" footer), `anthropology/lessons/index.html` (L163);
- `chemistry/lessons/14_chemistry_of_life.html` (L162), `chemistry/lessons/index.html` (L171);
- `cosmos/lessons/15_unification.html` (L150), `cosmos/lessons/index.html` (L179);
- `drinks/lessons/16_why_we_drink.html` (L83, L85), `drinks/lessons/22_what_makes_a_good_bar.html` (L95, L130);
- `geography/lessons/14_synthesis.html` (L118, L133), `geography/lessons/index.html` (L167);
- `philosophy/lessons/19_looking_back.html` (L73, L114), `philosophy/lessons/index.html` (L203);
- `politics/lessons/03_social_contract.html` (L80 → `sapiens/02`), `04_sovereignty_legitimacy.html` (L97 → `sapiens/02`),
  `09_nation_identity.html` (L39 → `sapiens/07`, L51 → `sapiens/02`), `13_unsolved.html` (L129), `politics/lessons/index.html` (L161);
- `travel/lessons/21_why_we_travel.html` (L105).

Tooling also references them:
- `tools/epub/volumes.py` L303 (`_p("sapiens", …)`) and L313 (`_p("world_history", …)`). **The "civilization" e-book
  currently packs `history` and `world_history` together, so about 10 lessons appear twice, nearly verbatim.**
- `tools/psy_qa/{lessons*.json, make_plans*.py, briefs/BIBLE.md}` list them as related tracks. These are tooling only.

`apply_moves.py` rewrites hrefs but not the **link text**. The words 《人类简史》 / 《世界文明史》 also appear in
anthropology 14, geography 14, philosophy 19, politics 13, cosmos 15, chemistry 14, travel 21 and drinks 16. They need a
manual edit to 《人类与文明简史》.

### Is each orphan lesson fully in `history`?
I compared h2 sets and grepped key passages. Most sections were carried over near-verbatim: for example,
`world_history/04` §3 matches `history/06` §5, and `world_history/07` + `08` match `history/10` §1–8.

| Orphan | → history | Fully in? | Must fold first |
|---|---|---|---|
| sapiens/00 orientation | 00 | yes | — |
| sapiens/01 cognitive revolution | 01 | yes (same text) | — |
| sapiens/02 imagined order | 02 | yes | — |
| sapiens/03 the flood | 02 §5–7 | text yes | **widget** (dispersal wave, probe-clean) is better than history 02's broken one; port it |
| sapiens/04 agricultural revolution | 03 | yes | — |
| sapiens/05 writing & numbers | 05 | yes | — |
| sapiens/06 money | 07 | yes | — |
| sapiens/07 empires | 08 | yes | — |
| sapiens/08 religion | 09 | **no** | §5 「三股力，同一个方向」: the money / empire / religion "统一力" table, i.e. the synthesis of Harari Part 3. Put it in history 09's closing. (§6 "过去即权威" is already in history 13 §1.) |
| sapiens/09 scientific revolution | 13 | yes | — |
| sapiens/10 capitalism | 14 | yes | — |
| sapiens/11 industrial revolution | 15 | **no** | §6 「消费主义：为过剩的产能造一个新欲望」 is absent from history 15 and 16. Fold it into 15 §3 (or 16 §6, where it feeds the happiness paradox). |
| sapiens/12 globalization | 16 | yes (violence decline, state and market replacing family) | — |
| sapiens/13 future of sapiens | 17 | yes | — |
| world_history/00 orientation | 00 | yes | — |
| world_history/01 threshold | 03 §4–8 | yes | — |
| world_history/02 river civilizations | 04 | yes | — |
| world_history/03 bronze to iron | 06 §1–4, 6 | yes | — |
| world_history/04 axial age | 06 §5 | text yes | widget (四地叠到一条轴) dropped; optional |
| world_history/05 classical empires | 08 §3–4 | yes | — |
| world_history/06 religions & silk road | 09 | yes | — |
| world_history/07 Islamic golden age | 10 §1–4 | text yes | widget 「领先是流动的」 dropped; optional |
| world_history/08 Mongols | 10 §5–8 | yes | — |
| world_history/09 exploration | 11 | yes | — |
| world_history/10 guns, germs, steel | 12 | yes | — |
| world_history/11 scientific revolution | 13 | yes | — |
| world_history/12 industrial revolution | 15 | **no** | §3 「为什么是 18 世纪，而不是更早？」 timing table (four forces × the lesson each grew from). Fold it into 15 §4. |
| world_history/13 modern world | 16 | yes | — |

**Fold first (three small folds, about 1 hour):** sapiens/08 §5 → history 09; sapiens/11 §6 → history 15;
world_history/12 §3 → history 15. Optionally port the sapiens/03 widget into history 02.

### Redirect plan
Write it as `tools/consolidate/moves/humanities_history.json` in the existing format, then run `apply_moves.py`.
History h2s carry no ids, so the moves have no anchors. Add `id`s to history 02 §5, 06 §5 and 10 §5 if anchors are wanted.

```json
[
 {"from":"sapiens/lessons/index.html","to":"history/lessons/index.html","why":"merged into 人类与文明简史"},
 {"from":"sapiens/lessons/00_orientation.html","to":"history/lessons/00_orientation.html","why":"merged"},
 {"from":"sapiens/lessons/01_cognitive_revolution.html","to":"history/lessons/01_cognitive_revolution.html","why":"merged"},
 {"from":"sapiens/lessons/02_imagined_order.html","to":"history/lessons/02_imagined_order_and_flood.html","why":"merged"},
 {"from":"sapiens/lessons/03_the_flood.html","to":"history/lessons/02_imagined_order_and_flood.html","why":"merged (+widget ported)"},
 {"from":"sapiens/lessons/04_agricultural_revolution.html","to":"history/lessons/03_agricultural_revolution.html","why":"merged"},
 {"from":"sapiens/lessons/05_writing_and_numbers.html","to":"history/lessons/05_writing_and_numbers.html","why":"merged"},
 {"from":"sapiens/lessons/06_money.html","to":"history/lessons/07_money.html","why":"merged"},
 {"from":"sapiens/lessons/07_empires.html","to":"history/lessons/08_empires.html","why":"merged"},
 {"from":"sapiens/lessons/08_religion.html","to":"history/lessons/09_universal_religions_silk_road.html","why":"merged (+三股统一力 table)"},
 {"from":"sapiens/lessons/09_scientific_revolution.html","to":"history/lessons/13_scientific_revolution.html","why":"merged"},
 {"from":"sapiens/lessons/10_capitalism.html","to":"history/lessons/14_capitalism.html","why":"merged"},
 {"from":"sapiens/lessons/11_industrial_revolution.html","to":"history/lessons/15_industrial_revolution.html","why":"merged (+消费主义)"},
 {"from":"sapiens/lessons/12_globalization.html","to":"history/lessons/16_modern_world.html","why":"merged"},
 {"from":"sapiens/lessons/13_future_of_sapiens.html","to":"history/lessons/17_future_of_sapiens.html","why":"merged"},
 {"from":"world_history/lessons/index.html","to":"history/lessons/index.html","why":"merged"},
 {"from":"world_history/lessons/00_orientation.html","to":"history/lessons/00_orientation.html","why":"merged"},
 {"from":"world_history/lessons/01_threshold_of_civilization.html","to":"history/lessons/03_agricultural_revolution.html","why":"merged"},
 {"from":"world_history/lessons/02_river_civilizations.html","to":"history/lessons/04_river_civilizations.html","why":"merged"},
 {"from":"world_history/lessons/03_bronze_to_iron.html","to":"history/lessons/06_bronze_iron_axial.html","why":"merged"},
 {"from":"world_history/lessons/04_axial_age.html","to":"history/lessons/06_bronze_iron_axial.html","why":"merged"},
 {"from":"world_history/lessons/05_classical_empires.html","to":"history/lessons/08_empires.html","why":"merged"},
 {"from":"world_history/lessons/06_universal_religions_silk_road.html","to":"history/lessons/09_universal_religions_silk_road.html","why":"merged"},
 {"from":"world_history/lessons/07_islamic_golden_age.html","to":"history/lessons/10_medieval_eurasia.html","why":"merged"},
 {"from":"world_history/lessons/08_mongols_eurasia.html","to":"history/lessons/10_medieval_eurasia.html","why":"merged"},
 {"from":"world_history/lessons/09_age_of_exploration.html","to":"history/lessons/11_age_of_exploration.html","why":"merged"},
 {"from":"world_history/lessons/10_guns_germs_steel.html","to":"history/lessons/12_guns_germs_steel.html","why":"merged"},
 {"from":"world_history/lessons/11_scientific_revolution.html","to":"history/lessons/13_scientific_revolution.html","why":"merged"},
 {"from":"world_history/lessons/12_industrial_revolution.html","to":"history/lessons/15_industrial_revolution.html","why":"merged (+18 世纪 timing table)"},
 {"from":"world_history/lessons/13_modern_world.html","to":"history/lessons/16_modern_world.html","why":"merged"}
]
```

After running the moves:
- edit the link text in the 8 lessons listed above;
- fix the footer in `anthropology/14` (「下一课 人类简史 / lessons」 → 人类与文明简史);
- edit `tools/epub/volumes.py`: "humankind" = anthropology + history, and drop world_history from "civilization" or
  make "civilization" world_regions;
- drop the orphans from `tools/psy_qa` related-track lists.

**Verdict for both orphans:** **retire (merge into history)** after the three folds. Neither is a practice track; they
are superseded duplicates.

---

## 3. anthropology: 人类学 (15 lessons)

### Engine
- **As stated (00):** 「引擎：文化是人类的生存方式，眼睛是把熟悉变陌生」, with five properties of culture in 01
  (learned, shared, symbolic, integrated, adaptive).
- **Is it used?** Weakly. After 01 the lessons follow the standard introductory-textbook order (Kottak's chapter
  sequence): relativism, fieldwork, language, subsistence, exchange, kinship, gender, politics, religion, rites, race,
  origins, globalization. Each lesson applies the "make it strange" lens, but none is derived from the engine.
- **Better engine:** "humans are the cultural species, and each institution solves a recurring problem." Two parts:
  1. **Cumulative cultural learning** explains why culture outruns genes (01, 13).
  2. **The recurrent problems every group must solve** generate the rest: eating (05), moving goods (06), allies and
     heirs (07), dividing labour (08), deciding and keeping order (09), explaining misfortune (10), and moving people
     between statuses (11).

  The 「同一个婴儿，三个世界」 hook then becomes "same problems, different solutions", which forces each lesson in turn.
  The source is Henrich, *The Secret of Our Success* (2016), plus classical functionalism.

### Chain
- **01 ↔ 13 teach the same thing twice.** 01 teaches 「未完成的动物……超长的婴儿期」 and 13 §3 teaches
  「超长的童年：为学习文化开的一扇窗」. 13 §4 (culture rewrites genes) is the natural ground for 01's
  「最快的适应系统」. Move 13 (human origins) to position 01 or 02, so the biology comes before the culture built on it.
- **11 → 12 is a topic switch, not a forced step.** The bridge 「至此我们一直把文化差异当作迷人的多样性来欣赏……可历史上」
  pivots to a new subject. In the problem-solution engine, race fits after 02 (relativism) as "the folk category that
  the relativist eye dismantles", or after 13 (origins) as "one young species".
- **06 → 07** (「还有一张更深的义务之网，它甚至先于交换」) is asserted rather than forced. With the new engine it is
  forced: exchange needs trusted partners, and kinship is the first trust technology.
- **Proposed order:** 00, 13 origins, 01 culture, 04 language, 02 relativism, 12 race, 03 fieldwork, 05 subsistence,
  06 exchange, 07 kinship, 08 gender, 09 politics, 10 religion, 11 rites, 14 global present.

### Correctness
I read 00, 04, 08 and 13 in large part, the numeric parts of 12 and the closing of 14.

| File | Quoted phrase | Issue | Source |
|---|---|---|---|
| `08_gender.html` §2 | 「如果某种活计真由身体决定，它应该在全世界都落在同一性别头上……结论很硬」 | **balance.** The cross-cultural record also shows strong regularities: in Murdock & Provost's 185-society sample, hunting large game, metal-working, smelting and lumbering are male in more than 95% of societies. The lesson's own 「普遍的是要分工」 concedes part of this. State both halves: some allocations are near-universal tendencies, many others flip. | Murdock & Provost 1973, *Ethnology* 12(2):203–225 |
| `04_language_symbols.html` §4 | 「缺少数词的语言使用者，并非丧失了数量概念」 | **(verify) / nuance.** Approximate number is intact, but Pirahã and Munduruku speakers fail *exact* matching above about 3 in memory tasks. This is the best evidence for a *moderate* Whorfian effect, so it should not sit with the counter-examples. | Gordon 2004, *Science* 306:496; Frank et al. 2008, *Cognition* 108:819 |
| `12_race.html` | Lewontin 85 / 8 / 7 % | Correct (85.4 / 8.3 / 6.3). **Balance:** add "Lewontin's fallacy". Many loci together *can* sort continental ancestry, and that does not make race a natural kind. Without this, a sceptical reader is left without the standard counter-argument. | Edwards 2003, *BioEssays* 25:798 |
| `13_human_origins.html` | Lucy 「约 320 万年前」, Lomekwi tools 「约 330 万年前」, 6–7 Ma split, out of Africa 「6 ~ 7 万年前」 | Correct. *H. sapiens* at about 300 ka (Jebel Irhoud) is missing; add it, because history 01 also needs it. | Hublin et al. 2017 |

### Staleness
None found. The track rests on classic 20th-century ethnography: Mauss, Malinowski, Evans-Pritchard, van Gennep,
Turner, Douglas.

### Widgets
`dom_probe`: 7/15 clean. All 8 failures (00, 02, 04, 05, 06, 07, 08, 13) are "no range slider with an id". That is an
EPUB-capture problem only; no widget throws. The widgets match their lessons (for example, 07's kin-rule switcher and
12's cline-cutting tool are good).

### Teaching quality
- **Gendered pronouns for a generic person:**
  - `00`: 「二十年后，他会长成三个……成年人」 and 「婴儿换文化输入，看他…」;
  - `01`: 「婴儿抱去别处，他…」;
  - `10`: 「个人独处时绝不会有的亢奋与归属感，他…」;
  - `12`: 「一个人的肤色，就该能相当可靠地推断他…」.
- **No self-checks** (0/15).
- **Quotes:** the track uses "" exclusively (2,056 quote marks, no 「」), unlike its neighbours.

### Overlaps
| Topic | Pair | Owner |
|---|---|---|
| Subsistence and surplus | `history/03` ↔ `anthropology/05` | history keeps the chronology; anthropology owns the typology (forager → industrial) |
| Gift and exchange | `economics/16_money` ↔ `anthropology/06` | anthropology owns reciprocity; economics owns money |
| Political power | `politics/01–02`, `regimes/01` ↔ `anthropology/09` | anthropology owns stateless order and band→state; politics owns the state |
| Religion | `history/09` ↔ `anthropology/10` | anthropology owns function; history owns spread |
| Human origins | `history/01–02` ↔ `anthropology/13` | anthropology (if it moves first) |
| Language | `psychology/21` ↔ `anthropology/04` | psychology owns cognition; anthropology owns linguistic relativity |
| WEIRD samples | `psychology/22_culture` ↔ `anthropology/01–02` | psychology owns WEIRD; anthropology owns relativism |

### Gaps
- **Cumulative culture** (Henrich: why a lone genius cannot rebuild a kayak). It is forced by 01's
  「最快的适应系统」 and forces 04 (language as the transmission channel).
- **Medical anthropology** (illness vs disease). It is forced by 10 (explaining misfortune) and forces 11.

### Verdict
**update**, with a light re-chain:
- move 13 forward and merge the duplicated childhood material;
- restate the engine in 00 and 01;
- re-forge four seams (06/07, 11/12, 12/13, 13/14);
- balance 08 and 12, and add the nuance to 04;
- normalise pronouns and quotes.

About 8 lessons touched, plus 1 optional new lesson.

---

## 4. philosophy: 哲学 (20 lessons)

### Engine
- **As stated (00):** 「那串问不完的『为什么』」, the demand for reasons, aimed at 「你以为最牢靠的三样东西」:
  knowledge, self and value.
- **Is it used?** Yes. It is the best-executed engine in the cluster.
  - 01–06 are a genuine derivation: validity needs true premises (01), Descartes (02), JTB and Gettier (03), the
    Münchhausen trilemma (04), Hume and Kant (05), Popper and Kuhn (06).
  - 07–11 are driven by "what survives the doubt is the 'I'".
  - 12–15 follow "I still must act".
  - 16–18 follow "remove the guarantor".
  - 19 closes the chain explicitly.
- **Better engine:** none needed. Optionally name Kant's three questions (what can I know / what am I / what ought I to
  do) as the three parts.

### Chain
All 19 seams are forced, and several are excellent: 06 → 07 is 「科学只够得着模型」 and 10 → 11 is 「掉头对准我唯一确知的心」.
Minor points:
- **15 → 16** (justice → God) is forced by 「找地基」, but it skips the obvious secular candidate, moral realism /
  intuitionism, which 12 named only in passing.
- **Bayesian confirmation is missing between 06 and 07.** It is the mainstream modern answer to "confirmation is
  impossible", and without it 06 leaves the reader thinking Popper and Kuhn exhaust the options.

### Correctness
I read 06 and 10's LLM section in full, 19 §3, and checked every dated attribution: Frege 1879, *Principles* 1644,
Albert 1968, *Treatise* 1739, *Enquiry* 1748, *Logik der Forschung* 1934, Kuhn 1962, Nagel 1974, Jackson 1982,
Chalmers 1995, Moore 1903, Kant 1785, Foot 1967, Mill 1863, Hobbes 1651, Locke 1689, Rousseau 1762, Rawls 1971,
Nozick 1974, Camus 1942, *Tractatus* 1921. All are correct.

| File | Quoted phrase | Issue | Source |
|---|---|---|---|
| `00_orientation.html`, `19_looking_back.html` §3 | 「他自己的总结是那句名言："我知道我一无所知"」 | **error.** The formula is not in Plato. In *Apology* 21d Socrates says he does not think he knows what he does not know. The paradoxical "I know that I know nothing" is a later gloss. | Fine 2008, *Oxford Studies in Ancient Philosophy* 35 |
| `19_looking_back.html` §3 | heading 「东方的回响」 | **balance.** Of the section's three examples, only 庄子 is Eastern; the other two are Socrates and Wittgenstein. That is the entire non-Western content of the track. | — |
| `06_philosophy_of_science.html` | Neptune vs Vulcan presented as 「库恩最锋利的一刀」 | **nuance.** That pair is the standard Duhem–Quine / Lakatos illustration, not Kuhn's own example. Attribute it as "the Duhem–Quine problem, which Kuhn radicalised". | Lakatos 1970 |

### Staleness
`10_other_minds.html` 「当代回声：大语言模型」 is written generically, with no model names or dates, so it ages
well. It should link `computational_mind/08` and `09`.

### Widgets
`dom_probe`: 5/20 clean.
- **Real defect:** `07_appearance_reality.html` `#w07-shuffle` uses Math.random.
- **DOM-only widgets (EPUB capture blank, no runtime error):** 00, 01, 02, 03, 04, 12 and 13 have no `<canvas>`, so the
  probe reports 「never draws」. Either add a canvas or teach the EPUB builder to snapshot DOM widgets.
- **No-id slider (EPUB only):** 05, 06, 09, 15, 16, 18 and 19.
- **Teaching value:** the widgets do teach their points. The best are 06's falsification machine and 15's veil of
  ignorance.

### Teaching quality
- **Quote marks** are mixed within the track: 1,076 "" against 1,574 「」.
- **Gendered pronouns for a generic person:**
  - `10`: 「个人——你凭什么知道他…」;
  - `13`: 「一个人推下去当刹车工具，就是把他…」;
  - `17`: 「婴儿般满足的智力水平：他…」.
- **No self-checks** (0/20), although several widgets work as self-checks.
- **English/Chinese:** terms are glossed consistently (中文 + English in parentheses). Good.

### Overlaps
| Topic | Pair | Owner |
|---|---|---|
| Social contract | `politics/01`, `03_social_contract` ↔ `philosophy/14` | philosophy owns the argument (Hobbes / Locke / Rousseau); politics owns institutions and the monopoly of violence |
| Distributive justice | `politics/08` ↔ `philosophy/15` | philosophy (Rawls / Nozick); politics should link instead of re-teaching |
| Consciousness | `computational_mind/09`, `psychology/04` ↔ `philosophy/09` | philosophy owns the hard problem; computational_mind owns theories |
| Free will | `psychology/23_self` (Libet, Schurger 2012) ↔ `philosophy/11` | philosophy; add a link to psych 23's evidence review |
| Induction and black swans | `antifragile/05_turkey_problem` ↔ `philosophy/05`, `06` | philosophy owns the problem; antifragile owns fat tails. Neither track links the other. |
| Scientific method | `psychology/01–02`, `history/13` ↔ `philosophy/06` | philosophy owns the logic; history owns the event |

### Gaps
- **Chinese and Indian philosophy.** For a Chinese-language library this is the largest gap in the cluster.
  - "无我：佛教的捆束论": forced by 08's Parfit reductionism, forces 09.
  - "孟荀之争：人性与德性": forced by 13's virtue ethics, forces 14 (礼 vs 法 vs contract).
  - Optionally "名家与墨辩" after 01.
- **Bayesian epistemology**: forced by 06, forces 07.
- **Applied ethics** (AI, animals, bioethics): forced by 13–15, forces 16. This could start an ethics extension (see
  the cluster section).

### Verdict
**keep** (minor fixes: Socrates quote, 19 §3, 07 widget, pronouns). I recommend a 3-lesson extension
(无我, 孟荀, Bayes). About 4 lessons touched, plus 3 new.

---

## 5. liu_zhongjing: 刘仲敬思想的逻辑 (20 lessons)

### Engine
- **As stated:** 「秩序不是免费的……存量：有生产、有消费、可输入、可输出、会折旧」 (03). The track first builds the
  machine (03–12), then puts it on a test bench (13–17).
- **Is it used?** Rigorously. Every lesson carries a `.chain` strip (被什么逼出 / 本课 / 逼出下一课), and all 19 seams
  match. The meta-engine, "take a grand theory apart, then knock out its premises one at a time", is the most
  transferable thing in the whole cluster. 19 turns it into a six-dimension checklist that can be applied to any theory.
- **Better engine:** none.

### Chain
No breaks or misorders. 00's DAG widget, which shows that 诸夏 is a leaf rather than a premise, is exactly the right
first move.

### Correctness
I read 01 §1–2 and the integrity section, the 13 data tables, 17 §5 and 19 §2–4. The track cites carefully: it uses
ranges, names its sources and separates 「他认为」 claims from its own.

| File | Quoted phrase | Issue | Source |
|---|---|---|---|
| `13_test_fragmentation.html` table; `19_what_survives.html` | 「政治不稳定（前三年内）……odds 上升约 2.7 倍（95% 置信区间 1.75–4.0）……表中效应量最大的单一变量」 | **(verify).** From memory, F&L 2003 Table 1 has "new state" (first two years of independence; coefficient about 1.7, odds about 5×) as a larger single effect than instability (coefficient about 0.6). The table also omits "new state" entirely. That variable bears directly on a secession programme and would *strengthen* the lesson's argument. The income effect 「每低 1,000 美元……高约 35%」 should be re-checked against the paper as well. | Fearon & Laitin 2003, *APSR* 97(1):75–90, Table 1 (I could not open the PDF from here) |
| `13_test_fragmentation.html` | 「纳戈尔诺-卡拉巴赫 ……2020 年各方阵亡约 7,000」 | **stale.** It omits the September 2023 Azerbaijani offensive, the exodus of more than 100,000 Armenians and the dissolution of the self-declared republic on 1 January 2024. It also omits the US-brokered Aliyev–Pashinyan declaration of August 2025 **(verify)**. This row is the clearest "frozen → re-war → erased" case in the table. | UNHCR 2023; Reuters 2023-09-28 |
| `01_who.html` | 「YouTube 每周访谈（2025 年底已逾 380 集）」; 「持续在台湾出版」 | **stale (verify).** This is a running count; date it, or drop the number. | — |
| `18_why_it_spreads.html` | names a private individual (王展) and their 2019 arrest | **sensitivity.** Not wrong, but this is a public page in a 通识 library. Confirm the source is a public record, and consider whether the name is needed for the point being made. | — |

### Neutrality and balance
**Overall: neutral in method and fair in tone.**
- The 立场声明 (不宣传/不批斗/不站队/不预测/不给行动建议) is repeated in 00 and 12.
- The steelman (03–12) is built before the critique.
- 19 lists **nine claims that stand before the seven that fall**, and names the strongest critiques as the two drawn
  from his own texts.
- The 「张献忠假设」 is confronted head-on rather than hidden.
- Living critics (阎克文, 梅祖蓉, 田方萌) are quoted with their own hedges.

**One real gap: the strongest pro-fragmentation scholarship is missing.** Test 13 tests "分裂 → 自由" only against the
record of modern state collapse since 1945. The serious academic case for his intuition is that Europe's fragmentation
into competing states drove its divergence. That case is never stated:
- Scheidel, *Escape from Rome* (2019);
- Mokyr, *A Culture of Growth* (2016);
- Ko, Koyama & Sng, "Unified China and Divided Europe", *IER* 2018. The memory notes say this paper was in the FACTS
  file, but it does not appear in any lesson.

Elsewhere the library itself endorses it: `history/11` §1 cites 多国竞争, and `world_regions/19` is titled
「分裂为什么成了发动机」. A fair test 13 should steelman with this literature and then show the difference:
competition among *stable, high-capacity* states is not the same as producing new states through collapse. That
distinction is exactly what the Czechoslovakia case already teaches.

### Kit
The research-first kit described in memory (`FACTS_lzj.md`, `FACTS_TEST_lzj.md`, `FACTS_CHINA_lzj.md`, the BIBLE and
`verify_lzj.js`) is **not in the repo**: there is nothing under `tools/` and nothing in git history. It lived in a
scratchpad that has since been wiped. The "FACTS as only source" guarantee therefore cannot be re-audited today.
- Recover it by transcript replay from
  `~/.claude/projects/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/526170e8-4cd3-4502-8475-ebf2adb01006.jsonl`
  (it contains `FACTS_TEST_lzj`), following the `scratchpad-wiped-recovery` recipe.
- Store it in `tools/lzj_qa/`.

### Widgets
`dom_probe`: 17/20 clean. 00, 02 and 09 have no id'd slider (EPUB only). No runtime errors. The widgets are the best in
the cluster, and each one tests a claim: 05's interior optimum, 17's information content, 18's R0.

### Teaching quality
- **Gendered pronoun for a generic believer:** 17's chain says 「一个真正的信奉者面前，他多半一条都不会接受」. Also
  `04` and `05`: 「统治者……他」. (他 used for Liu himself is fine.)
- **Self-checks:** none, but 19's six-dimension checklist exercise is effectively one.

### Overlaps
| Topic | Pair | Owner |
|---|---|---|
| Extraction and bureaucracy | `regimes/04`, `05` ↔ `liu_zhongjing/05` | regimes owns the theory; lzj applies it |
| Sudden collapse | `regimes/15_sudden_collapse` ↔ `liu_zhongjing/07`, `13` | regimes |
| Political decay | `politics/12_political_change` ↔ `liu_zhongjing/07`, `16` | politics |
| Nation invention | `politics/09_nation_identity`, `history/16` §1 ↔ `liu_zhongjing/11`, `14` | politics owns the concept; lzj owns the Hroch / Gellner test |
| China and Inner Asia | `world_regions/04`, `10` ↔ `liu_zhongjing/08`, `09` | world_regions owns the description; lzj owns the contested claim |

### Gaps
The only gap is test 13's missing steelman (above). The track presupposes `politics`, `regimes` and `world_regions`;
say so in 00 and link them.

### Verdict
**keep.** Fixes: verify and extend the F&L table, add the pro-fragmentation steelman to 13, update Nagorno-Karabakh,
date or drop the YouTube count, review the naming in 18, fix three pronouns, recover the kit. About 5 lessons touched.

---

## 6. antifragile: 反脆弱 (16 lessons)

### Engine
- **Implicit engine:** convexity. If an exposure's payoff is convex in volatility, then by Jensen's inequality
  volatility helps it, and if concave, volatility hurts (07). Lesson 15 itself says 「要带走的是凸性这把刀，而不是反脆弱这个口号」.
- **Is it used?** Partly. 03 already introduces 「凹 vs 凸」 and 06 reads curves, but the convexity is only defined in
  07. Lessons 08–11 (barbell, optionality, tinkering, via negativa) are then correctly derived from it.
- **Better:** state convexity as the engine in 00 and teach it in lesson 02 (see Chain).

### Chain
- **Misorder:** `07_nonlinearity.html` (convexity, Jensen) is used informally in `03` (「把直觉变精确：凹 vs 凸」) and
  `06` (the detector curves) before it is taught. Taught twice: 03 §2 and 07 §1.
- **Proposed order:** 00, 01 triad, 07 convexity, 02 overcompensation (convex dose–response), 03 organic vs mechanical,
  04 iatrogenics, 05 turkey, 06 detecting fragility, 08 barbell, then the rest unchanged.
- **Missing link: ruin and non-ergodicity.** Lesson 08 tells the reader to cap the downside but never says why ruin is
  categorically worse than loss. That reason is Taleb's later central idea: an absorbing barrier means time averages are
  not ensemble averages. Add "破产不可逆：遍历性", forced by 08 and forcing 09.

### Correctness
I read 10 §4, 12 §3 and 15 §3–4, and spot-checked 02 and 05.
- **12 Lindy.** 「预期剩余寿命大约等于它已经存活的时间」 holds only for a Pareto tail with α = 2, where E[remaining | age t] = t/(α−1).
  The lesson calls it a 「近似」, which is acceptable. Also credit Mandelbrot (1982) for the formalisation; the lesson
  goes straight from Lindy's deli to Taleb. **minor**
- **02 hormesis.** It is presented through Mithridates and exercise, which is fine. It needs a sentence saying that
  low-dose *radiation* or *toxin* hormesis in humans is contested, so readers do not generalise.
  **balance (verify the wording)**

### Book summary or critical teaching?
It is mostly a faithful re-ordering of *Antifragile*: every lesson cites its book chapter. However, it explicitly
refuses to be a cheerleader. 06, 09, 10 (「这命题本身也被批评得太狠」), 12 (「林迪是个好先验，不是铁律」) and
15 §3 critique the book: the label is near-unfalsifiable, theory matters, the author is polemical.

What it lacks is **evidence checks**. No lesson asks how strong the empirical support is for overcompensation in a given
domain, for iatrogenic medicine, or for Lindy on real book or technology lifetimes. Add one 「证据秤」 box per lesson,
reusing the psychology track's evidence-grading habit (`psychology/02`).

### Staleness
Only book dates (2012, 2018), and they are correct.

### Widgets
`dom_probe`: 10/16 clean.
- **Real defect:** `10_tinkering_vs_theory.html` `#w10-run` calls `Date.now`, which is non-deterministic.
- **DOM-only (EPUB capture blank):** `00`.
- **No-id slider (EPUB only):** 04, 05, 11, 15.
- **Teaching value:** the widgets teach their points; 07's Jensen-gap machine is the right centrepiece.

### Teaching quality
- **Gendered pronouns for a generic person:**
  - `04`: 「孩子替他…」;
  - `14`: 「一个人之所以反脆弱，正是因为他…」, plus 3 more in the same lesson;
  - `15`: 「…个人，而是他…」.
- **No self-checks** (0/16).
- **English and Chinese:** consistent; terms are glossed once.

### Overlaps
| Topic | Pair | Owner |
|---|---|---|
| Problem of induction | `philosophy/05`, `06` ↔ `antifragile/05` | philosophy; antifragile 05 should link it |
| Convexity | `valuation/04_duration_convexity` ↔ `antifragile/07` | antifragile owns the general idea; valuation owns bonds |
| Options | `valuation/15_optionality` ↔ `antifragile/09` | antifragile owns the life-choice framing; valuation owns pricing |
| Loss aversion, emotion | `psychology/09`, `13` ↔ `antifragile/13` | psychology |
| Long peace vs fat-tailed war | `history/16` §3 ↔ `antifragile/05` | Cirillo & Taleb 2016 (*Physica A*) critiques exactly history 16's 「相对暴力下降」. Make it a two-way link. |

### Gaps
- **Ruin and ergodicity** (above).
- **Fat-tail arithmetic:** why the sample mean lies in Extremistan. It is forced by 05 and forces 06. Today 05 states
  this verbally only.

### Verdict
**update.** Move 07 to position 02 and de-duplicate 03 §2. Add the ruin lesson, the evidence boxes, the philosophy
links, the Date fix and the pronoun fixes. About 6 lessons touched, plus 1 new.

---

## 7. Cluster: consolidation, overlaps, reading order

### Reading order between the tracks
The master index (`grp-tongshi`) currently runs: history → anthropology → psychology → computational_mind →
philosophy → antifragile → politics → regimes → liu_zhongjing → … → economics … → world_regions (last).

- **History → anthropology → philosophy is not the right order.**
  - **Anthropology should come first.** Its 13 (where the culture-capable ape came from) ends exactly where history
    01–02 begin (out of Africa → cognitive revolution). Its 05 (subsistence → surplus → inequality) feeds history 03–04.
    Its 14 already hands off to the history tracks. History uses culture, symbol, reciprocity and chiefdom→state
    without teaching them; anthropology teaches them.
  - **Philosophy depends on neither.** Its 09–11 depend on psychology and computational_mind, and the index already
    places it after them. Keep it there.
- **world_regions** should sit right after history, because it is the present tense of history's causal past. It is
  currently at the far end of the group.
- **liu_zhongjing** presupposes politics, regimes and world_regions (nation invention, state capacity, Inner Asia,
  Fearon–Laitin). Place it after world_regions.
- **antifragile** uses options and convexity, which valuation teaches later. It is self-contained enough to stay where
  it is, but give it a "see also" to valuation 04 and 15.
- **Proposed sequence:** anthropology → history → world_regions → politics → regimes → liu_zhongjing; and
  psychology → computational_mind → philosophy → antifragile.

### Consolidation
1. **Retire `sapiens` and `world_history`** via the moves file in section 2, after the three folds. Fix the EPUB
   volumes, because the "civilization" book currently duplicates content.
2. **Money:** a single owner (economics 16). history 07 is rewritten as the historical record and links it.
3. **Social contract and justice:** philosophy 14–15 own the theory; politics 03 and 08 should cut their re-derivations
   to a summary plus a link (the politics auditor decides).
4. **Induction:** philosophy 05–06 own it; antifragile 05 links it and keeps fat tails.
5. **Origins:** anthropology 13 owns human evolution; history 01–02 start from the cognitive revolution and link back.

### Missing tracks and lessons
- **Religion: missing as a track.** It appears only as function (anthropology 10) and spread (history 09). No lesson
  says what the major traditions actually teach or how they differ: Abrahamic monotheism, Buddhism, Hindu traditions,
  Confucianism as civil religion, Daoism. Also missing: secularisation and religion's resurgence, and the cognitive
  science of religion. Proposed: **《宗教的逻辑》**, a forced chain with the engine "religion = costly, credible
  commitment that scales trust (shared fiction plus ritual)". It would bridge anthropology 10–11, history 09 and
  philosophy 16.
- **History of science: missing as a track.** It is covered by one lesson (history 13) plus fragments in philosophy 06
  and the cosmos track. Proposed: **《科学是怎么来的》**, covering Greek, Islamic, Chinese and European
  instrument-makers, through to the 20th-century lab. Its engine would be 「把错误变便宜」 (measurement plus open
  criticism lowers the cost of being wrong). It would pair with philosophy 06.
- **Ethics: missing as a track, but better as an extension of philosophy** (12–15 plus the applied ethics, 孟荀, Bayes
  lessons proposed above). The `law` track partly covers institutional ethics.
- **Chinese thought and mainstream Chinese history.** The only China-focused intellectual-history track is
  liu_zhongjing, an adversarial study of a fringe thinker. A reader can therefore meet the contrarian reading of Chinese
  history before any mainstream one. Recommend either a **《中国思想的逻辑》** track (诸子 → 佛教中国化 → 理学 →
  近代), or at least the philosophy extension, plus a clear pointer from liu_zhongjing 00 to `world_regions/04` and
  `history/08`, `10`.

### Cross-cluster hygiene
- **Pronouns.** Generic 他 appears in history, anthropology, philosophy and antifragile; it needs a sweep. In
  liu_zhongjing only 04, 05 and 17 are generic; every other 他 refers to Liu himself.
- **No self-checks in any of the five tracks.** A three-question 「自测」 block before 常见误解 is cheap and adds the
  most teaching value per line.
- **Determinism violations:** history 02, 06, 17; philosophy 07; antifragile 10; plus the orphans, which will be
  retired.
- **EPUB:** most failures are "no id'd slider" or DOM-only widgets. This is one builder change (snapshot DOM widgets,
  fall back to the first control), not 30 lesson edits.

---

## 8. Top 10 changes (educational value per unit of effort)

1. **Retire `sapiens` and `world_history`** via the moves file (section 2) after three small folds. Then fix the link
   text in 8 lessons and `tools/epub/volumes.py`. This removes 28 duplicate pages and a duplicated e-book. About 2 hours.
2. **Rewrite `history/07_money.html` §1** from the barter myth to "credit first, coins later", and link
   `economics/16`. This removes a contradiction with history 05 and economics 16. One lesson.
3. **Seed the five non-deterministic widgets:** history 02, 06, 17; philosophy 07; antifragile 10. Five small edits,
   and they also fix the EPUB captures.
4. **Apply the six factual fixes:**
   - history 02: extinction date;
   - history 10: khanates, and the movable-type transmission;
   - philosophy 00 and 19: the Socrates quote;
   - history 06: the Buddha's dates (verify);
   - anthropology 04: number nuance.

   About 5 lessons.
5. **Restate history's engine** in 00 and 17 as energy/surplus × cooperation scale × connectivity, and hedge 01
   (cognitive revolution, Dunbar). 3 lessons.
6. **Antifragile: move convexity (07) to position 02** and de-duplicate 03 §2. This puts the engine before its uses.
   Renumbering plus 3 lessons.
7. **liu_zhongjing 13:** verify the Fearon–Laitin table and add the "new state" variable; add the Scheidel / Mokyr /
   Ko–Koyama–Sng steelman; update Nagorno-Karabakh. One lesson, which completes the track's balance.
8. **Reorder the master index:** anthropology → history → world_regions; and politics → regimes → liu_zhongjing.
   One file, no lesson edits.
9. **Pronoun sweep and a three-question 自测 block** across the five tracks. Mechanical, high value.
10. **New content.** First, the philosophy extension (无我, 孟荀, Bayes; 3 lessons). Then a 《宗教的逻辑》 track. Also
    recover the liu_zhongjing kit into `tools/lzj_qa/` from transcript `526170e8…jsonl` before it is lost for good.
