# Audit: team sports cluster (2026-12-06)

Tracks: `soccer` (22), `basketball` (16), `baseball` (16), `american_football` (16), `hockey` (16), and their practice tracks
`<sport>_play`. Note: each practice track has **8** lessons (00–07), not 9.

Method: read every lesson's opening and closing ("下一步") for all five logic tracks; read in full the orientation,
the densest lesson and the last lesson of each (plus every league-economics lesson, because those carry the dated
facts). Spot-checked numbers with independent calculation (Poisson tables, p^n chains). Ran
`node tools/chain/dom_probe.js` on every track (light). Link check over all `href`s. Web search on the load-bearing
rule and labour items (sources at the end of each item and in the source list).

Built mid-2026 (git: 2026-06-28 → 07-14). None of the five logic tracks carry a 「线性位置」 callout; all use a
「线性回顾上一课 / 下一步」 pair instead, which does most of the same job.

---

## Shared findings (apply to all five logic tracks)

**S1. The two known broken links: what they meant and where they should go.**

| Broken href | Files | Meant to reach | Correct target |
|---|---|---|---|
| `../../math/lessons/12_probability.html` | soccer 03, 11, 21; basketball 11, 15 (×2); baseball 04, 05, 11, 15 (×2); hockey 02, 12 (13 links) | The math probability lesson. It was **renamed** `12_probability.html → 10_probability.html` (git `R097`). The link text cites "第 12 课" or "第 13 课", which are the old 0-based/1-based numbers. | `../../math/lessons/10_probability.html` (its sections 「期望值」 and 「大数定律」 are exactly what the links promise: "什么是期望、为什么求和能把噪声抹平"). Retitle the text to 《数学的逻辑》第 10 课 · 概率. For soccer 03 and hockey 02, which promise **"概率与泊松"**: the math track has **no Poisson anywhere** (grep: 0 hits in `math/`). Point a second link at `29_random_variables.html` (pmf, expectation, variance), and either add Poisson to math 29's 「四张必备脸谱」 or keep the Poisson derivation local (soccer 03 already derives it). |
| `../../soccer/lessons/14_money_clubs.html` | basketball 14, baseball 14, american_football 14, hockey 14 (text: "足球 14《联赛、转会与金钱》", "《足球的逻辑》第 14 课 · 金钱与俱乐部") | The soccer money lesson. It was deleted in `37df9e82` (2026-07-13) when soccer gained the four position lessons 13–16, and re-added as `17_money_clubs.html`. | `../../soccer/lessons/17_money_clubs.html`; retitle the text to 《足球的逻辑》第 17 课. (Its `<title>` still says "14 ·", see soccer correctness.) |

No other broken relative links in the ten tracks.

**S2. Lesson numbering is mixed 0-based and 1-based.** File names and the "下一步 → 第 02 课" blurbs are 0-based;
step-pills ("第 3 课 / 共 22 课"), the chain lists in every 00, and nearly all cross-track text are 1-based
("篮球第 12 课" for `basketball/11_four_factors.html`). A reader cannot tell which "第 N 课" means which file. Real
mismatches this produces (link text vs target, in neither scheme):
- basketball 14: 「《市场的逻辑》第 26 课「监管即裁判」」 → href is `markets/24_referee_crypto.html` (1-based = 25; 26 is `buy_side`).
- basketball 11 "下一步": 「→ 第 13 课《节奏与魔球》」 → the lesson is file 12.
- soccer 00: 「被一个叫 xG 的想法（第 11 课）」 (0-based) on the same page whose chain list numbers xG as "12".
Fix once for the cluster: use 0-based file numbers in all prose ("第 11 课 = `11_*.html`"), as the step-pill can stay as a progress counter.

**S3. The "三联画" synthesis is stale inside the cluster.** soccer 21, basketball 15 and baseball 15 each end with
「它只是一幅三联画里的一幅」 and name only the other two of soccer/basketball/baseball, and their 00s carry a 三元对照.
american_football and hockey (added later) use a 五元对照. The index blurb now covers eight competitive tracks
(+ tennis, golf, F1). Update the three older 00s and finales to the five-way comparison (or replace with a link to a
shared spine, see the consolidation section).

**S4. Pronouns.** Unspecified players are "他" throughout: non-plural 他 counts soccer 156, basketball 127,
baseball 158, american_football 91, hockey 112, american_football_play 48 (e.g. baseball 02 「投手领先球数时…他可以「不投好球」」;
basketball 07 「让他一对一单挑」; AF_play 05 「他拿球，你往前跑」). Named people (Cruyff, Beane) are fine. The house
rule set in the synthetic-vision rewrite is pronoun-neutral; use 投手/打者/这名球员/对方 or "你".

**S5. No self-checks, few tables.** Zero 自测/思考题 in 86 lessons; each lesson has a 「常见误解」 list (good) but no
question the reader answers before the reveal. Tables: soccer 5, hockey 2 across 22/16 lessons, so most comparisons are
prose walls. Highest-value conversions: every 00's 「三元/五元对照」 (a 5-row table), hockey 14 and baseball 14's
league-spectrum prose (one table), soccer 13/16 position evolutions (table: old role → new role → space task).

**S6. Widgets (dom_probe).** Clean: soccer 9/22, basketball 8/16, baseball 9/16, american_football 9/16, hockey 8/16.
Most "BAD" lines are not reader-facing:
- "no range slider with an id" (EPUB sweep only) and "handler 'mousedown' … threw … clientX" (the probe fires mouse
  handlers with no event object): probe artefacts, not bugs.
- "first range slider changes nothing the reader can see" on soccer 03, hockey 01, 02, 10, 11: these widgets only
  print numbers after a "simulate"/animation step. Minor: show the slider value as a label (e.g. "强队 λ = 3.4").
- **One real bug: `baseball/lessons/07_defense_positioning.html` never draws.** `resize()` → `refresh()` →
  `recompute()` → `rToPx()` reads `geom.S`, but `geom` is only set inside `draw()`, which `refresh()` calls *after*
  `recompute()`. `TypeError: Cannot read properties of null (reading 'S')` on page load in a real browser too; every
  button handler throws the same way. Fix: set `geom = computeGeom(W,H)` in `resize()` before `refresh()`, or call
  `draw()` first. This is the shift lesson's only interactive.

---

## 1. soccer — 《足球的逻辑》 (22)

**Engine.** 「禁手 + 巨大的场地 + 人数相等」 make space and time the scarce resource, so every tactic is "制造一个多出来的人
或一块没人看管的空间". Stated in 00, made quantitative in 01 (p^n: 0.95⁶ ≈ 0.74 vs 0.75⁶ ≈ 0.18, checked) and 03
(Poisson), and genuinely used through 04–12. It stops being used in 17–20, where the engine is re-dressed as
"稀缺的不再只是空间，还有确定性/人才与金钱" — a metaphor, not a derivation. Right engine for the on-pitch half. A sharper
statement would make the two quantitative halves explicit: **chance quality × chance count**, with p^n (01) feeding
chance count and xG (11) pricing chance quality; that ties 01, 03 and 11 into one equation instead of three essays.

**Chain.**
- 10_defending uses xG before 11 defines it: 「把对手好机会（高 xG 区）的产量压到最低」. Say 「好机会区（下一课会给它定价）」.
- 13_positions_evolution and 16_modern_roles teach the same thing twice (inverted fullback, false nine, half-spaces,
  「位置为什么越来越模糊」). 14 (map) and 15 (attributes → fit) sit between them. Merge 13+16 into one lesson
  ("位置是空间任务，且正在融化"), keep 14 and 15. Saves one lesson; order 12 → 13(merged) → 14 → 15.
- 17_money_clubs has an orphan paragraph left from when it was the penultimate lesson: 「…那我们坐在看台上、守在屏幕前，到底还在看什么？」
  followed immediately by 「下一步 … 第 18 课《俱乐部的经营模式》」. Delete the orphan.
- 20_famous_players does not earn a place in a forced chain (its own opening: 「我们不排行、不数据」). Its idea
  ("each legend = one space-task pushed to the ceiling") is good; fold it into 21 as one section, or mark it optional.
- 19 → 20 → 21 jumps from networks of clubs to legends to finale; fine once 20 is folded.
- Missing link: there is no **goalkeeping** lesson (hockey has one, 09) and no **game state / score effects** lesson
  (leading teams sit deep; 03 itself admits 「领先方会…」). Both follow naturally from 03 and 11.

Proposed order (21 lessons): 00–12 as is → 13(=13+16 merged) → 14 → 15 → 16(money, was 17) → 17(club models) →
18(networks) → 19(finale, absorbs famous players).

**Correctness.**
- 17_money_clubs: 「一场比赛两队加起来才进约 2.7 个球…每队场均 λ ≈ 1.6」. 2.7/2 = 1.35, and lesson 03 says
  「单队 λ ≈ 1.4」. Error; should be ≈ 1.35–1.4.
- 17_money_clubs `<title>` = 「14 · 联赛、转会与金钱」 and 21_synthesis `<title>` = 「15 · 收官」 (step-pills say 18 and 22).
  Stale from before the 13–16 insertion.
- 17 table: 「篮球（NBA）工资帽：联盟给每队工资设硬/软上限 | 较硬」. The NBA cap is a soft cap with a luxury tax and,
  since the 2023 CBA, hard spending limits at the first/second apron (basketball 14 says this correctly). Say 「软帽 + 奢侈税 + 两道 apron 硬限制」.
- Verified correct: 03 Poisson result 「主队胜 ≈ 46% / 平 ≈ 26% / 客队胜 ≈ 28%」 for λ = 1.5 vs 1.1 (computed:
  46.4 / 25.8 / 27.8); 01 field 105×68 ≈ 7140 m², ≈ 17× a basketball court ("十几倍" ok); 08 penalty conversion ≈ 0.76.

**Staleness (Dec 2026).**
- 17, 18, 19 describe Europe's only spending rule as FFP: 「足球没有硬工资帽，只有较弱的财政公平（FFP）…不直接限制你花多少」;
  18: 曼城 / PSG / 纽卡斯尔 「能在 FFP 的边界内近乎无上限地注资」. UEFA replaced FFP with the Financial Sustainability
  Regulations (2022); its **squad-cost ratio caps wages + transfer amortisation + agent fees at 70% of revenue**
  (from 2025/26). The Premier League replaced PSR with its own **Squad Cost Ratio (85% of football revenue + player-sale
  profit, plus a 30% multi-year allowance) from 2026/27**, and voted down "anchoring" (a hard cap). The lesson's core
  point (spending scales with revenue, so rich clubs may spend more) survives; the mechanism name and "不直接限制" do not.
  Sources: [Premier League explainer](https://www.premierleague.com/en/news/4467022/new-premier-league-financial-system-explained),
  [Sky Sports](https://www.skysports.com/football/news/11095/13473576/premier-league-clubs-approve-new-squad-cost-ratio-rules-to-replace-psr-but-vote-against-a-proposal-that-could-have-introduced-a-salary-cap).
- 2026 World Cup: the track names the World Cup only once (03, upsets in knockouts), so nothing is wrong, but the
  first 48-team, 104-match World Cup (won by Spain 1–0 a.e.t. over Argentina, 19 Jul 2026) adds a round of 32 and
  third-placed qualifiers — a ready-made worked example for 03's "single elimination amplifies luck". Source:
  [NPR](https://www.npr.org/2026/07/19/nx-s1-5899071/spain-2026-world-cup-champion).
- Laws: 2025/26 IFAB added the goalkeeper 8-second rule (corner to the opponents); 2026/27 (effective 1 Jul 2026)
  adds a 5-second countdown on delayed throw-ins and goal kicks, a one-minute off-pitch rule after on-field injury
  treatment, and VAR may correct a clearly wrong corner. None contradicts a lesson; 07/08 could use them as
  "rules re-price time". Source: [IFAB](https://theifab.com/news/the-ifab-introduces-further-measures-to-improve-match-flow-and-player-behaviour/).
- 19: 「近年租借数量已被规则收紧」 — correct (FIFA loan limits phased in 2022–24).

**Widgets.** 03's Poisson simulator is the right widget for the lesson. 17's money→points widget teaches the point
("钱买概率不买确定"). 00 and 04 both teach "an off-ball run drags defenders" with drag-a-runner widgets; make 00's a
static before/after and keep the interactive in 04.

**Teaching quality.** Jargon is defined on first use (xG, half-space, regista). 13–16 and 17–19 are prose walls; each
should have one table. Gendered pronouns: see S4.

**Overlaps.** soccer 03 ↔ hockey 02 (same Poisson argument and a near-copy widget; 18% shared widget code);
soccer 11 ↔ hockey 12 (45% shared widget code; hockey says outright 「冰球 xG 直接借自足球」); soccer 17 ↔ basketball/
baseball/AF/hockey 14 (league economics); soccer 17 reflexivity ↔ markets 16 (`16_momentum_reflexivity.html`, link
present; markets owns it). Soccer should own Poisson/low-scoring and xG; hockey should link and keep only what is
specific to ice (shot attempts, rebounds, goalie GSAx).

**Gaps.** Goalkeeping (forced by 03 + 10: "the last space"; forces 11's save-side xG / PSxG). Game state and score
effects (forced by 03's non-independence caveat; forces 11's "xG must be read by game state"). Substitutions
(5 subs since 2022) belong in the same lesson.

**Verdict: update.** Fix S1–S4, λ error, titles, orphan paragraph, FFP → squad-cost rules, merge 13+16, fold 20 into 21.
About 10 lessons touched; −1 to −2 lessons net, +1–2 new (goalkeeping, game state).

---

## 2. basketball — 《篮球的逻辑》 (16)

**Engine.** 「胜负 ≈ 每回合期望分之差 × 回合数」 with 「一次出手的期望分 = 命中率 × 分值」. Stated in 00, built in 01–03,
and actually used to derive every later lesson (pick-and-roll and spacing as ways to raise PPP, defence as minimising
it, rebounds as extra possessions, four factors as its decomposition, Moreyball as its limit). The strongest engine in
the cluster. Keep.

**Chain.** Clean and forced throughout. Only defects are cosmetic: 11's 「→ 第 13 课《节奏与魔球》」 (is 12). One
missing link: the track never asks "how do you credit the *player*?" — baseball (10–12) and hockey (10–11) both
have "traditional stats lie → impact metric" lessons; basketball goes from team efficiency (11) to Moreyball (12) to
roster (13) without plus-minus / on-off / RAPM-style metrics, which 13 (roles, "互补不是叠加") implicitly needs.

**Correctness.**
- 12_moreyball: 「Daryl Morey（其执教的火箭）」 — Morey was the Rockets' general manager (2007–2020), not the coach. Use 「其主管的火箭」.
- 14: markets link text 「第 26 课「监管即裁判」」 (see S2).
- Verified: TS% = PTS / (2 × (FGA + 0.44 × FTA)) and the eFG example (6/10 = 60%) correct; four-factor weights
  ≈ 40/25/20/15 match Oliver; 「两罚 ≈ 1.54 分」 = 77% FT, in range; lottery note 「最差的队也不保证状元签」 correct
  (14% top odds since 2019); 14 correctly says soft cap + progressive tax + second apron.

**Staleness.** Nothing load-bearing is stale. 2025-26 changes (end-of-quarter heaves from ≥36 ft no longer count
against a player's FG%; coach's-challenge tweak) are stat-keeping details; the heave rule is a nice footnote for 11
("改定义就改了命中率"). Source: [NBC Sports](https://www.nbcsports.com/nba/news/nba-will-no-longer-count-end-of-quarter-heaves-as-a-shot-attempt-by-player-other-league-changes-announced).

**Widgets.** 00 drag widget and 03 map both work; 14's cap-strength slider is a near-duplicate of hockey 14's
「工资帽强度谱」 (concept, not code).

**Teaching quality.** Best in cluster: worked numbers (35% three ≈ 1.05 vs 40% long two ≈ 0.80), tables in 9 places.
Pronouns (S4).

**Overlaps.** basketball 11 ↔ soccer 11 / baseball 11 / AF 11 / hockey 12 / tennis 11 (the "期望值革命" spine taught
five-plus times); basketball 14 ↔ AF 14 / hockey 14 / baseball 14 / soccer 17. Hot hand: psychology 06
(`06_thinking_biases.html`, 「热手：一个统计量的偏差，能让一个「谬误」翻案」) owns it; basketball never mentions it and should
link from 07 (iso / "hot shooter") — 0 hits for 热手 in basketball.

**Gaps.** One lesson "球员价值：+/−、on/off 与 RAPM" (forced by 13's "互补"; forces 14's "who is worth a max contract").
Optional: late-game / clutch and playoff variance (partly in 12).

**Verdict: keep** (minor fixes): S1–S4, Morey, 11/14 numbering; ~5 lessons touched; +1 lesson optional.

---

## 3. baseball — 《棒球的逻辑》 (16)

**Engine.** 「没有时钟，只有 27 个出局的预算；一连串离散的一对一对决；一切是用概率管理出局与垒包」, priced by the
24-state run-expectancy matrix (05, 「数学心脏」). Stated in 00 and genuinely used: 06 (bunt/steal break-even), 07
(shift), 10–12 (wOBA weights derived from RE24), 14 (arbitrage). Right engine. The "no clock" half needs a caveat now
(see staleness); the better one-liner is **「出局是唯一不可再生的资源；RE 矩阵给每个出局与垒包定价」** — it survives the pitch timer.

**Chain.**
- 07 (shift) → 08 (pitch sequencing, bullpen roles) → 09 (fielding metrics): 08 interrupts the defence thread, and
  its own "下一步" has to jump topics (「传统的「失误 (E)」只惩罚…」 from a pitching lesson). 08 is the direct
  continuation of 03 (mixed-strategy pitch selection) and could sit at 03→08, or after 09. Proposed:
  00 01 02 03 **08** 04 05 06 07 **09** 10 11 12 13 14 15 (renumber), or minimally swap 08↔09.
- 04 teaches exit velocity / launch angle (Statcast quantities) nine lessons before 13 introduces Statcast; fine
  for prose, but 04 should say "这两个量来自第 13 课的 Statcast".

**Correctness.**
- 14_running_a_team: 「MLB 至今没有 NBA、NFL 那样的硬工资帽」 and 「篮球（NBA）：硬约束 + 强制平衡 硬工资帽（hard-ish cap）」,
  「NBA 的帽子是一道墙：超了基本不让你建队」. Wrong for the NBA: soft cap with exceptions + luxury tax + aprons
  (basketball 14: 「NBA 的帽是软帽——靠一堆特例，你其实可以超」). The two tracks contradict each other.
- 10 vs 11: single weight 「一垒安打 ≈ 0.88」 (10) vs 「≈ 0.89」 (11). Trivial; pick one.
- 04: 「甜区 ≈ 10°–35°」 in the body vs 「约 25–35° 的「理想角度」」 in 03's "下一步"; Statcast's sweet spot is 8–32°,
  home runs cluster ≈ 25–35°. Make the two ranges explicitly different things. **(verify)** exact band.
- Verified: RE matrix shape and values (e.g. bases loaded/0 out ≈ 2.3); steal break-even ≈ 70–75%; 2023 shift rule
  (four infielders on the dirt, two on each side); A's 2002 payroll ≈ 1/3 of the Yankees'; Statcast 2015.

**Staleness (Dec 2026).**
- **Pitch clock missing entirely.** The track's hook is 「唯一没有时钟的大球类」 (00 title, 01, 06, 12, 15 title). No lesson
  mentions the pitch timer (2023: 15 s empty / 20 s runners on; 2024: 18 s with runners), which cut average game time
  by ~25 minutes and, with bigger bases and the two-disengagement limit, drove the stolen-base rebound that 06 alludes
  to (「放大了垒包、限制投手牵制次数」). There is still no *game* clock, so the engine survives, but 00 and 06 need one
  paragraph: "规则给每一球加了计时，但比赛仍只以出局结束". 15's 「没有时钟的田园诗」 should acknowledge it.
- 08_pitching_craft: 「2020 年代大联盟正在小联盟和春训里试验自动好球带 (ABS)」. Stale: MLB adopted the **ABS
  Challenge System for the 2026 regular season and postseason** — two challenges per team per game, retained when
  successful, only the batter, pitcher or catcher may challenge. The lesson's point (framing loses value) now needs
  the precise version: framing still matters on the ~all pitches that are not challenged. Source:
  [MLB.com](https://www.mlb.com/news/abs-challenge-system-mlb-2026).
- 14 and hockey 14: 「MLB 至今没有工资帽」. Still literally true, but **the CBA expired 1 Dec 2026 and MLB locked the
  players out at 12:01 a.m. on 2 Dec 2026**; the owners' proposal is a salary cap *and floor* (reported 2027 cap
  $245.3M / floor $171.2M, 50/50 revenue split); the MLBPA refuses any cap. This is the live test of 14's whole thesis
  (free market → Moneyball). Add a dated note and revisit when the lockout ends. Sources:
  [MLB.com](https://www.mlb.com/mets/news/mlb-lockout-begins-december-2-2026),
  [CBS Sports](https://cbssports.com/mlb/news/mlb-cba-negotiations-salary-cap-regular-season-schedule-draft).
- 00/11 「奥克兰运动家队」: correct for 2002; the club now plays in Sacramento as "the Athletics" (2025–) pending Las
  Vegas. Optional footnote.

**Widgets.** 07 broken (S6). 05's 24-state grid and 06's bunt/steal calculator are exactly the right tools.

**Teaching quality.** Strong worked examples (break-even 「p ≈ 0.71」 derived). Pronoun use heaviest in the cluster (158).

**Overlaps.** baseball 05 (RE24) ↔ AF 05 (EP) — same idea, AF should cite baseball as the origin (it does, by link);
baseball 06 (bunt) ↔ AF 06 (4th down) — the "coaches are too conservative" lesson twice; baseball 10 ↔ hockey 10 ↔
tennis 10 (traditional stats lie); baseball 13 luck-vs-skill (xwOBA) ↔ psychology 07 regression to the mean (psychology
should own the concept; baseball should link it — 0 links today); baseball 14 ↔ markets 15 arbitrage (linked).

**Gaps.** Pitch-clock era / pace-of-play as a rule that re-prices time (forced by 00's "no clock"; forces 06's
stolen-base economics). Pitcher health and the velocity/injury trade-off (forced by 08's bullpen specialisation).

**Verdict: update.** Fix 07 widget, S1–S4, NBA cap error, pitch clock, ABS, lockout note, optional 08 move.
About 9 lessons touched.

---

## 4. american_football — 《美式橄榄球的逻辑》 (16)

**Engine.** 「一盘 22 人同时落子的棋：每播停顿、可完全设计；规则把『领地 × 档数』变成预算」, priced by EP (05) and EPA (11).
Stated and used: 02 (downs), 03 (field position), 05 (EP), 06 (4th down), 10 (clock), 11–13 all derive from it. Right
engine.

**Chain.**
- 07_trenches opens 「上一课你用 EPA 这把尺子重新审判了第四档」 and its 线性回顾 says 「用 EPA（每 play 的期望得分变化）给「第四档…」算账」.
  06 uses **EP**; EPA is introduced in 11. Concept used before it is taught. Change to EP.
- 08 → 09 → 10 (offence scheme, defence, special teams) → 11 (EPA) is a clean "three phases, then one ruler".
- 13 → 14 (positional value → league economics) is forced well (「那个「不能超过」的硬工资帽…不是自然规律」).

**Correctness.**
- Terminology clash: 「开球」 is used both for the snap (「开球（snap）」, 8 times, and as the widget button
  「▶ 开球 (snap)」) and for the kickoff (「开球（kickoff）」, 3 times). A beginner cannot tell them apart in 03, 04, 10.
  Use 发球/中锋开球 (snap) and 开踢/开球踢 (kickoff) consistently.
- Unit word mixes 「一播/每一播」 (63×) with 「一 play/每 play」 (164×). Pick one (播) and gloss "play" once.
- Verified: field-goal distance 「端线码数 + 17」; 40-second play clock; EPA definition; success rate = share of
  EPA > 0 plays (a common definition; some sources use down-based thresholds — fine as stated).

**Staleness (Dec 2026).**
- 10_special_teams_clock teaches kickoffs and returns with no mention of the **dynamic kickoff** (2024) or the
  **2025 touchback at the 35**. These are the largest special-teams rule changes in decades and they reversed the
  lesson's implied picture: return rate fell to a record-low 21.8% in 2023, was 32.8% in 2024 and **74.5% in 2025**.
  For 2026 the league tweaked the dynamic kickoff again and let the kicking team declare an onside kick at any time.
  This is the best possible example for the track's own thesis (rules re-price territory) and belongs in 10.
  Sources: [PFT/NBC](https://www.nbcsports.com/nfl/profootballtalk/rumor-mill/news/nfl-had-74-5-percent-of-kickoffs-returned-in-2025-after-only-32-8-percent-in-2024),
  [CBS Sports](https://www.cbssports.com/nfl/news/nfl-rule-changes-2026).
- Regular-season overtime: since 2025 both teams get a possession. The track does not cover OT, so nothing is wrong;
  10 could use it as a clock-and-possession example.
- 12/13 「跑卫贬值」: the long-run claim stands, but 2024–25 is a visible counter-swing (a 2,000-yard rusher on the
  Super Bowl LIX champion; a running back drafted 6th overall in 2025). 12 already discusses the pendulum; 13 should
  name it. **(verify)** before quoting specifics.

**Widgets.** 05 and 11 share the EP model and 11's EPA calculator reproduces the three worked rows (+0.85, +0.10,
−0.21) — good: the widget is the proof. 03's drag widget works in browsers (probe artefact only).

**Teaching quality.** Best tables in the cluster (13). English terms ("aggressive" in 06's title, "route concepts")
appear in titles before definition; gloss them in the subtitle.

**Overlaps.** AF 05 ↔ baseball 05 (state pricing, 11% text overlap); AF 06 ↔ baseball 06; AF 11 ↔ the other four
"revolution" lessons; AF 14 ↔ hockey 14 / basketball 14. AF should own "win probability / WPA" (11), which tennis 11
also re-teaches.

**Gaps.** Quarterback evaluation (CPOE / EPA per dropback) — forced by 13's "QBs are most valuable", forces 14's
"why the cap is built around the QB contract". Rookie-contract value (draft as cap arbitrage) could be one section of 14.

**Verdict: update.** 07 EPA→EP, 开球 terminology across ~5 lessons, 10 kickoff rules, 14 link, S2–S4.
About 8 lessons touched.

---

## 5. hockey — 《冰球的逻辑》 (16)

**Engine.** 「足球的空间之争，被搬上无摩擦冰面、开到最高速；两条规则把『制造一个多出来的人』写成显式的（power play、
换人）」. Stated in 00 and used in 03–06 (speed, power play, line changes, odd-man rushes). The data half (10–12)
reuses soccer's Poisson/xG machinery rather than deriving from the hockey engine. The engine is good but **derivative
by design** (00 opens 「如果你看过《足球的逻辑》…」), which is why hockey is the strongest candidate for slimming in a
consolidation.

**Chain.**
- xG and GSAx are used in 06 (widget reads 「射门 xG」), 07 (「把同一脚射门的 xG 生生抬高两三倍」), 08 (「把对手的期望进球（xG）压到最低」)
  and 09 (「要等 xG / GSAx 才行」) before 12 teaches xG. Either move Corsi/xG to right after 02 (they are forced by
  "goals are too rare to measure anything", which is 02's conclusion), or say "高危射门" until 12.
  Proposed order: 00 01 02 **10 11 12** 03 04 05 06 07 08 09 13 14 15 (traditional stats → Corsi → xG, then the
  tactical lessons can use xG freely).
- 14_league_economics has an orphan sentence fragment: 「…这套核心一致。所以我们说：NHL 在光谱上紧挨着 NFL，同属「强制平衡」这一侧。就是本课的主角。」

**Correctness.**
- 01_the_sheet, title 「越位线与两线」 and §三: 「与蓝线配套的，还有一条中间的红色中线，牵出一条叫两线球（two-line pass…）的规则…它大体是限制那种
  「从很后方一脚长传、飞越两条线直接找到前场队友」的偷懒打法」. The NHL **abolished the two-line pass rule in 2005-06**
  (IIHF in 1998); the red line now matters for icing, not for passing. The lesson hedges 「不同联盟历年改过」 but
  presents the rule as in force. Error. Replace with icing (the real red-line rule), which also fits the lesson's
  "lines give rhythm" point. Source: NHL rulebook / 2005-06 rule changes **(verify wording)**.
- Speed numbers disagree: 00 「顶尖球员滑行时速能到 35 km/h 量级」 (≈ 9.7 m/s) vs 03 「顶速能到 10~12 米/秒」
  (36–43 km/h), and 03 「足球运动员…顶速约 8 米/秒」 / 「8~9 米/秒」. Elite footballers are tracked at ≈ 36–37 km/h
  (≈ 10 m/s) in the Premier League, the same order as skaters' top speed; the real asymmetry is gliding (speed is
  sustained and cheap) and puck speed (150+ km/h), which 00 states correctly. **(verify)** the exact figures; fix
  the inconsistency either way.
- Verified: NHL goals per team per game ≈ 3 (02's 「2.8 ~ 3.2」); minor penalty ends on a power-play goal; save%
  examples plausible.

**Staleness (Dec 2026).**
- 14: 「NHL 的工资帽…近年在数千万美元这个量级」. The 2025-26 cap is $95.5M; the league's announced projections rise
  further for 2026-27 and 2027-28 (≈ $104M and ≈ $113.5M **(verify)**). "近一亿美元" is the right magnitude.
- 14: 「如今更常见的是利用长期伤病名单（LTIR）…到季后赛（季后赛不设帽）再让球星火线复出」. Stale: the new CBA (effective
  Sept 2025, through Sept 2030) **enforces the cap in the playoffs for the 20 dressed players starting with the 2026
  postseason** and limits LTIR replacement salaries. The lesson's "cat-and-mouse" point is now a closed loop — a better
  example of 「设计 → 被钻空子 → 补漏」. The same CBA moves the regular season to **84 games from 2026-27** and caps
  contract terms (7 years, 8 to re-sign). Sources: [NHL.com](https://www.nhl.com/news/nhl-new-collective-bargaining-agreement-details),
  [SI](https://www.si.com/nhl/nhl-to-address-ltir-loophole-with-playoff-salary-cap-in-new-cba-contract).
- 14: 「近年的「财政公平法案 FFP」才加了一点软约束」 — FFP dates from 2011 and was replaced in 2022 (see soccer). Also the
  link text 「《足球的逻辑》第 14 课 · 金钱与俱乐部」 (S1).
- 14: 「MLB 至今没有工资帽」 — see the lockout note under baseball.

**Widgets.** Several readouts only update after "simulate" (S6). 15's synthesis widget fine in browsers.
02 duplicates soccer 03's Poisson simulator with different λ; keep one shared widget and parameterise it.

**Teaching quality.** Only 2 tables in 16 lessons; 03 and 14 are the worst walls. Mixed English: "power play",
"forecheck", "cycling", "slot" are kept in English in titles; gloss once each.

**Overlaps.** hockey 02 ↔ soccer 03; hockey 12 ↔ soccer 11 (highest overlap in the cluster: 27% text 6-grams, 45%
widget code); hockey 06 ↔ soccer 07 (transitions); hockey 08 ↔ soccer 10 / basketball 09 / AF 09 (man vs zone);
hockey 10 ↔ baseball 10; hockey 14 ↔ AF 14 / basketball 14. Soccer should own Poisson and xG; hockey keeps only the
ice-specific deltas (Corsi, rebounds/screens, GSAx, power play).

**Gaps.** **Pulling the goalie** — the hockey analogue of 4th-down aggression (teams historically pulled too late;
the analytics case for pulling earlier is the cleanest EV decision in the sport). Forced by 09 (goalie as the single
biggest variable) and 04 (a manufactured extra attacker); forces 12 (EV reasoning). **PDO / shooting-luck** as the
hockey face of regression to the mean (link psychology 07).

**Verdict: update.** 01 two-line error, 14 cap/LTIR/FFP/link, xG reorder, speeds, orphan fragment, +1 goalie-pull
lesson. About 8 lessons touched.

---

## 6. Practice tracks `<sport>_play` (8 lessons each)

All five are wired as 「第 0 部分 · 从零上手」: each logic track's 00 has 「上一课 ← 上手教学 07」 and each play 07 hands
off to the logic track. Engine: 「力从地面来 / 动力链，手（脚）是末端鞭梢；从任务反推动作」, stated in every 00 and used
in every lesson (each 06 「每个坏习惯都是动力链断在某一环」 is a genuine application). Chains are linear and forced
(stand → contact interface → receive → power → control → the sport's signature skill → self-diagnosis → first game).
dom_probe: soccer_play 7/8, basketball_play 6/8, baseball_play 6/8, american_football_play 6/8, hockey_play 7/8; all
failures are the EPUB-only "no slider id".

Findings:
- **Duplicate widgets (the known pattern, fixed only in basketball_play).** baseball_play 00 「只用手臂 vs 用上整条动力链」
  and 03 「只用手臂 vs 逐环接上」; american_football_play 00 「只用胳膊 vs 用上整条动力链」 and 03 「把动力链一节节接上 · 看球速…台阶式上升」;
  hockey_play 00 「只用手臂 vs 重心转移 + 压杆蓄力」 and 05 「力从哪来：手臂 vs 重心 vs 压杆」. basketball_play 03 already
  uses the firing-sequence timeline (「逐环点亮蹬地→核心→肘→腕」); apply the same fix to the three.
- File slugs come from a shared template and no longer match content (hockey_play `03_power_chain.html` = 「停与转」,
  `02_balance_footwork.html` = 「滑行基础」; soccer_play `01_grip_setup.html` = 「触球面与支撑脚」). Harmless for readers;
  confusing for maintainers. Leave unless renumbering anyway.
- american_football_play is non-contact (「全程只玩不撞人、无护具的触身 / 腰旗」) — the right call; say so in the index card.
- american_football_play uses 他 48 times for the partner/receiver (S4).
- hockey_play 07's "极简规则" lists offside but not icing; add icing (one line) — it is the rule a beginner hits first.

Fit and verdict: each fits its parent and is the only "how to play" material in the library for these sports.
**Keep all five**; fix the three duplicate widgets (3 lessons) and the pronouns.

---

## Cluster: consolidation, overlaps, reading order

**Is there a common engine?** Yes, conceptually, and it is already written down three times: in the site index's
「运动 · 竞技的逻辑」 group blurb (「每一种竞技都是一套规则人为制造的稀缺…所有战术…都只是对那个稀缺的理性回应」 and 「八项各自的「数据革命」…其实是同一个思想：给每个决定按它对结果的期望贡献定价」),
in every 00's 三元/五元对照, and in every finale. There is **no common code engine**: each widget is inline JS, no
`<script src>` is shared, and each track's `style.css` is a separate copy (different md5s, all derived from the cosmos
sheet). Poisson, EP/RE matrices, cap-spectrum and xG widgets are re-implemented per track.

**What is duplicated (file pairs; proposed owner first).**

| Shared idea | Copies | Owner |
|---|---|---|
| Rules manufacture scarcity; the 3/5-way comparison | all five 00s + all five finales (00 pairs share 7–22% 6-gram text) | a shared spine lesson |
| Low scoring = Poisson = high variance; sample size | soccer 03, hockey 02 (+ baseball 15 "162 games"), soccer 17 §二 | soccer 03 (or spine) |
| State pricing (expected runs/points per state) | baseball 05 ↔ AF 05 (↔ basketball 01–02 PPP) | baseball 05 |
| "Price every event by expected contribution" | soccer 11, basketball 11, baseball 11, AF 11, hockey 12, tennis 11 | spine; each sport keeps its metric |
| Traditional stats lie / luck vs skill | baseball 10, hockey 10, tennis 10; baseball 13 ↔ psychology 07 | psychology 07 (concept) + spine |
| Coaches too conservative (EV decisions) | baseball 06 bunt/steal ↔ AF 06 fourth down (+ missing hockey goalie pull) | spine, with three sport cases |
| League economics / cap spectrum | basketball 14, baseball 14, AF 14, hockey 14, soccer 17 (+ tennis 14) | spine (one spectrum lesson) |
| Arbitrage disappears once found | baseball 11/14 Moneyball ↔ basketball 12 Moreyball ↔ AF 12 passing ↔ markets 15 | markets 15 (concept) |
| Man vs zone defence | soccer 10, basketball 09, AF 09, hockey 08 | keep per sport (mechanics differ) |
| Transitions / the unbalanced moment | soccer 07 ↔ hockey 06 | keep per sport |

**Recommendation.** Build one short shared track, 《运动的逻辑》 orientation + spine (8 lessons), as a forced chain:
1. 规则制造稀缺 (forced by: why do sports look so different? forces: then what is the currency in each?)
2. 计数、泊松与方差：为什么低分运动爱爆冷 (soccer 03 + hockey 02 merged; forces: then how do we judge quality at all?)
3. 给状态定价：期望分矩阵 (baseball 05 + AF 05 + basketball PPP; forces: then price each event)
4. 期望值革命：给每个事件定价 (the five "11" lessons' common core; forces: but single numbers are noisy)
5. 运气与实力：样本量、回归均值、传统统计为什么骗人 (baseball 10, hockey 10, links psychology 07; forces: so who decides better?)
6. 期望值决策与保守偏差 (bunt / fourth down / goalie pull; forces: once everyone computes, edges vanish)
7. 套利会消失 (Moneyball/Moreyball/pass revolution, links markets 15; forces: then money decides — or does it?)
8. 联盟经济学：工资帽光谱 (one cap-spectrum widget, NFL/NHL/NBA/MLB/European football, dated labour box)

Then each sport track drops its three-/five-way comparison section, its own copy of lessons 2/4/5/8 (keeping a
one-section "本项运动的那一格" and a link), and shrinks by 2–3 lessons: soccer 22 → ~18, the other four 16 → ~13–14.
Tennis and golf (other clusters) would link the same spine. This removes the drift that produced S1 and S3 (five
copies of the same idea updated at different times) and gives one place to keep labour/cap facts current — the MLB
lockout and NHL playoff cap would then be one edit, not three.

If a new track is too much: at minimum make soccer 03 and soccer 11 the canonical Poisson and xG lessons, have hockey
02/12 link to them and keep only the ice-specific deltas, and make basketball 14 (or AF 14) the canonical
cap-spectrum lesson with one shared widget.

**Reading order between the five.** soccer → hockey (hockey 00 presumes soccer) → basketball → baseball →
american_football (AF 05/06 build on baseball 05/06). With a spine: spine 1 → any sport → spine 2–8 as each sport's
data part is reached. Play tracks stay optional prefixes.

---

## Top 10 changes, ranked by educational value per unit of effort

1. **Fix baseball 07's widget** (one-line init-order fix; the shift lesson currently shows a blank canvas and throws).
2. **Repoint the 17 broken links** (13 math → `math/10_probability.html` with corrected text; 4 soccer →
   `soccer/17_money_clubs.html`). One sed pass.
3. **Hockey 01 two-line pass**: replace with icing (a rule that has not existed in the NHL since 2005 is taught as live).
4. **Baseball: add the pitch clock to 00/06/15 and update 08 to the 2026 ABS challenge system** (the track's headline
   hook needs the caveat; ABS is now in every MLB game).
5. **Labour/cap facts, one dated box each**: MLB lockout + cap proposal (baseball 14, hockey 14); NHL playoff cap,
   LTIR fix, 84 games, cap ≈ $95.5M+ (hockey 14); UEFA 70% / PL 85% squad-cost rules replacing FFP (soccer 17–19,
   hockey 14). Also fix baseball 14's "NBA hard cap".
6. **AF 10: dynamic kickoff → 74.5% returns in 2025** (best example of the track's own thesis; currently absent) and
   **AF 开球 terminology** (snap vs kickoff).
7. **Number convention (S2)**: one rule for "第 N 课", then fix basketball 14 (markets 26→24), basketball 11 (13→12),
   soccer 00, soccer 17/21 `<title>` prefixes.
8. **Concept-before-definition fixes**: AF 07 (EPA→EP), soccer 10 (xG), hockey 06–09 (move 10–12 forward or
   reword).
9. **Soccer structure**: merge 13+16, fold 20 into 21, delete 17's orphan paragraph, fix λ ≈ 1.6 → 1.35–1.4.
10. **Replace the 三联画 with a five-sport comparison** in soccer/basketball/baseball 00 and finales (or link the
    proposed spine), and fix the three duplicate play-track widgets.

Next tier: hot-hand link (basketball 07 → psychology 06), regression-to-mean links (baseball 13, hockey 10 →
psychology 07), new lessons (hockey goalie pull, soccer goalkeeping/game state, basketball player-impact metrics),
pronoun sweep, one table per prose-wall lesson.

## Fix pass (2026-12-06, writer: team sports)
Scope: the five tracks soccer, hockey, basketball, baseball and american_football. The `*_play` tracks were not touched. Rollback point: HEAD a28c6d8.

**All five tracks**
- Framing: 「球类的逻辑」/三元/五元 → 「竞技的逻辑」（九门）. The indexes, every 00 and every finale carry the same nine-sport callout, with links to tennis, golf, f1 and snowboard.
- Numbering: 0-based everywhere. Pills read 「第 NN 课 / 共 M 课」; prose 「第 NN 课」 equals the file NN. Cross-track link text now matches its target (checked by script: 0 mismatches).
- Math links: `12_probability` → `10_probability`. Added `10b_variance_poisson` links in soccer 03 and 21, hockey 02, and baseball 15 (two places).
- Pronoun sweep: generic 他 → role words or dropped. AF 91, hockey 114, basketball 122, baseball 157, soccer 153. Named people (Beane, Ted Williams, Cruyff/Beckenbauer/Messi types, and others) keep 他.

**soccer (22 lessons)**
- New lesson 12 门将与比分状态: xGOT and goals prevented, the 8-second rule, game state, five substitutions. Seeded widget `w12-goal`; cross-links hockey 13.
- Old 12–19 copied to 13–20 (references shifted, including four multi-number references fixed by hand). Old 20 famous players folded into 21 as §四 `#legends`, with its widget moved too.
- 18 money: UEFA squad-cost ratio 70% and PL 85% dated, λ ≈ 1.35 explained. Concept-before-definition: 10 now forward-points to the xG of 11.
- Skipped: the 13+16 merge. 15–17 build on 14's examples about 10 times (16 cites 「第 14 课那张地图和第 15 课那台匹配台」), so the overlap carries the chain. Also skipped: the 17 widget λ re-tune and the IFAB law-number notes.

**hockey (17 lessons)**
- New lesson 13 拉门将: a DP over the pull time with a seeded widget `w13p-tau`. Optimum is about 6:00 (32.7% vs 30.4% at 1:00). Sources: Asness & Brown (Chicago Booth Review, 2018-06-04) and NHL.com (2021-10-26).
- Old 13–15 copied to 14–16. 00, 12 and 16 mini-flow, nav, ranges and index updated.
- 01 icing → 死球 explained. 15 league economics: hard cap, playoff cap enforcement, LTIR, 84-game season, all dated.
- 06–09: an xG definition box comes before first use (instead of a reorder).

**baseball (16)**
- 07 widget init-order bug fixed: at HEAD the script threw and drew nothing; it now runs clean.
- Pitch clock added in 00, 06 and 15. 08: ABS challenge system. 14: lockout note, and the NBA cap is soft (not hard).
- Skipped: the 08↔09 reorder (optional in the audit; the chain reads fine).

**basketball (16)**
- 11 and 14 numbering fixed: 11 「第 16 课收官」 → 15; 14's markets link text now 《市场的逻辑》第 21 课.
- Skipped: a new RAPM lesson (the audit marked it optional; no room without displacing the chain).

**american_football (16)**
- 10: dynamic kickoff described, with 开球 terminology. 07: EP is defined before EPA is used.
- Skipped: the 播 unit-word sweep (cosmetic).

**Facts not confirmed, so not written:** kickoff touchback at the 25; pickoff limit details; Jeanty contract figures; the IIHF rule-change date; ABS postseason details.

**Files**
- Created: soccer/lessons/12_keeper_game_state.html, hockey/lessons/13_pull_the_goalie.html.
- Copied (moves): soccer 12–19 → 13–20, soccer 20_famous_players → 21_synthesis.html#legends, hockey 13–15 → 14–16.
- Moves file: tools/consolidate/moves/nt_team_sports.json (12 entries; every target exists and #legends resolves). Old files are left in place for apply_moves.

**NEEDS**
- NEEDS all_lessons/index.html: hockey card 16 → 17 课 (around lines 3013 and 3035), mentioning the new 13 拉门将; soccer blurb mentions 12 门将与比分状态 and that 20 is folded into 21; the sports blurb (line 2954) uses the nine-sport 「竞技的逻辑」 framing.
- NEEDS tools/epub (volumes sport-soccer and sport-hockey): rebuild after apply_moves.
- NEEDS tennis/lessons/13_styles_matchups.html: href hockey/13_roster → 14_roster. apply_moves does this; the link text has no number.

**Checks**
- dom_probe on all 95 changed or created pages: compared with HEAD, there are 0 new problems and 1 fixed (baseball 07).
- Remaining BAD lines were already present at HEAD and are probe artefacts:
  - "no range slider with an id" on button- or canvas-only widgets and on index pages;
  - mousedown/click handlers reading clientX/Y from the stub event, which has no coordinates;
  - "first slider changes nothing visible" where the readout is drawn on the canvas (hockey 01, 02, 10, 11; soccer 03).
- Relative-link check (scratch linkcheck.py, hrefs, srcs and #anchors) on 95 pages: 0 problems.
- Kit verifier: none exists for these tracks.
- Structurally changed lessons (hockey 13, soccer 12, the soccer 21 fold seams, the 00s and finales) were read once.
