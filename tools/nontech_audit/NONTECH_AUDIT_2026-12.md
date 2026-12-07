# Audit of the 通识 and sports tracks (2026-12-06)

**Scope.** 39 indexed tracks (795 lessons), plus:
- 10 practice tracks (`*_play`);
- 2 orphan folders (`sapiens`, `world_history`).

**Method.** Eight read-only auditors (Opus, high effort) each took one cluster, under
[AUDIT_BRIEF.md](AUDIT_BRIEF.md). Each one:
- read the orientation, the densest lesson and the final lesson of every track in full;
- read the opening and closing of every lesson;
- probed every widget;
- web-checked the facts that carry the most weight.

I spot-checked two or more findings per report; all of them held. The full evidence (files, quoted phrases, sources)
is in [reports/](reports/). Items marked **(verify)** there still need a primary source.

**Not run.** The energy and economics `verify.js` sat for more than 10 minutes behind other sessions' heavy jobs in the
heavy-run queue, so both were cancelled.

## 0. The one-line diagnosis

**The October–November tracks are sound. The June–July tracks are each fine on their own, but they were never joined
to one another.**

The October–November tracks are forced chains with a kit, so they have few errors and needed only factual updates:
- psychology, energy, regimes, world_regions, economics and law;
- beverages, and the rebuilt cooking.

The June–July tracks were each written as a standalone chain. The library then grew around them:
- lessons were renumbered;
- sibling tracks were added that teach the same idea;
- a newer track corrected an older claim, but the older track was never told.

So the problems are mostly **drift between tracks**, not bad lessons:
- broken or wrong cross-references;
- the same concept taught 3–5 times;
- the same error removed in one track and still taught in its sibling.

Factual errors are a short list. Staleness hits the obvious places: F1 2026, MLB/NFL/NHL rules, world events since
October, and 2026 energy prices.

## 1. First principles: what a 通识 curriculum is for, as one forced chain

A learner who wants to reason about the world from the bottom needs each subject *because* the previous one leaves a
question open. Read that way, the library already almost forms one chain. Its gaps are visible as missing links.

| # | Open question that forces the next step | Path (tracks, in order) | Missing link |
|---|---|---|---|
| A | To reason about anything you must handle quantity and uncertainty. | **推理的工具**: math Part I (00–18), plus 「指数与对数」 and 「方差、样本量与泊松」 | Both lessons are missing. Chemistry, energy, cosmos, geography and the sports tracks use them untaught. |
| B | What is the world made of, and what makes it change? | **物质与能量**: physics → cosmos → chemistry → geography → energy | **《物理的逻辑》** is missing. Engine: symmetries give conservation laws, and force is the rate of change of momentum. Geography comes before energy because energy builds on geography 01, 12 and 13. |
| C | How does matter become something that copies itself and acts? | **生命与心智**: biology → psychology → computational_mind (→ tech: world_models, RL) | **《生命的逻辑》** is missing. Engine: replication + variation + selection on an energy flow. Today chemistry 14 jumps straight to people. |
| D | How did minds become cultures and civilisations? | **人类与文明**: anthropology → history → (religion) → philosophy → antifragile | Anthropology must come **before** history: its 13 ends where history 01 begins. **《宗教的逻辑》** is missing. Chinese and Indian thought are thin. |
| E | How do many people live together: scarcity, power, rules? | **社会如何运转**: economics → politics → regimes → law → world_regions → liu_zhongjing (capstone: testing one thinker against all of the above) | Mostly complete. It lacks a self-check in any lesson. |
| F | How do you price a claim on the future? | **钱**: one finance chain (see §4.2) | — |
| G | How do you turn knowledge into skill? | **生活的手艺** (cooking_play → cooking → beverages → drinks → business), music → film, travel, training; **安全**: reconnaissance ↔ criminal_psychology | — |
| H | Rules create scarcity, and play is the rational response to it. | **运动**: a shared spine (§4.4) → the nine sports → the practice tracks | The spine is missing. Its ideas are re-derived in 3–7 tracks each. |

**Master-index change** (one file, no lesson edits). Split today's single 通识 group of 31 tracks into paths A–G, as
the tech side has 8 paths. Add path H for sports.

Then:
- re-run `tools/consolidate/path_banners.py` so every track index shows "before this / after this";
- fix the reading-order errors the auditors found:
  - anthropology before history;
  - world_regions directly after history and the politics path, instead of last;
  - geography before energy;
  - music before film.

## 2. Scorecard

The verdicts are:
- **keep**: minor fixes only;
- **update**: listed fixes;
- **re-chain**: rewrite as a forced chain with a kit;
- **merge** or **retire**.

| Track | N | Engine | Chain | Verdict | Effort (lessons) |
|---|---|---|---|---|---|
| math | 44 | 00–18 strong; 19–43 runs on a different engine (ML maths) | Part II linked from nowhere | update: split Part II into the tech path, add 2 lessons | ~12 + 2 new |
| cosmos | 16 | good | lesson-number refs off by one; 13 answers 07 | update | ~8 |
| chemistry | 15 | best in its cluster | good | keep | 1–2 |
| energy | 18 | excellent | excellent | update (staleness only) | ~6 |
| geography | 15 | good (two engines) | 12 duplicates world_regions | update | ~5 |
| history | 18 | 「共同虚构」 drives only half the lessons | good | update; restate the engine | ~9 + 1 |
| sapiens, world_history | 28 | — | orphans, still linked from 18 files | **retire** into history after 3 folds | 30 redirects |
| anthropology | 15 | follows a textbook's chapter order | weak | update | ~8 |
| philosophy | 20 | — | best in its cluster | keep | 2 |
| liu_zhongjing | 20 | — | balanced | keep; add the strongest counter-literature | 1 |
| antifragile | 16 | convexity is used before it is taught | reordered book summary | update: convexity moves to 02 | ~6 |
| politics | 14 | a theme, not premises | 12 duplicates regimes; 03 and 08 duplicate philosophy | **re-chain (light)** as part 1 of the 政治 path | ~12 |
| regimes | 18 | best in its cluster | clean | keep; add populism | 1–2 |
| law | 21 | strong cost model | clean | keep; add links to economics | ~6 |
| world_regions | 27 | 「地理发牌，历史出牌」 | good | update (news since Oct) | ~14 |
| psychology | 28 | strong | two batons stale after the insert | keep | ~3 |
| psychology_play | 8 | — | — | keep | 1 |
| computational_mind | 13 | — | refs to old psychology; links to no tech track | **re-chain** as the bridge to the tech tracks | 13 (min 5) |
| criminal_psychology | 16 | — | contradicts psychology on 3 findings | **re-chain** with a kit | 16 (6 with real fixes) |
| reconnaissance | 18 | responsibly framed | good | update; add threat modelling and legal oversight | light, plus 2–3 new |
| training | 16 | single-curve supercompensation, which it drops by 10 | — | update: fitness–fatigue becomes the engine; add citations | ~6 |
| economics | 24 | clear | forced chain | keep | — |
| markets / trader / financials / investing / valuation | 115 | one subject split by authoring order | 7 dead links, ~15 stale prose refs, concepts taught up to 5× | **merge into one chain** (§4.2); fix the errors first | 84-lesson re-chain |
| music | 13 | — | two-speed: 00–06 have the new audio, 07–12 do not | update: finish the overhaul | ~8 + 1 |
| film | 19 | — | 09 belongs after 03 | update | ~9 + 1 |
| cooking | 40 | — | good | keep; decide the scope of the business lessons | ~6 |
| cooking_play | 26 | — | matches parent after renumber | keep | 0–2 |
| beverages | 23 | model track | — | keep | ~2 |
| drinks | 23 | stated separately from beverages | 07 before 08 misorder; two finales | update; share beverages' engine | ~8 + 2 |
| travel | 22 | — | 20 is misplaced; three hotel-brand lessons | update | ~8 + 2 |
| soccer | 22 | shared sports engine | 13/16 and 20/21 overlap | update | ~10 |
| basketball | 16 | strongest sports track | — | keep | ~5 |
| baseball | 16 | the "no clock" hook ignores the pitch clock | — | update | ~9 |
| american_football | 16 | — | EPA used before taught | update | ~8 |
| hockey | 16 | — | xG used before taught | update | ~8 + 1 |
| tennis | 16 | strongest in its cluster | — | update | ~5 |
| golf | 16 | — | 04/07 and 06/13 repeat each other | update + light reorder | ~7 |
| f1 | 16 | time, not DRS: the engine survives 2026 | — | update, substantial | 9 + 1 |
| snowboard | 14 | best chain, no dated facts | — | keep | 1–2 |
| sports `_play` (×8) | 8 each | the kinetic-chain engine is sound, but force does not "amplify" | — | keep; fix wording | ~3 |

## 3. Fix now: errors, in order of harm

### 3.1 Safety and health
1. **drinks 00/08/09 teach the methanol myth.** They say the first part of the run (the heads) is cut "to remove the
   methanol". In fact methanol comes over through the whole run and rises toward the tail (Lachenmeier 2021). The lesson
   08 widget teaches the myth too.
2. **drinks has no lesson on how the body handles alcohol.** Add one: ADH/ALDH, acetaldehyde, the ALDH2 flush common
   among East Asians, blood alcohol, and hangover. This is the biggest health gap for a Chinese reader. Also add one line
   on the 2025–2030 US dietary guidelines (published January 2026), which dropped the numeric daily limit.
3. **criminal_psychology 03:** 「并不显著高于常人」 for violence by people with mental illness. For severe mental
   illness, relative risk is modestly raised and absolute risk is low; patients are more often victims (Fazel 2009).
4. **investing 14 / 15:**
   - 14 credits Buffett and Munger with advising ordinary investors to hold 「十几二十只」 stocks. Buffett's advice to
     ordinary investors is a low-cost index fund (1993 and 2013 letters).
   - 15 tells the reader to 「用很小的仓位下场」.
   - Only 2 of 16 investing lessons say 「不是投资建议」; add it to all of them.

   Also trader 19–21: cut the 「散户能拿到」 and HLP-vault lines, and recast the lessons as case studies.

### 3.2 Wrong facts and cross-track contradictions
| Where | Wrong | Right |
|---|---|---|
| drinks 00, 12 | 「风味八成靠鼻子」, credited to cooking | cooking 02 debunks it (Spence 2015) |
| criminal_psychology 08 | eyewitness confidence barely predicts accuracy | initial, uncontaminated confidence is diagnostic (Wixted & Wells 2017); psychology 05 already says so |
| criminal_psychology 02 | MAOA × abuse as a textbook case | contested (Haberstick 2014 null); grade it like psychology's 5-HTTLPR (D) |
| computational_mind 00 / 05 / 10 | links to a psychology neuron lesson that moved, and to a nonexistent learned-helplessness lesson; System 1/2 as settled | psychology 06 now questions System 1/2 |
| computational_mind 08 | LLMs = next-token prediction only | plus post-training RL; "no world model" is contested |
| geography 00 | London 「比漠河还靠北」 | London 51.5°N is south of Mohe ~53°N |
| geography 04 | gives the Gulf Stream too much credit for London's mild winters | soften the claim and fix the widget (see reports/science.md) |
| geography 13 vs energy 09 | geography still uses the old 1.1–1.2 °C and 420 ppm figures | harmonise both to Global Carbon Budget 2026 and WMO 2026 |
| chemistry 14, and its widget | GC-rich DNA is stable because of the extra hydrogen bond | mainly base stacking (Yakovchuk 2006) |
| math 15 | Gödel without "effectively axiomatised"; inconsistency vs soundness mixed up | state the conditions |
| math 12 | 「数学第一次证明某件事做不到」 | the track's own lesson 03 contradicts it |
| history 02 | other human species gone ~10,000 years ago | ~40,000 years ago |
| history 07 | money began with barter | credit first, coins later; contradicts history 05 and economics 16 |
| history 10 | two Mongol khanates merged; Bi Sheng's movable type reached Europe | four khanates; no documented transmission |
| philosophy 00, 19 | 「我知道我一无所知」 attributed to Plato's Socrates | not in Plato; say so |
| markets 13–15, trader 15 | "markets can stay irrational…" attributed to Keynes | earliest source is Gary Shilling, 1986 |
| tennis_play 05 | pronation is the biggest source of serve speed | ~5%; upper-arm internal rotation ~54% (Elliott 1995) |
| all 7 ball-sport `_play` engine boxes | force is 「逐级放大」 up the kinetic chain | speed adds up, not force |
| hockey 01 | the two-line pass taught as current | abolished in 2005; teach icing |
| f1 14 | the fastest-lap bonus point | dropped in 2025 |
| soccer 17 | 「每队 λ ≈ 1.6」 | 2.7 goals a game ÷ 2 teams ≈ 1.35 |
| world_regions 21 | Venezuela hedged as 「只有维基百科来源…未获通讯社证实」 | AP/PBS, Euronews and Al Jazeera reported it the same day |

### 3.3 Broken links (all 25 site-wide broken links, plus prose references)
- **sports → `math/12_probability`** (13–14 links): point them to `math/lessons/10_probability.html`.
- **sports → `soccer/14_money_clubs`** (4 links): point them to `soccer/lessons/17_money_clubs.html`, whose `<title>`
  still says 14.
- **markets / investing → financials:** old 09–13 are now 13–17.
- **~15 stale 「第 NN 课」 references in prose** (finance, cosmos, math, basketball): add a free-text check to
  `tools/validate_finance_lessons.py` and to a site-wide linter.

### 3.4 Widgets
- **baseball 07:** blank in a real browser too. `recompute()` reads `geom` before `draw()` sets it (one line).
- **psychology 26:** a loop has no exit if a slider reaches 0. The minimum is 0.05, but add a guard.
- **About 45 widgets use unseeded `Math.random`**, mostly trader and markets, plus history, philosophy, antifragile,
  politics 03 and the mind tracks. Replace it with the house seeded generator (LCG); this also makes the e-book captures
  work.
- **About 60 pages have no slider with an id, or no canvas drawing**, so the e-book captures are blank. Mechanical.

## 4. Consolidation

Do these in order of certainty.

### 4.1 Retire `sapiens` and `world_history` into `history` (certain, small)
1. Fold three sections into history first:
   - sapiens/08 §5: the money / empire / religion table;
   - sapiens/11 §6: consumerism;
   - world_history/12 §3: why the 18th century.
2. Add a moves file of 30 entries (in reports/humanities.md) and run `tools/consolidate/apply_moves.py`.
3. Fix the link text in 8 lessons that name 《人类简史》 or 《世界文明史》.
4. Fix `tools/epub/volumes.py` line 313. Its "civilization" volume packs history and world_history together, so about 10
   lessons appear twice.

### 4.2 Finance: five tracks into one chain, 《金融的逻辑》 (high value, large)
- **Today:** markets, trader, financials, investing and valuation total 115 lessons. They are one subject, and their
  own indexes already say so.
- **The repetition:** discounting is taught 5×, rate sensitivity 4×, and margin of safety, moats and investor
  psychology 3× each.
- **Concepts used before they are taught:** financials 10 uses WACC, trader 04 uses option sensitivities, and
  financials 13–16 assume markets 25–27.
- **The proposed chain: 84 lessons**, 77 core plus a 7-lesson crypto appendix, in eight parts:
  1. the discount rate;
  2. the statements;
  3. the range of values;
  4. how prices form;
  5. what drives prices;
  6. sizing and survival;
  7. time and the portfolio;
  8. crypto.
- **Four new lessons:** credit spreads, ETF arbitrage, diversification maths, and economics 18b on how long-term rates
  are set.
- **Mapping:** reports/money.md §7 maps every source lesson.
- **Boundary:** economics owns why a rate or price level is what it is; finance takes those as inputs to price claims.
- **Until the merge,** publish the cross-track reading order (reports/money.md §7.4) on all five index pages.

### 4.3 politics → part 1 of a 政治 path; regimes stays (certain, medium)
Do **not** merge them. Politics asks what can justify coercion; regimes asks how coercion is organised and how it
fails, and it refuses to judge.

| Move | What |
|---|---|
| Retire | politics 12 into regimes: Tocqueville to 15, Skocpol to 14, populism to 16, Fukuyama to 05 |
| Rewrite | politics 03 (states from war and stationary bandits); politics 08 (one person, one vote vs one dollar, one vote), so Rawls/Nozick and the social contract stay in philosophy 14/15 |
| Move | politics 11 to sit after 08 |
| Re-hand-off | politics 13 → regimes 00 and law 00 |
| New engine | politics: 「强制需要理由，理由各有代价」 |

### 4.4 Sports: a shared spine, 《运动的逻辑》 (medium value, medium)
- **Today:** the engine 「规则人为制造稀缺 → 一切是对稀缺的理性回应」 is already in the index blurb and every 00, but
  each track counts the family differently (六项 / 七项 / 八项 / 九项). Five ideas are re-derived in 3–7 tracks each.
- **The spine: one 8-lesson forced chain.**
  1. scarcity;
  2. Poisson and variance (built on math 10b);
  3. pricing game states;
  4. the expected-value revolution;
  5. luck vs skill;
  6. conservative coaching;
  7. arbitrage disappears;
  8. the salary-cap spectrum.
- **What it saves:** each sport loses 2–3 lessons, and labour and cap facts get edited in one place instead of five.
- **Minimum version:** soccer 03 and 11 become the canonical Poisson and xG lessons; baseball 10 owns "traditional
  stats lie"; f1 12 owns "rules respond to optimisation"; and one shared orientation page replaces the six/seven/eight
  framing.
- **Also:** one shared kinetic-chain physics lesson for the 7 ball practice tracks (tennis_play 00 and golf_play 00 are
  72% the same text).

### 4.5 One owner per concept (cheap, high value)
Each topic gets an owner lesson. Every other appearance shrinks to a one-paragraph recap and a link.

| Concept | Owner | Today also in |
|---|---|---|
| Bayes / probability | math 10 (+ new 10b) | psychology ×10, computational_mind 01, sports |
| Signal detection, base rates | reconnaissance 02–03 | criminal_psychology 05/09/13, computational_mind 01, psychology 06/07 |
| Regression to the mean | psychology 07 | baseball 13, hockey 10 |
| Money's origin | economics 16 | history 07 |
| Social contract, justice | philosophy 14–15 | politics 03, 08 |
| Induction | philosophy 05–06 | antifragile 05 |
| Human origins | anthropology 13 | history 01–02 |
| Entropy | chemistry 08 | energy 01, cosmos 14 |
| Greenhouse mechanism / carbon numbers | geography 13 / energy 09 | — (harmonise) |
| Externalities | economics 08 | energy 09 |
| Geopolitics, borders | world_regions | geography 12 (shrink) |
| Rentier state | regimes 04 | world_regions 12 |
| Menu engineering, expectation, queueing | cooking 28 / 15 / 18 | drinks 18 / 14, beverages 20 |
| League economics | one canonical lesson in the sports spine | basketball, baseball, AF, hockey 14, soccer 17 |

### 4.6 Smaller structural moves
- **math:** split Part II (19–43, the maths of ML) out of the 通识 math track and make it the prerequisite at the head
  of tech path 1. Today it is linked from nowhere.
- **computational_mind:** re-chain it as the bridge out to `world_models`, `reinforcement_learning` and
  `interview_questions/deep_learning`. It currently links to none of them.
- **criminal_psychology:** each lesson opens with a link to the psychology lesson it applies, instead of re-teaching
  it.
- **drinks ↔ beverages:**
  - Keep the split, with a shared engine: 「一杯＝水＋一小撮；拿出来 / 加进去 / 让微生物造出来」, with ethanol as the
    one 小撮 that is also a drug.
  - Cut drinks 17–22 to about 3 bar-specific lessons; cooking owns the business mechanics.
- **travel:**
  - Merge the three hotel-brand lessons (14–16) into one.
  - Move lesson 20 (the airline) after 06.
  - Add rail and visas.

## 5. Staleness as of Dec 2026 (update; the reports give current facts and sources)
- **f1:**
  - DRS → active aero and Overtake Mode (04, 07, 08, 09).
  - The power unit (07): MGU-H gone, about 50/50 electric, sustainable fuel.
  - 2026 as the third rules reset (12).
  - Cost cap $215M (13); 11 teams, 22 cars, 24 races (14).
- **baseball:** the pitch clock is absent from a track whose hook is 「唯一没有时钟」. Also update ABS challenges (in
  every 2026 game), the lockout of 2 Dec 2026 and the cap proposal (14), and the "NBA hard cap" error.
- **hockey:** cap about $95.5M, enforced in the playoffs, LTIR loophole closed, 84 games. **soccer:** UEFA 70% and
  Premier League 85% squad-cost rules replace FFP. **AF 10:** the dynamic kickoff (returns 32.8% → 74.5%).
- **tennis 12:** electronic line calling across the ATP tour; Roland-Garros is the exception. **golf 12:** rollback
  adopted, start date January 2030. **golf 14:** LIV gets ranking points.
- **world_regions:**
  - Brazil runoff (Lula about 51.8%).
  - The New Zealand 7 Nov election (hung).
  - Russia–Ukraine talks in Abu Dhabi.
  - Hormuz 「截至」 dates.
  - International Court of Justice and International Criminal Court rulings, which 13 and 17 omit against BIBLE §0.3.
- **energy:**
  - 16 should lead with the 2026 Hormuz shock as the worked case of 「流量依赖」.
  - 12: battery packs up 5% to $117/kWh in 2026, a learning curve in reverse.
  - 08: Lazard 2026 shows costs rising.
  - 09: Global Carbon Budget 2026.
- **cosmos:** the 2 trillion vs hundreds of billions galaxies conflict; the DESI DR2 result on evolving dark energy; the
  Hubble tension.
- **finance:**
  - prediction markets (Kalshi CFTC-regulated, Polymarket back in the US, sports driving volume);
  - valuation 05: the 2022–24 inversion with no recession as the counterexample;
  - ASU 2023-09, 2023-07, IFRS 18 (2027);
  - the payment-for-order-flow and MiFID II research-payment lines.
- **Others:**
  - computational_mind 09 and 11: COGITATE 2025, the integrated information theory controversy, speech BCIs.
  - liu_zhongjing 13: the 2023 Nagorno-Karabakh offensive.
  - travel: loyalty-programme sizes, Hyatt–Playa.
  - music 07: replace the unverified example.
- **Make the next pass cheap:** add a dated 「最新状况」 box per world_regions lesson, filled from a JSON file and flagged
  by `verify.js` after 3 months. Use the same pattern for sports labour facts and energy prices.

## 6. Add

**New tracks**, in order of how many open questions each closes:
1. **《生命的逻辑》 (biology), about 20 lessons.** Engine: replication + variation + selection on an energy flow. It
   closes the jump from chemistry 14 to people, and it is a prerequisite for psychology, anthropology and training.
2. **《物理的逻辑》, about 18 lessons.** Engine: symmetries give conservation laws, and force is the rate of change of
   momentum. Cosmos, chemistry, energy, F1 and the kinetic chain all lean on physics nobody teaches.
3. **《宗教的逻辑》.** Engine: costly, credible commitment that scales trust. It covers the major traditions,
   secularisation, and the cognitive science of religion, and bridges anthropology 10–11 and history 09.
4. **Later:**
   - Chinese and Indian thought (孟荀, 无我…; start as a 3-lesson philosophy extension);
   - history of science;
   - 《餐饮生意的逻辑》, only if the lighter business consolidation in §4.6 is not enough.

**New lessons** (each forced by a gap named above):
- math 「指数与对数」 and 10b 「方差、样本量与泊松」;
- drinks: ethanol metabolism; 白酒 and 黄酒;
- finance: credit spreads, ETF arbitrage, diversification maths, economics 18b;
- regimes 11b (party competition, median voter, populism) and 14b (external leverage);
- law 05b (family and inheritance) and AI in IP (15);
- reconnaissance: personal threat modelling; warrants, oversight and privacy law;
- hockey: pulling the goalie;
- soccer: goalkeeping and game state;
- film: short video (竖屏短剧);
- travel: rail, visas;
- cooking: baking;
- snowboard: slope safety and how to fall.

**Across all tracks:** 2–3 self-check questions per lesson (`<details>` with answers). None of the society, science,
humanities or money tracks has any today.

## 7. Library-wide mechanical sweeps (one script plus review each)
- **Pronoun-neutral pass:** about 1,350 generic 「他」 for unspecified people. The largest counts are trader 270,
  criminal_psychology 237, markets 202, reconnaissance 150, investing 133, tennis 108 and f1 92.
- **Seeded RNG** in about 45 widgets, and id'd first sliders and canvas drawing on about 60 pages, for the e-book.
- **Lesson-number references:**
  - one rule for 「第 N 课」 (0- vs 1-based numbering is mixed today);
  - a linter that resolves 「《X》第 NN 课」 against the target track's titles.
- **A contradiction guard:** extend `tools/psy_qa/errata_guard.py` to search the sister tracks (criminal_psychology,
  computational_mind, reconnaissance, training) for psychology's C- and D-graded claims.
- **Recover the liu_zhongjing kit:** it is not in the repo or git history, but can be restored into `tools/lzj_qa/`
  from transcript `526170e8…jsonl`.

## 8. Three levels of doing it

| Level | What | Reversible | Cost |
|---|---|---|---|
| **1 · Fix** | §3 (all errors, safety items, the 25 links, the widget bugs) + §5 staleness + master index split into paths A–H + §4.1 orphan retirement + the §4.5 owner links | fully, via git | ~2–3 sessions with parallel writers per cluster |
| **2 · Consolidate** | §4.2 finance merge, §4.3 politics re-chain, §4.4 sports spine, §4.6 structural moves, §7 sweeps | via git; redirect pages at old URLs | ~4–6 sessions |
| **3 · Extend** | §6 new tracks (biology, physics, religion), new lessons, criminal_psychology and computational_mind re-chains, self-checks everywhere | — | per track, like a new series |

Recommendation: do Level 1 now. It is mostly local, certain edits, and it removes every known falsehood. Then, from
Level 2, finance (largest duplication) and the politics re-chain (smallest, cleanest), then sports. Start Level 3 with
《生命的逻辑》, because it closes the largest gap in the chain in §1.
