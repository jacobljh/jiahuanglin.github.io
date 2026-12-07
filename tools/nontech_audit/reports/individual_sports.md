# Audit: individual sports cluster (2026-12-06)

Tracks: `tennis` (16) + `tennis_play` (8), `golf` (16) + `golf_play` (8), `f1` (16) + `f1_play` (8), `snowboard` (14).
Method: I extracted the text of all 86 lessons. I read these in full: `f1/00`, `tennis_play/00`, `f1_play/00` §2–6 and `snowboard/00` §1–2. I read these in large part: `f1/03`, `04`, `07`, `08`, `12`, `13` and `14`; `tennis/06`, `11` and `12`; `golf/12` and `14`; `tennis_play/05`; `golf_play/03` and `05`; `snowboard/05`, `08` and `13`. For every lesson I read the opening and closing hooks (「本课新增」 and 「下一步」), and I ran targeted greps for dated facts, numbers and pronouns. I recomputed the tennis leverage numbers independently (they are correct; see below). I ran dom_probe on all seven tracks (light). Nothing in the lessons was edited.

Cluster-wide observations, so they are not repeated per track:
- **None of the seven tracks has a 「线性位置」 callout.** All four logic tracks and all three play tracks do carry a consistent 「本课新增 / 留下的问题 / 下一步 → 第 NN 课」 hand-off. As forced chains they are structurally good: I found no lesson whose opening fails to pick up the previous lesson's closing question.
- **dom_probe "BAD" results are mostly the EPUB warning** "no range slider with an id". That is a capture concern, not a broken widget. The real flags are listed under each track.
- Numbers are consistently labelled 示意 / 量级. The tracks avoid naming players and champions, which makes them unusually resistant to going stale. The staleness that exists is in **rules, regulations and governance**.

---

## 1. tennis — 《网球的逻辑》 (16)

**1. Engine.** "A nested scoring pyramid (point → game → set → match, each level 'first to N, win by 2') makes points unequal in value. The scarce thing is *leverage*, and the axis of the whole sport is serve possession." The engine is stated in 00 and is genuinely *used*: 02 builds it, 03 quantifies it, 04–06 derive hold/break/tiebreak from it, 08 and 11 price every shot by it, and 13 and 15 reuse it. It is the right engine, and the best one in the cluster.

**2. Chain.** The chain is clean. Minor issues:
- **Taught twice.** `03_leverage_points` already quantifies leverage. `11_leverage_win_prob` re-derives it and adds the win-probability curve and WPA. Recast 03 as "leverage inside one game or set" and 11 as "leverage across the match plus player evaluation", and cut the repeated definition from 11.
- **Misplaced cluster.** `09_serve_plus_one` belongs with the serve cluster (04–05) more than after 08. It does depend on 07 (geometry), so the order 04 → 05 → 06 → 07 → 09 → 08 is defensible. Optional.

**3. Correctness.** All numbers spot-checked are correct:
- **Tiebreak leverage.** I recomputed the tiebreak model at p=0.5: 1-0 → 0.226 and 5-5/6-5 → 0.50, matching the 「≈0.23」 and 「0.50」 in 06.
- **Decider table.** The `11` decider table at p=0.65 reproduced exactly: 3-3 40-0 WP 0.569, lev 0.012; 30-30 0.477 / 0.179; 30-40 0.36 / 0.333; 5-4 receiving 30-40 0.748 / 0.388; 0-40 lev 0.164.

Errors:
- `06_tiebreak.html`: 「单单这一盘就打了 8 个多小时，横跨三天」. The *match* spanned three days (22–24 June 2010). The *fifth set* (8 h 11 min) was played on 23–24 June, so it spanned two days. Fix it to 「整场比赛横跨三天，单是决胜盘就打了 8 小时 11 分」.

**4. Staleness.**
- `12_modern_evolution.html` §三: 「球员有了「挑战 (challenge)」的权利…近年一些赛事更进一步，直接用电子司线…连司线员都撤了」. This understates the change. The ATP has used Electronic Line Calling Live at **all** tour events since 2025. Wimbledon 2025 had no line judges for the first time, and the AO and US Open were already electronic. **Roland-Garros is the only Slam that keeps human line judges (confirmed for 2026)**, because on clay the ball mark can be inspected. The player challenge is now largely obsolete outside clay. This is worth a short paragraph, and it ties to the lesson's own point about measurement removing noise from high-leverage points. Sources: [ESPN, ATP ELC 2025](https://www.espn.com/tennis/story/_/id/36312616/atp-dropping-line-judges-use-all-electronic-calls-2025), [ATP: Wimbledon 2025](https://www.atptour.com/en/news/wimbledon-2025-electronic-live-calling), [Sky: RG keeps line judges 2026](https://www.skysports.com/tennis/news/12110/13441312/french-open-will-retain-human-line-judges-for-2026-making-it-a-grand-slam-outlier).
- `06_tiebreak.html` 误解 3: 「这些年各大赛才陆续给决胜盘也装上（长）抢七」. This is vague and should state the current rule: since 2022 all four Slams play a **10-point tiebreak at 6-6 in the deciding set**. `02` already carries a caveat.
- `14_tour_economics.html` covers the "pure free market" but omits the current governance fights. These are the PTPA antitrust suit against ATP, WTA and ITF (2025), the Saudi PIF partnerships with ATP and WTA, and the Slams' prize-money and "premium tour" moves **(verify current status)**. One paragraph would do; the engine (no team, no cap) explains why these fights happen.
- No records or champions are named, so nothing else is stale.

**5. Widgets.** dom_probe passes on 10/16 pages; the other six warn only about the EPUB slider. Real flags:
- `07_court_geometry`: the mousedown handler throws on `ev.touches[0].clientX`. The handler is `(ev.touches ? ev.touches[0].clientX : ev.clientX)`. The probe's stub event appears to carry an empty `touches`. Real mouse events have no `touches`, so this is **likely a probe artifact (verify in a browser)**.
- `13_styles_matchups` reports fired=0: its buttons use delegated `row.addEventListener('click', …ev.target)`, which the probe cannot drive. It is functional.
- `12`'s widget is a surface toggle. It teaches only one of the lesson's four forces, which is acceptable.

**6. Teaching quality.**
- **Gendered pronouns.** About 108 uses of 他/她 for unspecified players (for example `00`: 「那些局里他多赢的一大堆分」). They violate the house's pronoun-neutral rule; use 对方 / 这名球员 / TA.
- **Prose density.** Each lesson is 28–47 KB of dense prose. `11` would benefit from turning §三's metric list into a table.
- **No self-checks.** 常见误解 are present.
- **Series framing is stale inside the library.** Tennis calls itself one of 「六项」 (33×) and 「前五项」 (14×). The family now has 8 competitive tracks plus snowboard, and tennis has **zero links to golf→F1-era comparisons or to `f1/`**.

**7. Overlaps.** See the cluster section: tennis 10 ↔ baseball 10 / hockey 10 / golf 10; tennis 11 ↔ golf 05 / baseball 05 / american_football 05 and 11; tennis 14 ↔ golf 14.

**8. Gaps.** One new lesson:
- **"Rules and officiating as a design variable"** (shot clock, coaching rules, ELC, deciding-set tiebreaks). Forced by 12 (measurement). It forces 13 (styles adapt to rule environments). It could be folded into 12 instead.

**9. Verdict: update.** About 5 lessons touched (06, 12, 14, 11 trim, 00/15 framing), plus a pronoun sweep across all 16.

### tennis_play — 《从零学会打网球》 (8)

Fits its parent well: 00 → 07 hands off to 《网球的逻辑》 00 (and vice versa).
- **Engine.** "Force comes from the ground; the body is a kinetic chain; the arm is the whip tip." It is used throughout (03 forehand, 05 serve as the "vertical chain", 06 diagnoses every error as a broken link).
- **Chain.** Clean.
- **Biomechanics errors.**
  - `05_serve.html` §三 item 4: 「前臂内旋（pronation）：发球的「鞭梢一甩」，最大的速度与旋转来源」. This is wrong. In the power serve, **upper-arm (shoulder) internal rotation contributes ≈54% of racket speed at impact, wrist flexion ≈31%, and forearm pronation only ≈5%** (Elliott, Marshall & Noffal 1995, *J Appl Biomech* 11:433–442). Rename the step 「肩内旋 + 前臂内旋」 and say the shoulder is the big contributor. Source: [Contributions of upper limb segment rotations during the power serve](https://www.bisp-surf.de/Record/PU199606108517), [ISBS: internal rotation, the missing link](https://ojs.ub.uni-konstanz.de/cpa/article/view/2695).
  - `00_orientation.html` widget and prose: 「手臂能贡献的那一截，几乎是固定的、而且很小；球速的绝大部分增量，全靠腿和躯干」. This misstates the kinetic chain. Proximal segments *generate and transfer* energy: in Kibler's figures, legs and trunk supply ~51% of the serve's kinetic energy. The *final racket speed*, however, is mostly expressed by the distal segments (shoulder IR, wrist). A good chain makes the arm *faster*; it does not shrink its share. Re-label the bars "where the energy is generated" rather than "where the speed comes from".
  - Engine box in `00` (and the same sentence in every play track): 「这股力…一节一节向上传递、被逐级放大」. **Force is not amplified up the chain.** Segment *speed* summates proximal-to-distal, because each proximal segment decelerates and passes momentum on. Change it to 「速度一级级叠加放大」.
- **Widgets.** 7/8 pass; `06` has only the EPUB warning.
- **Verdict: keep, with 3 fixes.** Touches 00, 03 and 05.

---

## 2. golf — 《高尔夫的逻辑》 (16)

**1. Engine.** "The only non-adversarial ball sport: the scarce resource is total strokes, and a shot's value is the change in expected strokes from its position (Strokes Gained, Broadie)." It is stated in 00 (with a working expected-strokes widget) and used heavily: 03 (lie), 05 (SG), 06 (risk), 07–09 (segments), 10–11 (stats), 13 (course management). It is the right engine.

**2. Chain.**
- **Taught twice: distance vs accuracy.** `04_tee_to_green` already poses 「开球的距离 vs 准度」 as an EV problem. `07_driving` re-teaches it with SG-OTT. Make 04 the ladder only and leave the trade-off to 07.
- **Taught twice: risk and fat tails.** `06_risk_reward` (搏 vs 稳, fat downside tail) and `13_course_management` (「打百分比」, fat tail of tucked pins) overlap heavily. 13 should be the applied capstone of 06 plus the course-designer view, without re-deriving the tail.
- **Misorder.** `07`–`09` each introduce an SG branch (OTT, ARG, PUTT) *before* `11_strokes_gained_decomposition` defines the four-bucket decomposition, and `10` (traditional stats lie) sits between them. Suggested order: 00–05 → 10 (old stats lie) → 11 (four buckets) → 07, 08, 09 (each bucket) → 06 + 13 merged (risk → course management) → 12 → 14 → 15. That saves one lesson.

**3. Correctness.** Spot-checks pass: 150 yd fairway ≈ 3.0, 8 ft ≈ 1.5 (Broadie baselines), 1980 driving ≈ 260 yd, 2020s ≈ 295–300 yd. Error:
- `09_putting.html` 「本课新增」 (and `08`'s 下一步): 「10 英尺一半」. This contradicts the lesson body and its widget: 「10 英尺 ≈ 40%」, which is the right tour figure. Fix the two summaries.

**4. Staleness.**
- `12_modern_evolution.html`: 「最激烈的一招是让高尔夫球「飞得没那么远」…该不该把球收回去、收多少、只收职业还是所有人一起收，各方至今争执不下」. The 误解 bullet says 「落地方式与时间仍在变」. This is outdated. The rollback **was adopted** (USGA and R&A, Dec 2023) **for all golfers, not bifurcated**: the Overall Distance Standard is 317 yd + 3 yd tolerance at a 125 mph test swing speed. On 17 June 2026 the USGA and R&A, jointly with the PGA Tour and DP World Tour, **replaced the 2028 (elite) / 2030 (all) staging with a single implementation in January 2030**, and said they are open to alternatives. Rewrite the passage as "decided, then delayed", which is a better illustration of the lesson's 「规则在追打法」 than "undecided". Sources: [Reuters via The Star, 2026-06-18](https://www.thestar.com.my/sport/golf/2026/06/18/golf-ra-and-usga-delay-golf-ball-rollback-rule-aimed-at-reeling-in-long-hitters-to-2030), [SI: rollback for all players](https://www.si.com/golf/news/golf-governing-bodies-announce-ball-rollback-for-all-players).
- `14_tour_economics.html` §四: 「近年 LIV Golf（由沙特资本支持、以巨额保证签约金和无 cut 团队赛制吸引球员）与传统的 PGA Tour 之间的分裂与谈判」. This is generic but incomplete:
  - **Confirmed:** the OWGR began awarding LIV events world-ranking points in **2026** (top-10 finishers and ties only), [CBS](https://www.cbssports.com/golf/news/liv-golf-owgr-points-accreditation).
  - **(verify):** LIV's move to 72-hole events in 2026; the state of the PGA Tour–PIF framework deal; reports of PIF reducing its LIV funding.
  - Add one dated sentence and keep the lesson's neutral stance.
- **Records:** none named, so nothing is stale.

**5. Widgets.** 8/16 pass; the other six are EPUB slider warnings only. Real flags:
- `00_orientation`: mousedown throws on `ev.touches[0].clientX`, the same pattern as tennis 07. **Likely a probe artifact (verify).**
- `01_the_stroke`: the first slider `#w01-aim` moves only the canvas aim point, with no readout. Add a 「瞄准偏移 X 码」 readout.

**6. Teaching quality.**
- About 58 gendered pronouns for unspecified players.
- The series framing says 「七项」 44 times and has no links to `f1/`.
- Otherwise golf is the best-taught track here, with worked SG examples in 05 and 09.
- **Gap for a first-principles learner:** the **World Handicap System** (course rating and slope). Par for a scratch player is introduced in 02, but how amateurs actually compare to par is never shown. A short section in 02 would fill it.

**7. Overlaps.** golf 05/11 ↔ baseball `05_run_expectancy` / american_football `05_expected_points`, `11_epa` (same "expected value of a state" idea; golf's is the purest). golf 10 ↔ tennis 10 / baseball 10 / hockey 10. golf 12 ↔ tennis 12 / f1 12 / basketball 12 (Moreyball → rule response). golf 14 ↔ tennis 14.

**8. Gaps.** One new lesson (it could be part of 02):
- **"Rules of golf as penalty prices"**: OB / stroke-and-distance, penalty areas, unplayable. Forced by 03 (lie). It forces 06 (risk is priced through penalties).

**9. Verdict: update + light re-order.** About 7 lessons touched (04, 06/13 merge, 07–11 order, 09, 12, 14), plus the framing and pronoun sweep.

### golf_play — 《从零学会打高尔夫》 (8)

- **Fit and engine.** Fits its parent. It uses the same kinetic-chain engine, here correctly as "X-factor → hips lead → late release (lag) vs casting". `03_power_chain` is sound: shoulders ≈90° vs hips ≈45° at the top, proximal-to-distal sequencing, and casting shown as early peak club-head speed.
- **Putting.** `05_putting_short` handles the exception well: putting is explicitly derived as the *opposite* task (lock the wrists, pendulum).
- **Same wording issue.** 「逐级放大」 (force) should be "speed".
- **Widgets.** 7/8 pass; `06` has only the EPUB warning.
- **Verdict: keep** (one-word fix in 00 and 03).

---

## 3. f1 — 《F1 的逻辑》 (16): the stalest track in the cluster

**1. Engine.** "F1 is a multi-variable optimisation of *time*: minimise total race time under tyre, fuel, reliability and regulation constraints, where performance is set by the car × driver system and the car's larger share is fixed in the factory, inside the rulebook and the cost cap." It is stated (00), used (01–06 derive the lap → grip → downforce → strategy chain; 07–09 car × human; 10–11 delta time; 12–14 rules and money), and right.
- **Proposed refinement.** Present it as **two scarce budgets per lap**: *grip* (02) and, from 2026, *electrical energy* (see Gaps). It then explains 2026 racing without new machinery.

**2. Chain.**
- **Mini-flow numbering.** `00` numbers the mini-flow 1–16 while the files are 00–15 (「2一圈的解剖」 is file 01), which is confusing.
- **Thin title.** `07_power_unit` is titled 「动力单元与工程」 but has a single paragraph on the power unit; the rest is "fastest car wins". Either rename it or give the PU real content (needed anyway for 2026).
- **Delta time introduced twice.** It appears in 00 (「下一课就用上」) and gets its own lesson in 11. That is fine as foreshadowing.

**3. Correctness. Error:**
- `14_championship_business.html` 数据小注: 「此外单站最快圈在进前十时另加 1 分…这套积分表是当下通行的规则」. **The fastest-lap bonus point was abolished from the 2025 season** (FIA WMSC, Oct 2024). [formula1.com](https://www.formula1.com/en/latest/article/fastest-lap-point-to-be-scrapped-in-2025-after-latest-fia-world-motor-sport.4pUjDzWnGRN7KVWENLc1BY)

Other spot-checks (pit loss ~20 s, ~0.3 s per 10 kg fuel, 4–5 g, 2-second stops, the 2021 cost cap) are fine for 2021–25.

**4. Staleness: the 2026 regulations.** Every item below is confirmed by [formula1.com, "12 rule changes for 2026"](https://www.formula1.com/en/latest/article/from-smaller-cars-to-a-bigger-budget-cap-12-rule-changes-you-need-to-know-about-in.56uUTFhB0z5j3iZfhC0rGP) and [F1 2026 PU explainer](https://www.formula1.com/en/latest/article/all-you-need-to-know-about-f1s-new-power-units.14jfv7a36905uDJDdNyfQd).

| File | Phrase taught as current | 2026 fact |
|---|---|---|
| `07_power_unit` | 「刹车与排气里本会浪费掉的能量被回收成电」 (describes MGU-H) | **MGU-H removed.** Only kinetic recovery remains. ICE ≈400 kW, MGU-K 350 kW (was 120): roughly 50/50 combustion/electric. **100% advanced sustainable "drop-in" fuel.** Battery recharge per lap more than doubled from 4 MJ. PU cost cap $130 m. |
| `04_quali_vs_race` | 「比如 DRS（可开合的尾翼，在指定路段临时放掉一部分阻力…）」 as the remedy for dirty air | **DRS is gone.** **Active aero** (Straight Mode / Corner Mode; front *and* rear wing elements move) runs for *all* cars in designated zones on every lap. The 1-second overtaking aid is now **Overtake Mode**: +0.5 MJ extra energy, detection once per lap. |
| `07` (driver paragraph), `08_the_driver` ×2, `09_the_team` | 「在脏空气里用 DRS 完成的轮对轮缠斗与超车」, 「用规则允许开启的可调尾翼 DRS」, 「DRS 范围外」 | Same as above; rewrite as Overtake Mode plus energy deployment. |
| `03_downforce` | 「现代 F1 车产生下压力的主力，其实是车底…地面效应」; fixed per-track wing settings | 2026 cars have reduced ground effect (flatter floors) and active wings that cut drag on straights. The lesson's downforce-vs-drag trade-off is now partly escaped by switching modes: a great hook for the lesson, not a contradiction. (Floor share **(verify)**.) |
| `12_technical_regs` | Reg resets listed: 「如 2014 涡轮混动、2022 地面效应」; widget 「十支车队」 | **2026 is the largest reset since 2014** (chassis + PU together): smaller and lighter cars (min 768 kg vs 800; wheelbase 3400 mm vs 3600; narrower floor and tyres). It drew new PU entrants: Audi (taking over Sauber), Red Bull–Ford, Honda with Aston Martin. Add it as the third, current example; the lesson's widget literally simulates it. Widget: 11 teams. |
| `13_cost_cap` | 「约 1.4 亿美元量级（示意，逐年调整）」 | **Cap raised to $215 m from 2026** (was $135 m), with redefinitions. The "illustrative" hedge does not cover a 60% jump; update the anchor. |
| `14_championship_business` | 「约 10 支车队、20 位车手、20+ 站」, 「近年大约十支」; fastest-lap point | **11 teams / 22 cars** (Cadillac joined as the 11th team); 24 races; **no fastest-lap point**. 2026 qualifying eliminates six cars in Q1 and in Q2. |
| `00_orientation` widget | 「20 车示意车群」 (P1…P20) | 22 cars. Cosmetic. |

No driver or champion names appear anywhere, so there are no roster or champion errors.

**5. Widgets.** 12/16 pass. Flags:
- `11_delta_time` reports fired=0: it uses dynamically created checkboxes, which the probe cannot reach. It is functional.
- `02`, `12` and `15` are EPUB slider warnings only.
- `12`'s reg-reset widget is excellent, and 2026 is a ready-made example for it.

**6. Teaching quality.**
- About 92 gendered pronouns, most for a hypothetical driver.
- Jargon: 「欠车 / 反欠车」 for undercut/overcut is not the usual Chinese F1 usage (commentary keeps "undercut" or says 提前进站); **(verify)** the preferred term.
- `00`'s prev link label 「上手教学 07 · 打你的第一场」 does not match `f1_play/07`, which is titled 「你的第一次卡丁车」.

**7. Overlaps.**
- `f1/02_grip_budget` ↔ `f1_play/00`, `03`, `04`, `05`: the same friction-circle engine. Good; cross-link them. The logic track should own the theory and the play track the drills.
- `f1/13` ↔ team sports `14_league_economics` (basketball, american_football, hockey) and baseball `14_running_a_team`, which share the competitive-balance spectrum.
- `f1/11` ↔ the data-revolution lessons listed under tennis and golf.

**8. Gaps.** One new lesson:
- **"The second budget: energy" (2026).** Each lap now has a hard harvest/deploy energy budget. That makes lift-and-coast, "super-clipping" and Overtake Mode a resource-allocation problem, the same shape as tyres. Forced by 02/03 (grip and drag budgets). It forces 04/05 (qualifying vs race energy use; strategy). Place it as a new 04 or fold it into a rewritten 07.

**9. Verdict: update (substantial).** 9 lessons touched (00, 03, 04, 07, 08, 09, 12, 13, 14) plus 1 new lesson, or a 07 rewrite. No re-chain needed: the chain survives 2026 intact, because the engine was written about *time*, not about DRS.

### f1_play — 《从零开始开赛车（卡丁车入门）》 (8)

- **Different engine.** It does **not** use the kinetic-chain engine. Its engine is "look far + spend a finite grip budget smoothly" (the friction circle). That is correct vehicle dynamics and the right engine for driving.
- **Fit.** It fits its parent better than any other play track: it is literally the hands-on version of `f1/01–02`.
- **Content.** Out-in-out / "slow in, fast out", braking in a straight line, trail braking and throttle on exit are all sound.
- **File names.** They are template leftovers (`01_grip_setup` = 座姿与视线, `02_balance_footwork` = 平顺输入, `03_power_chain` = 赛车线, `04_contact_control` = 刹车). They are harmless to readers and confusing to maintainers.
- **Widgets.** 6/8 pass; `06` and `07` are EPUB warnings only.
- **Verdict: keep.**

---

## 4. snowboard — 《单板滑雪的技术》 (14), no play track

**1. Engine.** "Snowboarding is one thing: use CASI's fundamental movements to manage *edge × pressure*, turning the fall-line drop into a controllable arc; every advanced or park move is a recombination." It is stated and used rigorously (02 four movements → 03 turn phases → 04 skid→carve → 05 sidecut physics → 06 cross-over/under → 07 switch → 09–13 park). It is the right engine.
- **Possible addition.** Make the energy view explicit: speed is controlled by *turn completion*, not by friction. 00 and 03 already imply it.

**2. Chain.** Excellent; the best-forced chain in the cluster. No breaks. 08 (park safety) is correctly forced between 07 (switch) and 09 (ollie).

**3. Correctness.**
- `05`: R_turn ≈ R_sidecut·cos(edge angle) (Howe's approximation, labelled 示意). Correct.
- `08`: SMART Style (Start small, Make a plan, Always look, Respect, Take it easy). Correct.
- CASI terminology (four fundamental movements, turn phases) is consistent.
- No errors found.

**4. Staleness.** None; there are no dated facts, records or athletes.

**5. Widgets.** 13/14 pass; `13` has only the EPUB warning.

**6. Teaching quality.**
- Only 6 gendered pronouns (`09`: 「让他原地起跳」).
- English terms (skid, carve, ollie, switch) are used consistently as jargon with Chinese glosses. Good.

**7. Overlaps.** `snowboard/05` (sidecut and edge physics) is a natural cross-link to `f1/02` (a friction or edge-grip budget). The kinetic-chain mention in `02` (「转体必须靠核心和下肢、绝不是甩手臂」) ties it to the play-track engine.

**8. Gaps.** One small addition:
- **Slope safety and falling.** The Responsibility Code (yield to those below, stop where visible) and how to fall (beginners' most common injury is the wrist; 护腕 is mentioned only 3×). Bindings and stance set-up (stance width and angles, regular vs goofy) are also absent. This could be a short appendix to 01 or 08. It is forced by 00 ("this is for people who can already link turns"), and it forces 01 (stance).

**9. Verdict: keep.** 1–2 lessons get small additions. A play track is not needed, because the course *is* technique.

---

## Cluster: consolidation, overlaps, reading order

**A shared sports engine exists, but each track re-declares it with a different count.** The series engine is 「每一种竞技，都是一套规则人为制造出来的稀缺…所有战术、位置、数据与审美，都只是对那个稀缺的理性回应」. It is restated in every logic track's 00 and 15, but frozen at the moment each was written:
- tennis: 「六项」 (33×);
- golf: 「七项」 (44×), with no link to F1;
- f1: 「八项」 (40×);
- snowboard: no framing;
- the index card reads "9 tracks / 八大竞技".

**Proposal 1: one shared orientation.** Create one `竞技的逻辑 · 系列导览` page (for example `all_lessons/sports/00_series_orientation.html`, or the `#grp-sports` block of `all_lessons/index.html`). It would hold the series engine, the N-sport table and the five axes: continuous ↔ discrete, team ↔ individual, adversarial ↔ non-adversarial, human ↔ machine, plus snowboard's "you vs gravity". Each track's 00 and 15 keeps one paragraph and links to it. This removes about 150 stale count references. File pairs to trim: `tennis/00`+`15`, `golf/00`+`15`, `f1/00`+`15` against `soccer/00`, `basketball/00`, `baseball/00`, `american_football/00`, `hockey/00` and their `15` / `21` synthesis files.

**Proposal 2: four shared "spine" lessons.** Today these are re-derived in 3–7 tracks each. Each sport would keep a sport-specific lesson that links to the shared one.
1. **"Price every action by its expected contribution."** Pairs: `tennis/11` ↔ `golf/05` ↔ `baseball/05_run_expectancy` ↔ `american_football/05_expected_points` + `11_epa` ↔ `soccer/11_xg` ↔ `hockey/12_xg_analytics` ↔ `f1/11_delta_time`. Owner of the general idea: golf 05, which is the cleanest continuous version.
2. **"Traditional stats lie."** Pairs: `tennis/10` ↔ `golf/10` ↔ `baseball/10_traditional_stats_lie` ↔ `hockey/10_traditional_stats`. Owner: baseball 10, the oldest and canonical one.
3. **"Optimisation forces rule responses."** Pairs: `golf/12` ↔ `tennis/12` ↔ `f1/12` ↔ `basketball/12_moreyball` ↔ `american_football/12_pass_revolution`. Owner: f1 12, where rules literally design the machine.
4. **"Competitive balance: from forced parity to free market."** Pairs: `tennis/14` ↔ `golf/14` ↔ `f1/13` + `14` ↔ `basketball/14`, `american_football/14`, `hockey/14_league_economics` ↔ `baseball/14_running_a_team` ↔ `soccer/17_money_clubs`. Owner: one shared lesson. tennis 14 and golf 14 in particular could merge into one "individual tours" lesson with a golf-cut section.

**Proposal 3: one shared physics lesson for the play tracks.** All seven ball `*_play` 00 lessons state the same engine paragraph, and `tennis_play/00` vs `golf_play/00` are 72% textually similar. Write one **"动力链：速度如何从地面一级级叠加到末端"** lesson. It should include the correct accounting: proximal segments generate and transfer energy, distal segments express speed, and force is not "amplified". Each play track's 00 then shrinks to its sport-specific task, and the same physics fix lands once instead of seven times. `f1_play` should link instead to a **shared "grip budget / friction circle"** page with `f1/02`.
- **Is the kinetic chain sound biomechanics?** Yes in its core: proximal-to-distal sequencing, ground reaction force, lag and stretch, and "an early distal segment breaks the chain" are textbook. It is wrong in three places:
  1. "force 逐级放大";
  2. "the arm's contribution is small and fixed";
  3. "pronation is the biggest source of serve speed".
- **Sequencing caveat.** Basketball shooting and soccer passing are accuracy-dominant tasks where the chain matters less. The team-sports auditor owns those tracks, but the shared lesson should say this.

**Reading order across this cluster.**
- Play before logic for each sport (tennis_play → tennis; golf_play → golf; f1_play → f1). This is already wired that way.
- Between sports: tennis (discrete, adversarial, leverage) → golf (discrete, non-adversarial, expected value at its purest) → f1 (continuous time, human × machine) → snowboard (technique only). That way each sport adds exactly one axis to the shared orientation.

---

## Top 10 changes, ranked by educational value per unit of effort

1. **Fix `f1/14` fastest-lap point (error)** and update its 11 teams / 22 cars / 24 races. One lesson, minutes of work.
2. **F1 2026 sweep: DRS → active aero + Overtake Mode**, in `04`, `07`, `08` (×2) and `09`. Five short edits that remove the most visible "taught as current" errors.
3. **Fix `tennis_play/05` (pronation → shoulder internal rotation) and the 「逐级放大」 force wording** in all seven play-track engine boxes. Small edits that correct the shared biomechanics.
4. **Rewrite `f1/07` PU paragraph for 2026:** MGU-H gone, ~50/50 split, sustainable fuel, bigger battery role. Give the title real content.
5. **Add 2026 as the third reset in `f1/12`** (smaller and lighter cars, new PU entrants including Audi and Cadillac) and set the widget to 11 teams. One lesson; the widget already teaches it.
6. **Update `golf/12` ball rollback** ("adopted for all, ODS 317+3 yd at 125 mph, now a single date in January 2030") and add the `golf/14` LIV OWGR sentence. Two lessons.
7. **Update `tennis/12` electronic line calling** (ATP tour-wide since 2025, Wimbledon 2025, RG the exception), fix the `tennis/06` Isner–Mahut set duration and state the Slam deciding-set 10-point tiebreak. Two lessons.
8. **Update `f1/13` cost-cap anchor to $215 m (2026)** and add a short "energy budget" section, either new or within 07. One or two lessons.
9. **Build the shared sports orientation page** and replace the 六项/七项/八项 framing in tennis, golf and f1 00/15. About 7 files, medium effort, and it removes the most library-level inconsistency.
10. **De-duplicate golf** (04 vs 07; merge 06 + 13; move 10–11 before 07–09), fix the `golf/09` 「10 英尺一半」 inconsistency, and run the pronoun sweep (tennis ~108, f1 ~92, golf ~58). Medium effort.

Effort totals: tennis ~5 lessons; tennis_play 3; golf ~7; golf_play 2 (wording); f1 9 + 1 new; f1_play 0 (optional renames); snowboard 1–2.
