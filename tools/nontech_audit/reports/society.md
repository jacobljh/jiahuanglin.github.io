# Audit: society cluster (politics, regimes, world_regions, law), 2026-12-06

Auditor scope: the four tracks named in the assignment, read-only. Text was extracted from every lesson. I read in full:
politics 00, 06 (first half), 13; regimes 00, 16 (current-events parts), 17; law 00 (engine and map), 10 (spot), 20
(spot); world_regions 00 (engine), 03, 04 (Taiwan), 11 (2022–26), 13 (Gaza), 21 and 24 (current events). For every
lesson in all four tracks I read the opening, the 「被什么逼出 / 本课 / 逼出下一课」 (or 「线性回顾 / 留下的问题」) callouts
and the closing.

Checks run (all light, run one at a time):
- `node tools/chain/dom_probe.js` on each track;
- `node tools/{regimes_qa,world_qa,law_qa}/verify.js`, each 0 errors and 0 warnings;
- a relative-link check, with 0 broken links in the four tracks;
- greps for pronouns, dates and cross-track links.

Web checks are listed under Sources at the end.

---

## 1. politics: 《政治的逻辑》 (14 lessons, 2026-06)

### Engine
- **As stated** (00, 13): 「政治的根本问题，是一群利益既重叠又冲突的人，如何在不互相毁灭的前提下共处」. Each answer creates a
  new problem.
- **Is it used?** Partly. Every lesson has a working 「线性回顾 / 留下的问题 / 下一步」 baton, so the chain is real.
  But the engine is a theme, not a set of premises. Most lessons are tours of thinkers (Hobbes/Locke/Rousseau,
  Weber, Montesquieu/Madison, Condorcet/Arrow/Popper, Berlin/Mill, Rawls/Nozick, Anderson, Morgenthau/Waltz,
  Tocqueville/Skocpol/Fukuyama), not derivations from the engine.
- **Better engine:** 「共同决定必须约束不同意的人 → 约束要靠强制 → 强制要有理由，而每一种理由都在秩序、自由、平等之间付一份代价」.
  Each lesson then becomes "one justification for coercion + the cost it pays". The four 「思考工具」 in 13 are already
  this engine in question form (没有它会怎样 / 坏人当权能坏到哪 / 牺牲了什么 / 合法性从哪来); they should be stated in 00,
  not first in 13.

### Chain
- **10 → 11 break.** International order is followed by ideologies: 「面对同一个房间，人们其实给出过好几套成体系的答案」.
  Ideology packages the answers of 06–08 (democracy, liberty, equality), not those of IR. Move 11 to sit after 08.
- **11 → 12 jump.** "Static map → dynamics" is a topic change, not a forced problem.
- **12 is taught again, and better, in regimes 14–16.** The overlap covers Tocqueville's paradox/J-curve
  (≈ regimes 15), Skocpol's state crisis and elite split (≈ regimes 14/15), and Fukuyama's decay and contemporary
  forms (≈ regimes 16).
- **Concepts taught twice inside the cluster:**
  - politics 04 explains obedience as 「士兵之所以服从，很大程度上是因为他相信别人……」. That is regimes 01, the
    coordination game.
  - politics 06 has a section on representative democracy, parties and elections (≈ regimes 10–11).
- **Recommended order:** 00, 01, 02, 03′, 04, 05, 06, 07, 08′, 11, 09, 10, 13′, with 12 retired into regimes. See the
  mapping in the cluster section.

### Correctness
- **Error, `00_orientation.html`.** It says 「全 14 课分成四个部分」, then lists five parts (一 … 五 · 变迁与未解). Fix: 「五个部分」.
- **Stale cross-reference, `00_orientation.html` and `13_unsolved.html`.** Both name the series 「《宇宙简史》《人类简史》
  《世界文明史》」. `sapiens/` and `world_history/` are no longer listed in `all_lessons/index.html`, and the live track is
  《人类与文明简史》 (`history/`). Rename the mention.
- **Imprecise, `00_orientation.html`.** 「离我们今天熟悉的国家还差着十三课的距离」: the state appears in 03.
- **Spot-checks that are correct:** Condorcet numbers (p = 0.6: 11 voters ≈ 75%, 101 ≈ 98%), Arrow 1951, Popper 1945,
  Ostrom 1990, Kant 1795, Dahl's definition of power, Berlin 1958, Anderson 1983, Skocpol 1979.
- The track is almost free of dated facts. A grep for 20xx years finds none.

### Staleness
- Low. No elections or rankings are cited. The 「当代变迁」 section of 12 is generic.

### Widgets
- **dom_probe:** 12/15 pages clean.
  - `03_social_contract.html` is BAD: it uses `Math.random` (lines 165–206), so it is non-deterministic and the EPUB
    capture is blank.
  - `13_unsolved.html` has no canvas and no slider (a DOM chain explorer). It works in a browser but fails the EPUB
    sweep.
- **A widget that doesn't teach:** `00_orientation.html` hard-codes its conclusion:
  `conflict = scarcity * (1 - 0.85 * ruleStr)` (line 165). Moving the sliders just replays the claim. Replace it with a
  small population hawk-dove or repeated-PD simulation in which the result emerges, as law 01 already does.

### Teaching quality
- **Gendered generic pronouns (about 8 instances):**
  - 00: 「只要有一个人怀疑别人会多拿，他最理性的选择」
  - 02: 「哪怕他没付钱」
  - 04: 「让别人去做他本不愿做之事」
  - 05: 「他假设操作员会犯错」
  - 06: 「不是因为他被说服了…他重新计算后会发现」
  - 07: 「可他算「自由」吗」
  - 08: 「罗尔斯论证：他会采取 maximin」 (here 他 means the chooser, not Rawls)
- **Self-checks:** none (no `<details>`). Each lesson has only a 「常见误解」 list.
- **Worked examples:** few beyond the PD matrix. 08 (Rawls vs Nozick) and 11 (ideology) would gain from a numbered
  worked case, for example one tax policy scored under each theory.
- **Cross-links:** none to the newer tracks (0 to regimes, law, economics or philosophy), although regimes, law and
  world_regions link into politics 21 times.

### Overlaps (file pairs; owner first)
| Pair | Owner | Note |
|---|---|---|
| `politics/03_social_contract` ↔ `philosophy/14_social_contract` 「凭什么服从？社会契约与国家的正当性」 | philosophy for contract theory; politics should re-aim 03 at *where states came from* (see below) | near-duplicate |
| `politics/08_equality_justice` ↔ `philosophy/15_justice` 「罗尔斯与诺齐克」 | philosophy | same two thinkers, same cake metaphor |
| `politics/12_political_change` ↔ `regimes/14,15,16` | regimes | regimes has models, data and dates |
| `politics/02_collective_action` ↔ `economics/09_public_goods`, `law/01_third_party`, `regimes/01` | politics for PD/commons as *political* problem; economics for public goods pricing; regimes 01 for coordination (assurance) — add a one-line PD-vs-coordination contrast | |
| `politics/04_sovereignty_legitimacy` ↔ `regimes/01` | politics (legitimacy); regimes (coordination) | regimes 00 already defers legitimacy to politics 04 |
| `politics/05_constraining_power` ↔ `regimes/12,13`, `law/17,18` | politics for the normative case (Madison, Fuller); regimes 13 for veto-player math; law 18 for judicial review | |
| `politics/06_democracy` ↔ `regimes/10,11`, `economics/13_mechanism_design` | politics for justification + Arrow; regimes for mechanics | |
| `politics/07_liberty_rights` ↔ `law/03_rights_bundle`, `law/16_privacy_consent` | politics | |
| `politics/09_nation_identity` ↔ `liu_zhongjing/11_nation_invention`, `history/02_imagined_order_and_flood`, `history/16_modern_world` | politics | |
| `politics/10_international_order` ↔ `law/19_international_law`, `world_regions/17_russia` (安全困境) | politics for security dilemma; law for IL | |
| `politics/13_unsolved` 「数字利维坦」 ↔ `law/16_privacy_consent` | law | |

### Gaps
- **State formation as fact, not contract.** Rewrite 03 as 「国家从哪来：契约是辩护，坐寇与战争是来历」.
  - Forced by: 02, where a third-party enforcer is needed.
  - Forces: 04, since the stationary bandit still needs legitimacy.
  - Regimes 04 already covers Olson and Tilly as fiscal mechanics. Politics should own the *origin* story and link to
    regimes 04.
- **Political equality vs economic equality.** Rewrite 08 as 「平等：一人一票遇上一元一票」 (median-voter
  redistribution, Meltzer–Richard; capture), leaving Rawls/Nozick to philosophy 15.
  - Forced by: 07, where liberty is unequal in practice.
  - Forces: 11, where packages of answers form ideologies.

### Verdict
**Re-chain (light) with a kit**, keeping a distinct normative engine (do not merge into regimes).
- Retire 12 into regimes. Rewrite 03 and 08. Move 11. Retrofit 00/13, fix the 00/03 widgets, pronouns and cross-links.
- Result: 13 lessons.
- Effort: about 12 of 14 lessons touched. 3 are substantial rewrites (03, 08, 13); the rest are edits.

---

## 2. regimes: 《政体的逻辑》 (18 lessons, 2026-10, kit `tools/regimes_qa/`)

### Engine
- 「没有人能独自统治」 → three things (协调, 联盟, 承诺) → five questions (谁的支持算数、钱从哪来、谁来执行、谁能说不、权力怎么交接).
- **Stated:** 00. **Used:** yes. Every lesson names which question it answers, and 17's diagnostic desk recombines the
  same models.
- This is the best-engineered engine in the cluster. No change.

### Chain
- **Clean** 00 → 17. Every lesson carries the three-cell baton.
- **Soft joints:**
  - 09 → 10: the switch from small to large coalitions is announced by the part structure, not forced.
  - 13 → 14: from 「改不动」 to 「政体本身也会变」 is a pivot.
  - Both are acceptable.
- **Misorders:** none found. Coordination thresholds (01) are set up before collapse (15). W/S (02) comes before
  spending (03).

### Correctness
Spot-checked; all correct:
- Ceaușescu timeline and Hume quote (00);
- Svolik 68% (00, 06);
- Germany 2025: BSW 4.981%;
- UK 2024: ENP by votes ≈ 4.7 and by seats ≈ 2.2 (I recomputed both), Gallagher ≈ 24;
- India 2024: BJP 240 seats on 36.56%;
- Netherlands 2025: 26 + 26 seats;
- France: Bayrou lost the 2025-09-08 confidence vote 194–364;
- South Korea: impeachment 204 votes, court 8–0, Lee elected 2025-06-03;
- Peru: Boluarte removed 2025-10-10;
- US shutdown: 43 days ending 2025-11-12;
- Senate nuclear option: 2017-04-06, 52–48;
- V-Dem 2026: 18 democratizing countries and 44 autocratizing (US + 43), both confirmed against the V-Dem press
  release and CNN;
- Hungary 2026-04-12: Tisza 53.18%, 141/199 seats, Orbán conceded (confirmed).

**(verify):**
- `04_revenue.html` 「2024 年 10 月 30 日的大选（1966 年以来第 13 次）」. Elections after independence run 1969–2024,
  which is 12. Thirteen only if the 1965 pre-independence vote is counted.
- `16_backsliding.html` 「投票率 78.99% 创下纪录」. Wire reports gave 77.80%. The final figure including mail ballots
  may differ.
- `16_backsliding.html` 「正在专制化的国家…人口占世界的 41%」. I could not find the 41% in press coverage. It is likely
  in the report's executive summary.

### Staleness (Dec 2026)
- Current to October 2026; nothing is wrong yet.
- Optional: 16 quotes V-Dem's US downgrade. The report's lead author called the 2026 midterms the critical test. A
  sentence on the 2026-11-03 midterms would keep the example live. I did not verify the midterm outcome.

### Widgets
- 18/18 clean (dom_probe), and verify.js clean.
- Every widget is a model of the lesson's mechanism: chain of command, threshold distribution, W/S, Linz, veto-player
  win-set, salami slicing, diagnostic desk.

### Teaching quality
- **Pronoun-neutral:** yes (0 real hits).
- **Strong points:** worked examples (17 has three fictional news exercises) and every lesson has a 「这个模型的边界」
  section.
- **Self-checks:** missing per lesson. The only exercises are in 17.
- **Missing concept:** 民粹 does not appear at all, although 16 is about backsliding by elected leaders.

### Overlaps
| Pair | Owner |
|---|---|
| `regimes/04_revenue` ↔ `world_regions/12_arabia_gulf`, `world_regions/11_iran`, `world_regions/14_egypt_north_africa` (rentier state taught again via Mahdavi) | regimes (mechanism); world_regions should link regimes 04 instead of re-deriving |
| `regimes/04,05` (Tilly, 坐寇) ↔ `world_regions/18,19` (Tilly) ↔ `liu_zhongjing/05_bianhu_qimin` | regimes; liu already linked from regimes |
| `regimes/16` V-Dem regime types ↔ `world_regions/03_the_board` | world_regions 03 for the four labels; regimes 16 for trends |
| `regimes/14` ↔ `liu_zhongjing/16_test_narrow_corridor` | already linked, fine |
| `regimes/03` ↔ `economics/09_public_goods` | economics owns the concept |

### Gaps (each optional)
- **11b 「政党往哪站：中位选民、极化与民粹」.**
  - Forced by: 11, where seats are allocated and the question becomes where parties position for votes.
  - Forces: 12, the link between voters and the head of government.
  - It also gives populism a home: take Mudde's definition from politics 12.
- **14b 「外力：制裁、援助与外国推翻」.**
  - Forced by: 14, where the domestic bargain is computed and the question becomes whether outsiders can rewrite it.
  - Forces: 15.
  - 2026 supplies the cases (Venezuela, Iran), which world_regions currently carries alone.

### Verdict
**Keep.**
- Minor: add populism to 16, absorb politics 12 material (about 1 paragraph each in 14/15/16), add per-lesson
  self-checks, and link world_regions.
- Effort: about 4 lessons touched; optionally 2 new.

---

## 3. world_regions: 《世界的逻辑》 (27 lessons, 2026-10, kit `tools/world_qa/`)

### Engine
- 「地理发牌，历史出牌」: a hand (热河海墙邻), plays (农马经船旗) and a board (权钱人盟); 「同一手牌，不同打法」 guards
  against determinism.
- **Stated:** 00. **Built:** 01–03. **Used:** every region lesson fills the same three cards, and 26 collapses them into
  one card with 22 mechanisms.
- The engine is right for the subject. No change.

### Chain
- The tour follows real flows (文字东传 → 季风 → 山口 → 草原 → 沙漠与信仰 → 帝国 → 欧洲 → 船 → 新大陆 → 非洲 → 大洋), and each
  baton is a question. Two hops are hooks rather than mechanisms:
  - **17 → 18** (Russia → Mediterranean via 「第三罗马」) runs backwards in time and space. A mechanism-forced
    alternative is 15 → 18 → 19 → 16 → 17: Ottoman straits → inner sea → fragmentation → shatter belt → open plain.
  - **24 → 25** (North America → Oceania via convicts) is acceptable as narrative.
- **Concept used before taught (mild):** 「海是最便宜的路」 is used in 08 (Malacca) and 15. Its cost ratio is quantified
  only in 18 (per SPECS, 01 forward-refs 18).
- **Not lessons that fail to earn their place:** every station has its own mechanism (the 22-step ladder in 26).

### Correctness
Spot-checks that are correct:
- Taiwan block (04, 03) follows SPECS A1 exactly: control → UNGA 2758 (76–35–17) → PRC reading vs Taiwan (MAC 2025-04-23)
  → 12 formal relations, dated;
- V-Dem 2026 counts in 03 (92 autocracies / 87 democracies, 74% in autocracies, 7% in liberal democracies);
- Hungary in 16;
- Botswana 2024.

**Errors:**
- **`21_south_america.html`.** It says 「2026 年 1 月 3 日，美国在委内瑞拉发动打击，以贩毒指控把马杜罗羁押到美国 …… 2026 年的这些
  情况只有维基百科来源，截至 2026 年 10 月未获通讯社证实」. False hedge: the strike, the capture and Delcy Rodríguez's
  swearing-in were reported the same day by AP/PBS, Reuters-syndicated outlets, Euronews and Al Jazeera. Fix: cite a wire
  service and drop the hedge.
- **`21_south_america.html`.** 「截至 2026 年 10 月（据维基百科，未获官方确认）：巴西 …… 10 月 4 日大选后 …… 决选定于 10 月 25 日」.
  The first round was official (TSE). The hedge is wrong, and the item is now stale (below).

**(verify):**
- `11_iran.html` 「6 月 17 日，美伊签署「伊斯兰堡备忘录」」. Wikipedia's crisis page dates the announcement 14 June; the
  signature date may differ.
- `13_levant.html` 「按维基百科的汇总，解除武装和第二阶段的谈判到 2026 年仍陷于停滞」. Omits the late-July 2026 Board of Peace
  "complete disarmament" roadmap announced by the mediators (Al Jazeera). Hamas disputes its terms, so 「停滞」 may still
  be fair, but the announcement belongs in an 「各方说法」 paragraph.

### Staleness (as of 2026-12-06)
This is the main risk. 64 「2026」 mentions carry 「截至 2026 年 10 月」.

| File | Phrase | Current fact |
|---|---|---|
| `25_oceania.html` | 「下届大选定于 2026 年 11 月 7 日（截至 2026 年 10 月中旬尚未举行）」 | Held 2026-11-07. Final count 2026-11-27: Luxon's National–ACT–NZ First coalition lost its majority; the Opportunity Party holds the balance; Luxon is caretaker; Labour's Hipkins conceded. Seat arithmetic varies by report **(verify seats)** |
| `21_south_america.html` | 「卢拉与弗拉维奥·博索纳罗之间的总统决选定于 10 月 25 日」 | Lula won the 2026-10-25 runoff, about 51.8%–48.2%, after trailing in round 1 (47.03 vs 45.16). Flávio Bolsonaro contested the result. Inauguration 2027-01-05 |
| `11_iran.html`, `12_arabia_gulf.html`, `03_the_board.html` | 「截至 2026 年 10 月 4–10 日：…霍尔木兹海峡继续关闭…美国的封锁仍在继续」 | Still true at 2026-12-06: strait closed, US blockade continuing. Araghchi (Doha Forum) says Iran's reopening plan "remains on the table"; Trump said on 12-01 that a deal is not needed. Update the 「截至」 date only |
| `17_russia.html` | 数字截至 2026 年 9 月; 「截至 2025–2026 年，俄方的条件是…」 | US-mediated Russia–Ukraine talks resumed in Abu Dhabi 2026-11-10/11 (first in about 9 months): POW swap, no ceasefire, Kremlin rejects ceasefire. Add one dated line |
| `13_levant.html` | Gaza 「截至 2026 年 10 月」 | See (verify) above. Re-check the ceasefire status at the next pass |
| `24_north_america.html` | US section stops at October 2026 | 2026-11-03 midterms not reflected **(verify outcome)** |
| `06_japan.html` | 「截至 2026 年 10 月，首相高市早苗…第二次高市内阁」 | Not re-checked **(verify)** |

**Process fix:** about 25 lessons each carry 3–10 dated current-events clauses. Gather each lesson's
「截至 YYYY 年 M 月」 items into one boxed 「最新状况」 block fed from a per-lesson JSON in `tools/world_qa/facts/`, and add
a verify.js warning when the box's date is more than 3 months old. Updates then become data edits, not prose edits.

### Neutrality and balance
- Structurally strong:
  - BIBLE §0.3's 「谁控制 → 各方说法 → 决议/裁决 → 承认数字」 order is followed in 03, 04, 06, 13, 16 and 17;
  - casualty figures carry the estimator and the dispute (Gaza: MoH vs Lancet vs Israeli officials);
  - no essentialism found;
  - pronoun-neutral (0 hits).
- **Gap against its own rule:** §0.3 requires "the relevant … court ruling". Two lessons cite none:
  - `13_levant.html` has no ICJ reference: not the 2024-07-19 advisory opinion on the occupied Palestinian territory, and
    not *South Africa v. Israel* (provisional measures, 2024).
  - `17_russia.html` cites neither the ICJ *Ukraine v. Russia* orders nor the ICC warrant of 2023-03.

  Both omissions read as selective even though each is unintentional. Add them in 「各方说法」 form.
- **Readability:** the dispute paragraphs are 300–600-character walls. Examples: Japan's three territorial disputes in
  `06_japan.html`, the Golan and Gaza paragraphs in `13_levant.html`, and Western Sahara in `14_egypt_north_africa.html`.
  Render each as a 4-column table (控制方 · 一方立场 · 另一方立场 · 联合国/法院文件与日期). Neutrality becomes visible at a glance and
  updates get cheaper.

### Widgets
- 26/27 clean. `15_turkey.html` is BAD: 「no range slider with an id」 (the EPUB sweeper fails; the widget works).
- Mildly circular: `04_china.html`'s Hu-line model sets 「400 毫米等雨线正好落在胡焕庸线上」 by construction. The prose
  admits it, so the widget shows the mechanism (rain-fed threshold → density) but not the coincidence. Acceptable;
  consider using real isohyet points.

### Teaching quality
- Very dense. 28–35k characters of text per lesson, about 3× a regimes lesson.
- Self-checks: 0 (the 27 `<details>` are all 「看核心逻辑」).
- Source notes are excellent but long.
- English mixing is consistent (original names in parentheses).

### Overlaps
| Pair | Owner |
|---|---|
| `world_regions/01_the_hand` ↔ `geography/12_geopolitics_resources`, `geography/06_climate_zones`, `geography/05_water_cycle_rain` | geography for physical mechanisms (already one-line-cited per BIBLE §0.13) |
| `world_regions/02_the_plays` ↔ `history/03,04,08,09,11,12,16` | history (cited 44×; fine) |
| `world_regions/04_china` ↔ `liu_zhongjing/09_inventing_china`; `world_regions/10_central_asia` ↔ `liu_zhongjing/08_inner_asia`; `world_regions/19_western_europe` (fragmentation as engine, Scheidel) ↔ `liu_zhongjing/13_test_fragmentation` | world_regions for facts; liu for the thesis test; cross-link both ways (only 04 → liu 09 exists) |
| `world_regions/12_arabia_gulf` (rentier) ↔ `regimes/04_revenue` | regimes (0 links from world_regions to regimes today) |
| `world_regions/21_south_america` (军政府失去合法性 → links politics 12) ↔ `regimes/06,14,15` | regimes; re-point the link |
| `world_regions/17_russia` (安全困境 → politics 10) | politics 10, fine |
| `world_regions/21_south_america` (commodity cycles), `18_mediterranean` (Greek debt) ↔ `economics/19_debt_cycles`, `20_trade_fx` | economics (0 links today) |

### Verdict
**Update.**
- Staleness pass (5–7 lessons), fix the two hedges in 21, add court rulings to 13 and 17, retarget links to regimes and
  economics (about 8 lessons), turn the dispute walls into tables (about 6 lessons), fix the slider id in 15, and build
  the 「最新状况」 box and JSON mechanism.
- Effort: about 14 lessons touched, mostly small edits. Reordering 17/18 is optional.

---

## 4. law: 《法律的逻辑》 (21 lessons, 2026-11, kit `tools/law_qa/`)

### Engine
- 「人人都想要同一些东西，又谁也不能完全信谁」 → law is public rules + a third party + procedure, deciding under
  uncertainty. Three questions: 权威 / 权利与责任 / 裁判与错误.
- **Stated:** 00. **Used:** every lesson recasts its question as a cost or decision problem (鹰鸽, rule vs standard cost,
  registry vs title chain, expectation/reliance damages, Hand-style precaution, h/p, Mathews, error-cost threshold,
  Priest–Klein, update cost of code vs precedent, …).
- Excellent. No change. Coase is the one canonical tool not named; link `economics/08_externalities`.

### Chain
- **Clean**, with batons throughout.
- **Weak joints:**
  - **13 → 14.** 「谁是权利和义务的主体？」 is asserted rather than forced by 13.
  - **16 → 17.** A pivot: 「到这里…可一个社会里最强的当事人是国家」. Fine as a part break.
- **Mild misorder:** 11 (legal reasoning) uses Chinese 指导性案例 and the force of precedent before 13 explains the two
  legal families. Add a one-line forward-ref or swap the depth.

### Correctness
- Spot-checks correct:
  - Blackstone 1769, and the ratios of Maimonides (1000), Fortescue (20), Hale (5) and Franklin;
  - threshold t* = 10/11 ≈ 0.91;
  - Carlill, *Mathews* 1976, *Marbury* narrative;
  - Merrill & Smith 2000; Priest–Klein (correctly says they did not claim "always 50%"); Ellickson's Shasta County;
  - Meta €1.2bn (DPC 2023-05-22, GDPR Art. 46(1));
  - 指导性案例 49 batches / No. 279 (Feb 2026); 2025 administrative first-instance cases 33 万余件.
- No errors found.

### Staleness
- Current to about Feb–Jun 2026. Nothing time-critical is exposed.
- One exception: `15_intellectual_property.html` has 0 mentions of AI. In 2025–26 the live first-principles test of
  「人为的稀缺换创造」 is generative-AI training and outputs: *Bartz v. Anthropic* settlement 2025, *Thomson Reuters v.
  Ross* 2025, and the Beijing Internet Court's 2023 AI-image ruling **(verify specifics before adding)**.

### Widgets
- 21/21 clean, and verify.js clean.
- All widgets compute the lesson's own model.

### Teaching quality
- Strong worked examples; pronoun-neutral; parallel China / common-law / civil-law examples throughout.
- Self-checks: none per lesson.
- **Cross-links:** 0 links to 《经济的逻辑》, although 06 tort ≈ econ 08, 14 corporation ≈ econ 14, 15 IP ≈ econ 09, and
  03/04 property ≈ econ 15. Both tracks were built the same day.

### Overlaps
| Pair | Owner |
|---|---|
| `law/01_third_party` ↔ `politics/01,02,03`, `anthropology/09_political_power` | law for the third party as device; politics for the state; anthropology for stateless order |
| `law/03,04` ↔ `economics/15_institutions` | law (property mechanics); economics (why institutions matter for growth) |
| `law/06_tort` ↔ `economics/08_externalities` | law |
| `law/07,08` ↔ `criminal_psychology/01_what_is_crime`, `/14_rehabilitation`; `law/10` ↔ `criminal_psychology/12_jury_courtroom` | already cross-linked (「《犯罪心理学的逻辑》」); fine |
| `law/14_the_corporation` ↔ `economics/14_the_firm` | economics for why firms exist; law for the shell and limited liability |
| `law/18_constitution_review` ↔ `politics/05`, `regimes/13` | law |
| `law/19_international_law` ↔ `politics/10` | law for IL; politics for anarchy/security dilemma |

### Gaps
- **Family and inheritance law** (婚姻 0 mentions, 继承 4). This is where most people actually meet the law.
  - Candidate lesson 05b 「家庭：一份法律替你写好的长期合同」.
  - Forced by: 05 (contract) — what about relationships nobody negotiates term by term?
  - Forces: 06.
- **Employment law** (劳动合同 0). This could be folded into 05b, or 14b 「雇佣：合同里不平等的一方」, forced by 14
  (the firm as a legal shell has employees).
- **AI and IP:** see Staleness.

### Verdict
**Keep.**
- Add the econ cross-links (4 lessons), the AI paragraph in 15, the forward-ref in 11 and per-lesson self-checks.
- Optional: 1–2 new lessons.
- Effort: about 6 lessons touched.

---

## 5. Cluster: consolidation, overlaps, reading order

### 5.1 politics vs regimes: merge, re-chain, or keep?

**Keep both, with distinct engines; re-chain politics as Part 1 of one 「政治」 path and hand off to regimes.**

Why not merge politics into regimes:
- Regimes is explicitly descriptive (立场声明: 「不评判…」). Its engine (「没有人能独自统治」) cannot derive rights, justice
  or nationhood.
- Regimes already delegates legitimacy to politics 04.
- Merging would force normative lessons into a track whose credibility rests on refusing to make them.

The two tracks answer different questions: politics asks what can justify coercion, regimes asks how coercion is
actually organised and how it fails. They overlap only where politics drifted into positive political science (02, 04,
05, 06, 12).

**Lesson-by-lesson mapping** (politics → action → regimes and other homes):

| politics | Topic | Counterpart | Action |
|---|---|---|---|
| 00 房间 | engine | regimes 00 (other engine) | **Keep, rewrite engine** to 「强制需要理由，理由各有代价」. Replace the hard-coded widget. Fix 「四个部分」. Add a 「两把椅子」 note pointing to regimes 00 §六 |
| 01 自然状态 | Hobbes/Locke/Rousseau | philosophy 14 (partial), law 01 | **Keep** (politics owns the thought experiment) |
| 02 合作的困境 | PD, commons, free-riding | regimes 01 (coordination), econ 09, law 01 | **Keep.** Add 3 lines contrasting PD (needs enforcement) with coordination (needs expectations), then link regimes 01 |
| 03 社会契约 | contract, Weber monopoly | philosophy 14; regimes 04 (Olson/Tilly) | **Rewrite** as 「国家从哪来：坐寇、战争与契约」. History of formation, then contract as justification. Theory depth goes to philosophy 14. Fix the Math.random widget |
| 04 合法性 | Weber's three types | regimes 00/01 defer here | **Keep** (owner). Replace the 「士兵相信别人」 passage with a link to regimes 01 |
| 05 驯服利维坦 | constitutionalism, rule of law | regimes 12–13, law 17–18 | **Keep the normative core** (Madison, Fuller, 坏人检验). Link out for mechanics |
| 06 民主 | Aristotle, Condorcet, Arrow, Popper, paradoxes | regimes 10 (Przeworski), 11 (electoral systems) | **Keep the justification and Arrow.** Cut the 代议/政党 mechanics into one line plus links to regimes 10/11 |
| 07 自由与权利 | Berlin, Mill | law 03, 16 | **Keep** (owner). Add links |
| 08 平等与正义 | Rawls/Nozick | philosophy 15 (duplicate) | **Rewrite** as 「一人一票遇上一元一票」 (political vs economic equality, median voter, capture). Rawls/Nozick becomes a short recap plus a link to philosophy 15 |
| 11 意识形态 | left/right two-axis | — | **Keep, move to after 08.** It packages 06–08 |
| 09 民族与认同 | Anderson, civic/ethnic | liu 11, history 02/16 | **Keep** (owner). Link liu 11 |
| 10 国际秩序 | realism/liberalism, security dilemma | law 19, world_regions 17 | **Keep** (owner of the security dilemma). Link law 19 |
| 12 秩序兴衰 | Tocqueville, Skocpol, Fukuyama decay, populism | **regimes 15** (Tocqueville J-curve, preference falsification), **regimes 14** (Skocpol: state crisis + elite split), **regimes 16** (populism, polarization), **regimes 05** (Fukuyama's state-capacity pillar) | **Retire.** Move each idea as one paragraph into the named regimes lesson (populism becomes new content in 16) |
| 13 收官 | 4 tools, unsolved problems | regimes 17 | **Keep, rewrite the end** so the 「下一步」 hands off to regimes 00 (「这台机器实际怎么转」) and to law 00 |

Result: politics has 13 lessons and regimes 18, with no topic owned twice.

Kit: start `tools/politics_qa/` the way `tools/regimes_qa/` was built (BIBLE + lessons.json + FACTS for the handful of
dated items + verify.js). Then the 「被什么逼出 / 逼出下一课」 three-cell callout can replace 「线性回顾」 and match the newer
tracks.

### 5.2 Overlaps with economics, history, liu_zhongjing (file pairs only)

**economics**
- `economics/09_public_goods` ↔ `politics/02_collective_action`, `regimes/03_private_public_goods`, `law/15_intellectual_property`
- `economics/08_externalities` ↔ `law/06_tort`
- `economics/14_the_firm` ↔ `law/14_the_corporation`
- `economics/15_institutions` ↔ `law/03_rights_bundle`, `law/04_property_registry`, `politics/05_constraining_power`, `regimes/05_bureaucracy`
- `economics/13_mechanism_design` ↔ `politics/06_democracy` (Arrow), `regimes/11_electoral_systems`
- `economics/12_incentives` ↔ `law/07_why_state_punishes`, `law/08_punishment_purposes`
- `economics/22_measure_distribution` ↔ `politics/08_equality_justice`
- `economics/19_debt_cycles`, `20_trade_fx`, `21_growth` ↔ `world_regions/18_mediterranean`, `21_south_america`, `03_the_board`

**history** (《人类与文明简史》)
- `history/02_imagined_order_and_flood` ↔ `politics/09_nation_identity`, `politics/04_sovereignty_legitimacy`
- `history/03_agricultural_revolution`, `04_river_civilizations` ↔ `world_regions/01_the_hand`, `02_the_plays`
- `history/08_empires`, `09_universal_religions_silk_road` ↔ `world_regions/02_the_plays`, `10_central_asia`, `12_arabia_gulf`
- `history/11_age_of_exploration`, `12_guns_germs_steel` ↔ `world_regions/02_the_plays`, `20_mexico_caribbean`, `23_africa_east_south`
- `history/16_modern_world` ↔ `politics/09_nation_identity`, `politics/10_international_order`, `world_regions/02_the_plays` (旗)

**liu_zhongjing**
- `liu_zhongjing/03_order_as_stock` ↔ `politics/12_political_change` (「对抗熵增的工程」)
- `liu_zhongjing/05_bianhu_qimin` ↔ `regimes/04_revenue`, `regimes/05_bureaucracy` (already linked)
- `liu_zhongjing/08_inner_asia` ↔ `world_regions/10_central_asia`, `world_regions/04_china`
- `liu_zhongjing/09_inventing_china` ↔ `world_regions/04_china` (linked one way)
- `liu_zhongjing/11_nation_invention` ↔ `politics/09_nation_identity`
- `liu_zhongjing/13_test_fragmentation` ↔ `world_regions/19_western_europe`
- `liu_zhongjing/16_test_narrow_corridor` ↔ `regimes/14_democratization` (linked), `politics/05_constraining_power`

Ownership rule: concepts belong to politics, regimes, world_regions or economics. liu_zhongjing owns only the test of
Liu's theses and should link out.

**Also outside the named three:**
- `philosophy/14_social_contract` ↔ `politics/03`
- `philosophy/15_justice` ↔ `politics/08`
- `anthropology/09_political_power` ↔ `law/01`, `politics/01`
- `geography/12_geopolitics_resources` ↔ `world_regions/01`, `world_regions/03`

### 5.3 Neutrality and balance on contested topics
- **world_regions:** the most exposed track, and the most careful.
  - The A1 Taiwan wording is followed (no 「台湾当局」 in the narrator's voice; both readings of UNGA 2758; dated count).
  - Kosovo, Palestine, Western Sahara, the Kurils/Dokdo/Senkaku, Crimea and Gaza casualties all follow the
    control → positions → document → count order.
  - Weakness: the missing ICJ/ICC items in 13 and 17 (see §3). A careful reader could read omission of court findings as
    side-taking.
- **regimes:** labels every rating by agency and method (「V-Dem 2026…而自由之家 2026 年仍把美国评为『自由』」). This is a
  model for the others.
- **politics:** balanced in tone (「我们只摆出张力，不替任何一方站队」), but there is no FACTS discipline. Its
  contemporary claims (13's 「民主倒退」, 12's populism) are unsourced generalities.
- **law:** sets 实然 and 应然 side by side and lists 「三个传统并列」. Contested empirics are presented two-sided
  (Rubin/Priest vs La Porta/Spamann; Ellickson).

### 5.4 Reading order across the four tracks
**Recommended path 「社会」:** (economics) → **politics** → **regimes** → **law** → **world_regions** → (liu_zhongjing as
capstone).
- **politics first.** It sets up the state, legitimacy, rights and IR that the others assume. Regimes 00 and law 00/01/19
  point back to it.
- **regimes next.** It assumes politics 04 and supplies V-Dem types, rentier states, coups, succession and backsliding,
  all of which world_regions uses on every 牌面卡.
- **law third.** Its 17–18 (administrative and constitutional review) build on regimes 12–13. Its tort, IP and
  corporation lessons assume economics.
- **world_regions last.** It applies all of the above to 22 regions and cites geography and history for the physical and
  deep-history mechanisms (prerequisites: `geography`, `history`).
- **liu_zhongjing after both regimes and world_regions.** It tests a thesis using regimes' tools (narrow corridor) and
  world_regions' facts (China, Inner Asia).

Put this order on the master index as a 通识 「Path · 社会」 line, like the eight tech paths.

---

## 6. Top 10 changes, ranked by educational value per unit of effort

1. **Fix the stale and false current-events lines in world_regions** (`21_south_america`: Brazil runoff result, drop
   the false 「未获通讯社证实」 hedge on Venezuela; `25_oceania`: NZ election result). 2 lessons, about 30 minutes.
2. **Retire politics 12 into regimes 14/15/16** (one paragraph each; populism into 16) and **rewrite politics 13's
   ending** to hand off to regimes 00 and law 00. 4–5 lessons. Removes the cluster's largest duplication.
3. **Add the missing cross-links:**
   - world_regions → regimes: 12 → regimes 04; 03 → regimes 16; 21's junta link → regimes 06/14 instead of politics 12;
   - law → economics: 03/04/06/14/15;
   - politics → regimes, law, philosophy.

   About 15 one-line edits.
4. **politics quick fixes:** 「四个部分」 → 「五个部分」; rename 《人类简史》《世界文明史》 to 《人类与文明简史》; seed the
   RNG in the 03 widget; ids and slider for 13; 8 pronouns. 5 lessons, small.
5. **Resolve the philosophy duplication.** Rewrite politics 08 (political vs economic equality) and 03 (state formation),
   leaving Rawls/Nozick and contract theory to philosophy 14/15. 2 rewrites.
6. **Move politics 11 (ideologies) to sit after 08** and re-baton 08 → 11 → 09 and 10 → 13. 4 lessons (batons only).
7. **Apply BIBLE §0.3 to the court rulings** in world_regions 13 (ICJ 2024 advisory opinion, *South Africa v. Israel*)
   and 17 (ICJ *Ukraine v. Russia*, ICC 2023 warrant), in 「各方说法」 form. 2 lessons.
8. **Build a 「最新状况」 box plus JSON for world_regions,** with a verify.js age warning, and update 11/12/03/17/24's
   「截至」 lines through it. About 25 lessons get mechanical edits once; later staleness passes become data edits.
9. **Add 2–3 self-check questions per lesson** (`<details>` with answers) across all four tracks. 79 lessons, but each
   edit is small, and none of the four tracks has any today.
10. **Turn the world_regions dispute walls into 4-column tables** (06, 13, 14, 16, 17, 25). 6 lessons, which improves
    readability and visible neutrality.

Next after these:
- regimes 11b (party competition, median voter, populism) and 14b (external leverage);
- law 05b (family and inheritance) and AI-and-IP in 15;
- a 「Path · 社会」 reading order on the master index;
- world_regions 15 slider id.

---

## Sources (web checks, 2026-12-06)
- V-Dem press release, Democracy Report 2026: https://v-dem.net/news/press-release-democratic-backsliding-reaches-western-democracies-with-us-decline-unprecedented/
- V-Dem Democracy Report 2026 (PDF): https://www.v-dem.net/documents/75/V-Dem_Institute_Democracy_Report_2026_lowres.pdf
- Hungary 2026 election: https://www.aljazeera.com/news/2026/4/12/hungary-election-early-results-show-magyars-tisza-ahead-of-orbans-fidesz ; https://www.bta.bg/en/news/1104529-tisza-party-wins-hungary-election-with-constitutional-majority ; https://pism.pl/publications/tisza-wins-constitutional-majority-in-hungarian-parliamentary-elections
- Hormuz / Iran status Dec 2026: https://en.wikipedia.org/wiki/2026_Strait_of_Hormuz_crisis ; https://news.cgtn.com/news/2026-12-06/Iran-signals-openness-to-talks-with-US-amid-Strait-of-Hormuz-tensions-1SE3MAxy8cU/p.html ; https://wanaen.com/araghchi-says-iran-ready-for-talks-or-war-outlines-two-day-plan-to-reopen-strait-of-hormuz/
- Brazil runoff 2026-10-25: https://aljazeera.com/news/2026/10/26/lula-holds-off-far-right-with-victory-in-brazil-presidential-election ; https://www.opb.org/article/2026/10/26/in-stunning-victory-brazils-lula-wins-fourth-presidential-term/
- New Zealand election 2026-11-07: https://www.thestar.com.my/aseanplus/aseanplus-news/2026/11/27/new-zealand-pm-luxon-loses-majority-centrists-now-kingmakers ; https://www.opb.org/article/2026/11/08/no-clear-winner-in-new-zealand-election-as-leaders-prepare-for-weeks-of-talks/ ; https://saudigazette.com.sa/article/666576/world/new-zealands-ruling-coalition-falls-short-by-one-seat-to-secure-second-term
- Venezuela 2026-01-03: https://www.pbs.org/newshour/world/what-we-know-about-a-u-s-strike-that-captured-venezuelas-maduro ; https://www.euronews.com/2026/01/03/us-strikes-venezuela-and-says-maduro-captured
- Russia–Ukraine talks Nov 2026: https://aljazeera.com/news/2026/11/17/ukraine-holds-peace-talks-with-us-europe-as-conflict-escalates ; https://www.prio.org/comments/1933
- Gaza Board of Peace disarmament roadmap: https://www.aljazeera.com/amp/news/2026/7/31/gaza-board-of-peace-announces-hamas-disarmament-agreement-what-we-know ; https://www.aljazeera.com/news/2026/8/4/board-of-peace-says-no-israeli-withdrawal-from-gaza-before-hamas-disarms
