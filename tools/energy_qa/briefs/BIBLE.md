# BIBLE — 《能源的逻辑 · The Logic of Energy》

Series folder: `all_lessons/energy/lessons/` (18 lessons, 00–17, Chinese, `lang="zh-CN"`).
Master table (slugs, h1s, parts, **verbatim batons**): `tools/energy_qa/lessons.json` — the single source of truth for chrome and seams.
Facts: `tools/energy_qa/facts/FACTS_physics.md` (sections A–I), `FACTS_world.md` (A–I), `FACTS_history_climate_geo.md` (A–G) — **the ONLY permitted source of facts** (see §0).
Exemplars (read before writing): `00_orientation.html` (导览 mode, ledger widget) and `12_storage.html` (simulation-widget mode). Copy their house style exactly.
Verifier: `node tools/energy_qa/verify.js all_lessons/energy/lessons/NN_slug.html` (from the repo root). KPI probe: `node tools/cooking_qa/kpi.js FILE click:ID set:ID=V …`. Layout probe: `node tools/cooking_qa/layout.js FILE 320 [actions]` and `… 700`.

Sibling series (cite, never re-teach): 《宇宙简史》 `../../cosmos/lessons/` (EM, E=mc², stars), 《物质为什么会变》 `../../chemistry/lessons/` (enthalpy/entropy, redox), 《人类与文明简史》 `../../history/lessons/` (industrial revolution as history), 《地理的逻辑》 (chokepoints, humans remake earth), 《估值的逻辑》 (discounting), 《训练的逻辑》 (the body's energy systems), 《政体的逻辑》 `../../regimes/lessons/` (being written in parallel; its 第 04 课 is the resource curse).

---

## §0 Red lines (read twice)

1. **Facts come only from the FACTS files.** Every number, date, name, statistic, cost, project, study or event in prose must be a `[V]` item (or a `[~]` item phrased the way the file recommends — usually as a range with both sources). Anything under "COULD NOT VERIFY" is **banned**. If you need a fact that isn't there, write around it (qualitatively, no number) — do not look it up and do not use memory.
2. **Physics is allowed without a FACTS entry** when it is a law or a definition you derive on the page: 1 kWh = 3.6 MJ, 1 W = 1 J/s, 8760 h/yr, Carnot η = 1 − T<sub>c</sub>/T<sub>h</sub> (Kelvin), P = VI, P<sub>loss</sub> = I²R, wind power ∝ v³, 12 g C → 44 g CO₂, CaCO₃ → CaO + CO₂ (100 → 56 + 44), E = mc². Material properties (energy densities, efficiencies, emission factors) are NOT laws → FACTS.
3. **Widget numbers are model outputs, not facts.** Every widget is a deterministic model with constants chosen so magnitudes land inside FACTS ranges; prose that quotes a widget number must say it is the model's (示意/量级), and must be what the widget really prints (check with kpi.js).
4. **Number discipline:** always the data year and source with any statistic (「据能源研究所《世界能源统计年鉴》2025 年版，2024 年……」); ranges where sources give ranges; never splice two sources into one series; distinguish **power (W, GW) vs energy (kWh, TWh, EJ)** and **capacity vs generation** every time — this is a core teaching point of the series.
5. **Stance:** neutral and evidence-graded on contested topics (nuclear safety, EROI of renewables, climate policy, carbon prices). Say what the evidence is and who says it. No cheerleading for or against any technology, country or company. Climate science: report IPCC/WMO/GCP numbers as given; no alarm words, no dismissal.
6. **People are pronoun-neutral:** never 他/她 (verify.js errors on them). Use names or restructure.
7. **No LaTeX.** Math is Unicode in `<span class="math">` / `<p class="ascii">`; sub/superscripts via `<sub>/<sup>`.
8. **Second person, plain Chinese, short sentences.** Explain every term the first time (中文名＋英文，如「容量因子（capacity factor）」). No 黑话.
9. **Linear thinking is the point:** every section must be *forced* by the previous one. The lesson answers its incoming baton and ends by raising its outgoing baton.
10. The engine wording is fixed (§1); echo it in every 回到主线.

---

## §1 Engine and three throughlines

**Engine (state it in 00 and the finale; echo in every 回到主线) — use verbatim:**
> 能量不会消失，只会变旧。文明用的从来不是能量本身，而是能量的落差——集中的、有序的、能在要用的时间和地点出现的那一份。所以每一个能源问题，最后都落在三个数上：多集中（密度），净剩多少（转换与净能量），能不能在要用的时间和地点出现（平衡）。

**Throughline ① 密度（density）:** energy per kilogram (能量密度) and power per square metre of land (功率密度) decide what we burn, how much land it takes and how far it can travel (02 → 03 → 04 → 10 → 11 → 14).
**Throughline ② 转换与净剩（conversion & net energy）:** every conversion loses quality (Carnot); getting energy costs energy (EROI); electrifying end uses removes conversion losses (01 → 03 → 05 → 13).
**Throughline ③ 平衡（balance in time and space）:** supply must meet demand at the right moment and place — transmission, dispatch, storage, and the security of supply chains (06 → 07 → 12 → 16).

---

## §2 The chain

| # | slug | h1 | job (one line) | widget |
|---|---|---|---|---|
| 00 | 00_orientation | 导览：你身边站着几十个看不见的仆人 | human power vs per-capita energy; W vs kWh; engine; map | 你的一天能量账 (lead exemplar) |
| 01 | 01_thermodynamics | 守恒，但会变旧：热力学的两条定律 | 1st & 2nd law; quality; Carnot; why plants waste heat | 卡诺上限 |
| 02 | 02_organic_economy | 太阳、叶子与肌肉：土地是旧世界的天花板 | photosynthesis efficiency; power density of biomass; land cap | 一座城要多少地 |
| 03 | 03_coal_steam | 煤与蒸汽机：把亿万年的阳光一次挖出来 | fossil = stored sunlight; extraction power density; steam engine efficiency | 英格兰的影子森林 |
| 04 | 04_oil | 石油：为什么液体燃料几乎无可替代 | energy density by mass & volume; liquid logistics; engines | 加满一次能跑多远 |
| 05 | 05_net_energy | 净能量：挖能源本身也要花能源 | EROI; net-energy cliff; contested estimates | 净能量悬崖 |
| 06 | 06_electricity | 电：把能量变成能瞬间寄出去的东西 | why electricity; generators; I²R; high voltage; UHV | 电压与损耗 |
| 07 | 07_grid | 电网：一台每一秒都要配平的机器 | instant balance; frequency; load curve; merit order; blackouts | 调度一天 |
| 08 | 08_lcoe | 一度电多少钱：度电成本与等待的价格 | LCOE; capital vs fuel; discount rate; capacity factor; limits | 度电成本计算器 |
| 09 | 09_carbon | 碳的账：燃烧的另一半产物 | stoichiometry; emission factors; stock vs flow; TCRE; budget; externality | 碳预算沙漏 |
| 10 | 10_nuclear | 核能：一克铀，几吨煤 | E=mc² scale; fuel mass; capital & construction time; safety record | 燃料质量 + 工期成本 |
| 11 | 11_solar_wind | 太阳与风：燃料免费，可它稀薄、还会停 | irradiance, v³, capacity factor, land; learning curve | 学习曲线 |
| 12 | 12_storage | 储能：把电存起来为什么这么难 | power vs energy vs duration; round trip; cycles; multi-day lulls | 一周的电 (lead exemplar) |
| 13 | 13_electrification | 电气化：换成电，本身就省能量 | primary-energy fallacy; EV vs ICE; heat pump COP | 同一份服务要多少一次能源 |
| 14 | 14_hard_to_abate | 难电气化的那一块：钢、水泥、化肥与飞机 | process emissions; reductants; feedstocks; density again | 一吨水泥里的碳 |
| 15 | 15_transition_speed | 转型为什么慢：存量、寿命与 S 曲线 | scale; lifetimes; S-curves; sales vs stock | 存量更替 |
| 16 | 16_energy_power | 能源与权力：从霍尔木兹海峡到稀土与硅片 | chokepoints; petrostates; fuel (flow) vs equipment (stock) dependence; minerals | 断供会怎样 |
| 17 | 17_finale | 能源的逻辑（收官）：读懂任何一条能源新闻的六个问题 | recap; six questions; news converter | 新闻换算器 |

Parts (kicker text, exact): 00–02 `第一部分 · 能量是什么` · 03–05 `第二部分 · 化石的世纪` · 06–08 `第三部分 · 电：能量的通用货币` · 09–13 `第四部分 · 不烧碳的电` · 14–16 `第五部分 · 难的、慢的，与权力` · 17 `第六部分 · 收官`.

**Seam rule:** the `.chain` left cell of lesson N = `batons["(N-1)-N"]` verbatim (00 uses `in00`); the right cell = `batons["N-(N+1)"]` + ` → NN+1` verbatim (17 uses `out17`, no arrow); the 下一步 callout **starts** with that same baton verbatim and then names `第 NN 课《h1》`. The subtitle retells the incoming question in narrative form ("上一课我们发现……"). verify.js enforces all of this — never paraphrase a baton.

---

## §3 House skeleton

Identical to the regimes series skeleton, with series name 能源的逻辑, `共 18 课`, and the source-note label 「科学小注」:

```html
<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>NN · {h1} | 能源的逻辑</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<header class="topnav"><div class="inner"><a class="crumb-link" href="../../index.html">all_lessons</a><span class="crumb">/</span><a class="crumb-link" href="index.html">能源的逻辑</a><span class="crumb">/</span><span class="crumb">NN</span><span class="step-pill">第 {N+1} 课 / 共 18 课</span></div></header>

<main>

<p class="kicker">{part, exact}</p>
<h1>{h1, exact}</h1>
<p class="subtitle">{上一课我们发现…… retell the incoming question; state this lesson's job as a question}</p>

<div class="chain">
  <span><b>被什么逼出</b>{baton in, verbatim}</span>
  <span class="this"><b>本课</b>{2–3 sentences: the new idea this lesson adds}</span>
  <span><b>逼出下一课</b>{baton out, verbatim} → {NN+1}</span>
</div>

<div class="callout source-note"><div class="label">科学小注</div>{one anchor from FACTS; say what the widget's numbers are (示意/量级)}</div>

<div class="callout"><div class="label">本课路线</div>(1) … (2) … (n)</div>

<h2>一、…</h2>  … 5–8 numbered sections, one 「X、动手：{widget name}」 with an intro paragraph before and a "what you'll see" paragraph after …
<div class="callout"><div class="label">回到主线</div>{tie back to the engine/three numbers}</div>

<h2>常见误解</h2>
<ul class="prompt-list">
<li>误解：… <em>（澄清：…）</em></li>   ← 4–6 items
</ul>

<div class="callout takeaway"><div class="label">一句话带走</div>…</div>

<div class="callout"><div class="label">下一步</div>{baton out verbatim} → 第 NN 课《{next h1}》会……</div>

<footer class="lesson-nav"><a href="{prev file}"><span class="dir">上一课</span><span class="ttl">{NN-1} · {prev h1}</span></a><a class="next" href="{next file}"><span class="dir">下一课</span><span class="ttl">{NN+1} · {next h1}</span></a></footer>
</main>
<script>
/* 部件逻辑：{what it models, the formula, which constants are 示意 and which come from FACTS}。纯原生 JS + canvas 2D，所有 id 带 wNN- 前缀；不用随机数。 */
(function(){ … })();
</script>
<!-- reviewed:v1 -->
</body>
</html>
```

- 00's prev link: `<a href="index.html"><span class="dir">上一课</span><span class="ttl">← 课程总览</span></a>`. 17's next link: `<a class="next" href="index.html"><span class="dir">下一课</span><span class="ttl">回到课程总览 →</span></a>`; 17 has no 下一步 callout.
- Callouts: `.callout`, `.callout warn`, `.callout ok`, `.callout takeaway`, `.callout source-note`; also `.mini-flow`, `.trade-table`, `.prompt-list`, `.position-grid`, `.lesson-flow`, `p.ascii`, `span.math`.
- **Every `<div class="callout…">` closes with `</div>`, never `</p>`.** Run verify after every edit.
- Size 22–45 KB. Cross-refs inside the series: `第 NN 课《exact h1》` or bare `第 NN 课` (FILE numbers 00–17). Sibling refs: `《宇宙简史》第 NN 课《exact h1》` with a link (titles in §7).

## §4 Widget conventions

Same as the regimes BIBLE §4 (one `.widget` with `.title`, `.hint`, `.controls`, `.kpi-grid` of 3–5 `.kpi`, one `<canvas id="wNN-canvas" class="dist-canvas">`, optional `#wNN-note`; all ids `wNN-`; vanilla JS IIFE, `var`, no Math.random/Date (LCG if needed), DPR-aware `resize()` + `hFor(w)` stacked layout below 560 px; light canvas `#f8fafc`, slate text, series colors amber `#d97706` / green `#16a34a` / violet `#7c3aed` / blue `#2563eb` / red `#dc2626` / cyan `#0891b2` / slate `#475569`; 11px labels). **The widget must COMPUTE** (formula, optimization, simulation). Constants must put magnitudes inside FACTS ranges; name in the code comment which FACTS item each constant comes from, and mark the rest 示意. **If the spec's model is physically wrong, fix it and say what you changed — the model must be right, not literal.** Prototype in node first (`tools/energy_qa/proto/`). KPI text never NaN/undefined/Infinity; Chinese labels with units (W, kW, kWh, GW, TWh, MJ/kg, $/MWh, gCO₂/kWh, km²). Canvas text inside the canvas at 320 px.

---

## §5 Per-lesson specs

### 00 导览：你身边站着几十个看不见的仆人 — (lead-written exemplar)

### 01 守恒，但会变旧：热力学的两条定律
- Content: (1) the puzzle from 00: energy is conserved (first law) — so what do we "use up"? (2) second law in plain words: heat flows hot → cold by itself; work turns fully into heat but heat never fully into work; what gets used up is the *difference* (quality, 㶲/exergy). Cite 《物质为什么会变》第 08 课 for entropy and 《宇宙简史》第 14 课 for the arrow of time — one line each. (3) Carnot's limit derived in words + formula η<sub>max</sub> = 1 − T<sub>c</sub>/T<sub>h</sub> (Kelvin) — physics, no FACTS needed. (4) real machines vs the limit (FACTS_physics §B: coal plants, CCGT, nuclear ~33% because steam is cooler, car engines) — why most fuel energy in a thermal plant leaves as warm water/air. (5) widget. (6) the reverse machine: a heat pump moves heat uphill with work (preview of 13; COP formula). (7) consequence for accounting: primary vs final energy (FACTS_world §A accounting note) — boundary; bridge to 02.
- Widget 「卡诺上限」: sliders T<sub>hot</sub> (100–1500 °C), T<sub>cold</sub> (0–40 °C), 「工程完成度」 k = real/Carnot (0.4–0.85). Compute η<sub>C</sub>, η = k·η<sub>C</sub>, waste heat per 100 units of fuel. Plot η<sub>C</sub>(T<sub>hot</sub>) curve for the current T<sub>cold</sub> + the k-scaled curve; preset buttons place markers at typical steam/turbine temperatures for 「早期蒸汽机」, 「核电站（蒸汽约 300 °C）」, 「超超临界煤电」, 「燃气联合循环」 — temperatures and real efficiencies only from FACTS_physics §B (if a temperature isn't in FACTS, label the preset 示意). KPI: 卡诺上限, 现实效率, 每 100 份燃料变成废热的份数.
- Dedup: entropy derivation lives in chemistry 08 — cite, don't re-derive.

### 02 太阳、叶子与肌肉：土地是旧世界的天花板
- Content: (1) before coal, every joule came from this year's sunlight: food for people and draft animals, wood for heat and charcoal, plus wind and water mills. (2) photosynthesis efficiency (FACTS_physics §D) → biomass delivers only a fraction of a watt per m² (power density, §E) — define 功率密度 (W/m² of land) carefully vs 能量密度 (MJ/kg). (3) so energy per person was capped by land per person: food, fodder, fuel compete for the same fields (Wrigley's organic economy, FACTS_history §A). (4) widget. (5) charcoal iron and deforestation; why cities were small and transport was the limit (hauling bulky low-density fuel); cite 《人类与文明简史》第 15 课 for the "world locked by muscle" story — don't retell it. (6) boundary; bridge: the land cap → 03.
- Widget 「一座城要多少地」: sliders: 人口 (1万–100万, log), 人均需要的功率 (100 W → 3000 W; presets 「只够吃饭」「前工业城市」「现代中国人均」 with the last from FACTS_world §A), 能源来源 buttons (薪柴林, 粮食作物, 煤矿, 光伏电站 — power densities from FACTS_physics §E, using the middle of the range; note range). City area = population / 10,000 per km² (示意 density). Compute land area needed, ratio to city area, and the radius of a circle of that area. Draw city square and supply-land square to scale (side ∝ √area) with a radius label. KPI: 所需土地 km², 是城市的多少倍, 等效半径 km, 每人要多少平方米.
- Dedup: history 15 owns the narrative of the industrial revolution; this lesson owns the W/m² arithmetic.

### 03 煤与蒸汽机：把亿万年的阳光一次挖出来
- Content: (1) fossil fuel = photosynthesis concentrated by geology over millions of years; (2) density: coal vs wood by mass (FACTS_physics §C), and — more important — extraction power density (W/m² of mine vs forest; §E); (3) England's "shadow forest" (Wrigley's estimate, FACTS_history §A) — the land cap of 02 broken; (4) widget; (5) heat → work: the steam engine as a Carnot machine running far below its limit (back to 01): efficiency history (FACTS_physics §B), why each gain multiplied uses; dates (Newcomen, Watt, Parsons, first power stations — FACTS_history §A); (6) boundary; bridge: coal is a dirty, bulky solid → 04.
- Widget 「英格兰的影子森林」: slider year 1700–1900; British coal output interpolated (log-linear) between the FACTS_history §A data points; wood-equivalent area = coal energy / (sustainable wood yield per hectare per year × wood energy density) using FACTS (if the yield isn't in FACTS, derive it from the forest power density in FACTS_physics §E: area = power / (W/m²)); compare to England's land area (FACTS). Plot area over time vs a horizontal line for England's area; mark the crossing year. KPI: 当年产煤量, 等效森林面积, 是英格兰面积的几倍, 交叉年份. Label every FACTS-derived constant in the code comment.
- Dedup: history 15 tells why Britain; this lesson only does the energy/land arithmetic + the efficiency story.

### 04 石油：为什么液体燃料几乎无可替代
- Content: (1) coal moved factories; oil moved everything that moves: a liquid is pumpable, storable at ambient pressure, and has top-tier density by both mass and volume (FACTS_physics §C) — a `.trade-table` comparing carriers (MJ/kg, MJ/L). (2) the engine side: internal combustion efficiency (FACTS_physics §B/§G). (3) widget. (4) what follows: why batteries already win for cars (efficiency compensates density) but not for long-haul flight (mass fraction) — preview 13/14; hydrogen's volume problem; (5) oil's other job: petrochemical feedstock (only if in FACTS; else qualitative). (6) boundary; bridge: getting oil out costs energy → 05.
- Widget 「加满一次能跑多远」: vehicle buttons 家用车 / 重型卡车 / 窄体客机 with model constants for energy needed at the wheels/shaft per km (示意, documented; calibrate so that gasoline-car fuel use and EV kWh/100 km land on FACTS_physics §G values, and the airliner's fuel per km is a plausible 示意 magnitude); carrier buttons 汽油/柴油/航油 (ICE efficiency), 锂电池 (EV drivetrain efficiency, pack-level Wh/kg & Wh/L from §C), 压缩氢 700 bar (fuel-cell efficiency, tank system density from §C if available — else gas-only density and say tanks add mass), 液氢. Range slider 100–5000 km. Compute required carrier energy = wheel energy / efficiency; mass = energy/(MJ/kg); volume = energy/(MJ/L). Bars for mass and volume; for the airliner show mass vs a typical max take-off weight (示意 constant, labelled) → 「装不下」 when the carrier exceeds it. KPI: 需要的能量, 质量, 体积, 结论.
- Dedup: none.

### 05 净能量：挖能源本身也要花能源
- Content: (1) every barrel, tonne and panel costs energy to find, extract, process and deliver; define EROI = energy returned / energy invested and net energy fraction 1 − 1/EROI. (2) why it's non-linear: the cliff — from 50:1 to 10:1 costs little; from 10:1 to 3:1 eats most of the output. (3) estimates by source and over time — **contested**: different boundaries (mine mouth vs point of use) give different numbers; present ranges with sources (FACTS_history §C), including the final-stage EROI finding. (4) widget. (5) what society needs a surplus for; the claim of a minimum societal EROI is contested — say so. (6) boundary; bridge: surplus energy sitting in a boiler is stuck where it is → 06.
- Widget 「净能量悬崖」: slider EROI 1.1–100 (log). Curve net fraction = 1 − 1/EROI on log-x; shaded "cliff" below ~10; range bars (from FACTS_history §C) for several sources drawn as horizontal segments at their EROI ranges, labelled; slider 「社会想要的净能量」 (100 units) → gross extraction needed = 100·EROI/(EROI−1) and energy-sector self-consumption. KPI: 净剩比例, 为了 100 份净能量要采多少, 能源部门自己用掉多少.
- Dedup: none.

### 06 电：把能量变成能瞬间寄出去的东西
- Content: (1) heat in a boiler is stuck in place; electricity carries energy along a wire almost instantly and turns into almost anything — light, motion, heat, computation — at high efficiency. (2) how it's made: a magnet moving past a coil (Faraday — cite 《宇宙简史》第 03 课, don't re-teach Maxwell); almost all power plants are just different ways to spin a turbine (except PV). (3) sending it: P = V·I and P<sub>loss</sub> = I²R → for the same power, 10× voltage = 1/100 the loss; transformers; HVDC for very long lines (FACTS_physics §F). (4) widget. (5) China's west-to-east geography of resources vs demand and its UHV lines (FACTS_physics §F / FACTS_world). (6) typical grid losses (FACTS); boundary (AC effects ignored); bridge: electricity can't wait — it must be used the moment it's made → 07.
- Widget 「电压与损耗」: sliders: 输送功率 (0.5–12 GW), 距离 (50–3000 km), 电压 (10–1100 kV, log), conductor resistance per km (fixed 示意 constant chosen so a ±800 kV/8 GW/2000 km case gives a few % loss — check against FACTS). I = P/V; loss = I²·r·L (cap at 100%: show 「几乎全部损耗」). Plot loss % vs voltage (log-log) for the current P and L with a marker; presets 「农村 10 kV」, 「省网 220 kV」, 「特高压 ±800 kV」, 「±1100 kV」. KPI: 电流, 损耗占比, 送到的功率.
- Dedup: electromagnetism → cosmos 03.

### 07 电网：一台每一秒都要配平的机器
- Content: (1) generation must equal consumption every instant; the grid's frequency (50 Hz in China/Europe, 60 Hz in the US — FACTS_physics §F) is the balance meter: too much load slows the spinning generators. (2) layers of response: inertia (seconds), automatic reserves (seconds–minutes), dispatch (hours), planning (years). (3) the daily load curve; dispatch by **merit order**: cheapest marginal cost first; the last plant needed sets the price. (4) widget. (5) adding solar: cheap middays, steep evening ramp (the "duck"). (6) when balance fails: Texas 2021 and the Iberian blackout of 2025 — only FACTS-listed facts, flat. (7) boundary; bridge: "cheapest" must be defined → 08.
- Widget 「调度一天」: 24 hourly demands from a typical two-peak profile (示意) × slider 「峰值负荷」; fleet (示意 GW & marginal cost ¥ or $/MWh, documented): 核电 (low MC, must-run), 煤电, 燃气联合循环, 燃气调峰, plus 光伏 (MC≈0, bell-shaped output × slider 「光伏装机」) and 水电 (fixed). Merit-order dispatch each hour; price = MC of the marginal unit; shortage if demand > total. Plot stacked area of dispatch + price line on a second axis. KPI: 最高电价, 最低电价, 燃气调峰开机小时, 缺电小时. Hint: raise solar → midday price collapses, evening ramp steepens.
- Dedup: none.

### 08 一度电多少钱：度电成本与等待的价格
- Content: (1) a plant's cost = build it now, get paid over decades → you must discount (cite 《估值的逻辑》第 01 课《时间价值：为什么明年的一块钱不值今天的一块钱》 — one line). (2) LCOE formula in `.math`: LCOE = (capex·CRF + 固定运维)/(8760·CF) + 燃料/效率 + 可变运维, CRF = r(1+r)<sup>n</sup>/((1+r)<sup>n</sup>−1). (3) two cost shapes: capital-heavy (nuclear, wind, solar) vs fuel-heavy (gas) → opposite sensitivities to interest rates vs fuel prices. (4) widget. (5) published ranges (FACTS_world §D: Lazard, IRENA) — always with year & currency; (6) what LCOE misses: timing and location (back to 07; forward to 12), and the cost not on the bill (→ 09). Bridge.
- Widget 「度电成本计算器」: technology buttons 光伏 / 陆上风电 / 燃气联合循环 / 煤电 / 核电 set default capex ($/kW), fixed O&M, life, CF, heat rate & fuel price — constants calibrated so defaults at r = 7% land inside the FACTS_world §D ranges (document). Sliders: 折现率 2–12%, 容量因子, capex ×0.5–2, 燃料价格 ×0.5–3. Output: stacked bar (资本 / 运维 / 燃料) for the selected tech + a second panel with LCOE vs discount rate lines for all five techs and a vertical marker at the current rate. KPI: 度电成本, 资本占比, 折现率每 +1 个百分点.
- Dedup: discounting → valuation 01/02.

### 09 碳的账：燃烧的另一半产物
- Content: (1) burning carbon makes CO₂ that weighs more than the fuel (12 → 44, physics); hydrocarbons with more hydrogen emit less per joule — so gas < oil < coal per GJ (IPCC factors, FACTS_physics §H) → gCO₂/kWh of electricity. (2) CO₂ accumulates: what matters for warming is the cumulative total (TCRE, FACTS_history §D) — a stock, not a flow; the remaining budget. (3) widget. (4) current numbers: annual emissions, concentration, warming (FACTS_history §D — data years!). (5) the externality: the bill of 08 doesn't include the damage; carbon prices and the social cost of carbon (FACTS §D, with status notes) — neutral. (6) boundary; bridge: two ways to make electricity without carbon → 10.
- Widget 「碳预算沙漏」: annual CO₂ E<sub>0</sub> from FACTS (fossil, latest year), remaining-budget buttons (1.5 °C / 2 °C variants exactly as FACTS gives them, with their base years — if the base year differs from E<sub>0</sub>'s year, subtract the intervening emissions and say so in the note), slider 「每年减排率」 0–10%/yr, toggle 「先平台期 5 年」. Cumulative path C(t) = Σ E<sub>0</sub>(1−d)<sup>k</sup>; year the budget is exhausted (or 「不会用完」); extra warming by 2100 ≈ TCRE × cumulative (best estimate). Plot cumulative vs budget line. KPI: 预算耗尽年份, 到 2100 年累计排放, 对应新增升温 (best estimate, label the range), 净零之前升温不会停.
- Dedup: climate-system physics (greenhouse effect) is only qualitatively in 《地理的逻辑》第 13 课 — cite once.

### 10 核能：一克铀，几吨煤
- Content: (1) chemistry rearranges electrons (eV); fission splits nuclei (MeV): the ~million-fold gap per event (FACTS_physics §C) — E = mc² from 《宇宙简史》第 04 课, fusion in stars from 第 10 课, one line each. (2) consequence: a 1 GW plant's fuel for a year vs a coal plant's (widget panel A). (3) why it's still expensive: almost all cost is capital, so construction time and interest rates dominate (back to 08) — big projects and their delays (FACTS_world §E), contrast with faster builds listed in FACTS. (4) widget panel B. (5) safety and waste: deaths per TWh (FACTS_history §E), Chernobyl and Fukushima facts as given, waste volume — neutral, evidence-graded. (6) boundary; bridge: the other carbon-free path has free fuel → 11.
- Widget 「一吉瓦一年 · 工期的代价」 (two panels in one canvas): A) fuel mass for 1 GW·year of electricity (8.76 TWh) for coal, gas, oil and nuclear fuel = energy/(efficiency × energy density), log-scale bars, constants from FACTS_physics §B/§C. B) LCOE capital component vs construction years T (3–15) for overnight cost K (slider, $/kW; default inside FACTS range), discount rate r (slider): interest during construction factor = ((1+r)<sup>T</sup> − 1)/(r·T) (even spending), then capital LCOE via CRF over 60 years at CF 90% (示意 unless in FACTS). KPI: 煤与核燃料的质量比, 建设期利息占比, 资本度电成本, 工期每拖一年.
- Dedup: E=mc² → cosmos 04; stars → cosmos 10.

### 11 太阳与风：燃料免费，可它稀薄、还会停
- Content: (1) sunlight at the surface (FACTS_physics §D) × panel efficiency → watts per m² of panel and of land (§E); wind power ∝ v³ (doubling speed = 8×) and the Betz limit; capacity factors (FACTS_world §C) — define CF. (2) the fuel is free, so cost = hardware → it falls with manufacturing scale: Wright's law / learning curve; module price history (FACTS_world §D). (3) widget. (4) who makes the hardware (FACTS_history §F share data, flat — geopolitics is 16's job). (5) the two catches: diffuse (land, materials) and variable (timing) — land numbers from §E; (6) boundary (learning rates are empirical, not laws); bridge: when the sun sets → 12.
- Widget 「学习曲线」: log-log plot of module price ($/W) vs cumulative installed capacity (GW). Learning rate LR slider 10–30% (default from FACTS). Model: P(Q) = P<sub>0</sub>·(Q/Q<sub>0</sub>)<sup>log₂(1−LR)</sup>, anchored at the earliest FACTS data point; plot FACTS data points (only those in FACTS) as dots; extend 4 doublings ahead (dashed). KPI: 每翻一番降价, 从起点到最新数据翻了几番, 模型算出的今天价格 vs 实际, 再翻两番的价格. Second mini-readout (text): 风速 ×2 → 功率 ×8.
- Dedup: semiconductors physics not needed.

### 12 储能：把电存起来为什么这么难 — (lead-written exemplar)

### 13 电气化：换成电，本身就省能量
- Content: (1) clean electricity only helps where things run on electricity; (2) the primary-energy fallacy: a fossil system throws most energy away as heat before it does work (back to 01); electricity from wind/solar has no such loss → replacing fuel with electricity cuts the energy needed (FACTS_world §A accounting note). (3) cars: EV vs ICE final energy per km (FACTS_physics §G). (4) heat pumps: move heat instead of making it; COP formula (back to 01) and real COP falling in cold weather (§B). (5) widget. (6) the coal-grid caveat: CO₂ of an EV depends on the grid (compute, don't assert); boundary; bridge: some jobs electricity can't take → 14.
- Widget 「同一份服务，要多少一次能源」: service buttons 开车 100 km / 给一户人家取暖一天 (heat need H kWh, 示意); technology options per service (汽油车, 电动车; 燃气锅炉, 电热丝, 空气源热泵 with COP from a slider 「室外温度」 via COP = k·T<sub>h</sub>/(T<sub>h</sub>−T<sub>c</sub>), k calibrated to FACTS seasonal COP); grid buttons 煤电为主 / 燃气联合循环 / 风光水为主 set primary-energy factor and gCO₂/kWh (from FACTS_physics §B/§H; for renewables use the direct-equivalent convention and say so). Bars: final energy, primary energy, CO₂ for every option side by side. KPI: 最省一次能源的选项, 电动车 vs 汽油车一次能源之比, 热泵 COP, CO₂ 最低的选项.
- Dedup: none.

### 14 难电气化的那一块：钢、水泥、化肥与飞机
- Content: (1) Smil's four pillars (FACTS_history §B) — materials, not just energy. (2) cement: limestone itself releases CO₂ when heated (CaCO₃ → CaO + CO₂: 100 g → 56 + 44, physics), plus fuel for ~1450 °C (FACTS_physics §I) — so clean heat removes only part. (3) steel: iron ore must be stripped of oxygen by a reductant — carbon today, hydrogen as an alternative; scrap electric furnaces (FACTS §I). (4) ammonia: Haber–Bosch's hydrogen comes from gas; synthetic nitrogen feeds a large share of people (FACTS §I, Erisman). (5) aviation: density again (back to 04). (6) widget. (7) options per sector, neutral; boundary; bridge: the to-do list exists — why so slow → 15.
- Widget 「一吨水泥里的碳」: sliders: 熟料系数 (0.5–0.95; FACTS default), 窑炉热耗 (GJ/t clinker, FACTS range), 燃料 buttons (煤 / 天然气 / 生物质(按零计，标注争议) / 绿电加热(示意)) with emission factors from FACTS_physics §H, CCS 捕集率 (0–90%). Process CO₂ = clinker × CaO fraction (FACTS) × 44/56; fuel CO₂ = clinker × heat × EF; total per tonne of cement after CCS. Stacked bar process vs fuel; KPI: 工艺排放, 燃料排放, 合计, 工艺占比. Hint: switch to 绿电加热 → the process part stays.
- Dedup: chemistry of oxidation/reduction → 《物质为什么会变》第 12 课 — cite once.

### 15 转型为什么慢：存量、寿命与 S 曲线
- Content: (1) scale: the world system in EJ (FACTS_world §A) — nothing that size turns quickly. (2) stock vs flow: what's sold this year vs what's running; assets live for decades (FACTS_history §G lifetimes). (3) new technologies spread along S-curves in *sales*; the *stock* lags by roughly a lifetime. (4) widget. (5) history: past transitions took decades (Smil, FACTS_history §B) — and the counter-argument that small modular products (panels, batteries, EVs) can move faster — present both; China NEV sales share vs fleet share (FACTS_world §H) as the live example. (6) boundary; bridge: transitions reshuffle power → 16.
- Widget 「存量更替」: logistic sales share s(t) = 1/(1+e<sup>−k(t−t₀)</sup>) with sliders k (steepness 0.1–1.0), t₀ (midpoint year 2015–2045), asset lifetime L (5–60 years); presets 「汽车」, 「燃煤电厂」, 「建筑供暖设备」 set L from FACTS (else 示意). Fleet model: each year a fraction 1/L of the stock retires and is replaced at the current sales mix (plus constant total stock); start with stock share = 0 in 2010. Plot sales share and stock share 2010–2070. KPI: 销量过半年份, 存量过半年份, 时滞, 2050 年存量占比.
- Dedup: none.

### 16 能源与权力：从霍尔木兹海峡到稀土与硅片
- Content: (1) energy moves along a few routes (Hormuz, Malacca — FACTS_history §F) and from a few sellers; the 1973 embargo as the archetype. (2) petrostates: easy money, politics of rents — cite 《政体的逻辑》第 04 课《钱从哪来：税收逼出谈判，资源养出独裁》 for the mechanism (one paragraph, no re-teaching); Norway as the counterexample (FACTS). (3) importers' defences: strategic stocks (IEA 90-day rule), diversification, Europe & Russian gas after 2022 (FACTS). (4) a first-principles distinction: **fuel dependence is a flow** (cut it and output stops when stocks run out) vs **equipment dependence is a stock** (an installed panel keeps working; only new building and spare parts are exposed) — widget. (5) the new chokepoints: mineral refining and PV manufacturing concentration, export controls 2023–2025 (FACTS §F), flat. (6) boundary; bridge → finale.
- Widget 「断供会怎样」: 36 months, cutoff at month 3. System A (燃料依赖): demand 100; import share i (slider 0–100%), strategic stock covers D days of imports (slider 0–180); after the stock runs out, delivered = 100 − i (plus a slow substitution ramp of 1%/month, 示意). System B (设备依赖): installed base delivers 100 today and grows by planned additions g = 1%/month; equipment import share j (slider); after the cutoff, additions fall by j and existing capacity degrades 0.05%/month (示意). Plot both as % of plan over time. KPI: A 最大缺口, A 撑到第几个月, B 第 36 个月相对计划的缺口, 结论 (「流量依赖：立刻疼」/「存量依赖：慢慢疼」).
- Dedup: geography 12 owns sea power vs land power and chokepoint geography — cite once; regimes 04 owns the resource curse.

### 17 能源的逻辑（收官）：读懂任何一条能源新闻的六个问题
- Content: (1) walk the chain 00→16 as one rope (`.lesson-flow`: each lesson's question → answer → new question; FILE numbers). (2) the six questions, each with its lesson: ① 功率还是能量？装机还是发电？(00, 07, 11) ② 一次能源还是终端能源？(01, 13) ③ 容量因子和净能量是多少？(05, 11) ④ 全系统成本：算没算储能、电网和备用？(07, 08, 12) ⑤ 排多少碳、会锁定多少年？(09, 15) ⑥ 依赖的是流量还是存量、握在谁手里？(16). (3) widget. (4) three generic worked examples of headlines (no invented real-world numbers — use the widget's outputs). (5) closing echo of the engine.
- Widget 「新闻换算器」: input 装机 (GW, slider 0.1–500) + type buttons (光伏 / 陆上风电 / 核电 / 煤电 / 燃气) with CF from FACTS_world §C; optional 「配储能小时数」 (0–8). Compute annual generation TWh = GW·8760·CF/1000; equivalent households = generation / household consumption (FACTS_world §I; say which country's figure); coal it would replace (t) using coal-plant efficiency & coal density (FACTS_physics); CO₂ vs coal; land needed (power density, FACTS_physics §E). KPI rows for each; a bar chart comparing 「装机数字」 vs 「平均发电功率」 to make CF visible.

---

## §6 Dedup red lines (cite, don't re-teach)

- Entropy, enthalpy, free energy → 《物质为什么会变》第 08 课《反应为什么发生：焓、熵与自由能》.
- Redox & electrochemistry (batteries) → 《物质为什么会变》第 12 课《氧化还原与电化学：电子的转移》.
- Arrow of time → 《宇宙简史》第 14 课《时间之箭：为什么时间不能倒流》.
- Electromagnetism → 《宇宙简史》第 03 课《光与电磁场：一个绝对速度的诞生》; E=mc² → 第 04 课《光速这堵墙：狭义相对论》; fusion in stars → 第 10 课《恒星的一生：我们都是星尘》.
- Industrial revolution narrative (why Britain, great divergence) → 《人类与文明简史》第 15 课《工业革命与大分流》; great acceleration → 第 16 课《现代世界：民族、战争与大加速》.
- Chokepoints, sea vs land power → 《地理的逻辑》第 12 课《地缘政治与资源：地图如何塑造权力》; humans reshaping the planet → 第 13 课《人类改写地球：反向的箭头》.
- Discounting → 《估值的逻辑》第 01 课《时间价值：为什么明年的一块钱不值今天的一块钱》.
- The body's energy systems → 《训练的逻辑》第 07 课《能量系统与耐力：三套供能、乳酸阈与"干扰效应"》 (00 may cite it once).
- Resource curse mechanism → 《政体的逻辑》第 04 课《钱从哪来：税收逼出谈判，资源养出独裁》.
- Inside this series: Carnot lives in 01 (03, 13 apply); power density in 02 (03, 11, 17 apply); EROI in 05; I²R in 06; merit order in 07; LCOE in 08 (10 applies); TCRE/budget in 09; capacity factor in 11 (17 applies); round-trip efficiency in 12; COP in 13.

## §7 Sibling titles (exact)

《宇宙简史》 `../../cosmos/lessons/`: 03_electromagnetism 光与电磁场：一个绝对速度的诞生 · 04_special_relativity 光速这堵墙：狭义相对论 · 10_stellar_life 恒星的一生：我们都是星尘 · 14_arrow_of_time 时间之箭：为什么时间不能倒流.
《物质为什么会变》 `../../chemistry/lessons/`: 08_energy_and_spontaneity 反应为什么发生：焓、熵与自由能 · 12_redox_electrochem 氧化还原与电化学：电子的转移 · 13_carbon_organic 碳的特殊：有机化学为什么自成一门.
《人类与文明简史》 `../../history/lessons/`: 15_industrial_revolution 工业革命与大分流 · 16_modern_world 现代世界：民族、战争与大加速.
《地理的逻辑》 `../../geography/lessons/`: 12_geopolitics_resources 地缘政治与资源：地图如何塑造权力 · 13_humans_remake_earth 人类改写地球：反向的箭头.
《估值的逻辑》 `../../valuation/lessons/`: 01_time_value 时间价值：为什么明年的一块钱不值今天的一块钱.
《训练的逻辑》 `../../training/lessons/`: 07_energy_systems 能量系统与耐力：三套供能、乳酸阈与"干扰效应".
《政体的逻辑》 `../../regimes/lessons/`: 04_revenue 钱从哪来：税收逼出谈判，资源养出独裁.

## §8 QA

```
node tools/energy_qa/verify.js all_lessons/energy/lessons/NN_slug.html     # must end errors=0
node tools/cooking_qa/kpi.js all_lessons/energy/lessons/NN_slug.html click:wNN-x set:wNN-y=V
node tools/cooking_qa/layout.js all_lessons/energy/lessons/NN_slug.html 320   # and 700; after every button/preset state
```
Warnings "planned but not written yet" are expected while other lessons are being written.
