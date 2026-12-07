# BIBLE — 《政体的逻辑 · How Regimes Work》

Series folder: `all_lessons/regimes/lessons/` (18 lessons, 00–17, Chinese, `lang="zh-CN"`).
Master table (slugs, h1s, parts, **verbatim batons**): `tools/regimes_qa/lessons.json` — the single source of truth for chrome and seams.
Facts: `tools/regimes_qa/facts/FACTS_foundations_autocracy.md` (sections A–H), `FACTS_democracy.md` (A–F), `FACTS_change.md` (A–D) — **the ONLY permitted source of facts** (see §0).
Exemplars (read before writing): `00_orientation.html` (导览 mode) and `03_private_public_goods.html` (model-widget mode). Copy their house style exactly: chrome, chain strip, how they cite (「据……」, author + year), how they hedge, how the hint promises only what kpi.js confirms, how the narrow layout stacks.
Verifier: `node tools/regimes_qa/verify.js all_lessons/regimes/lessons/NN_slug.html` (from the repo root). KPI probe: `node tools/cooking_qa/kpi.js FILE click:ID set:ID=V …`. Layout probe: `node tools/cooking_qa/layout.js FILE 320 [actions]` and `… 700`.

Sibling series (cite, never re-teach): 《政治的逻辑》 `../../politics/lessons/` (normative: why a state, legitimacy, justice), 《刘仲敬思想的逻辑》 `../../liu_zhongjing/lessons/`, 《人类与文明简史》 `../../history/lessons/`, 《地理的逻辑》, 《心理学》, 《侦查与反侦察的逻辑》, 《能源的逻辑》 `../../energy/lessons/` (being written in parallel; its 第 16 课 is energy geopolitics).

---

## §0 Red lines (read twice)

1. **Facts come only from the three FACTS files.** Every number, date, name, quote, study, election result, or event in prose must be a `[V]` item (or a `[~]` item phrased the way the file recommends). Anything under a file's "COULD NOT VERIFY" is **banned**. If you need a fact that isn't there, write around it (qualitatively, no number, no name) — do not look it up and do not use memory. Quotes: only the exact wording in FACTS (translate into Chinese and give the original in parentheses if the FACTS item gives it).
2. **Widget numbers are model outputs, not facts.** Every widget is a deterministic toy model; prose that quotes a widget number must say it is the model's (示意), and must be what the widget really prints (check with kpi.js). Models are *inspired by* the literature — say 「受某某启发的简化模型」, never claim it is the authors' equation.
3. **Stance (立场).** This is descriptive, mainstream comparative politics for education. Explain mechanisms; never cheer or condemn a current government, party or leader; never predict a specific country's future; no advice on how to seize, hold or resist power. Contested theories are presented as theories with their best critique (FACTS teaching notes). Every case is a sourced fact, told flatly. China-related content: only institutional facts that are in FACTS, told in the same register as any other country.
4. **People are pronoun-neutral:** never 他/她 (verify.js errors on them). Use the name, 「这位统治者」「这位总统」「此人」「对方」「其」, or restructure. 「其他」「他人」「他国」 are fine.
5. **No LaTeX.** Math is Unicode in `<span class="math">` / `<p class="ascii">`; sub/superscripts via `<sub>/<sup>`.
6. **Second person, plain Chinese, short sentences.** Explain every term the first time (中文名＋英文，如「制胜联盟（winning coalition）」). No 黑话.
7. **Linear thinking is the point:** every section must be *forced* by the previous one. If a section could be moved elsewhere without breaking anything, it's in the wrong place. The lesson answers its incoming baton and ends by raising its outgoing baton.
8. **Theories are lenses, not laws.** Say what a model predicts, what evidence supports it (from FACTS), and where it fails. One "这个模型的边界" paragraph per model lesson.
9. The engine wording is fixed (§1). Echo it in every lesson's 回到主线 callout.

---

## §1 Engine and three throughlines

**Engine (state it in 00 and the finale; echo in every 回到主线) — pronoun-free, use verbatim:**
> 没有人能独自统治。统治者的每一道命令，都要靠一群人去执行；这群人肯不肯执行，取决于三件事：预期别人会不会执行（协调），跟着现在的统治者能得到什么（联盟），统治者的承诺信不信得过（承诺）。所以读懂任何一个政体，只要问五个问题：谁的支持算数、钱从哪来、谁来执行、谁能说不、权力怎么交接。

**Throughline ① 协调（coordination）:** obedience is an equilibrium of expectations — rock-solid while everyone expects everyone else to obey, and able to flip overnight (01 → 07 → 08 → 15 → 16).
**Throughline ② 联盟（coalition size）:** the fewer people a ruler needs, the more the ruler buys loyalty with private goods; the more, the more the ruler must deliver public goods (02 → 03 → 04 → Part 二 vs Part 三).
**Throughline ③ 承诺（commitment）:** the hardest thing in politics is making a promise believable — to share power (06, 08), to hand power over (09, 14), to accept losing (10). Institutions — parties, legislatures, elections, constitutions, term limits — are locks put on promises.

Relation to 《政治的逻辑》: that series sits in the philosopher's seat (应然: why should there be a state, what makes it legitimate, what is just). This one sits in the anatomist's seat (实然: given that there is a ruler, how does the machine actually run, and how does it fail). Say this once in 00; elsewhere just cite.

---

## §2 The chain

| # | slug | h1 | job (one line) | widget |
|---|---|---|---|---|
| 00 | 00_orientation | 导览：一个人统治不了一个国家 | Ceaușescu hook; power is a relation; engine; map; stance | 一道命令能走多远 (span^layers × compliance) |
| 01 | 01_obedience_coordination | 服从是一种协调：千万人为什么会听一小撮人的 | Hume/La Boétie; coordination game; common knowledge; tipping | Granovetter threshold cascade |
| 02 | 02_selectorate | 关键少数：统治者到底要讨好谁 | selectorate S / winning coalition W; loyalty norm W/S | 忠诚的算术 (W, S → loyalty price) |
| 03 | 03_private_public_goods | 发钱还是修路：联盟的大小决定钱怎么花 | private vs public goods as W grows; kleptocracy as a feature of small W | budget split vs W (exemplar) |
| 04 | 04_revenue | 钱从哪来：税收逼出谈判，资源养出独裁 | taxes need cooperation → bargaining; rents don't → resource curse | citizens' leverage vs rent share |
| 05 | 05_bureaucracy | 谁来执行：官僚、代理人与国家能力 | principal–agent; monitoring, rotation, merit, careers; state capacity | 层层传达 (leak & distortion per layer) |
| 06 | 06_coups_power_sharing | 身边人：政变与权力分享的难题 | Svolik's power-sharing problem; coups; coup-proofing; established autocracy | 温水集权 (grab speed vs coup) |
| 07 | 07_repression_information | 大多数：镇压、收买与独裁者的信息困境 | control problem; repression vs co-optation; dictator's dilemma; censorship | 镇压越多，看得越少 (U-shaped risk) |
| 08 | 08_authoritarian_institutions | 为什么独裁者也要政党、议会和选举 | institutions as commitment devices; co-optation; information; risks | 党员的账 (loyalty value vs purge hazard) |
| 09 | 09_succession | 继承：最高的那把椅子怎么交出去 | crown-prince problem; primogeniture; institutionalized succession | 立不立储 (heir strength vs total risk) |
| 10 | 10_losers_consent | 会输的政党：民主为什么能自己维持下去 | Przeworski; losers' calculus; stakes; income | 输家的算盘 (comply vs fight region) |
| 11 | 11_electoral_systems | 选票怎么变成席位：选举制度 | FPTP vs PR; Duverger; M+1; ENP; disproportionality | 计票机 (100 districts, 5 parties) |
| 12 | 12_presidential_parliamentary | 总统制与议会制：同一张选票，两种政府 | Linz; Cheibub; confidence vs fixed terms; semi-presidentialism | 同一场风暴，两种政府 |
| 13 | 13_veto_players | 否决者：为什么有的国家改不动 | Tsebelis winset; absorption; Lijphart; federalism | 2-D winset area |
| 14 | 14_democratization | 民主化：少数人为什么会把权力交出来 | modernization debate; Acemoglu–Robinson commitment; inverted U; waves | elite best response vs inequality |
| 15 | 15_sudden_collapse | 崩溃为什么总是突然：藏起来的不满与雪崩 | Kuran preference falsification; focal sparks; security-force defection | 看不见的分布 (two worlds, same surface) |
| 16 | 16_backsliding | 民主如何死去：一刀一刀的拆除 | Bermeo; Levitsky–Ziblatt; competitive authoritarianism; salami tactics | 切香肠 (step size vs resistance threshold) |
| 17 | 17_finale | 政体的逻辑（收官）：读懂任何一个政体的五个问题 | recap; five questions + expectations; diagnosis | 政体诊断台 (presets → risk profile) |

Parts (kicker text, exact): 00–05 `第一部分 · 统治的原子` · 06–09 `第二部分 · 小联盟：威权如何运转` · 10–13 `第三部分 · 大联盟：民主如何运转` · 14–16 `第四部分 · 政体如何转变` · 17 `第五部分 · 收官`.

**Seam rule:** the `.chain` left cell of lesson N = `batons["(N-1)-N"]` verbatim (00 uses `in00`); the right cell = `batons["N-(N+1)"]` + ` → NN+1` verbatim (17 uses `out17`, no arrow); the 下一步 callout **starts** with that same baton verbatim and then names `第 NN 课《h1》`. The subtitle of lesson N retells the incoming question in narrative form ("上一课我们发现……"). verify.js enforces all of this — never paraphrase a baton.

---

## §3 House skeleton (copy exactly; fill the braces)

```html
<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>NN · {h1} | 政体的逻辑</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<header class="topnav"><div class="inner"><a class="crumb-link" href="../../index.html">all_lessons</a><span class="crumb">/</span><a class="crumb-link" href="index.html">政体的逻辑</a><span class="crumb">/</span><span class="crumb">NN</span><span class="step-pill">第 {N+1} 课 / 共 18 课</span></div></header>

<main>

<p class="kicker">{part, exact}</p>
<h1>{h1, exact}</h1>
<p class="subtitle">{上一课我们发现…… retell the incoming question; state this lesson's job as a question}</p>

<div class="chain">
  <span><b>被什么逼出</b>{baton in, verbatim}</span>
  <span class="this"><b>本课</b>{2–3 sentences: the new idea this lesson adds}</span>
  <span><b>逼出下一课</b>{baton out, verbatim} → {NN+1}</span>
</div>

<div class="callout source-note"><div class="label">学术小注</div>{one anchor from FACTS (author, year, what they showed); say the widget is a 示意 model}</div>

<div class="callout"><div class="label">本课路线</div>(1) … (2) … (n)</div>

<h2>一、…</h2>  … 5–8 numbered sections (一、二、三…), one of them 「X、动手：{widget name}」 with an intro paragraph before the widget and a "what you'll see" paragraph after it; one 「这个模型的边界」 paragraph …
<div class="callout"><div class="label">回到主线</div>{tie back to the engine/throughlines}</div>   (inside the last or second-to-last section)

<h2>常见误解</h2>
<ul class="prompt-list">
<li>误解：… <em>（澄清：…）</em></li>   ← 4–6 items
</ul>

<div class="callout takeaway"><div class="label">一句话带走</div>…</div>

<div class="callout"><div class="label">下一步</div>{baton out verbatim} → 第 NN 课《{next h1}》会……</div>

<footer class="lesson-nav"><a href="{prev file}"><span class="dir">上一课</span><span class="ttl">{NN-1} · {prev h1}</span></a><a class="next" href="{next file}"><span class="dir">下一课</span><span class="ttl">{NN+1} · {next h1}</span></a></footer>
</main>
<script>
/* 部件逻辑：{what it models, the formula, which constants are 示意}。纯原生 JS + canvas 2D，所有 id 带 wNN- 前缀；不用随机数。 */
(function(){ … })();
</script>
<!-- reviewed:v1 -->
</body>
</html>
```

- 00's prev link: `<a href="index.html"><span class="dir">上一课</span><span class="ttl">← 课程总览</span></a>`. 17's next link: `<a class="next" href="index.html"><span class="dir">下一课</span><span class="ttl">回到课程总览 →</span></a>`; 17 has no 下一步 callout (its chain right cell is `batons.out17`, no arrow).
- Callouts available: `.callout` (neutral), `.callout warn`, `.callout ok`, `.callout takeaway`, `.callout source-note`. Also `.mini-flow > .step > .n`, `.trade-table`, `.prompt-list`, `.position-grid`, `.lesson-flow`, `p.ascii`, `span.math`.
- **Every `<div class="callout…">` is closed with `</div>`, never `</p>`.** Don't put `<p>` inside a callout unless you also close it. Run verify after every edit.
- Size: 22–45 KB per file. Cross-refs inside the series: `第 NN 课《exact h1》` (two-digit NN) or bare `第 NN 课`. Sibling refs: `《政治的逻辑》第 NN 课《exact h1》` with a link `<a href="../../politics/lessons/NN_slug.html">…</a>` (titles in §7). In-prose numbers are FILE numbers (00–17), never the step-pill position.

---

## §4 Widget conventions

- Exactly one `.widget` with: `.title`, `.hint` (tell the reader exactly what to try and what they'll see — must be TRUE for the model; verify with kpi.js), `.controls` (buttons / `label.inline` sliders with a `.val` span), `.kpi-grid` of 3–5 `.kpi` (`<div class="kpi"><div class="k">标签</div><div class="v" id="wNN-x">—</div></div>`), one `<canvas id="wNN-canvas" class="dist-canvas">`, and optionally `<div class="hint" id="wNN-note" style="margin-top:8px">—</div>` narrating the current state in one sentence.
- **Every element id starts with `wNN-`** (verify enforces it).
- Vanilla JS in one trailing IIFE, `var` style, no libraries, **no Math.random / Date** (LCG `seed=(seed*1103515245+12345)&0x7fffffff` if you need noise). DPR-aware `resize()` (copy the exemplar's), `hFor(w)` giving a taller stacked layout below 560 px, redraw on `resize`. Canvas background light (`#f8fafc`), slate text (`#0f172a` strong, `#334155` text, `#64748b` labels, `#94a3b8` axes), series colors `#d97706` amber, `#16a34a` green, `#7c3aed` violet, `#2563eb` blue, `#dc2626` red, `#0891b2` cyan, `#475569` slate. Font `11px sans-serif` labels.
- **The widget must COMPUTE the lesson's mechanism** (a formula, an optimization, or a small simulation), not illustrate a fixed picture. Constants are 示意 but must give sensible qualitative behaviour. **If the spec's model is wrong or degenerate (no interior optimum, a branch that never happens), fix the model so the teaching point really appears, and say what you changed in your final message — the model must be right, not literal.** Prototype it in node first (`tools/regimes_qa/proto/`).
- KPI text never shows NaN/undefined/Infinity. Chinese labels and notes.
- Keep canvas text inside the canvas at 320 px width (layout.js after every preset/button state).

---

## §5 Per-lesson specs

Each spec: **content** (sections in order — keep the order, it is the linear derivation), **facts** (which FACTS sections to read), **widget** (model), **dedup**.

### 00 导览：一个人统治不了一个国家 — (lead-written exemplar)

### 01 服从是一种协调：千万人为什么会听一小撮人的
- Content: (1) the puzzle in numbers: one ruler, a few thousand enforcers, millions of subjects — force cannot be the answer (Hume's line; La Boétie). (2) obedience as a **coordination game**: I obey / help punish disobedience because I expect others to; enforcers obey because they expect other enforcers to. Two equilibria (everyone obeys / no one obeys); which one holds depends on expectations, not on strength. A 2×2 payoff table (`.trade-table`) for "join / stay home" with numbers marked 示意. (3) **common knowledge** (Chwe) and **focal points** (Schelling): why squares, rallies, broadcasts and dates matter — not to inform but to let everyone know that everyone knows. (4) **thresholds** (Granovetter): each person joins when enough others have joined; the crowd's outcome depends on the whole distribution, not the average mood. (5) widget. (6) consequences for rulers: keep the crossing point low (raise thresholds via punishment, deny common knowledge) — previewing 07/15; (7) boundary: thresholds are a lens; real people also have convictions, networks, information.
- Facts: FACTS_foundations_autocracy §A (Hume, La Boétie, Granovetter, Kuran, Chwe, Schelling).
- Widget 「一百个人的门槛」: N=100 people; thresholds θ<sub>i</sub> deterministic from quantiles: θ<sub>i</sub> = clamp(μ + σ·z<sub>i</sub>, 0, 100), z<sub>i</sub> = Φ⁻¹((i+0.5)/N) (use a rational approximation of the inverse normal); preset button 「格兰诺维特的一百人」 sets θ = 0,1,2,…,99 exactly; toggle 「把门槛为 1 的那个人换成 2」. Dynamics: r<sub>0</sub> = #{θ ≤ 0}; r<sub>t+1</sub> = #{θ<sub>i</sub> ≤ r<sub>t</sub>} until fixed point. Plot the cumulative curve F(x) = #{θ ≤ x} against the 45° line, the staircase path of r<sub>t</sub>, and the stable crossing. Sliders: μ (0–60), σ (1–40). KPI: 最终参与人数, 经过几轮, 平均门槛, 「最脆弱的那一点」(the smallest σ-perturbation that flips — or simply whether the outcome is 「几乎全体」/「寥寥几人」). The hint must point out: same average threshold, different spread → opposite outcome.
- Dedup: legitimacy types (Weber) live in 《政治的逻辑》第 04 课《主权与合法性：我们为什么服从？》 — cite in one line: that lesson asks *on what grounds* people obey; this one asks *what strategic structure* keeps obedience stable. Prisoner's dilemma lives in 《政治的逻辑》第 02 课 — coordination is a different game (no temptation to defect once others obey); say so in one sentence.

### 02 关键少数：统治者到底要讨好谁
- Content: (1) not everyone matters equally to a ruler: three nested groups — 名义选择人团 (nominal selectorate, the "interchangeables"), 实际选择人团 (real selectorate, "influentials"), 制胜联盟 (winning coalition, "essentials") — Bueno de Mesquita et al. 2003 / Handbook 2011. (2) sizes in different regimes (monarchy: a handful of nobles/generals; junta: senior officers; single-party: top party organs; democracy: enough voters to win) — only examples in FACTS §B. (3) **loyalty norm W/S**: if you defect and the challenger wins, your chance of being in the new coalition ≈ W/S; tiny W/S makes members cling. Why rigged elections with universal franchise but tiny W are cheap loyalty machines. (4) widget. (5) what the theory gets right and its critiques (FACTS §B: Clarke & Stone etc.) — boundary paragraph. (6) bridge: who to pay is settled; *what* to pay with is next.
- Facts: §B (definitions, quotes, critiques); §G for single-party examples if listed.
- Widget 「忠诚的算术」: sliders W (log scale 3 → 1,000,000) and S (log, must be ≥ W; clamp), challenger's offer g′ (per-member private goods, 示意 units). A member stays iff g ≥ (W/S)·g′. Minimum loyalty payment per member g* = (W/S)·g′; coalition bill = W·g*; with fixed revenue R (示意 1,000,000), leader's leftover = R − W·g* (floor 0, show 「养不起这个联盟」 if negative). Plot: x = W/S on log axis, y = g* (line) with the current point; a second small panel or bar: R split into coalition bill vs leftover. Presets buttons: 「宫廷政治」(W=20,S=200), 「军政府」(W=200,S=2,000), 「一党制·全民投票」(W=2,000,S=50,000,000), 「议会民主」(W=10,000,000,S=40,000,000) — all 示意. KPI: W/S, 每人最低忠诚价, 联盟总账单, 统治者可自留.
- Dedup: none in siblings; 《政治的逻辑》第 06 课 discusses who rules normatively — cite once.

### 03 发钱还是修路：联盟的大小决定钱怎么花 — (lead-written exemplar)

### 04 钱从哪来：税收逼出谈判，资源养出独裁
- Content: (1) the ruler's budget must come from somewhere; two kinds of money: money that needs citizens' cooperation (taxes on what people produce — needs their compliance and information about what they produce) vs money that doesn't (rents from oil/minerals, foreign aid, a few state firms) — first principles: who can withhold it? (2) taxes create bargaining: Levi's quasi-voluntary compliance, Tilly's war → taxes → bargains, North & Weingast on credible commitment and cheaper borrowing after 1688 (FACTS §C) — the citizens' leverage is the share of the budget they can withhold. (3) the stationary-bandit idea (Olson 1993) in one paragraph — even a selfish ruler with a long horizon limits extraction — and cite 《刘仲敬思想的逻辑》第 05 课 which already models extraction vs production; don't redo its model. (4) rents: oil money pays the coalition and the security forces without asking anyone → Ross's oil curse finding + the Haber–Menaldo critique (FACTS §C), Norway/Botswana as counterexamples (institutions first). (5) widget. (6) tax capacity numbers (OECD vs low-income, FACTS §C) as a bridge: collecting taxes needs a machine of collectors → 05.
- Facts: §C (Olson, Tilly, Levi, North & Weingast, Ross, Haber & Menaldo, Norway, Botswana, tax/GDP).
- Widget 「两种收入，两种统治者」: total revenue fixed 100 (示意). Slider ρ = rent share (0–95%); tax T = 100(1−ρ). Slider s = share of tax citizens can withhold through non-compliance/strike/evasion (10–80%). Slider c = cost to the ruler of conceding representation/accountability (in revenue units, 5–40). Citizens' leverage L = s·T. Ruler concedes iff L > c. Also compute the ruler's return on public investment: a public good G raises the taxable base by b·G (b 示意 0.6) so the ruler's own return per unit = b·(1−ρ) — falls below 1 when ρ is high (investing in people stops paying the ruler). Plot over ρ ∈ [0, 95%]: leverage line s·T (decreasing), horizontal concession-cost line c, shade the region where the ruler concedes; second line: ruler's return on public investment b(1−ρ)… scaled to a secondary axis or a second small panel; marker at current ρ. KPI: 税收占比, 公民能卡住的钱, 让步是否划算 (「会坐下来谈」/「不必谈」), 投资民众对统治者的回报.
- Dedup: geography 12 mentions the resource curse in passing — cite 《地理的逻辑》第 12 课 once. The energy series' 第 16 课 (能源与权力) will cite this lesson; mention that petrostates are revisited there (no link needed if the file doesn't exist yet — write the reference as text: 「《能源的逻辑》第 16 课」).

### 05 谁来执行：官僚、代理人与国家能力
- Content: (1) the ruler can't watch everyone: **principal–agent problem** — agents know more (hidden information) and do what they like (hidden action). (2) two leaks along the chain: resources leak downward, information gets distorted upward (good news inflated, bad news hidden). (3) tools and their costs: monitoring (inspectors — and who watches the inspectors), rotation and avoidance (回避制度: less local capture, less local knowledge), merit recruitment and careers (科举 605–1905, Weber's ideal-type bureaucracy, Evans & Rauch's Weberianness finding), performance targets (the promotion-tournament thesis and its critique — FACTS §D; present as debated). (4) widget. (5) state capacity: what it means and how it's measured (tax/GDP, Besley & Persson) — a state that cannot execute cannot deliver the public goods of 03 even if it wants to. (6) boundary paragraph; bridge to Part 二.
- Facts: §D (+ §C tax/GDP).
- Widget 「层层传达」: chain of L layers (slider 1–8). Per layer: leak λ = λ₀(1−m) with λ₀ = 0.15 (示意), report inflation δ = δ₀(1−m) with δ₀ = 0.10; monitoring intensity m (slider 0–0.9) costs κ·m² per layer (κ 示意 0.08 of budget). Toggle 「轮换与回避」: λ₀ ×0.6 (less capture) but local effectiveness ×0.85 (less local knowledge). Outputs: 资源到达基层 = (1−λ)<sup>L</sup> × effectiveness; 汇报失真倍数 = (1+δ)<sup>L</sup>; 监督成本 = L·κ·m²; 净效果 = 资源到达基层 − 监督成本. Plot: a vertical ladder of L layers with bar widths shrinking (resources) and a second bar growing (reported vs real); plus a small curve of 净效果 vs m with the optimum marked. KPI: 资源到达基层, 汇报失真倍数, 监督成本, 最优监督强度.
- Dedup: 《政治的逻辑》第 05 课 covers 法治 vs 以法而治 — don't. 《刘仲敬思想的逻辑》第 05 课 covers 吏治国家 as 刘仲敬's idea — cite once if you mention 秦 bureaucracy; facts only from our FACTS.

### 06 身边人：政变与权力分享的难题
- Content: (1) the data that reorients everything: most dictators who lose power are removed by insiders, not crowds (Svolik's counts, FACTS §E). (2) the **power-sharing problem**: ruler + allies; allies' only check is the threat to remove the ruler; the ruler can't credibly promise not to grab more (throughline ③); allies can't see small grabs. (3) two endings: contested autocracy (balance, coups possible) vs established/personalist autocracy (the ruler has grabbed enough that a coup is no longer feasible). (4) widget. (5) coup-proofing and its price: counterbalancing forces, stacking loyalists, purges, rotating commanders → armies that fight worse (Quinlivan, Talmadge). (6) coups over time: Powell & Thyne trend, the post-2020 coup wave (FACTS §E). (7) boundary; bridge to the majority (07).
- Facts: §E (+ §H for any personalist-succession link).
- Widget 「温水集权」: state s<sub>t</sub> = ruler's share of power (start 0.3). Each year the ruler grabs Δ (slider 0.005–0.10). Allies' coup success probability π(s) = (1−s)/((1−s) + κ·s), κ = counterbalancing strength (slider 1–6). Payoffs per year: allies get (1−s)·V (V=1). Status-quo value for allies at t: SQ<sub>t</sub> = Σ<sub>k≥0</sub> β<sup>k</sup>(1 − min(0.98, s<sub>t</sub>+kΔ)) with β = 0.85. Coup value: C<sub>t</sub> = π(s<sub>t</sub>)·(0.9/(1−β)) − (1−π(s<sub>t</sub>))·P, P = punishment if it fails (示意 4). Allies strike at the first t with C<sub>t</sub> > SQ<sub>t</sub>; otherwise if s reaches 0.9 → 「个人独裁巩固」. Simulate 40 years. Plot s<sub>t</sub> over time and the two value curves (C vs SQ), mark the coup year or consolidation. KPI: 结局, 第几年, 最终集权程度, 盟友的「最后窗口」. **Tune constants in node so that: fast grabs (Δ≥~0.05) trigger a coup; slow grabs with high κ end in consolidation; slow grabs with low κ may still trigger a late coup.** Document the tuned constants in the code comment.
- Dedup: none.

### 07 大多数：镇压、收买与独裁者的信息困境
- Content: (1) the **control problem**: millions outside the coalition, two tools — repression and co-optation (Svolik). (2) repression's two hidden costs: (a) it needs a security apparatus that then holds the guns (back to 06 — moral hazard); (b) it destroys information: people stop telling the truth (Wintrobe's dictator's dilemma; Kuran's preference falsification preview). (3) co-optation: buying off potential opposition with jobs, rents, positions — cheaper where the opposition can be bought, impossible where it can't. (4) information strategies: censorship that tolerates criticism but silences collective action (King, Pan & Roberts 2013), fabricated posts (2017), and the "spin dictator" model (Guriev & Treisman) — modern autocracies manipulate information more and kill less (as their finding, FACTS §F). (5) widget. (6) boundary; bridge: if hard control blinds and empowers gunmen, is there a cheaper lock? → institutions (08).
- Facts: §F (+ §A Kuran).
- Widget 「镇压越多，看得越少」: sliders: 真实不满 d (0.1–0.9), 信息技术/监控 i (0–0.9), 安全部门独立性 k (0.2–1.5). For repression r ∈ [0,1]: public expression e(r) = d·(1−r)<sup>2</sup>; 群众起事风险 U(r) = d·(1−r)<sup>2</sup>·0.8; 宫廷风险 I(r) = 0.35·k·r<sup>2</sup>; 盲区风险 B(r) = 0.6·d·(1 − (1−r)<sup>2</sup>)·(1−i). Total R(r) = U+I+B; find r* by grid search. Plot three component curves + total vs r, mark r*; a small inset: true d vs what the ruler sees e(r*). KPI: 最优镇压强度, 统治者看到的不满, 真实不满, 总风险. Hint: raise i → r* rises (surveillance lets a regime repress more without going blind) — check it really does with kpi.js; if not, adjust coefficients and say so.
- Dedup: mass surveillance tech is in 《侦查与反侦察的逻辑》第 15 课《当探测变得免费：大规模监控与隐私》 — cite once, don't explain the tech.

### 08 为什么独裁者也要政党、议会和选举
- Content: (1) the puzzle: why would a dictator build institutions that seem to constrain dictators? (2) answer: they are **commitment devices** (throughline ③): a ruling party with a career ladder makes "be patient, you'll be rewarded" credible and makes purges costlier; a legislature is a room to bargain with and co-opt outsiders (Gandhi); (3) elections under autocracy: information (who is loyal, where discontent is), a show of strength (supermajorities deter defectors — Magaloni on the PRI), distributing spoils; (4) widget; (5) durability: party-based regimes last longest (Geddes, FACTS §E/§G); PRI 1929–2000; (6) the risk: elections and parliaments are also focal points (back to 01) — electoral revolutions; boundary; bridge to succession.
- Facts: §G, §E (durations), §A (focal points).
- Widget 「一位干部的账」: cadre chooses loyal vs defect. Loyal value V = Σ<sub>t=0..40</sub> (β(1−h))<sup>t</sup>·(1 + q·t) with β = 0.92; h = annual purge hazard (slider 0–30%), q = promotion pace (slider 0–0.5 per year: reward grows with expected rank). Defect value D (slider 2–30, 示意 one-time gain). Toggle 「有制度化的党」: lowers h by ×0.3 and makes q credible (if off, q is discounted ×0.4 — promises from a personal ruler are not believed). Plot V(h) curve over h ∈ [0, 0.3] for current q (and the dashed curve for the other toggle state), horizontal line D, marker at current h; crossing = 「能容忍的最大清洗率」. KPI: 忠诚的价值, 背叛的价值, 结论, 最大可容忍清洗率.
- Dedup: none.

### 09 继承：最高的那把椅子怎么交出去
- Content: (1) every ruler dies; the regime must survive the moment (Tullock). (2) the **crown-prince dilemma**: a strong designated heir can't wait (coup risk now); no heir → war of succession later. (3) monarchies' solution: a fixed rule (primogeniture — Kokkonen & Sundell finding); (4) party regimes: collective leadership, retirement norms, term limits; the PRC example as institutional facts only (1982 constitution limit; 2018 amendment, vote count per FACTS §H) — no commentary; Soviet 1982–85 deaths as the cost of having no rule; hereditary succession in republics (FACTS §H). (5) widget. (6) democracies solve succession by making it routine — bridge to 10.
- Facts: §H.
- Widget 「立不立储」: sliders: ruler's age a (40–90) → expected remaining years Y = max(2, 85 − a)·0.6 (示意); heir strength h ∈ [0,1] (slider). Annual heir-coup hazard = 0.04·h<sup>2</sup>·(Y/20) (the longer the wait, the more impatient); succession-crisis probability at death = 0.6·(1−h)<sup>2</sup>. Total breakdown probability over remaining life P(h) = 1 − (1 − 0.04h²·Y/20)<sup>Y</sup>·(1 − 0.6(1−h)²). Plot P(h) for current age and dashed curves for ages 50 and 80; mark h*. Toggle 「有固定继承规则」: multiplies the crisis term by 0.35 (a rule everyone expects). KPI: 最优储君强度, 储君夺位风险, 身后乱局风险, 总风险. Check that h* rises with age.
- Dedup: none.

### 10 会输的政党：民主为什么能自己维持下去
- Content: (1) Przeworski's definition (exact wording from FACTS §A) — democracy is a system where parties lose; the ruler of 09's problem disappears because power changes hands routinely. (2) why would a loser accept? **losers' calculus**: comply = keep your guaranteed share now + chance to win next time; fight = gamble for everything, pay the cost of conflict. (3) the two knobs: stakes (how much the winner takes — rights and institutions cap it: cite 《政治的逻辑》第 07 课 for rights) and the real chance to win next time; plus the cost of conflict (higher in richer societies → the income finding, FACTS §A, with its caveats). (4) widget. (5) tests of consolidation (turnover tests) and the minimalist definition (Schumpeter) vs richer ones; (6) boundary; bridge: accepting the result requires accepting the counting rule → 11.
- Facts: FACTS_democracy §A, §F.
- Widget 「输家的算盘」: two-state model. Stakes σ ∈ [0.5, 1.0] = share of the pie the winner gets each period (loser gets 1−σ). Chance to win next election p (slider 0.05–0.5). β = 0.9. Values: V<sub>W</sub> = σ + β[(1−p)V<sub>W</sub> + p·V<sub>L</sub>], V<sub>L</sub> = (1−σ) + β[p·V<sub>W</sub> + (1−p)V<sub>L</sub>] (solve the 2×2). Fight: win with probability q = 0.35 (slider 0.1–0.6) → permanent winner σ/(1−β) … actually the fighter who wins takes everything: 1/(1−β); lose → 0; minus cost C (slider 0–8; label 「动乱成本（越富越高）」). Comply iff V<sub>L</sub> ≥ q/(1−β) − C. Plot the (σ, p) plane as a heat map: green = 认账, red = 掀桌, marker at current values. KPI: 认账的价值, 掀桌的价值, 结论. Hint: lower σ (protect the loser) or raise C → green region grows.
- Dedup: majority-tyranny paradoxes are in 《政治的逻辑》第 06 课《谁来统治：民主及其悖论》 — cite once.

### 11 选票怎么变成席位：选举制度
- Content: (1) same votes, different rules, different winners — a concrete case from FACTS §B (UK 2024 or UKIP 2015). (2) single-member plurality (FPTP) vs proportional representation (PR) vs mixed (MMP); district magnitude M; thresholds. (3) **Duverger**: mechanical effect (seats) + psychological effect (strategic voting) → plurality tends to two parties; PR to many; Cox's M+1 generalization. (4) measuring: effective number of parties N = 1/Σp<sub>i</sub><sup>2</sup> (Laakso–Taagepera), Gallagher disproportionality — formulas in `.math`. (5) widget. (6) why concentrated minorities survive FPTP while evenly spread ones die; New Zealand's switch (FACTS); (7) the trade-off: accountability & clear majorities vs representation; boundary (the widget has no strategic voting); bridge → 12.
- Facts: FACTS_democracy §B.
- Widget 「计票机」: 100 districts, 5 parties A–E. National shares (示意) A 34%, B 30%, C 16% (regionally concentrated: share follows a bump over districts 60–85), D 14% (evenly spread), E 6%. District share p<sub>i,d</sub> = base<sub>i</sub>·(1 + a<sub>i</sub>·sin(2π(d+φ<sub>i</sub>)/100)) with C's bump, renormalized per district — deterministic. System buttons: 「单选区相对多数」, 「全国比例代表（顿特法）」, 「多选区比例代表（M=5）」; threshold slider 0–10% (applies to PR). Compute seats (100 total). Bars: votes% vs seats% for each party side by side. KPI: 第一大党席位, 有效政党数（得票）, 有效政党数（席位）, 加拉格尔指数. Hint: under FPTP, D (14% evenly spread) gets ~0 seats but C (16% concentrated) gets many — verify.
- Dedup: none.

### 12 总统制与议会制：同一张选票，两种政府
- Content: (1) the structural difference from first principles: parliamentary — the executive lives on the legislature's confidence (can fall any day, can be replaced without a crisis); presidential — two separate mandates with fixed terms (dual legitimacy, rigidity, winner-take-all — Linz). (2) evidence: presidential democracies broke down more often — and Cheibub's counter-explanation (military legacy) — present both (FACTS §C); Mainwaring's "difficult combination" with multipartism (back to 11). (3) semi-presidentialism (France 1958, cohabitation) (4) widget; (5) exits in each system: no-confidence vs impeachment (cases from FACTS §C, flat); (6) boundary; bridge: whatever the form, policies must pass several gates → 13.
- Facts: FACTS_democracy §C.
- Widget 「同一场风暴，两种政府」: 96 months; executive approval a<sub>t</sub> follows a deterministic shock path (LCG seeded; slider 冲击强度 sets amplitude; slider 极化 lowers the floor recovery and raises deadlock odds). Parliamentary: if a<sub>t</sub> < 35% for 3 consecutive months → government falls, new government a = 55%, count 更迭; Presidential: elections every 48 months only; if at month 24 (midterm) a < 45%, opposition controls the legislature → 僵局月 accumulate until next election; months with a < 25% and no exit = 「无出口危机月」. Draw both timelines stacked (approval lines + shaded events). KPI: 议会制政府更迭次数, 总统制僵局月数, 无出口危机月数.
- Dedup: separation of powers as a normative idea is 《政治的逻辑》第 05 课《驯服利维坦：宪政、分权与法治》 — cite once.

### 13 否决者：为什么有的国家改不动
- Content: (1) a policy changes only if every **veto player** agrees (Tsebelis): institutional (president, chambers, courts with review…) and partisan (coalition parties). (2) the **winset of the status quo**: the set of policies every veto player prefers to the status quo; more players and more distance → smaller winset → policy stability. (3) absorption: a player sitting inside the others' unanimity set adds nothing. (4) widget. (5) the trade: protection against bad change vs paralysis against needed change; Lijphart's majoritarian vs consensus democracies; examples from FACTS §D (filibuster, EU unanimity, Swiss referendums, Bundesrat). (6) boundary; bridge: veto players explain stability within a regime; how do regimes themselves change → 14.
- Facts: FACTS_democracy §D.
- Widget 「改变的空间」: 2-D policy plane [−1,1]². Status quo SQ at (0, −0.55·d) with slider d (0.2–1.0, distance from centre). n veto players (slider 1–6) placed evenly on a circle of radius ρ (slider 0.05–0.8) around the origin. Each player prefers points closer to its ideal than SQ (circle through SQ). Winset = intersection, computed on a 140×140 grid → area as % of the plane, shaded. Toggle 「加一个立场居中的否决者」 adds a player at the origin — the area should not change (absorption) when the others surround it — check. KPI: 赢集面积, 与只有一个否决者时相比, 否决者数, 被吸收的否决者.
- Dedup: 《政治的逻辑》第 05 课 covers checks and balances normatively — cite once.

### 14 民主化：少数人为什么会把权力交出来
- Content: (1) the puzzle: those with power give it away. (2) modernization (Lipset) and the endogenous/exogenous debate (Przeworski–Limongi vs Boix–Stokes) — present as an open debate. (3) the commitment answer (Acemoglu & Robinson): under threat of revolution, elites could promise redistribution, but promises made in a crisis aren't credible once the crisis passes; handing over the vote is how the promise is locked in (throughline ③) — the inverted U with inequality. (4) widget. (5) waves (Huntington, Portugal 1974) and pacts (O'Donnell–Schmitter; Spain); UK's step-by-step franchise (FACTS §A); (6) boundary (the model ignores international pressure, elites' ideas, etc.); bridge: the threat must be real — but no one can see when it is → 15.
- Facts: FACTS_change §A.
- Widget 「承诺，还是让权」 (a simplified two-class model inspired by Acemoglu–Robinson): rich fraction δ = 0.1; rich income share θ (slider 0.30–0.95); average income 1; y<sub>p</sub> = (1−θ)/(1−δ), y<sub>r</sub> = θ/δ. Revolution destroys μ (slider 0.2–0.7): poor get (1−μ)/(1−δ) per period forever. Threat exists iff θ > μ. Promise: full redistribution this period (poor get 1), afterwards continues with probability p (slider 0–1, 承诺可信度) else back to y<sub>p</sub>: V<sub>promise</sub> = 1 + β[p·1 + (1−p)y<sub>p</sub>]/(1−β), β = 0.9. Revolution value V<sub>rev</sub> = (1−μ)/(1−δ)/(1−β). Democracy: poor get y<sub>p</sub> + λ(1 − y<sub>p</sub>) forever with λ = 0.5; rich lose λ(y<sub>r</sub> − 1) per period. Repression costs the rich κ per period (slider 0.5–8, per rich person). Elite choice: no threat → 「维持现状」; promise enough (V<sub>promise</sub> ≥ V<sub>rev</sub>) → 「许诺再分配」; else if λ(y<sub>r</sub> − 1) ≤ κ → 「民主化」 else 「镇压」. Plot outcome bands along θ ∈ [0.3, 0.95] for current p, μ, κ (colored strip) + marker; a second strip for p = 0.9 to show credible promises avoid democratization. KPI: 结局, 穷人革命的价值, 承诺的价值, 民主对富人的代价/镇压成本. Verify the inverted U appears for default sliders (low θ: 维持; middle: 民主化; high: 镇压).
- Dedup: the narrow-corridor idea (Acemoglu–Robinson 2019) is examined in 《刘仲敬思想的逻辑》第 16 课 — cite once; don't re-teach it. Revolutions' Tocqueville paradox is in 《政治的逻辑》第 12 课 — cite once.

### 15 崩溃为什么总是突然：藏起来的不满与雪崩
- Content: (1) the surprise: specialists failed to foresee 1989 (Kuran's argument). (2) **preference falsification**: under repression people say what is safe, not what they think; the true distribution of thresholds is hidden from everyone — the regime, the opposition, and each citizen. (3) a spark (Leipzig 9 Oct 1989; Bouazizi; FACTS §B) reveals the hidden distribution through a cascade (back to 01). (4) the decisive actors: whether the security forces shoot or defect (Romania, Egypt vs Syria — only FACTS-listed cases, flat). (5) widget. (6) nonviolent campaigns' success rates and the 3.5% claim with its caveats (FACTS §B, [~] phrasing). (7) boundary (unpredictability is the point — beware hindsight stories); bridge: sudden collapse is one death; the more common today is slow → 16.
- Facts: FACTS_change §B (+ FACTS_foundations_autocracy §A for Kuran/Granovetter).
- Widget 「看不见的分布」: two worlds with the SAME public surface. 200 citizens; private discontent hidden. World A thresholds from quantiles with mean m<sub>A</sub>, world B with mean m<sub>B</sub> = m<sub>A</sub> − Δ (slider 「真实不满」 moves both; slider 「镇压」 r multiplies thresholds by (1+r)). Before the spark: public protesters = 0 in both (everyone's threshold > 0) — show identical "pre-spark" bars. Spark size k (slider 1–20 people). Cascade as in 01. Army: defects if final protest share > a (slider 「军队忠诚」 20–80%); if it doesn't defect, repression doubles and the cascade stops at its current size. Draw: left = what an outside observer sees before the spark (identical), right = the outcomes in A and B. KPI: 事前看得到的抗议 (both 0), 世界A结局, 世界B结局, 军队是否倒戈. Must differ visibly from 01's widget (01 = pure threshold mechanics; 15 = hidden vs public + army).
- Dedup: 《政治的逻辑》第 12 课 covers revolution anatomy & the Tocqueville paradox — cite once; this lesson's angle is information and expectations.

### 16 民主如何死去：一刀一刀的拆除
- Content: (1) how democracies end has changed: fewer open coups, more erosion by elected incumbents (Bermeo's categories, FACTS §C). (2) the three moves (Levitsky & Ziblatt): capture the referees, sideline the players, rewrite the rules — each legal on its own (autocratic legalism); the unwritten guardrails (mutual toleration, forbearance). (3) why it works — throughlines ①+③: each slice stays below the threshold that would trigger coordinated resistance (back to 01/15), and capturing veto players (back to 13) removes the brakes before they can bite. (4) widget. (5) competitive authoritarianism (Levitsky–Way), V-Dem's autocratization data, cases flatly from FACTS §C, including reversals (e.g., turnover cases in FACTS). (6) boundary; bridge → finale.
- Facts: FACTS_change §C.
- Widget 「切香肠」: democracy index Q starts at 100; the incumbent wants to reach 40. Each step removes Δ (slider 1–30). Opposition's coordination threshold T (slider 5–40): a step triggers mass resistance iff its visibility v = Δ·(1 + 0.4·referees_captured)⁻¹ … simpler: v = Δ·f, where f = 1 for the first steps and drops by 0.15 for every referee captured (one referee captured every 3 steps, max 4 captured; slider 「裁判独立性」 0–1 slows capture: capture every 3/(1−0.7·indep) steps). If v > T → resistance: Q recovers by 50% of what was lost and the process stops (「被叫停」). Else continue until Q ≤ 40 (「完成拆除」). Plot Q over steps with markers at captures, and the line T vs each step's visibility. KPI: 结局, 走了几步, 被拆掉的质量, 被俘获的裁判. Hint: big steps get stopped; small steps plus early capture of referees don't.
- Dedup: 《政治的逻辑》第 12 课 has 制度衰败 (Huntington's decay) — cite once; this lesson is about deliberate incremental erosion.

### 17 政体的逻辑（收官）：读懂任何一个政体的五个问题
- Content: (1) walk the chain 00→16 as one rope (a `.lesson-flow` or `.mini-flow` listing each lesson's question → answer → new question, lesson numbers as FILE numbers). (2) the five questions + the expectation question, each with the lesson it comes from. (3) widget. (4) how to read a news item (a coup, a constitutional amendment, an election) with the five questions — three short worked examples written generically (no real current country), (5) what the series can't do: predict; replace values (link back to 《政治的逻辑》 for the normative side); (6) closing echo of the engine.
- Facts: only already-used facts; no new ones needed.
- Widget 「政体诊断台」: sliders: W (log 10 → 10⁷), 资源租金占比 ρ, 官僚质量 b (0–1), 否决点数量 v (1–6), 继承制度化 c (0–1), 预期脆弱度 f (0–1). Simplified risk scores (0–100, 示意): 公共物品占比 = from lesson 03's formula with W; 政变风险 = 100·(1−c)·(1 − min(1, log10(W)/7))·(0.5+0.5ρ); 群众骤变风险 = 100·f·(1 − 公共物品占比)·(1−b·0.5); 僵局风险 = 100·(v−1)/5·min(1, log10(W)/7); 渐进拆除风险 = 100·min(1, log10(W)/7)·(1 − (v−1)/5)·(0.4+0.6ρ). Presets: 「绝对君主制」「军政府」「一党制」「议会民主」「总统民主」「石油国家」(all 示意 slider settings). Horizontal bars of the five outputs. KPI: 公共物品占比, 最大的风险, 第二大风险.

---

## §6 Dedup red lines (cite, don't re-teach)

- Legitimacy & Weber's three types → 《政治的逻辑》第 04 课《主权与合法性：我们为什么服从？》.
- Prisoner's dilemma, commons, free riding → 《政治的逻辑》第 02 课《合作的困境：囚徒困境、公地悲剧与搭便车》.
- Monopoly of violence / social contract → 《政治的逻辑》第 03 课《社会契约与国家：暴力的垄断》.
- Constitutionalism, separation of powers, rule of law → 《政治的逻辑》第 05 课《驯服利维坦：宪政、分权与法治》.
- Arrow, Condorcet, tyranny of the majority → 《政治的逻辑》第 06 课《谁来统治：民主及其悖论》.
- Rights as red lines → 《政治的逻辑》第 07 课《自由与权利：个人与国家的边界》.
- Revolution anatomy, Tocqueville paradox, institutional decay → 《政治的逻辑》第 12 课《秩序为何兴衰：革命、合法性危机与制度衰败》.
- Extraction vs production model (编户齐民) → 《刘仲敬思想的逻辑》第 05 课《编户齐民：汲取与生产的两难》; narrow corridor → 第 16 课《检验四：同一个洞见的更强版本》.
- Mass surveillance technology → 《侦查与反侦察的逻辑》第 15 课《当探测变得免费：大规模监控与隐私》.
- Conformity experiments → 《心理学》第 13 课《社会心理：他人如何重塑你的现实》.
- Resource geography → 《地理的逻辑》第 12 课《地缘政治与资源：地图如何塑造权力》.
- Inside this series: the threshold model is taught in 01 (15 and 16 apply it); W/S in 02 (03, 17 apply); the private/public formula in 03 (17 reuses); power-sharing in 06 (08, 09 apply); losers' calculus in 10.

## §7 Sibling titles (for exact cross-refs)

《政治的逻辑》 `../../politics/lessons/`: 02_collective_action 合作的困境：囚徒困境、公地悲剧与搭便车 · 03_social_contract 社会契约与国家：暴力的垄断 · 04_sovereignty_legitimacy 主权与合法性：我们为什么服从？ · 05_constraining_power 驯服利维坦：宪政、分权与法治 · 06_democracy 谁来统治：民主及其悖论 · 07_liberty_rights 自由与权利：个人与国家的边界 · 10_international_order 国家之间：无政府状态的回归 · 12_political_change 秩序为何兴衰：革命、合法性危机与制度衰败 · 13_unsolved 收官：未解的政治难题与回望整条链.
《刘仲敬思想的逻辑》 `../../liu_zhongjing/lessons/`: 05_bianhu_qimin 编户齐民：汲取与生产的两难 · 16_test_narrow_corridor 检验四：同一个洞见的更强版本.
《人类与文明简史》 `../../history/lessons/`: 08_empires 帝国：把多样性熔成一炉 · 16_modern_world 现代世界：民族、战争与大加速.
《心理学》 `../../psychology/lessons/`: 13_social 社会心理：他人如何重塑你的现实.
《侦查与反侦察的逻辑》 `../../reconnaissance/lessons/`: 15_mass_surveillance 当探测变得免费：大规模监控与隐私.
《地理的逻辑》 `../../geography/lessons/`: 12_geopolitics_resources 地缘政治与资源：地图如何塑造权力.
《能源的逻辑》 (parallel series): 16_energy_power 能源与权力：从霍尔木兹海峡到稀土与硅片.

## §8 QA (writers run this themselves; the lead re-runs it on everything)

```
node tools/regimes_qa/verify.js all_lessons/regimes/lessons/NN_slug.html     # must end errors=0
node tools/cooking_qa/kpi.js all_lessons/regimes/lessons/NN_slug.html click:wNN-x set:wNN-y=V   # check every number your prose/hint quotes
node tools/cooking_qa/layout.js all_lessons/regimes/lessons/NN_slug.html 320   # and 700; after every button/preset state
```
Warnings "planned but not written yet" are expected while other lessons are being written.
