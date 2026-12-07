# BIBLE — 《生命的逻辑》

Series folder: `all_lessons/biology/lessons/` (21 lessons, 00–20, Chinese, `lang="zh-CN"`).
Master table (slugs, h1s, parts, **verbatim batons**, siblings, health flags): `tools/bio_qa/lessons.json` — the single source of truth for chrome and seams.
Facts (the **ONLY** permitted source, see §0): `tools/bio_qa/facts/FACTS_foundations.md` (课 00–03) · `FACTS_genes.md` (04–08) · `FACTS_selection.md` (09–10) · `FACTS_history_of_life.md` (11–13) · `FACTS_interactions.md` (14–17) · `FACTS_humans_finale.md` (18–20). Each file is sectioned by lesson; read your lesson's section, plus any section your spec points to.
Exemplars (read before writing): `00_orientation.html` (导览 mode) and `09_natural_selection.html` (model-simulation mode). Copy their house style exactly.
**When this BIBLE and a FACTS file disagree, FACTS wins.** The BIBLE's paraphrase of a fact is a pointer to where to look, never a source.
Verifier: `node tools/bio_qa/verify.js all_lessons/biology/lessons/NN_slug.html` (from the repo root). KPI probe: `node tools/cooking_qa/kpi.js FILE click:ID set:ID=V …`. Layout probe: `node tools/cooking_qa/layout.js FILE 320 [actions]` and `… 700`.
Numeric spec checks (already run; §5 records what they showed): `tools/bio_qa/proto/spec_check1.js` (00–07), `spec_check2.js` (08–14), `spec_check3.js` (15–20).

Sibling series (cite, never re-teach) — exact titles in §7.

---

## §0 Red lines (read twice)

1. **Facts come only from the FACTS files.** Every number, date, name, study (author, year, venue), quotation in prose must be a `[V]` item, or a `[~]` item phrased the way its 「建议教学措辞」 says. Anything under "COULD NOT VERIFY" is **banned**. If you need a fact that is not there, write around it qualitatively — do not look it up and do not use memory. Biology numbers are usually orders of magnitude: keep the 「约」 and the organism/condition the FACTS line gives.
2. **Settled science is stated plainly.** Evolution happened; all living things share common ancestry; the Earth is about 4.5 billion years old (FACTS 00); vaccines work. Say so without hedging and without false balance. **Never mock anyone's faith**: describe what the evidence shows (实然), not what anyone should believe (应然). The Dobzhansky line in FACTS 00 is a model of tone. No "creationists say … but" set-pieces.
3. **Human variation: no ranking of groups, ever.** Heritability is a population statistic (a ratio of variances in one population and one range of environments), **not** a per-person share and **not** "genetic destiny"; within-group heritability says nothing about between-group differences (lesson 08). Genetic diversity (lessons 10, 19) is a property of neutral markers, not of ability or worth; do not attach any trait to any population. Race as a social category is owned by 《人类学》第 12 课 — cite it, do not re-teach it.
4. **Not medical advice.** Lessons 16 and 17 (flagged `health` in lessons.json; verify checks it) say 「这门课讲生命的逻辑，不是医疗建议」 in 模型的边界; any lesson that touches treatment, diet or drugs (08 PKU, 03 metabolism, 06 mutation and cancer, 13 cancer) says it in one clause. Epidemic, disease and drug-resistance numbers only from FACTS, **with the year and the institution** (「WHO 估计，2023 年……」).
5. **Math is allowed without a FACTS entry** when you derive it on the page: exponential growth, odds and the sweep time t = ln[(p₁/(1−p₁))/(p₀/(1−p₀))]/ln(1+s), Hardy–Weinberg, variance ratios, Kimura's fixation formula as a stated result, Jukes–Cantor, 1 − 1/R₀, the final-size equation, surface/volume, diffusion time L²/2D, q<sup>L</sup>. Empirical magnitudes (error rates, cell sizes, R₀ values, conduction speeds, mutation counts, efficiencies) are NOT laws → FACTS.
6. **Widget numbers are model outputs, not facts.** Every widget is a deterministic toy; prose that quotes a widget number says it is the model's (示意) and must equal what the widget prints (kpi.js). Never put a toy number next to a real measurement as if both were data.
7. **Models are maps.** Every lesson has ONE `<div class="callout warn"><div class="label">模型的边界</div>…</div>` saying what the model assumes away and where real biology bites.
8. **Pronoun-neutral:** never 他/她/他们/她们 for a person (「其他」「他人」 are fine; verify errors). Use names (达尔文、孟德尔), roles (「研究者」「育种者」「病人」), 「对方」, or restructure. For organisms use 它/它们 freely.
9. **Teleology discipline.** Biology tempts purpose-talk. Say 「被选择保留下来的」, not 「为了……而进化」; when a shortcut like 「细胞想要」 is used for flow, put it in quotes once and say it is shorthand (lesson 00 sets this up). Never write that evolution "aims" at anything, that organisms are "more/less evolved", or that humans are the goal.
10. **No LaTeX.** Math in Unicode with `<span class="math">` / `<p class="ascii">`; sub/superscripts via `<sub>/<sup>`.
11. **Second person, plain Chinese, short sentences.** First use of a term gives Chinese + English: 「自然选择（natural selection）」「漂变（genetic drift）」. Concrete case first, abstraction second.
12. **Linear thinking is the point:** every section is forced by the previous one; the lesson answers its incoming baton and ends by raising its outgoing baton (§2 seam rule).
13. **One counter-intuitive result per lesson** (the 「反直觉」): said early (in 本课路线 or §一), reproduced by the widget, confirmed in the 「你会看到」 paragraph. Planned set (§5 has each one's numbers): 00 一点一点地筛，几十代就做到随机拼凑一辈子做不到的事 · 01 看上去纹丝不动的稳态，恰恰是流得最快的地方 · 02 细胞长大一倍，每份体积分到的表面就少一半 · 03 糖多的时候，「浪费」的发酵反而赢 · 04 大约四分之一的单字母替换什么也不改变，多插一个字母却能毁掉后面的全部 · 05 一个短暂的信号，能让细胞永远记住 · 06 抗性突变出现在接触药物之前 · 07 不需要新突变，颗粒式遗传就能把差异原样保住 · 08 遗传力 80% 的性状，照样能被环境大幅改变；环境越平等，遗传力越高 · 09 每代只多 1% 的优势，任何一代都看不出来，约九百代就能横扫 · 10 一个有利的新突变，多半会被运气抹掉 · 11 差异不会无限增大，数差异会低估年代 · 12 每个字母错 1%，复制者最多只能维持两三百个字母 · 13 每一代都从一个细胞重新开始，正是合作得以稳定的原因 · 14 猛兽稀少，是能量的算术，不是因为它们被吃 · 15 有性生殖只传一半自己，却能在寄生者凶猛时打败克隆 · 16 免疫系统不设计抗体，它先随机造、再挑 · 17 不必人人免疫；而一场放任的流行，最后会冲过群体免疫线 · 18 靠扩散把信号传一米要十几年；裹上髓鞘的细轴突比粗几十倍的裸轴突更快 · 19 离起源越远的人群，遗传多样性越是起源地的一个子集 · 20 同一笔选择的算术，在细菌里是两周，在人类里是两万多年.
14. The engine wording is fixed (§1); echo it in every 回到主线, through the four questions.

---

## §1 Engine and throughlines

**Engine (state it in 00 and the finale; echo in every 回到主线) — use verbatim:**
> 会复制自己的东西，复制时总会出一点小错；它们又要争抢有限的物质与能量，于是有的副本留下得多，有的留下得少。只要复制、变异、选择这三件事同时成立，「设计感」就会一点一点自己积累起来，不需要设计师。而这一切都跑在一股远离平衡的能量流上：能量流一停，复制就停，生命就退回成一堆化学品。所以读任何一个生物学现象，都可以问四个问题：什么在复制？差异从哪来？谁留下得更多、为什么——是优势，还是运气？能量从哪来？

**The four questions** (every 回到主线 names the one(s) the lesson sharpened):
① **什么在复制（复制者）** — 分子、细胞、身体、基因、病原体、抗体克隆 (04, 06, 12, 13, 16, 17).
② **差异从哪来（变异）** — 突变、重组、有性生殖、遗传的颗粒性 (06, 07, 08, 15, 16).
③ **谁留下得更多、为什么：优势还是运气（选择与漂变）** — (00, 09, 10, 11, 13, 15, 17, 19).
④ **能量从哪来（能量流）** — 远离平衡、细胞尺寸、ATP、食物链、神经的能耗 (01, 02, 03, 14, 18).

**Throughlines:** (a) *the engine* (00 → 09 → 10 → 12 → 16 → 20); (b) *energy flow and scale* (01 → 02 → 03 → 13 → 14 → 18); (c) *the instructions* (04 → 05 → 06 → 07 → 08 → 12); (d) *with others* (14 → 15 → 16 → 17); (e) *time* (one sweep formula, read at four generation times: 09 → 16 → 17 → 20).

**The six questions for reading biology news (finale 20):** 什么在复制？差异从哪来？谁在筛、凭什么筛？运气占多大（群体多大）？能量从哪来？要多少代——一代多长？

---

## §2 The chain

| # | slug | h1 | job (one line) | widget |
|---|---|---|---|---|
| 00 | 00_orientation | 导览：为什么生物看起来像被设计过 | 佩利的表；单步随机 vs 累积选择；引擎与四问；全系列地图 | 一步到位 vs 一点一点 (lead exemplar) |
| 01 | 01_far_from_equilibrium | 活着：一种必须不停花能量才能维持的状态 | 平衡＝死；稳态靠流量；维持距离要付持续的功率 | 水龙头与漏洞 |
| 02 | 02_cells | 细胞：为什么生命被装进又小又多的口袋 | 膜把网络围起来；S/V 与扩散时间限制尺寸；分裂而不是膨胀 | 细胞的尺寸账 |
| 03 | 03_metabolism | 代谢：细胞怎么把阳光和糖换成能花的零钱 | ATP 零钱与耦合；呼吸 vs 发酵；光合作用是源头；速率–产量 | 快还是省 |
| 04 | 04_central_dogma | 中心法则：一份四个字母写的说明书，怎么被读成蛋白质 | 转录、翻译、三联密码；冗余；移码；基因组的规模 | 密码子读码器 |
| 05 | 05_gene_regulation | 基因调控：同一份说明书，为什么造出不同的细胞 | 开关；乳糖操纵子；正反馈与双稳态；细胞命运的记忆 | 一个开关的记忆 |
| 06 | 06_mutation | 突变：抄写必然出错，而且错得不看需要 | 错误率与校对；Luria–Delbrück；突变的效应分布 | 波动测验 |
| 07 | 07_inheritance | 遗传：孩子为什么像父母，差异又为什么不会被冲淡 | 融合遗传的困境；孟德尔；二倍体；哈代–温伯格 | 融合 vs 颗粒 |
| 08 | 08_heritability | 遗传力：「多少由基因决定」是一个问错了的问题 | 连续性状；方差分解；三个陷阱；PKU | 遗传力的三个陷阱 |
| 09 | 09_natural_selection | 自然选择：指数增长撞上有限资源 | 马尔萨斯 + 变异；s 的复利；扫荡时间；R = h²S；实测 | 1% 的优势要多久 (lead exemplar) |
| 10 | 10_drift | 漂变：小群体里，运气比优势更大 | 赖特–费希尔；固定概率；中性理论；瓶颈 | 运气 vs 优势 |
| 11 | 11_tree_of_life | 物种与生命之树：从差异里读出没人见过的历史 | 物种与隔离；分子钟；建树；饱和与校正；三域 | 从差异里读出树 |
| 12 | 12_origin_of_life | 生命的起源：第一个会复制的东西从哪来 | LUCA；RNA 世界；误差阈值与 Eigen 悖论；膜 | Eigen 的门槛 |
| 13 | 13_multicellularity | 多细胞：细胞为什么愿意放弃自己繁殖 | 内共生；多次起源；作弊者；单细胞瓶颈；生殖系；癌 | 一个细胞的瓶颈 |
| 14 | 14_ecology_energy | 生态：能量一级一级往上流，每一级都漏掉大半 | 营养级；传递效率；生物量分布；猛兽稀少 | 能量金字塔 |
| 15 | 15_sex_red_queen | 性与红皇后：为什么要花双倍代价去找另一半 | 两倍代价；寄生者追踪常见型；红皇后实验 | 克隆能不能赢 |
| 16 | 16_immunity | 免疫：在你身体里跑的一场演化 | 克隆选择；V(D)J；高频突变与亲和力成熟；记忆；自我耐受 | 抗体的进化 |
| 17 | 17_epidemics | 传染病：一个数决定流行还是熄灭 | R₀；SIR；群体免疫阈值；过冲；耐药是选择 | R₀ 与群体免疫 |
| 18 | 18_nerves | 神经：会动的身体为什么需要快信号 | 扩散太慢；轴突；巨轴突 vs 髓鞘；交给心理学 | 信号要多快 |
| 19 | 19_human_evolution | 人类的演化：一个年轻的物种，一张很浅的家谱 | 分子钟定年；走出非洲；连续创始者效应；混血；多样性 | 一次次出走 |
| 20 | 20_finale | 收官：一台引擎，四种时钟，读懂任何一条生物学新闻 | 回望；四种时钟；引擎解释不了什么；六问 | 四种时钟 |

Parts (kicker text, exact): 00–03 `第一部分 · 活着是什么：一股能量流，一层膜` · 04–08 `第二部分 · 说明书：怎么写、怎么读、怎么抄、怎么传` · 09–10 `第三部分 · 筛子：选择与运气` · 11–13 `第四部分 · 一棵树：生命的历史` · 14–17 `第五部分 · 与他者共处：吃、被吃、被寄生` · 18–19 `第六部分 · 走向心智与人类` · 20 `第七部分 · 收官`.

**Seam rule:** the `.chain` left cell of lesson N = `batons["(N-1)-N"]` verbatim (00 uses `in00`); the right cell = `batons["N-(N+1)"]` + ` → NN+1` verbatim (20 uses `out20`, no arrow); the 下一步 callout **starts** with that same baton verbatim and then names `第 NN 课《h1》`. The subtitle retells the incoming question in narrative form ("上一课我们发现……"). verify.js enforces all of this — never paraphrase a baton.

---

## §3 House skeleton

```html
<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>NN · {h1} | 生命的逻辑</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<header class="topnav"><div class="inner"><a class="crumb-link" href="../../index.html">all_lessons</a><span class="crumb">/</span><a class="crumb-link" href="index.html">生命的逻辑</a><span class="crumb">/</span><span class="crumb">NN</span><span class="step-pill">第 {N+1} 课 / 共 21 课</span></div></header>

<main>

<p class="kicker">{part, exact}</p>
<h1>{h1, exact}</h1>
<p class="subtitle">{上一课我们发现…… retell the incoming question; state this lesson's job as a question}</p>

<div class="chain">
  <span><b>被什么逼出</b>{baton in, verbatim}</span>
  <span class="this"><b>本课</b>{2–3 sentences: the new idea this lesson adds}</span>
  <span><b>逼出下一课</b>{baton out, verbatim} → {NN+1}</span>
</div>

<div class="callout source-note"><div class="label">出处小注</div>{one or two anchors from FACTS (a study with year and venue, a person, a date); say that the widget's numbers are 示意}</div>

<div class="callout"><div class="label">本课路线</div>(1) … (2) … (n)。<strong>反直觉的是：……</strong></div>

<h2>一、…</h2>  … 5–8 numbered sections, one 「X、动手：{widget name}」 with an intro paragraph before and a "你会看到" paragraph after …

<div class="callout warn"><div class="label">模型的边界</div>…</div>
<div class="callout"><div class="label">回到主线</div>{tie back to the engine through the four questions}</div>

<h2>常见误解</h2>
<ul class="prompt-list">
<li>误解：… <em>（澄清：…）</em></li>   ← 4–6 items
</ul>

<div class="callout takeaway"><div class="label">一句话带走</div>…</div>

<section class="self-check"><h2>自测</h2>
<details><summary>{question}</summary><p>{answer: the reasoning in 1–3 sentences; every number computed by script}</p></details>
<details><summary>…</summary><p>…</p></details>
</section>

<div class="callout"><div class="label">下一步</div>{baton out verbatim} → 第 NN 课《{next h1}》会……</div>

<footer class="lesson-nav"><a href="{prev file}"><span class="dir">上一课</span><span class="ttl">{NN-1} · {prev h1}</span></a><a class="next" href="{next file}"><span class="dir">下一课</span><span class="ttl">{NN+1} · {next h1}</span></a></footer>
</main>
<script>
/* 部件逻辑：{what it models, the formula, which constants are 示意 and which come from FACTS}。纯原生 JS + canvas 2D，所有 id 带 wNN- 前缀；不用随机数（需要时用种子 LCG）。 */
(function(){ … })();
</script>
<!-- reviewed:v1 -->
</body>
</html>
```

- 00's prev link: `<a href="index.html"><span class="dir">上一课</span><span class="ttl">← 课程总览</span></a>`. 20's next link: `<a class="next" href="index.html"><span class="dir">下一课</span><span class="ttl">回到课程总览 →</span></a>`; 20 has no 下一步 callout, and its 自测 sits right before the footer.
- **自测 (self-check)** — exactly one `<section class="self-check">`, opening with `<h2>自测</h2>`, holding 2–3 `<details><summary>question</summary><p>answer</p></details>`, placed **after 一句话带走 and right before 下一步** (before the footer in 20). Questions make the reader *use* the lesson: compute a number, predict what changes when one knob moves, apply the idea to a case the lesson did not use, or explain why in one or two sentences. **At least one predict-or-apply question. Never a recall question** (「本课说的 X 是什么」), never a trick, never a fact the lesson did not teach. Answers: the reasoning in 1–3 sentences, may point back (「见第三节」), add no new facts, and **every number in them is computed by a script you ran** (put it in `proto/wNN.js`). 00 and 20: two questions that tie the engine together. verify.js checks count, placement and form.
- Callouts: `.callout`, `.callout warn`, `.callout ok`, `.callout takeaway`, `.callout source-note`; also `.mini-flow`, `.trade-table`, `.prompt-list`, `.position-grid`, `.lesson-flow`, `p.ascii`, `span.math`.
- **Every `<div class="callout…">` closes with `</div>`, never `</p>`.** Run verify after every edit.
- Size 22–45 KB. Cross-refs inside the series: `第 NN 课《exact h1》` or bare `第 NN 课` (FILE numbers 00–20; the step pill shows N+1, prose never does). Sibling refs: `<a href="../../<track>/lessons/<file>">《Track》第 NN 课《exact h1》</a>` with the title from §7 — always with the series-name prefix, or verify reads it as an in-series reference.
- Prefer real, FACTS-backed cases (named studies with year and venue, organisms, dates) to invented ones; invented illustrative organisms are fine and need no FACTS (「一种虚构的甲虫」), but say they are invented.

## §4 Widget conventions

One `.widget` with `.title`, `.hint`, `.controls`, `.kpi-grid` of 3–5 `.kpi`, one `<canvas id="wNN-canvas" class="dist-canvas">`, optional `#wNN-note`; all ids `wNN-`; vanilla JS IIFE, `var`, no `Math.random`/`Date` (seeded LCG: `s = (Math.imul(s,1664525)+1013904223)>>>0`), DPR-aware `resize()` + `hFor(w)` stacked layout below 560 px; light canvas `#f8fafc`, slate text; 11 px labels (10 px when narrow). **No rotated canvas text** (put the y-axis label horizontally at the top-left). All text inside the canvas at 320 px.

**Colour convention for biology (use consistently):** the focal replicator / the variant being followed / the mutant = teal `#0f766e`; the resident or competitor type / the host = amber `#d97706`; energy, sunlight, food, resources = leaf green `#65a30d`; loss, death, errors, pathogens, cheaters = red `#dc2626`; chance, drift, randomness = violet `#7c3aed`; a second series = cyan `#0891b2`; neutral/axes = slate `#475569`; thresholds and theory curves = dashed slate.

**The widget must COMPUTE** (formula, iteration, seeded simulation) — not animate a picture. Prototype in node first (`tools/bio_qa/proto/wNN.js`) and *re-derive the spec's formulas yourself*: **if the spec's model is wrong or degenerate, fix it and say what you changed in your final reply — the model must be right, not literal.** KPI text never NaN/undefined/Infinity; Chinese labels with units (代, 年, %, µm, 个). Every control must change something visible (no dead sliders). 2–4 preset buttons that jump to the lesson's key cases and highlight when active (`className = 'primary'`; dragging a slider clears it). Seeded simulations show the seed and give a 「换一批运气」 button that changes it, so readers see the spread, not one lucky run. 单位是「示意单位」 unless the FACTS file gives the real one.

## §5 Per-lesson specs

(Writers: the Content bullets are a forced sequence — keep the order; the Widget block gives the model. Anything marked 【FACTS】 must come from the named FACTS section; if the item is missing or under COULD NOT VERIFY, write qualitatively. "已核" numbers were produced by `proto/spec_check*.js` and are the model's, labelled 示意 in prose.)

### §5.0 Overrides from research (READ BEFORE YOUR SPEC — these beat anything written below)

The specs were written before the research came back. Where a spec names a source that FACTS could not verify, **FACTS wins**: drop the name/number or write qualitatively. Known cases (check your FACTS file's COULD NOT VERIFY list and the 「架构师补核」 section at its end for the full picture):

- **01**: no 80–100 W; no 2000 kcal; NASA definition not credited to Joyce. Resting metabolism: use the FACTS figure (about 73 W from BMR ~1,500 kcal/day, page-derived).
- **02**: no glucose diffusion coefficient as a sourced number (D = 10⁻⁹ m²/s is the model's 示意 value); no "10–100 µm" range; Thiomargarita 0.75 mm is Volland 2022.
- **03**: glucose ΔG is −2880 kJ/mol (not −2870); ~30 ATP per glucose per FACTS; no single crop photosynthetic efficiency.
- **04**: sickle cell at protein level only (Glu→Val); no 1966; no ribosome speed.
- **05**: no cell-type count; no Hox/1995 Nobel; no ENCODE; Waddington landscape only as the lesson's own metaphor, uncredited.
- **06**: no step-wise 10⁻⁴/10⁻⁷ fidelity chain (only the two totals FACTS gives); per-child new mutations = 「几十个」 (page-derived from 1.2×10⁻⁸).
- **07**: no Fisher 1918; no 2.98:1.
- **08**: no 0.8 for height; no Tucker-Drob name (「一项 2016 年的荟萃分析」); seeds = the lesson's own thought experiment, not quoted from Lewontin.
- **09**: (exemplar) no death count/mm for the 1977 finches; breeder's equation not credited to Lush.
- **10**: 2s not credited to Haldane; Buri = 「一百多瓶、每瓶 16 只、19 代」; no human Nₑ; no cheetah; elephant seals 「几十只」.
- **11**: Mayr 1942 definition and Jukes–Cantor 1969 now verified (架构师补核); **Dobzhansky–Muller: mechanism only, no names**; no "120–200 万 described species"; no 1.23%.
- **12**: no error-threshold formula as sourced (derive L_max ≈ ln σ/μ on the page as the model's); Lost City 2001 paper, not "2000 发现".
- **13**: no 538.8 Ma; no snowflake-yeast day counts.
- **14**: only 「大约一成」 (no 5–20% range); **no Colinvaux**; Kleiber 1932 and 3/4 verified, *with* the caveat that the exponent is debated; Lotka–Volterra as a model, no years; **no lynx–hare cycle** → the bridge to 15 must use something else (e.g. the model itself, 示意).
- **15**: two-fold cost credited to Maynard Smith **without a year or book**; **no Lively 1987** → use Jokela, Dybdahl & Lively 2009 (clones became more infected over time); Hamilton 1980 title only; no Muller-ratchet year; no bdelloid duration.
- **16**: no B-cell repertoire size; no 10⁻³ hypermutation rate (so no "how many times the germline rate" division); no thymic deletion percentage; smallpox 「WHO 1980 年 5 月认证」 only, no 8 May / WHA, no "唯一被根除的".
- **17**: Kermack & McKendrick 1927 and Snow 1854 verified (架构师补核; no journal name; say the epidemic may already have been declining); measles: WHO 2025 deaths ~72,000 and MCV1 84% (dated, 「2026 年 11 月更新」); **no case count, no 95% target**; no wider-range numbers from Guerra 2017; no Fleming 1945; **no myxoma virus** (virulence evolution only in general words, or drop it).
- **18**: **no Hursh**, no "v = 6d" as a sourced law: the widget's linear (myelinated) and √d (unmyelinated) scalings are 「本课的模型假设」, calibrated from FACTS (Aα 13–20 µm at 80–120 m/s → ≈6 m/s per µm; squid 0.5 mm at ~25 m/s → k ≈ 1.12, consistent with C fibres 0.5–2 m/s); saltatory conduction Tasaki 1939 / Huxley & Stämpfli 1949 verified; no Placozoa claim; no "myelin arose in jawed vertebrates".
- **19**: no Pääbo Nobel year; no "lower diversity than chimps" number; no Ramachandran statistic; Ramachandran 2005 verified only for *genetic distance rising linearly with geographic distance*; 「离非洲越远、人群内多样性越低」 only as 「连续创始者效应预言……」 (the widget shows the prediction, 示意).
- **20**: no Gould & Vrba exaptation; Dobzhansky 1973 comes from FACTS_foundations (lesson 00 section) — allowed.

### 00 导览：为什么生物看起来像被设计过 — (lead-written exemplar)

### 01 活着：一种必须不停花能量才能维持的状态
- Content: (1) baton: 石头和细菌都是原子，活着的多了什么？Pick up 《物质为什么会变》第 14 课的收官句（生命是远离平衡、靠持续输入能量维持的反应网络）——**cite, do not re-teach** macromolecules, base pairing or ΔG; this lesson makes "far from equilibrium" precise and quantitative. (2) 平衡（equilibrium）是什么：化学第 10 课的动态平衡，正逆一样快、净变化为零、自由能最低；一杯放凉的汤。**平衡 = 什么也不会再发生 = 死。** (3) 稳态（steady state）不是平衡：进得来、出得去、里面的量不变——浴缸开着水龙头又拔了塞子；活细胞是这种稳态。Schrödinger 1944《What Is Life?》「负熵」【FACTS 01】; Prigogine 1977 诺贝尔奖与耗散结构【FACTS 01】——但火焰、漩涡也是耗散结构：远离平衡是生命的必要条件，不是充分条件（复制是另一半，00 的引擎；留给 04、12）。(4) 动手：widget。(5) 距离要付钱：细胞里 ATP 与 ADP·Pi 的比例被维持在离平衡很远的地方【FACTS 01/03：ΔG°′ 与细胞内 ΔG 的数字】；距离 ln(Q/K) 用 RT 计量，页上可算（RT ≈ 2.58 kJ/mol @37°C → ΔG −50 对应偏离平衡约 10<sup>3</sup> 倍、−57 约 3×10<sup>4</sup> 倍；**只在 FACTS 给出细胞内 ΔG 时写这两个数**）；人的静息功率【FACTS 01】；每天周转的 ATP 质量【FACTS 01：按口径】。(6) 停电会怎样：缺氧几分钟内的后果只写 FACTS 有的；一般性地说：泵一停，系统按自己的时间常数滑回平衡。NASA 工作定义（Joyce 1994）【FACTS 01】作为 bridge：「能自我维持、能进行达尔文式演化的化学系统」——自我维持讲完了，可网络要被围起来。(7) Dedup: 熵与自由能 → 《物质为什么会变》第 08 课；热力学两定律与能量品质 → 《能源的逻辑》第 01 课；时间之箭 → 《宇宙简史》第 14 课。
- Widget 「水龙头与漏洞」: 两态 A ⇌ B，平衡常数 K=1（自发正逆速率都是 k）。一台「泵」以速率 P·A 把 A 推成 B（消耗能量）。**dB/dt = P·A + k·A − k·B，A = 1 − B**（总量归一）。稳态：**B/A = 1 + P/k**；离平衡的距离 **ln(Q/K) = ln(1 + P/k)**（以 RT 为单位）；漏回的净流量 = k(B − A) = P·A*；**维持功率 = 净流量 × ln(Q/K)**（RT/时间，示意）；断电后 B 以时间常数 1/(2k) 回到 0.5（半衰期 ln2/(2k)）。控件：泵的力度 P（0–1000，对数）、「膜有多漏」k（0.1–10，对数）、按钮「断电」（P 归零并画出回落曲线）、「重新通电」。画：上半，B/A 随时间的曲线（通电→稳态→断电→回到 1），虚线标「平衡 Q/K=1」；下半，维持功率随 ln(Q/K) 的曲线和当前点。KPI：Q/K、离平衡 ln(Q/K)（RT）、每单位时间漏回去又被泵回来的比例（净流量）、维持功率、断电后的半衰期。Presets：「活细胞（P=99, k=1）」「漏得更快（k=3）」「断电」「刚刚离开平衡（P=1）」。**已核：k=1 时 P=1/9/99/999 → Q/K=2/10/100/1000，ln=0.69/2.30/4.61/6.91 RT，维持功率 0.23/1.88/4.51/6.89；k=3,P=9 → Q/K=4、功率 2.50；k=0.3,P=9 → Q/K=31、功率 0.97；半衰期只看 k：k=1 → 0.347。** **反直觉：看上去纹丝不动的稳态（Q/K=100）里，每单位时间有约 98% 的分子在被漏回去又被泵回来；离平衡越远，单是站着不动就要付越多的功率——而一断电，它在几个半衰期内就回到「平衡＝死」。**

### 02 细胞：为什么生命被装进又小又多的口袋
- Content: (1) baton: 网络会散，要围起来。膜的自组装 → 《物质为什么会变》第 14 课第四步已讲，cite only. 围起来的好处：产物留在身边、不被邻居白拿（为 13 课的「合作与作弊」埋线）、内外能维持差别（01 课的距离）。(2) 细胞学说：Hooke 1665、Schleiden 1838、Schwann 1839、Virchow 1855 "omnis cellula e cellula"【FACTS 02】——所有细胞来自细胞（00 课「复制」的细胞版本）。(3) 尺寸的事实：细菌 ~µm、真核细胞 10–100 µm、巨型细菌 Thiomargarita【FACTS 02：两种的尺寸与年份】、人体细胞数【FACTS 02】。为什么大多这么小？(4) 两条几何：表面积 ∝ r²、体积 ∝ r³ → S/V = 3/r；扩散到中心的时间 t ≈ r²/(6D)，D 取小分子在水中的量级【FACTS 02】。(5) 动手。(6) 例外怎么做到：巨型细菌靠大液泡把活的部分压成薄层、或拉成长条（S/V 只看最细的那一维）【FACTS 02：只写 FACTS 给出的机制】；神经元很长但很细（18 课回扣）。(7) 长大的办法是分裂：一个变八个（半径减半），总表面积翻倍。Bridge → 03：表面吸进来的糖和氧，怎么变成能花的东西。(8) Dedup: 膜的分子与自组装 → 化学 14；扩散的数学不另起推导，给结论 t ∝ r² 并说明它从随机游走来（cite 《数学的逻辑》第 10b 课《运气有多大：方差、样本量与泊松》 for variance ∝ steps, once）。
- Widget 「细胞的尺寸账」: 半径 r（0.5–5000 µm，对数），形状（球 / 长条：半径固定 0.5 µm 的圆柱 / 薄片：厚 1 µm），代谢需求倍数（0.5–4，决定 r<sub>max</sub>：供给/需求 = r<sub>max</sub>/r，基线 r<sub>max</sub> = 20 µm，示意）。D = 1000 µm²/s（= 10<sup>−9</sup> m²/s，FACTS 02 核的量级；若 FACTS 数字不同，用 FACTS 的）。公式：球 S/V = 3/r；长条 S/V ≈ 2/a（a=0.5 → 4 /µm，与长度无关）；薄片 S/V ≈ 2/厚度；扩散时间 t = (最短半尺寸)²/(6D)；供给/需求 = (S/V)/(S/V at r<sub>max</sub> sphere)。画：左，S/V 随 r 的对数曲线与当前点，标出「细菌」「人体细胞」「巨型细菌」的 r（FACTS 有才标）；右，一个球被切成 8 个半径一半的小球的示意与总表面积对比（计算出的数字）。KPI：S/V（每 µm）、扩散到中心的时间、供给/需求（<1 标红：「饿」）、切成 8 份后的总表面积倍数。Presets：「细菌 r=1 µm」「人体细胞 r=10 µm」「巨型细菌 r=375 µm」「拉成长条」。**已核（D=1000 µm²/s）：r=1 → S/V 3.0、0.17 ms；r=10 → 0.30、16.7 ms；r=20 → 0.15、66.7 ms；r=375 → 0.008、23.4 s；r=5000 → 0.0006、69 min；长条 a=0.5 → 4 /µm 不随长度变；切 8 份 → 表面积 ×2。** **反直觉：半径翻倍，每份体积分到的表面就少一半；所以生命想长大，选的是「分裂成更多小口袋」，而不是「把一个口袋吹大」。**

### 03 代谢：细胞怎么把阳光和糖换成能花的零钱
- Content: (1) baton: 能量要拆成零钱。一把火烧掉葡萄糖（化学 14 自测已比较过蜡烛与酶，cite）vs 拆成几十个小台阶。(2) ATP 是零钱：ATP 水解的 ΔG°′ 与细胞内实际值【FACTS 03】；耦合：一个 ΔG>0 的反应 + 一个 ATP 水解，总 ΔG<0 就能走（页上加法，化学 08 的 ΔG 可加性 cite）。(3) 零钱从哪来：葡萄糖完全氧化的 ΔG【FACTS 03】→ 有氧呼吸约 30–32 ATP、发酵 2 ATP【FACTS 03：按 FACTS 的数字和口径】；页上算：32 × 50 / 2870 ≈ 56%（只在 FACTS 给出这几个数时算；写成「约一半多」）。Mitchell 化学渗透、ATP 合酶【FACTS 03：只写核到的】。(4) 糖从哪来：光合作用把阳光变成糖；效率上限与实际【FACTS 03】——生命的能量流起点是太阳（《能源的逻辑》第 02 课讲有机经济与土地的天花板，cite，不重讲）。(5) 动手：快还是省。(6) 真实的例子：酵母在高糖下即使有氧也发酵（Crabtree 效应）【FACTS 03】；Pfeiffer, Schuster & Bonhoeffer 2001 的速率–产量权衡【FACTS 03：按 FACTS 措辞】；酒与面包 → 《酒的逻辑》第 01 课（cite，不重讲酵母化学）；运动时的供能 → 《训练的逻辑》第 07 课。(7) boundary + bridge → 04：每一步都要一种酶，酶是蛋白质——谁规定它的样子？
- Widget 「快还是省」: 两种「细胞」抢糖：呼吸者 R（每个葡萄糖 Y<sub>R</sub>=32 ATP，最大摄取速率 V<sub>R</sub>=1）和发酵者 F（Y<sub>F</sub>=2，V<sub>F</sub>=r·V<sub>R</sub>，r 滑块 1–40）。摄取 u<sub>i</sub>=V<sub>i</sub>·S/(K<sub>s</sub>+S)，K<sub>s</sub>=1；生长 dN<sub>i</sub>/dt = c·Y<sub>i</sub>·u<sub>i</sub>·N<sub>i</sub>，c=0.01；糖 dS/dt = −Σu<sub>i</sub>N<sub>i</sub>；起始各 0.5、S<sub>0</sub>=100（滑块 10–1000）。两种布局（切换）：**「共享一锅」**（同一个糖池）与**「各自一块地」**（每个谱系有自己的 S<sub>0</sub>/2）。欧拉积分 dt=0.002，直到糖用完（若太慢，可改成解析判断：每细胞 ATP 速率 ∝ Y·V，谁大谁的份额涨；产物总量 ∝ Y）。画：上，两种群随时间的曲线和糖的余量；下，最终份额与「这锅糖一共变成了多少细胞」的条形，对照「全是呼吸者」时的 32。KPI：发酵者最终份额、这锅糖变成的生物量、对照（全是呼吸者）、每细胞 ATP 速率比 2r : 32。Presets：「发酵慢（r=8）」「发酵快、共享一锅（r=24）」「发酵快、各自一块地（r=24）」「刚好打平（r=16）」。**已核：共享一锅 r=8 → F 份额 19.8%、生物量 9.19；r=16 → 50.0%、3.76；r=24 → 62.9%、2.88；r=40 → 72.3%、2.42；各自一块地 r=24 或 40 → F 份额 8.3%、生物量 17.0（全呼吸者参照 32）。** **反直觉：在共享的糖池里，「浪费」的发酵者只要每个细胞的 ATP 速率更高（r>16）就会赢，哪怕整锅糖最后养活的细胞少得多；各自一块地时，省的一方赢——比的是速度还是效率，取决于资源是不是公共的。**（这条也为 13 课「合作与作弊」埋线。）

### 04 中心法则：一份四个字母写的说明书，怎么被读成蛋白质
- Content: (1) baton: 谁规定蛋白质的样子。DNA 双螺旋与碱基配对、半保留复制 → 《物质为什么会变》第 14 课，**一句回扣，不重讲**。(2) 中心法则：DNA → RNA → 蛋白质（Crick 1958）【FACTS 04】；转录与翻译用一个具体的短序列演示。(3) 为什么是三个字母一组：4 种字母、20 种氨基酸——两个一组只有 16 种，不够；三个一组 64 种，够还有余（页上算）。Nirenberg & Matthaei 1961 poly-U【FACTS 04】；64 = 61 + 3 终止，AUG 起始【FACTS 04】；遗传密码几乎通用（变体只写 FACTS 有的）——这是 11、12 课「共同祖先」的第一条证据，点到为止。(4) 动手：读码器。(5) 一个字母的分量：镰状细胞贫血——血红蛋白 β 链上一个氨基酸由谷氨酸变成缬氨酸【FACTS 04：**只核到蛋白层面 Glu→Val；DNA 层面 GAG→GTG 在 COULD NOT VERIFY，不写**】；不展开疾病细节，不是医疗建议。(6) 说明书有多长：人类基因组大小与蛋白编码基因数、编码序列所占比例【FACTS 04：T2T 数字与年份】——大部分不是「做蛋白质的字」，那剩下的在干什么？一部分是开关（bridge → 05）。(7) boundary：真实翻译有剪接、修饰、折叠（化学 14）。Dedup: 蛋白质折叠、肽键 → 化学 14。
- Widget 「密码子读码器」: 一段 42 个字母的 DNA（编码链）。**FACTS 没有核到 HBB 的 DNA 序列，所以用一段虚构序列并标「示意」**（可以让它的第 7 个密码子是 GAG，作为「谷氨酸被一个字母换成缬氨酸」的**虚构演示**，但不要说这是人的 β-珠蛋白序列）。显示：DNA → mRNA（T→U）→ 三联分组 → 氨基酸（中文名或单字母，配一张小图例）；在某一位点做 替换（选 A/C/G/T）/ 插入 / 删除（位置滑块 1–42）。标准密码表写在代码里（64 项，可在页上算出，不需 FACTS）。KPI：突变类型（同义 / 错义 / 无义 / 移码）、被改变的氨基酸个数、蛋白在第几个密码子被提前终止（若有）、**这段序列全部单字母替换中同义的比例**（全表口径也可显示）。画：两行彩色方块（原序列 vs 突变序列的氨基酸），改变的方块描红，读框用交替底色标出。Presets：「同义：第三位换一个字母」「错义：谷氨酸→缬氨酸（虚构序列上演示镰状细胞那一类改变）」「插入一个字母（移码）」「无义：提前终止」。**已核（标准密码表）：61 个有义密码子 × 9 种单字母替换 = 549：同义 134（24.4%）、错义 392（71.4%）、无义 23（4.2%）；第三位替换的同义比例 68.9%。（spec_check1 用 HBB 开头做过演示：GAG→GTG 给出 E→V，第 10 个字母后插一个 A 在第 7 位提前终止；**写课用虚构序列，数字以你的序列为准**。）** **反直觉：大约四分之一的单字母替换什么也不改变（密码冗余，多半在第三位）；而多插一个字母，后面整段都被读错，常常很快撞上终止。**

### 05 基因调控：同一份说明书，为什么造出不同的细胞
- Content: (1) baton: 同一份说明书，不同的细胞。人体细胞类型「有几百种」只能定性说——**具体数字（约 200 / 约 400）在 COULD NOT VERIFY**。(2) 证据：说明书没有被删——Gurdon 1962 核移植、Takahashi & Yamanaka 2006 iPS【FACTS 05】。所以差别在「读哪几页」。(3) 开关：Jacob & Monod 1961 乳糖操纵子【FACTS 05】——阻遏蛋白、诱导物，一个用逻辑讲清楚的开关。(4) 从开关到记忆：正反馈 + 协同性 → 双稳态；Gardner, Cantor & Collins 2000 人工双稳态开关【FACTS 05】；（Waddington 景观在 COULD NOT VERIFY：可以用「小球滚进山谷」作**课文自己的比喻**，不署名。）(5) 动手。(6) 细胞命运就是被锁住的开关组合：发育中短暂的信号留下长久的身份——详细发育留给 13（不展开胚胎学）。**Hox 与 1995 年诺奖、ENCODE 争议都在 COULD NOT VERIFY，不写。**(7) boundary + bridge → 06：开关与说明书都要在每次分裂时抄一遍。Dedup: 心理学里的发展 → 《心理学》第 16 课（行为的发展，不是细胞）。
- Widget 「一个开关的记忆」: **dx/dt = s(t) + β·x<sup>n</sup>/(K<sup>n</sup>+x<sup>n</sup>) − x**，K=0.5；s(t) 是一个持续 τ 的脉冲，强度 A。控件：A（0–1）、τ（0.1–5）、协同性 n（1–4，整数）、反馈强度 β（0.2–2）；按钮「打一针信号」。欧拉 dt=0.01，模拟 40 个时间单位。画：上，x(t) 与信号脉冲（阴影）；下，dx/dt 对 x 的曲线（零点＝稳态，实心＝稳定、空心＝不稳定）。KPI：稳态个数、当前终态（开 / 关）、把开关拨开所需的最小 A（τ 固定时二分求得）、信号撤掉后 x 的值。Presets：「有记忆（β=1, n=4, A=0.5, τ=2）」「信号太弱（A=0.2）」「信号太短（τ=0.3）」「没有协同（n=1, β=0.4）」。**已核：β=1,n=4 → 稳态 0、0.5（不稳定）、0.92；A=0.5,τ=2 → 终态 0.92（开，撤信号后保持）；A=0.2 → 回到 0；τ=0.3 → 回到 0；阈值 A≈0.38（τ=2）；n=1,β=0.4 → 只有一个稳态 0，信号在时 x≈0.59，撤掉后回到 0；β=0.8 或 0.6、n=4 → 只有 0（反馈太弱，没有记忆）；β=1.5,n=2 → 稳态 0、0.19、1.31（门槛更低）。** **反直觉：一个短暂的信号可以被细胞永远记住——前提是基因用协同的正反馈管着自己；没有协同（n=1），信号一撤就忘。**

### 06 突变：抄写必然出错，而且错得不看需要
- Content: (1) baton: 抄写能多准。错误率三层：聚合酶本身 → 校对 → 错配修复【FACTS 06：按 FACTS 的量级】；人类每代新突变数与父亲年龄效应【FACTS 06】；RNA 病毒更高【FACTS 06】（12 课的 Eigen 门槛会用到这些数）。页上算：每个字母错 10<sup>−9</sup>、一份 3×10<sup>9</sup> 个字母 → 每次分裂约 3 个错（只在 FACTS 给出量级时写）。(2) 突变有好有坏：效应分布，多数中性或有害【FACTS 06】；04 课的同义替换是「中性」的一种来源。(3) 关键的问题：突变是被需要「诱导」的，还是事先随机发生、再被挑中？拉马克式的直觉 vs 达尔文式。(4) Luria & Delbrück 1943 的巧思：如果是诱导，各培养瓶的抗性菌数应差不多（方差≈均值，泊松）；如果事先随机，早出现的突变会滚成「大奖」（方差 ≫ 均值）【FACTS 06】；方差与泊松 → 《数学的逻辑》第 10b 课（cite）。(5) 动手。(6) Lederberg 1952 影印平板：在从未接触药物的菌落里就找到了抗性菌【FACTS 06】。Cairns「适应性突变」争议只按 FACTS 的 [~] 措辞（突变率可以受压力影响，但不会「挑方向」）。(7) boundary（癌症里的体细胞突变一句带过、不是医疗建议）；bridge → 07：一个新突变只在一个个体身上。
- Widget 「波动测验」: C 个培养瓶（滑块 10–50，默认 20），每瓶从 N<sub>0</sub>=1000 个敏感菌开始长 g 代（滑块 14–22，默认 20 → 约 10<sup>9</sup>），每次分裂突变成抗性的概率 μ（对数滑块 10<sup>−9</sup>–10<sup>−7</sup>，默认 5×10<sup>−9</sup>）。**假说 A（先突变）：** 第 t 代新出现的突变数 ~ 泊松(μ·N<sub>0</sub>·2<sup>t</sup>)，抗性菌此后每代翻倍：R ← 2R + 新突变。**假说 B（后诱导）：** 每瓶抗性数 ~ 泊松(与 A 相同的均值)。种子 LCG + 泊松抽样（λ>50 用正态近似）；「换一批运气」按钮。画：两组条形图（每瓶一根），左 A 右 B，同一纵轴；标出均值线。KPI：两种假说的均值、方差/均值比（A vs B）、A 里抗性为 0 的瓶数、A 里最大的一瓶（「大奖」）。Presets：「Luria–Delbrück 的规模（g=20, μ=5×10<sup>−9</sup>）」「更多培养瓶（C=50）」「突变更常见（μ=10<sup>−7</sup>）」。**已核（种子 4242）：C=20,g=20,μ=2×10<sup>−8</sup> → A 均值 111、方差/均值 75、最大 312；B 方差/均值 0.59；μ=10<sup>−7</sup> → A 方差/均值 751；μ=10<sup>−9</sup> → A 计数 2,0,5,0,4,1,2,11,4,0,…（7 瓶为 0）方差/均值 3.6，B 0.62；C=50,μ=2×10<sup>−9</sup> → A 方差/均值 10.5、最大 41、6 瓶为 0。** 写课时用你自己 kpi.js 读出的默认值。**反直觉：抗性突变在细菌碰到病毒（或药）之前就已经出现了；证据不是某一瓶，而是瓶与瓶之间差得离谱——方差远大于均值。**

### 07 遗传：孩子为什么像父母，差异又为什么不会被冲淡
- Content: (1) baton: 混合会冲淡差异吗。融合遗传（blending）的困境：Fleeming Jenkin 1867【FACTS 07】——若后代是父母的平均，新变异每代被稀释一半，选择无物可选。(2) 孟德尔：豌豆、宣读与发表的年份、F2 比例原数【FACTS 07】；页上算 5474:1850 ≈ 2.96:1（按 FACTS 原数）。颗粒（因子，后称基因）成对、配子各带一个、受精时随机组合。(3) 二倍体与染色体：人类 46 条【FACTS 07】；为什么成对：一份来自父、一份来自母（细胞分裂细节不展开）。1900 年重新发现【FACTS 07】。(4) 动手。(5) 哈代–温伯格：随机交配下等位基因频率不变，基因型频率一代就回到 p²、2pq、q²【FACTS 07：Hardy 1908 / Weinberg 1908】；稀有隐性：携带者远多于患者（页上算：q=0.01 → 携带者约 198 倍于患者）。(6) 「隐藏」的变异：隐性等位基因躲在杂合子里，被选择看不见——这是变异被保存的又一个仓库。许多孟德尔因子相加就能给出连续变异（页上用 2、4、20 个因子的组合数演示即可；**Fisher 1918 的归属在 COULD NOT VERIFY，不署名**）→ bridge → 08。(7) Dedup: 不讲减数分裂的细节；遗传病咨询不讲（不是医疗建议）。
- Widget 「融合 vs 颗粒」: 两种遗传机制并排：**融合**：后代性状 = 父母平均，随机交配下性状方差每代减半 Var<sub>t</sub> = Var<sub>0</sub>/2<sup>t</sup>；**颗粒（孟德尔）**：一个基因座两个等位 A/a，频率 p（滑块 0.01–0.99），完全显性（开关：显性 / 加性）。起点可选「AA 与 aa 各一半（纯种杂交）」或「已在哈代–温伯格」。代数 t（0–20）。计算：颗粒式的基因型频率（第 1 代起 p²、2pq、q²）、隐性表型比例、加性性状的方差 2pq（不随代变）；融合式的方差曲线。画：上，两条方差曲线（融合指数下降、颗粒是平线）；下，每代 100 个个体的性状色块（确定性：按频率排布），能看到隐性在 F1 消失、F2 回来。KPI：第 t 代融合方差（占起点 %）、颗粒方差（占起点 %）、隐性表型比例、杂合携带者比例。Presets：「纯种杂交（F1 → F2）」「稀有隐性 q=0.01」「融合 10 代之后」。**已核：融合方差 1 → 0.5 → 0.25 → 0.031（5 代）→ 0.00098（10 代）；颗粒保持 1；AA×aa → F1 隐性 0%，F2 隐性 25%；q=0.1 → 患者 1%、携带者 18%；q=0.01 → 患者 0.01%、携带者 1.98%，携带者/患者 = 198。** **反直觉：不需要任何新突变，颗粒式遗传就把差异原样保住；融合遗传却会在 10 代内把差异压到原来的千分之一——孟德尔的颗粒救了达尔文。**

### 08 遗传力：「多少由基因决定」是一个问错了的问题
- Content: (1) baton: 连续性状里多少来自基因？先拆问题：对**一个人**问「身高几成来自基因」没有意义（长方形面积几成来自长、几成来自宽）——这是本课的主轴。(2) 遗传力的定义：群体里表型方差中与基因型方差相关的那一份，H² 与 h²【FACTS 08：Visscher, Hill & Wray 2008】；它是一个群体、一个环境范围里的统计量。(3) 例子：**「身高遗传力约 0.8」在 COULD NOT VERIFY，不写数字**；用 Polderman 2015 的「平均约 49%」说明身高这类性状有相当的遗传成分，同时身高在一个世纪里大幅上升【FACTS 08：NCD-RisC 2016 的具体数字】——两件事同时成立。双生子荟萃（Polderman 2015）【FACTS 08】给出「几乎所有性状都中等可遗传」的全景；双生子方法本身的逻辑 → 《心理学》第 16 课（cite，不重讲），人格与智力的遗传力 → 《心理学》第 24 课。(4) 动手：三个陷阱。(5) 陷阱一：高遗传力 ≠ 改不了——PKU：单基因、遗传力极高，却靠饮食避免损伤【FACTS 08；不是医疗建议】。陷阱二：组内遗传力不说明组间差异——种子与两块地（课文自己的思想实验，「常归功于列万廷 1970」，按 FACTS 08 的 [~] 措辞）；**红线 §0.3：不把这一点用于任何真实人群的比较，只讲逻辑**；种族 → 《人类学》第 12 课。陷阱三：环境越平等，遗传力越高；社经地位调节遗传力的研究按 FACTS 的 [~] 措辞（美国内外不一致）。(6) 育种者方程 R = h²S 预告 09（h² 决定选择能推多快）。(7) boundary：真实性状有 G×E、基因–环境相关、选型婚配；GWAS 与「缺失的遗传力」最多一句、只写 FACTS 有的。Galton 与回归均值 → 《心理学》第 07 课（只在 FACTS 有 Galton 时才点名）。
- Widget 「遗传力的三个陷阱」: 2000 个个体（种子 LCG，固定），**P = G + E + γ·G·E**，G ~ N(0, σ<sub>G</sub>²)、E ~ N(μ<sub>E</sub>, σ<sub>E</sub>²)。控件：σ<sub>G</sub>（0–3）、σ<sub>E</sub>（0–3）、全体环境改善 Δ（0–4，加到每个人的 E 上）、G×E 强度 γ（0–1）、「两块地」开关（**两组用同一批 G**——同一袋种子分两半——一组 E 均值 0、另一组 E 均值 Δ<sub>soil</sub>）。计算：h² = Var(G)/Var(P)（组内）、全体均值的移动（以原表型标准差计）、两组表型均值差与基因均值差（「两块地」时基因差恰为 0）。画：上，表型分布直方图（改善前灰、改善后青）；下，散点 G vs P（两块地时两种颜色），标 h²。KPI：遗传力 h²、环境改善带来的均值移动（SD）、组间差中基因的份额、G×E 时「同样的 +1 基因」在好环境与差环境里的效果。Presets：「高遗传力也会长高」（σ<sub>G</sub>=2, σ<sub>E</sub>=1, Δ=3；**不要把这个 0.8 说成身高的真实遗传力**）、「环境越平等，遗传力越高」（σ<sub>E</sub> 2 → 0.5）、「列万廷的种子」（两块地，Δ<sub>soil</sub>=3, σ<sub>E</sub>=0.3）、「基因×环境」（γ=0.5）。**已核（种子 99）：σ<sub>G</sub>=2,σ<sub>E</sub>=1 → h²=0.80；全体 +3 → 均值移动 1.31 SD，h² 仍 0.80；σ<sub>E</sub>=2/1/0.5 → h²=0.51/0.80/0.94；两块地（σ<sub>E</sub>=0.3）→ 组内 h²≈0.98，组间表型差≈3，基因差 0（用同一批 G；若各自抽样会出现约 0.18 的抽样噪声，故必须共用）；γ=0.5 → Var(G)/Var(P)=0.63，每人「一份」无从定义。** **反直觉：一个遗传力 80% 的性状，照样能被环境推动一个多标准差；而环境越平等，遗传力反而越高——遗传力描述的是差异从哪来，不是一个人能不能变。**

### 09 自然选择：指数增长撞上有限资源 — (lead-written exemplar)

### 10 漂变：小群体里，运气比优势更大
- Content: (1) baton: 有限群体里运气何时盖过优势。一个具体画面：10 只甲虫，谁被踩死跟颜色无关（虚构例子）。(2) 赖特–费希尔模型：下一代是上一代的有放回抽样；频率随机游走，最终固定或丢失【FACTS 10：Wright 1931、Fisher 1930】；中性时固定概率 = 初始频率（页上推）。(3) 新突变的命运：固定概率的经典近似约 2s 与 Kimura 1962 公式【FACTS 10：**不要把 2s 归给 Haldane 1927**，出处名未核到，写「经典近似」】，**作为结论陈述**：u = (1 − e<sup>−2Nsp₀</sup>)/(1 − e<sup>−2Ns</sup>)（单倍体口径，widget 同）；当 |s| 远小于 1/N 时，选择几乎看不见。方差与样本量 → 《数学的逻辑》第 10b 课（cite）。(4) 动手。(5) 中性理论：Kimura 1968、King & Jukes 1969【FACTS 10】——分子层面大部分替换是漂变固定的中性突变；**中性替换的速率等于中性突变率**（页上推：每代新突变 Nμ × 固定概率 1/N = μ）→ 这就是一只钟，bridge → 11。(6) 瓶颈与创始者：Buri 1956 果蝇【FACTS 10：只写「一百多瓶、每瓶 16 只、19 代」，不写瓶数与固定数】、北象海豹【FACTS 10：「几十只」，不写确定数】；**人类有效种群大小约 1 万在 COULD NOT VERIFY，禁止写**。(7) boundary：真实群体有结构、有迁移、有连锁；N 指有效种群大小。
- Widget 「运气 vs 优势」: 单倍体赖特–费希尔：群体 N（10–2000，对数）、选择系数 s（−5%…+5%）、起始拷贝数 k₀（1 或 N/2 等，滑块）、平行线数（20–400，默认 200）、最大代数。每代 p' = k(1+s)/(k(1+s)+N−k)，k ~ 二项(N, p')（np(1−p)>25 用正态近似，否则逐个抽）；种子 LCG + 「换一批运气」。画：上，前 40 条线的频率轨迹（青＝最终固定、灰＝丢失）；下，固定比例的模拟值 vs Kimura 理论值（条形），以及固定所需平均代数。KPI：模拟固定比例、理论固定概率、丢失比例、固定线的平均代数。Presets：「大群体里的新好突变（N=1000, s=1%, k₀=1）」「小群体里的坏突变（N=20, s=−2%, k₀=5）」「纯运气（s=0, k₀=N/2）」「Buri 式：32 个拷贝、19 代」。**已核（种子 2024）：N=1000,s=1%,k₀=1 → 固定 1.9%（理论 2.0%），丢失 98.0%，固定线平均 721 代；N=100,s=0,p₀=0.5 → 49.0%（50%）、149 代；N=20,s=−2%,p₀=0.25 → 17.7%（18.1%）；s=−5% → 9.6%（10.2%）；N=1000,s=−2%,p₀=0.25 → 0%；N=20,s=+1%,k₀=1 → 6.1%（6.0%）；Buri 式（32 拷贝、p₀=0.5、19 代、107 条线）→ 26 条固定或丢失（只作模型输出；与 Buri 原文数字比较只在 FACTS 有时写，且说明其有效群体更小）。** **反直觉：一个好处 1% 的新突变，在大群体里约 98% 的时候会被运气抹掉；而在只有 20 个个体的小群体里，一个有害突变也有近两成的机会占满全群。**

### 11 物种与生命之树：从差异里读出没人见过的历史
- Content: (1) baton: 差异能读出分开的时间吗；一个群体怎么分成两个物种。物种：Mayr 1942 生物学物种概念【FACTS 11】；隔离 → 各自漂变与选择 → 不相容（Dobzhansky–Muller，【FACTS 11：只写核到的】）——**没有任何一个个体需要「不适」，两群就会互不相容**。(2) 分子钟：Zuckerkandl & Pauling【FACTS 11】，与第 10 课的「中性替换速率 = 突变率」接上。(3) 怎么从差异建树：两两比较 → 最相近的先合并（UPGMA，一句话讲清）。(4) 动手。(5) 饱和：同一位点可能被改多次，原始差异最多 75%（四种字母，页上推）；Jukes & Cantor 1969 校正【FACTS 11】。(6) 树长什么样：Darwin 1837「I think」草图【FACTS 11】；Woese 的古菌与三域【FACTS 11】；已描述与估计的物种数【FACTS 11】；人与黑猩猩的单核苷酸差异【FACTS 11】（19 课回扣）。共同祖先的证据（嵌套分布）只写 FACTS 有的。(7) boundary（基因水平转移让树的根部更像网，按 FACTS 措辞）；bridge → 12：树有一个根。
- Widget 「从差异里读出树」: 一棵已知的四物种树 ((A,B),(C,D))：末端枝长 t₁（0.02–2 替换/位点，对数）、内部枝长 t₂（0.005–0.2）；序列长 L（50–2000）。按 Jukes–Cantor 演化（种子 LCG：每个位点以概率 (4/3)·p(t) 换成随机字母，p(t)=¾(1−e<sup>−4t/3</sup>)）；算 6 对原始差异 p 与校正距离 d = −¾ln(1 − 4p/3)；UPGMA 第一次合并的是否是 (A,B) 或 (C,D) → 「树对了吗」；再跑 100 个种子给「答对比例」。画：左，真实树与重建树并排（错的枝描红）；右，p 对真实距离的曲线（饱和于 75%）与 d 的直线，当前几对的点。KPI：最远一对的原始差异、校正距离 vs 真实距离、本次是否重建正确、100 次中答对的比例。Presets：「刚分开不久（t₁=0.1）」「很久以前（t₁=1）」「多读些字母（t₁=1, L=2000）」「内部枝很短（t₂=0.01）」。**已核：真实距离 0.05/0.2/0.5/1/2/5 → 原始差异 4.8%/17.6%/36.5%/55.2%/69.8%/74.9%；答对比例（100 种子，t₂=0.05）：L=500 时 t₁=0.1 → 100、0.5 → 88、1 → 35、2 → 37（随机猜是 2/6≈33%）；L=2000,t₁=1 → 64；L=100,t₁=0.5 → 57；L=500,t₁=0.1,t₂=0.01 → 87。** **反直觉：两条序列的差异不会无限增大（上限约 75%），直接数差异会低估年代；分得太久，历史就被抹平到连更多数据也救不回来。**

### 12 生命的起源：第一个会复制的东西从哪来
- Content: (1) baton: 树的根与第一个复制者。LUCA：所有现存生命共有的东西（遗传密码、核糖体、ATP）【FACTS 12：Weiss 2016、Moody 2024 的数字按 FACTS 措辞，年代写范围与争议】。地球年龄与最古老生命证据【FACTS 12：[~] 的写争议】。(2) 鸡与蛋：DNA 需要蛋白质来复制，蛋白质需要 DNA 来编码。RNA 既能存信息又能催化：核酶（Cech & Altman 1989）、核糖体的催化中心是 RNA（2000）【FACTS 12】→ Gilbert 1986「RNA 世界」【FACTS 12】，**作为主流假说而不是定论**。(3) Miller 1953【FACTS 12】：生命的砖块能在无生命条件下形成——但砖块不是复制者。(4) 第一个复制者需要什么：只要复制得比分解快（00 的引擎在最简单的形态）。(5) 动手：Eigen 门槛【FACTS 12：Eigen 1971】。(6) Eigen 悖论：没有好的复制酶就抄不长，抄不长就编不出好的复制酶；可能的出路：膜把复制者和它的产物关在一起（02 课的口袋回扣）、合作的分子网络；目前最好的 RNA 聚合酶核酶能复制多长【FACTS 12：[~] 措辞】；热液喷口等场所假说并列、不站队【FACTS 12】。(7) boundary：生命起源是开放问题，本课说的是**约束**（任何方案都必须跨过的门槛），不是答案。Bridge → 13。
- Widget 「Eigen 的门槛」: 主序列长 L（10–10<sup>10</sup>，对数），每个字母的错误率 μ（10<sup>−10</sup>–10<sup>−1</sup>，对数），主序列的复制优势 σ（1.1–100，对数）。准种（不计回复突变）稳态：**主序列比例 x = (σ·q<sup>L</sup> − 1)/(σ − 1)，q = 1 − μ；x ≤ 0 时为 0（「误差灾变」）**；门槛 **L<sub>max</sub> ≈ ln σ / μ**（精确：−ln σ / ln(1−μ)）。画：log μ – log L 平面，门槛线 L = ln σ/μ 把平面分成「能维持」与「会溶解」两块；当前点；再标几个**只在 FACTS 给出 μ 与 L 时**才画的真实复制者（RNA 病毒、细菌、人；无 FACTS 就只画门槛线）。KPI：主序列比例、完全无错的拷贝比例 q<sup>L</sup>、当前 μ 下最长可维持长度、能否维持。Presets：「1% 的错误率」（μ=0.01, L=100, σ=10）、「再长一点就崩」（L=300）、「病毒式」（μ=10<sup>−4</sup>, L=10<sup>4</sup>）、「基因组式」（μ=10<sup>−9</sup>, L=3×10<sup>9</sup>：说明它需要远低于 10<sup>−9</sup> 的有效错误率或大部分位点不受严格选择）。**已核（σ=10）：μ=1%,L=100 → 主序列 29.6%、无错拷贝 36.6%，L<sub>max</sub>=230；L=300 → 0（无错拷贝 4.9%）；μ=10<sup>−4</sup>,L=10<sup>4</sup> → 29.8%，L<sub>max</sub>=2.3×10<sup>4</sup>；μ=10<sup>−9</sup>,L=3×10<sup>9</sup> → 0（L<sub>max</sub>=2.3×10<sup>9</sup>）；σ=2/10/100 → μ=1% 时 L<sub>max</sub>=69/230/461。** **反直觉：让复制者「长大」的瓶颈不是配方好不好，而是抄得准不准——每个字母错 1%，再大的复制优势也只能维持两三百个字母；而优势大 10 倍，门槛只往外挪一点（ln σ）。**

### 13 多细胞：细胞为什么愿意放弃自己繁殖
- Content: (1) baton: 细胞怎样连成身体、为什么愿意不繁殖。先一步：真核细胞本身就是一次合并——内共生（Margulis 1967；线粒体来自细菌）【FACTS 13】；年代按 [~]。(2) 多细胞独立起源多次【FACTS 13：Grosberg & Strathmann 2007】——不是偶然，是反复被选中的解；雪花酵母实验【FACTS 13：Ratcliff 2012】。(3) 合作的难题：身体里一个细胞若「作弊」多分裂，在身体内部它赢（03 课共享一锅的回声）；癌就是这种作弊【FACTS 13：Aktipis 2015；不是医疗建议】；盘基网柄菌的作弊者【FACTS 13】。(4) 动手：单细胞瓶颈。(5) 第二道锁：生殖系与体细胞分开（Weismann）【FACTS 13】——绝大多数细胞根本没有传给下一代的通道；发育＝05 课的开关按顺序拨动（只回扣，不展开胚胎学）。(6) 寒武纪【FACTS 13：年代按 ICS】只一句作为「大身体出现了」。(7) boundary；bridge → 14：大身体要大量能量。
- Widget 「一个细胞的瓶颈」: 每个身体从 k 个创始细胞长成（k 滑块 1–32），身体内分裂 D=10 次；作弊细胞每次分裂比合作细胞多长 b（0–0.5）；合作细胞每次分裂以 m=10<sup>−3</sup> 的概率变成作弊者；身体的适合度 W = 1 − c·f（f＝成年身体中作弊者比例，c 滑块 0–1，默认 0.8）。下一代：每个身体按 W 被选中，从它的细胞里有放回抽 k 个作为新身体的创始细胞（二项）。状态＝「创始细胞中作弊者有 j 个」的分布（0…k），确定性迭代 400 代到稳态（不需要随机数）。画：上，稳态下身体内作弊者比例的分布（条形）；下，k 从 1 到 32 时平均作弊比例与平均适合度两条曲线，当前 k 标亮。KPI：身体里作弊者的平均比例、身体的平均适合度、完全干净的创始组比例、（对照）k=1 时的同一数值。Presets：「从一个细胞开始（k=1）」「一小团（k=8）」「聚集成团（k=16，像黏菌）」「作弊更凶（b=0.4）」。**已核（b=0.1, c=0.8, m=10<sup>−3</sup>, D=10）：k=1/2/4/8/16/32 → 作弊比例 3.9%/5.8%/9.5%/16.6%/29.4%/50.7%，适合度 0.969/0.954/0.924/0.867/0.765/0.594，干净创始组 97.8%/94.7%/87.1%/70.4%/41.6%/11.4%；b=0.4：k=1 → 19.4%/0.845，k=16 → 99.2%/0.206。** **反直觉：每一代都从一个细胞重新开始，看似浪费，正是合作得以稳定的原因——瓶颈让身体里的细胞几乎是彼此的复制品，作弊者在身体之间的竞争里被筛掉。**

### 14 生态：能量一级一级往上流，每一级都漏掉大半
- Content: (1) baton: 能量在吃与被吃之间怎么流；猛兽为什么少。Elton 的数量金字塔、Lindeman 1942 营养动力学【FACTS 14】。(2) 每一级传递效率约一成、范围【FACTS 14】——漏到哪去了：呼吸散热（01、03 回扣）、没被吃、没被消化。(3) 全球的账：净初级生产力【FACTS 14：Field 1998】、生物量分布【FACTS 14：Bar-On 2018 的数字】——植物占绝大多数，人与家畜的份额、野生哺乳动物之少。(4) 动手：能量金字塔。(5) 猛兽为什么少：Colinvaux 1978【FACTS 14】；代谢随体重的标度（Kleiber）【FACTS 14：只在核到时用 3/4，否则写「体重越大，每只要的能量越多」并说明是示意】。(6) 捕食者与猎物的周期（Lotka–Volterra，一句话 + FACTS 14 的猞猁–雪兔 [~]）作为 bridge → 15：被吃的一方会演化。生物群系与气候 → 《地理的逻辑》第 07 课；人类改写地球 → 《地理的逻辑》第 13 课（cite）。
- Widget 「能量金字塔」: 底层净初级生产力 NPP（示意单位 10<sup>6</sup>）、传递效率 e（2–30%）、食物链级数 n（1–6）、顶级捕食者体重 M（1–500 kg，对数）。每级能量 E<sub>n</sub> = NPP·e<sup>n−1</sup>；顶级个体需求 = a·M<sup>b</sup>（a=70、b=0.75 示意，**b 用 FACTS 14 的 Kleiber 指数；未核到则 b=0.75 标「假设」**）；可养活的顶级个体数 = E<sub>n</sub>/需求。画：金字塔条形（对数宽度也可选），每层标能量百分比；右侧「能养活几只」的点阵。KPI：顶层得到的能量（占植物 %）、能养活的顶级个体数、最长可支撑的食物链（个体数 ≥1）、「直接吃植物 vs 吃以植物为食的动物」能养活人数之比 1/e。Presets：「一成定律（e=10%）」「高效（e=20%）」「低效（e=5%）」「大猫：n=3, M=200」。**已核：e=5/10/20% → 第 3 级得到 0.25%/1%/4%，第 5 级 0.00063%/0.01%/0.16%；1/e = 20/10/5 倍；（a=70, b=0.75, NPP=10<sup>6</sup>）n=3,M=50 → 7.6 只；n=3,M=200 → 2.7；n=4,M=200 → 0.3。** **反直觉：猛兽稀少，不是因为它们被吃，而是能量的算术：每升一级只剩约一成，体重越大每只要得越多——两件事相乘，顶层只养得起寥寥几只。**

### 15 性与红皇后：为什么要花双倍代价去找另一半
- Content: (1) baton: 敌人在变，为什么要有性。两倍代价：Maynard Smith 1978【FACTS 15】——一个无性雌性的后代全是能生的雌性，有性雌性的一半后代是雄性（页上用两代算给你看）。(2) 那有性生殖买到了什么？洗牌：把好的组合拆开、把新的组合拼出来；Muller 棘轮【FACTS 15】一句。(3) 红皇后：Van Valen 1973【FACTS 15】；Carroll 1871 原句【FACTS 15：短引】；Hamilton 1980——寄生者追踪最常见的宿主类型【FACTS 15】。(4) 动手：克隆能不能赢。(5) 实验与野外：Morran et al. 2011 线虫【FACTS 15】；Lively 1987 新西兰泥螺【FACTS 15】；**强度如 FACTS**。(6) 蛭形轮虫等长期无性的例外按 [~] 措辞（它们说明问题还没完全解决）。(7) boundary（本模型只比「一个克隆 vs 一个多样的种群」，没回答为什么不是很多个克隆——那要靠重组持续制造新组合，模型的对照显示「多样性」本身就是主要的保护）；bridge → 16：一个长寿的身体怎么在一生里跟上。Dedup: 性别的文化角色 → 《人类学》第 08 课（不涉及）。
- Widget 「克隆能不能赢」: 宿主两个基因座各两个等位（4 种基因型），寄生者 4 种，**匹配等位模型**：寄生者只能感染与自己完全匹配的宿主。有性宿主：选择 w<sub>g</sub> = 1 − v·P<sub>g</sub>，然后随机交配 + 重组（r=0.5，连锁不平衡每代减半）；无性克隆：固定为一种基因型（AB），**每个个体产出是有性个体的 2 倍**（没有雄性）。宿主总数恒定，克隆起始占 1%。寄生者：P<sub>g</sub>' ∝ P<sub>g</sub>·(1 + V·H<sub>g</sub>)，H<sub>g</sub> 是该基因型在全部宿主中的份额。控件：毒力 v（0–0.95）、寄生者的追踪速度 V（1–20）、代数（到 3000）、开关「有性者不重组」（对照）。画：上，克隆份额随时间（以及克隆所属基因型的寄生者频率，红）；下，最后 200 代克隆份额的均值随 v 的扫描曲线（v=0…0.95），当前 v 标亮。KPI：克隆最终份额、峰值、最后 200 代平均份额、克隆是否占满（>99%）。Presets：「温和的寄生者（v=0.1）」「中等（v=0.5）」「凶猛的寄生者（v=0.9）」「凶猛 + 追得快（v=0.95, V=20）」。**已核（V=5 除非注明）：v=0.1 或 0.3 → 克隆 100%（两倍优势赢）；v=0.5 → 稳定共存约 76%；v=0.7 → 末 200 代均值 32%（峰 83%）；v=0.9 → 均值 13%（峰 63%）；v=0.95,V=20 → 峰 93% 后崩到 0。对照「有性者不重组」时，v=0.9 克隆同样失败——说明保护主要来自种群里同时存在多种基因型（写进模型的边界，不要夸大重组本身）。** **反直觉：有性生殖每代只传一半自己，却能在寄生者凶猛时打败两倍高产的克隆——克隆越成功、越常见，越成为寄生者的靶子。**

### 16 免疫：在你身体里跑的一场演化
- Content: (1) baton: 一生之内跟上病原体。先天免疫与适应性免疫一句分工（只写 FACTS 有的）。(2) 克隆选择：Burnet 1957【FACTS 16】——不是「按病原体量身定做」抗体，而是事先造好海量不同的受体，碰上的那一个被选中、扩增：00 课的引擎在你体内。(3) 差异从哪来：V(D)J 重组（Tonegawa）【FACTS 16】；多样性的量级按 [~] 措辞。(4) 动手。(5) 亲和力成熟：体细胞高频突变的速率【FACTS 16】（比生殖系高多少倍，页上用 FACTS 两个数相除）+ 选择 → 几天到几周里亲和力升高；记忆细胞让第二次更快。(6) 不打自己：胸腺里的阴性选择【FACTS 16：比例按 [~]】——筛子也会删掉「太像自己」的变体；疫苗＝一次安全的预演：Jenner 1796、天花根除 1980【FACTS 16】。(7) boundary（**不是医疗建议**）；bridge → 17。
- Widget 「抗体的进化」: 抗原＝一串 L=40 位的二进制「形状」（种子 LCG 生成）；初始受体库 R 个（20–5000，对数）随机串；亲和力＝与抗原匹配的位数。每一轮：保留亲和力最高的前 10%（亲本保留），其余名额由它们的后代填满，后代每位以 μ 翻转（体细胞高频突变；μ 滑块 0–20%）。轮数 0–30。按钮「第二次感染」：用第一次结束时前 20 个细胞作记忆，占新库的 100 个名额，重跑。画：上，每轮最高与平均亲和力曲线；下，当前库的亲和力直方图。KPI：初始库最高亲和力、第 10 轮最高、首次完全匹配的轮数、第二次感染完全匹配的轮数。Presets：「只靠初始库（μ=0）」「突变 + 选择（μ=2%）」「突变太猛（μ=20%）」「第二次感染」。**已核（种子 77，L=40，R=1000）：μ=0 → 一直 30/40；μ=2% → 第 10 轮 39、第 11 轮完全匹配；μ=20% → 第 30 轮仍 38；μ=0.2% → 第 20 轮完全匹配；R=50,μ=2% → 起点 27、第 17 轮完全匹配；第二次感染（100 个记忆细胞）→ 第 0 轮就是 40/40（首次 11 轮）；随机一个 40 位受体匹配 ≥30 位的概率 1.1×10<sup>−3</sup>。** **反直觉：免疫系统并不「设计」抗体去配病原体；它先随机造出一大堆，再挑、再改、再挑——而突变太少或太多都不行。**

### 17 传染病：一个数决定流行还是熄灭
- Content: (1) baton: 什么决定流行还是熄灭。R₀ 的定义（一个病人在全易感人群里平均传给几个人）；R<sub>eff</sub> = R₀ × 易感比例。(2) SIR 模型：Kermack & McKendrick 1927【FACTS 17】；指数增长（《数学的逻辑》第 08b 课，cite）；群体免疫阈值 1 − 1/R₀（页上推）【FACTS 17：Fine 2011 作为出处】。(3) 真实的 R₀：麻疹常引的范围与综述的更宽范围、流感、SARS-CoV-2 祖先株【FACTS 17：全部带年份与 [~] 措辞】——R₀ 不是病原体的常数，它取决于接触方式与人群。(4) 动手。(5) 过冲：放任的流行最终感染比例超过阈值（页上用最终规模方程 z = 1 − e<sup>−R₀z</sup>）。WHO 麻疹的最新估计与覆盖率目标【FACTS 17：年份、机构】。John Snow 1854【FACTS 17】作为「不知道病原体也能切断传播」。(6) 病原体也在演化：耐药是选择（09 课回扣：抗生素＝极大的 s）【FACTS 17：Murray 2022 的 2019 年数字】；毒力的演化（黏液瘤病毒）【FACTS 17】。历史上的大流行 → 《人类与文明简史》第 11、12 课（cite，不重讲）；食物里的细菌 → 《烹饪的逻辑》第 07 课。(7) boundary（**这门课讲生命的逻辑，不是医疗建议**；真实人群有异质性、行为改变、超级传播者）；bridge → 18。
- Widget 「R₀ 与群体免疫」: SIR（人口 10<sup>6</sup>，初始感染 10，传染期 7 天示意），R₀（1–20）、事先免疫比例 v（0–100%）。β = R₀/7，γ = 1/7；欧拉 dt=0.05 天。KPI：群体免疫阈值 1−1/R₀、有效再生数 R₀(1−v)、峰值感染比例与出现的天数、最终感染比例（并显示最终规模方程的解作对照）。画：上，S/I/R 随时间；下，「免疫比例 v → 最终感染比例」的曲线，阈值竖线，当前点。Presets：「流感式（R₀=1.3）」「R₀=2，不免疫」「麻疹式（R₀=15），免疫 90%」「麻疹式，免疫 95%」——**R₀ 预设的数值只在 FACTS 给出相应范围时用，并在按钮旁写「示意」**。**已核：R₀=1.3 → 阈值 23.1%，最终 42.3%，峰 2.9%（第 221 天）；R₀=2 → 阈值 50%，最终 79.7%，峰 15.4%（第 80 天）；R₀=2,v=40% → R<sub>eff</sub>=1.2，最终 18.8%；R₀=2,v=50% → 不流行；R₀=15,v=0 → 峰 75.8%（第 7 天），最终 ≈100%；v=90% → R<sub>eff</sub>=1.5，最终 5.8%；v=95% → R<sub>eff</sub>=0.75，不流行。** **反直觉：不必人人免疫——免疫比例超过 1 − 1/R₀，流行就涨不起来；可一场放任的流行不会停在这条线上，它会冲过去（R₀=2 时阈值 50%，最终约 80%）。**

### 18 神经：会动的身体为什么需要快信号
- Content: (1) baton: 零点几秒的信号。先算一笔账：靠扩散，t ≈ L²/2D；用 FACTS 02 的 D，传 1 毫米要几分钟、传 1 米要十几年（页上算）。所以大身体必须另起一套快信号。(2) 不是所有动物都有神经：海绵、扁盘动物【FACTS 18】；线虫 302 个神经元【FACTS 18】——神经是为「快速协调运动」被选中的。(3) 电信号沿轴突传：动作电位怎么产生 → 《心理学》第 11 课（cite，不重讲离子通道）；这里只问「多快、靠什么变快」。(4) 动手。(5) 两条路：把轴突变粗（乌贼巨轴突【FACTS 18：直径与速度】，无髓速度约随 √d 增长）或裹上髓鞘、跳跃式传导（Hursh 1939：约 6 m/s 每 µm【FACTS 18】）。脊椎动物的有髓粗纤维 vs 无髓细纤维【FACTS 18】。(6) 行为是被选择的决策规则：从反射到学习，交给 《心理学》第 12 课 与 《计算心智》第 00 课（cite 标题，不展开）。(7) boundary（速度公式是经验标度，细节随温度、物种而变）；bridge → 19。
- Widget 「信号要多快」: 距离 L（1 µm–2 m，对数）、轴突直径 d（0.1–1000 µm，对数）、髓鞘开关。扩散 t<sub>D</sub> = L²/(2D)，D = 10<sup>−9</sup> m²/s（FACTS 02）；无髓 v = k<sub>u</sub>·√d，k<sub>u</sub> 用 FACTS 18 的乌贼数据标定（例：500 µm → 25 m/s 则 k<sub>u</sub> ≈ 1.12 m/s/√µm，**数字以 FACTS 为准**）；有髓 v = 6·d（m/s，d 以 µm 计，Hursh，FACTS 18）。KPI：扩散所需时间、轴突传导时间、传导速度、要和有髓同速、无髓轴突得多粗（d = (v/k<sub>u</sub>)²）。画：对数横轴的距离，三条「时间—距离」线（扩散、无髓、有髓），当前点；旁边按比例画两个轴突截面（有髓细的 vs 无髓粗的）。Presets：「细胞内（10 µm）」「从脚到脑（1.5 m，示意）」「乌贼巨轴突（500 µm 无髓）」「有髓 10 µm」。**已核（k<sub>u</sub>=25/√500, D=10<sup>−9</sup>）：扩散 10 µm → 50 ms；1 mm → 500 s；1 m → 15.9 年；1.5 m → 35.7 年；1 m 上：无髓 1 µm（1.12 m/s）0.89 s、乌贼 500 µm（25 m/s）40 ms、有髓 10 µm（60 m/s）16.7 ms；无髓要达到 60 m/s 需 d≈2880 µm；500 µm 与 12 µm（含髓鞘，示意）截面积比约 1736 倍。** **反直觉：靠扩散把信号传一米要十几年；裹上髓鞘的 10 µm 细轴突比 500 µm 的乌贼巨轴突还快一倍多，截面却小上千倍。**

### 19 人类的演化：一个年轻的物种，一张很浅的家谱
- Content: (1) baton: 人类从哪来、彼此差多少。用 11 课的钟：人–黑猩猩差异与分化年代【FACTS 11/19：范围与 [~]】。化石与智人的年代、直立行走在前 → 《人类学》第 13 课已讲（cite，不重讲）；这里只讲**遗传学读出的历史**。(2) 走出非洲的年代【FACTS 19】；与尼安德特人、丹尼索瓦人的混血【FACTS 19：比例与人群按 FACTS】；Pääbo 2022 诺贝尔奖【FACTS 19】。(3) 连续创始者效应：每一次小群体出走都是一次抽样（10 课的漂变）→ 离出发点越远，杂合度越低：Ramachandran 2005、Prugnolle 2005【FACTS 19】。(4) 动手。(5) 人类整体遗传多样性低于其他大猿【FACTS 19：Prado-Martinez 2013】；多数变异在群体之内（Rosenberg 2002【FACTS 19】；Lewontin 1972 → 《人类学》第 12 课 cite）。**红线 §0.3：多样性只是中性标记的统计，不对应任何能力；不比较人群的任何性状。** 乳糖耐受等基因–文化协同 → 《人类学》第 13 课（cite）。(6) boundary（真实迁徙有回流、混合、多次出走；模型是一条直线上的创始者链）；bridge → 20。之后的历史 → 《人类与文明简史》第 01 课。
- Widget 「一次次出走」: 一条迁徙链：起点杂合度 H₀（示意 0.75，**若 FACTS 19 给出 Ramachandran 的起点值就用它**），每一站由 N<sub>b</sub> 个个体出发（5–500，对数），瓶颈持续 t<sub>b</sub> 代（1–20），站数 0–40；每站后 H ← H·(1 − 1/(2N<sub>b</sub>))<sup>t<sub>b</sub></sup>；可选与上一站通婚 m（0–0.5）：H ← (1−m)H + m·H<sub>上一站</sub>。画：横轴为站数（「离起点的距离」，示意），点＝每站杂合度，起点在左；另画一组嵌套圆表示「每一站的变异是上一站的子集」（无突变时严格成立）。KPI：最远一站的杂合度、保留的比例、每站平均下降、（对照）N<sub>b</sub>×10 时的保留比例。Presets：「小群出走（N<sub>b</sub>=25, t<sub>b</sub>=5）」「大群出走（N<sub>b</sub>=250）」「出走后与邻居通婚（m=0.3）」「中等（N<sub>b</sub>=50, t<sub>b</sub>=3）」。**已核（H₀=0.75，30 站）：N<sub>b</sub>=25,t<sub>b</sub>=5 → 0/10/20/30 站 0.750/0.273/0.099/0.036（保留 5%）；N<sub>b</sub>=250 → 0.750/0.679/0.614/0.555（74%）；m=0.3 → 保留 12%；N<sub>b</sub>=50,t<sub>b</sub>=3 → 0.750/0.555/0.410/0.304（40%）。** 写课时选能给出「逐站缓降」的默认值（如 N<sub>b</sub>=50、t<sub>b</sub>=3），不要让模型暗示真实数值。**反直觉（在模型里演示，正文写成「连续创始者效应预言……」，见 §5.0）：离起源越远的人群，遗传多样性越低、越是起源地多样性的一个子集——遗传上最多样的人群就在起源地附近（非洲），这和「谁更好」毫无关系。**

### 20 收官：一台引擎，四种时钟，读懂任何一条生物学新闻
- Content: (1) baton: 引擎能解释什么、不能解释什么。(2) 回望整条链：把 21 课装进四个问题（复制者、变异、选择与运气、能量流），每一问回指课号（`.trade-table`）。(3) 四种时钟：同一笔扫荡算术（09 课）在不同的世代时间里——细菌、生发中心 B 细胞、果蝇、人【FACTS 20：世代时间；B 细胞与果蝇若无 FACTS 则标示意】。(4) 动手。(5) 引擎解释不了什么：拱肩与扩展适应（Gould & Lewontin 1979；Gould & Vrba 1982）【FACTS 20】——不是每个特征都是被选出来的；漂变（10）、历史的偶然（11、12）；以及引擎不回答的问题：「应该」怎样（实然/应然；与信仰的关系——Dobzhansky 的例子回扣 00）。(6) 读生物学新闻的六问（`.trade-table`：新闻类型 × 六问 × 回指课号：「某超级细菌出现」「某基因决定了某性状」「某物种灭绝」「某病毒变异株」「人类某古老 DNA 发现」）。(7) 走向心智：《心理学》第 00 课、《计算心智》第 00 课。
- Widget 「四种时钟」: 选择系数 s（0.1%–50%，对数）、起点 p₀（10<sup>−4</sup>–0.1）、终点 p₁（0.5–0.999）；扫荡代数 g = ln[(p₁/(1−p₁))/(p₀/(1−p₀))]/ln(1+s)；四个时钟的世代时间（细菌 20 分钟、B 细胞约 0.5 天示意、果蝇约 2 周示意、人约 27 年；**以 FACTS 20 为准**），换算成真实时间；另加「群体大小 N」滑块显示漂变的时间尺度约 N 代与固定概率约 2s（10 课回扣）。画：对数时间轴上四根条，标「天 / 年 / 千年」刻度。KPI：需要的代数、细菌所需时间、人所需时间、两者之比。Presets：「1% 的优势」「10% 的优势」「抗生素级的选择（s=50%）」。**已核：s=1% → 924 代：细菌 12.8 天、B 细胞（0.5 天）1.27 年、果蝇（2 周）35.4 年、人（27 年）2.49 万年；s=10% → 96 代：1.3 天、48.2 天、3.70 年、2600 年。** **反直觉：同一笔选择的算术，在细菌里是两周，在人类里是两万多年——所以你能在一生里看见病原体演化，却看不见自己的物种演化；差别不在规律，在时钟。**

## §6 Dedup red lines (cite, don't re-teach)

- 大分子、肽键与折叠、DNA 双螺旋与碱基配对、半保留复制、膜的自组装、「生命是远离平衡的反应网络」的结论 → 《物质为什么会变》第 14 课。熵、自由能与 ΔG 的可加性 → 第 08 课；催化剂与活化能 → 第 09 课；化学平衡 → 第 10 课。**本系列 01–04 只引用结论，不重讲化学。**
- 热力学两定律、能量品质 → 《能源的逻辑》第 01 课；太阳、叶子与肌肉，有机经济的能量天花板 → 第 02 课。
- 指数增长 → 《数学的逻辑》第 08b 课；方差、样本量与泊松 → 第 10b 课；概率 → 第 10 课。
- 神经元、动作电位、脑的能量预算 → 《心理学》第 11 课；学习与强化 → 第 12 课；发展、双生子与遗传力的逻辑 → 第 16 课（本系列 08 课**拥有**遗传力的定义与方差分解；心理学 16 拥有双生子方法与行为发展）；人格与智力的遗传力 → 第 24 课；回归均值 → 第 07 课。
- 种族作为生物分类站不住、Lewontin 1972 → 《人类学》第 12 课；化石、直立行走、杰贝尔依罗、基因–文化协同演化（乳糖耐受）→ 第 13 课。**本系列 19 课只讲遗传学读出的历史与创始者效应。**
- 认知革命与之后的人类史 → 《人类与文明简史》第 01 课；历史上的流行病与哥伦布大交换 → 第 11、12 课。
- 生物群系与土壤 → 《地理的逻辑》第 07 课；人类改写地球 → 第 13 课。
- 酵母发酵的化学与酒 → 《酒的逻辑》第 01 课；酒精在身体里 → 第 17 课；发酵食品 → 《烹饪的逻辑》第 13 课；食物里的细菌与温度 → 第 07 课；咖啡因作为植物的杀虫剂 → 《饮品的逻辑》第 02 课（15 课可作为「协同演化」的一个例子点名）。
- 运动供能 → 《训练的逻辑》第 07 课；训练反应的个体差异与遗传 → 第 12 课。
- 大脑作为预测机器 → 《心理学》第 00 课、《计算心智》第 00 课。
- Inside this series: 引擎 00 (09, 20 reuse); 远离平衡 01; 尺寸 02 (13, 18 reuse); 能量零钱 03 (14 reuses); 密码 04 (11, 12 reuse universality); 开关与记忆 05 (13 reuses); 突变与错误率 06 (12 reuses); 颗粒遗传与 HW 07; 遗传力 08 (09 reuses R=h²S); 选择与扫荡 09 (16, 17, 20 reuse); 漂变与中性 10 (11, 19 reuse); 树与钟 11 (19 reuses); 起源与门槛 12; 合作与作弊 13 (03 seeds it); 能量金字塔 14; 红皇后 15 (16, 17 reuse); 克隆选择 16; R₀ 17; 信号速度 18; 创始者效应 19; 四种时钟与六问 20.

## §7 Sibling titles (exact, read from disk 2026-12-07)

《物质为什么会变》 `../../chemistry/lessons/`: 08_energy_and_spontaneity 反应为什么发生：焓、熵与自由能 · 09_reaction_rate 反应有多快：活化能、碰撞与催化剂 · 10_equilibrium 化学平衡：可逆、平衡常数与勒夏特列 · 14_chemistry_of_life 生命的化学：从分子到自我复制.
《能源的逻辑》 `../../energy/lessons/`: 01_thermodynamics 守恒，但会变旧：热力学的两条定律 · 02_organic_economy 太阳、叶子与肌肉：土地是旧世界的天花板.
《数学的逻辑》 `../../math/lessons/`: 08b_exp_log 指数与对数：会自己长大的量，和 1/x 下面那块面积 · 10_probability 与不确定性讲道理：概率 · 10b_variance_poisson 运气有多大：方差、样本量与泊松.
《心理学》 `../../psychology/lessons/`: 00_orientation 导览：你体验到的世界，是大脑的一次猜测 · 07_regression_to_mean 回归均值：极端之后的「变好」，不一定是你做了什么 · 11_hardware 大脑这台硬件：神经元、能量预算与可塑性 · 12_learning 学习：联结、强化，与「预测错了就更新」 · 16_development 发展：一台机器如何从零搭起 · 24_persons 人格与智力：同一台机器，为什么人和人不一样.
《计算心智》 `../../computational_mind/lessons/`: 00_orientation 导览：把心智写成计算. （注意：该系列正在重写，staging 在 `computational_mind_next/`；链接写现路径，协调人统一修。）
《人类学》 `../../anthropology/lessons/`: 08_gender 性别：身体相同，角色为何天差地别 · 12_race 种族：生物学上不存在，社会学上很真实 · 13_human_origins 人类起源：会文化的猿，是怎么来的.
《人类与文明简史》 `../../history/lessons/`: 01_cognitive_revolution 认知革命：会讲故事的猿 · 11_age_of_exploration 大航海与哥伦布大交换 · 12_guns_germs_steel 枪炮、病菌与钢铁：为何强弱悬殊.
《地理的逻辑》 `../../geography/lessons/`: 07_biomes_soils 生物群系与土壤：生命跟着气候走 · 13_humans_remake_earth 人类改写地球：反向的箭头.
《训练的逻辑》 `../../training/lessons/`: 07_energy_systems 能量系统与耐力：三套供能、乳酸阈与"干扰效应" · 12_individual_genetics 个体差异与遗传：为什么别人的计划未必适合你.
《烹饪的逻辑》 `../../cooking/lessons/`: 07_food_safety 熟了≠安全了：细菌、时间与温度 · 13_fermentation 发酵：让微生物与时间替你烹饪.
《酒的逻辑》 `../../drinks/lessons/`: 01_one_reaction 那一个反应：酵母为什么把糖变成酒 · 17_alcohol_in_the_body 酒在身体里：同一个反应，倒着跑一遍.
《饮品的逻辑》 `../../beverages/lessons/`: 02_caffeine 咖啡因：植物的杀虫剂，人类的闹钟.
《宇宙简史》 `../../cosmos/lessons/`: 10_stellar_life 恒星的一生：我们都是星尘 · 14_arrow_of_time 时间之箭：为什么时间不能倒流.
**Do not link** to `physics/` or `religion/` (being built in parallel); if a lesson wants one, note it in your final reply and the coordinator adds it.

## §8 QA

```
node tools/bio_qa/verify.js all_lessons/biology/lessons/NN_slug.html     # must end errors=0 (apart from links to lessons not yet written, which are warnings)
node tools/cooking_qa/kpi.js all_lessons/biology/lessons/NN_slug.html click:wNN-x set:wNN-y=V
node tools/cooking_qa/layout.js all_lessons/biology/lessons/NN_slug.html 320   # and 700; after every button/preset state
```
Warnings "planned but not written yet" are expected while other lessons are being written. Self-check before replying: balance of `<p>/<strong>/<em>/<div>` tags; no stray `</p>` inside callouts; 常见误解 has 4–6 items; exactly 1 `.widget` and 1 `<canvas>`; a `callout warn` titled 模型的边界; a `callout source-note` titled 出处小注; one `section.self-check` with 2–3 `<details>` right before 下一步, its numbers computed by your proto script; every prose number traceable to FACTS or derived on the page; no 他/她; no ranking of human groups; no teleology ("为了……进化"); 「不是医疗建议」 where §0.4 asks.

**Machine rule (16 GB Mac).** Every heavy check (full test suites, full lint, builds, integration gates) goes through `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command>`, one per call, never in the background, never with `&` or a second thread. The checks above (`verify.js` on one file, `kpi.js`, `layout.js`, `proto/wNN.js`) are light single-file node probes and run directly. No http.server, browser or headless Chrome. No commits.
