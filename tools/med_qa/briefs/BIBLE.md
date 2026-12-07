# BIBLE — 《医学的逻辑》

Series folder: `all_lessons/medicine/lessons/` (19 lessons, 00–18, Chinese, `lang="zh-CN"`).
Master table (slugs, h1s, parts, **verbatim batons**, siblings, health flags): `tools/med_qa/lessons.json` — the single source of truth for chrome and seams. Every lesson is flagged `health: true`.
Facts (the **ONLY** permitted source, see §0): `tools/med_qa/facts/FACTS_history_trials.md` (课 00, 03) · `FACTS_body_counting.md` (01, 02, 04) · `FACTS_tests_drugs.md` (05–09) · `FACTS_prevention_chronic.md` (10–14) · `FACTS_evidence_decisions.md` (15–18). Each file is sectioned by lesson; read your lesson's section, the file's **COULD NOT VERIFY** list, and the **「架构师补核」** section at its end (it overrides the CNV list where it says so).
Exemplars (read before writing, copy their house style exactly): `00_orientation.html` (导览 mode) and `03_fair_comparison.html` (model-simulation mode). Their widget prototypes: `tools/med_qa/proto/w00.js`, `w03.js`.
**When this BIBLE and a FACTS file disagree, FACTS wins.** The BIBLE's paraphrase of a fact is a pointer to where to look, never a source.
Verifier: `node tools/med_qa/verify.js all_lessons/medicine/lessons/NN_slug.html` (from the repo root). KPI probe: `node tools/cooking_qa/kpi.js FILE click:ID set:ID=V chk:ID …`. Layout probe: `node tools/cooking_qa/layout.js FILE 320 [actions]` and `… 700`.
Numeric spec checks (already run; §5 records what they showed): `tools/med_qa/proto/spec_check1.js` (00–06), `spec_check2.js` (07–12), `spec_check3.js` (13–18). Run them with plain `node` (light).

Sibling series (cite, never re-teach) — exact titles in §7.

---

## §0 Red lines (read twice)

1. **Facts come only from the FACTS files.** Every number, date, name, study (author, year, venue), quotation in prose must be a `[V]` item, or a `[~]` item phrased the way its 「建议教学措辞」 says. Anything under "COULD NOT VERIFY" is **banned** (unless the 「架构师补核」 section re-verifies it). If you need a fact that is not there, write around it qualitatively — do not look it up and do not use memory. Medical numbers carry their population, time window and source: 「4,444 名冠心病病人、5 年多：安慰剂组 12%，药物组 8%」, never a bare 「降低三成」.
2. **Not medical advice — in every lesson.** Every lesson's 模型的边界 ends with the house sentence, verbatim: 「这门课讲医学的逻辑，不是医疗建议：要不要接受某种检查或治疗，请和你的医生讨论。」 (verify checks 「不是医疗建议」). No sentence anywhere may read as an instruction to a reader about their own health: no 「你应该去筛查」「不必吃完疗程」「这种药可以停」. Describe what the evidence shows (实然) and how to reason about it; never prescribe (应然).
3. **No real-drug dosing, ever.** No mg, µg, mg/kg, 「每日 N 次」「一天 N 次」 next to any real substance (verify warns on these patterns). Historical trial regimens are mentioned only by drug name, never by amount. Pharmacology widgets use **a fictional drug** (「虚构的药 X」) in **示意单位** with a fictional window. Real drugs may be *named* with a property FACTS gives (「地高辛、华法林、锂盐的有效量与中毒量靠得很近」) — never with a number that could be taken as a dose.
4. **Settled science is stated plainly; no false balance, no overstatement.** Vaccines do not cause autism (Wakefield retracted 2010; Hviid 2019 HR 0.93 in 657,461 children) — say so without "some people say". Smoking causes lung cancer — say so. Equally, do not overstate: a [~] figure keeps its hedge; a model estimate is called 「模型估计」; an opinion article (Llewelyn 2017) is called 「一篇观点分析文章，不是试验」. Where the evidence is genuinely open (optimal antibiotic course length; the NICE threshold's start date) say it is open.
5. **Alternative medicine only through the fair-comparison lens, never mockery.** If a lesson mentions a traditional or alternative remedy, the only question asked is the course's: 有没有用 — what would a fair comparison show, and has one been done (FACTS only). No ridicule of patients, healers or cultures; bloodletting doctors in 00 were 「聪明、认真」 — keep that tone everywhere.
6. **No living private patients; historical people only as FACTS gives them.** Named patients only when FACTS names them in a historical record (Leonard Thompson 1922, Albert Alexander 1941, James Phipps 1796). No invented "张女士" case histories presented as real; invented illustrative patients are fine if clearly marked as invented (「设想一位 60 岁的病人」).
7. **Guidelines and thresholds are dated and attributed.** 「NICE 长期用每 QALY 2 万–3 万英镑作门槛；2025 年底宣布提高到 2.5 万–3.5 万英镑（2026 年起执行）」 — never an undated "the guideline says". WHO numbers carry year and fact-sheet date (「WHO 估计，2025 年……」).
8. **Widget numbers are model outputs, not facts.** Every widget is a deterministic toy; prose that quotes a widget number says it is the model's (示意) and must equal what the widget prints (kpi.js). Never put a toy number next to a real measurement as if both were data. Presets are named by situation (「高风险的人」「传染性很强（R₀ 12，示意）」), never by a real disease whose parameters FACTS does not give (no 「麻疹 R₀ 12」 — R₀ values are biology's and not in our FACTS).
9. **Models are maps.** Every lesson has ONE `<div class="callout warn"><div class="label">模型的边界</div>…</div>` saying what the model assumes away and where real medicine bites, ending with the §0.2 sentence.
10. **Pronoun-neutral:** never 他/她/他们/她们 for a person (「其他」「他人」「他汀」 are fine; verify errors). Use names (林德、路易), roles (「医生」「病人」「研究者」「受试者」), 「对方」, or restructure. Female-specific contexts (mammography, pregnancy) use 「女性」「孕妇」「这名女性」; 「她」 is still banned.
11. **No LaTeX.** Math in Unicode with `<span class="math">` / `<p class="ascii">`; sub/superscripts via `<sub>/<sup>`.
12. **Second person, plain Chinese, short sentences.** First use of a term gives Chinese + English: 「需治疗人数（number needed to treat, NNT）」「阳性预测值（positive predictive value）」. Concrete case first, abstraction second.
13. **Linear thinking is the point:** every section is forced by the previous one; the lesson answers its incoming baton and ends by raising its outgoing baton (§2 seam rule).
14. **One counter-intuitive result per lesson** (the 「反直觉」): said early (in 本课路线 or §一), reproduced by the widget, confirmed in the 「你会看到」 paragraph. Planned set (§5 has each one's numbers): 00 每年多死几个人的疗法，一位医生要连续看二十多年、还得有对照，才看得出来 · 01 一直在起作用的药，最后被身体完全抵消；一停，反弹和起初的药效一样大 · 02 一个完全无效的疗法，用过的人九成会说「我用了就好了」——和什么都不用的人一样多 · 03 让认真负责的医生挑谁用药，一个无效的疗法也会看起来砍掉一半坏结局 · 04 同一个「减少三成」，在高风险的人里是一千人少六十个，在低风险的人里是一千人少三个——低风险时伤害的人比受益的还多 · 05 一个对病人和健康人都九成准的检验，在罕见病里给出的阳性九成是错的 · 06 五年生存率翻一倍，却没有少死一个人 · 07 同样的药、同样的服法，身体清除慢一半，就不只是「药效长一点」，而是一剂一剂叠过中毒线 · 08 五千人的试验有六成机会一例都看不到万分之一的伤害 · 09 不够高的药物浓度，比完全不用药更会养出耐药菌 · 10 接种的人越多，每多打一针挡住的感染越多，而不打的人自己的风险却越小 · 11 预期寿命 33 岁的社会里，成年人最常见的死亡年龄是 74 岁 · 12 把数字压得更低的药，可能救的人更少 · 13 每一步突变的速度不变，70 岁的风险也是 40 岁的十几倍；每一步都快一倍，风险是 64 倍 · 14 关联越强，越难被藏着的混杂抹掉；关联弱时，一个普通的混杂就够了 · 15 一种完全无效的药，只要不显著的试验有一半没发表，合并已发表的试验就有四分之一的机会「显著有效」 · 16 同一个手术、同样的相对好处，50 岁时多活七年多，85 岁时却是亏的 · 17 先救最重的，买到的健康只有一半多一点，受益的人只有十分之一 · 18 同一个「风险减半」，可以是治 10 个人救 1 个，也可以是治 1000 个人救 1 个.
15. The engine wording is fixed (§1); echo it in every 回到主线, naming at least one of the three questions (verify warns otherwise).

---

## §1 Engine and throughlines

**Engine (state it verbatim in 00 and the finale; echo in every 回到主线):**
> 医学是在看不见的身体上、在不确定中行动。身体是一台会自己调节的机器：多数偏离会被它自己拉回来，有些病会自己好，有些会自己变坏——所以「用了之后好了」几乎什么也证明不了。任何一个医学说法，都要回答三个问题：一、哪里出了错？诊断是一次检验，它的意义取决于检验之前这个病有多可能。二、有没有用？只有公平的比较，才能把疗法的作用和自然病程、回归均值、安慰剂分开；好处要按绝对数来数——要治多少人，才有一个人因此受益。三、值不值？任何作用都有剂量、都有伤害，所以每一次治疗都是好处与伤害、此刻与将来之间的一笔交换，而且是对这个人的交换。

**The three questions** (every 回到主线 names the one(s) the lesson sharpened):
① **哪里出了错（诊断）** — 验前概率、似然比、筛查的偏倚、风险因素与替代终点 (05, 06, 12, 13).
② **有没有用（公平的比较 + 绝对数）** — 自然病程、回归、安慰剂、对照、随机、盲法、NNT、疫苗效力、观察性证据、合并与发表偏倚 (00, 02, 03, 04, 10, 14, 15).
③ **值不值（剂量、伤害、对这个人、对一群人）** — 治疗窗、罕见伤害、耐药、竞争风险、QALY 与机会成本 (07, 08, 09, 16, 17).
01 (the regulated body) and 11 (life expectancy) are the *ground* the questions stand on: 01 explains why "got better" proves nothing; 11 shows where the years actually came from. 18 uses all three.

**Why the chain starts with question ②, not ①:** a clinician meets diagnosis first, but a learner meets the *trap* first. Bloodletting (00) is a failure of ②; ② cannot be closed without absolute numbers (04); absolute numbers depend on baseline risk; baseline risk is what diagnosis estimates — so ① (05) is *forced* by ②. Then ③ is forced by 06 (even looking has a cost).

**Throughlines:** (a) *the fair comparison* (00 → 02 → 03 → 10 Salk → 14 → 15); (b) *absolute numbers* (04 → 05 natural frequencies → 06 → 08 → 12 → 16 → 18); (c) *the regulated body* (01 → 07 tolerance and half-life → 11 Gompertz → 12 set points → 13 cells escaping regulation); (d) *evolution inside medicine* (09 resistance → 13 clonal evolution; both cite biology); (e) *one person vs. many* (04 → 10 → 16 → 17).

**The three questions for reading medical news (finale 18):** 哪里出了错——被检查的是谁、检验之前有多可能？有没有用——是公平的比较吗、按绝对数是多少、看到的是全部研究吗？值不值——伤害按绝对数是多少、对谁、花多少？

---

## §2 The chain

| # | slug | h1 | job (one line) | widget |
|---|---|---|---|---|
| 00 | 00_orientation | 导览：放血两千年——为什么「什么有效」这么难知道 | 放血史；三个骗人的原因；路易的数；医生的账本；引擎与三问；红线；地图 | 医生的账本 (lead exemplar) |
| 01 | 01_regulated_body | 身体：一台会自己拉回来的机器 | 内环境与稳态；负反馈；发烧是调高的设定点；调节失灵的三种方式；耐受与反弹 | 自己拉回来 |
| 02 | 02_got_better | 「我用了就好了」：自然病程、回归与安慰剂 | 病会自己好；最难受时才求医；安慰剂有多大；证言为什么分不出真假 | 证言机 |
| 03 | 03_fair_comparison | 公平的比较：对照、随机与盲法 | 林德；医生挑与历史对照；抛硬币；分配隐藏；盲法与假手术 | 谁进哪一组 (lead exemplar) |
| 04 | 04_counting_benefit | 算清好处：相对风险、绝对风险与需治疗人数 | RRR/ARR/NNT；基线风险决定 NNT；NNH；1995 避孕药恐慌；好处与伤害一把尺 | 一千个人 |
| 05 | 05_diagnosis | 诊断：一次检验的意义，取决于检验之前有多可能 | 吉仁泽的问题；自然频数；敏感度与特异度；似然比；验前概率从哪来 | 验前、验后 |
| 06 | 06_screening | 筛查：早发现，为什么不一定活得更久 | 领先时间；过度诊断；生存率 vs 死亡率；诚实地数筛查的账 | 早发现的账 |
| 07 | 07_dose | 剂量：同一种东西，多了就是毒 | 帕拉塞尔苏斯；量效与治疗窗；半衰期与稳态；清除变慢；对乙酰氨基酚 | 虚构药 X 的浓度 |
| 08 | 08_rare_harms | 罕见的伤害：几千人的试验，为什么看不见万分之一 | 沙利度胺；看见 ≥1 例的概率与三的法则；上市后与背景率；罗非昔布；黄卡 | 看得见万分之一吗 |
| 09 | 09_antibiotics | 细菌与抗生素：只打敌人的药，和敌人的演化 | 塞麦尔维斯；魔弹与选择性毒性；青霉素；耐药是选择；突变选择窗；耐药负担 | 突变选择窗 |
| 10 | 10_vaccines | 疫苗：一个人的账，一群人的账 | 詹纳与天花；Salk 试验与效力；个人的好处与伤害；间接保护；边际接种者与搭便车 | 一个人的账，一群人的账 |
| 11 | 11_life_expectancy | 寿命：人类多活的几十年，从哪里来 | 预期寿命是平均数；「古人三十岁就死」的误读；水、食物、医学各给了多少；冈珀茨 | 一张生命表 |
| 12 | 12_risk_factors | 风险因素：治疗一个数字，是为了避开一件事 | 高血压与 VA 试验；替代终点的两个条件；CAST、ILLUMINATE、ACCORD vs 4S；还是绝对风险 | 治数字，还是治病 |
| 13 | 13_cancer | 癌症：身体里的一场演化 | 克隆演化；多阶段与年龄；两次打击；乘法效应；治疗是选择；靶向药 | 攒够几次突变 |
| 14 | 14_observational | 观察性证据：不能随机分组时，怎么知道吸烟致癌 | 多尔与希尔；英国医生研究；混杂；要多强的混杂；希尔九观点；激素替代与辛普森悖论 | 要多强的混杂 |
| 15 | 15_evidence_synthesis | 证据的总账：把几十项研究加起来，以及没被看见的那些 | 按精度加权；森林图；累积荟萃分析（链激酶）；发表偏倚（特纳 2008）；登记 | 漏斗图 |
| 16 | 16_one_patient | 一个病人：平均的证据，怎样变成这个人的决定 | 平均与个人；前列腺癌 PIVOT/ProtecT；竞争风险；价值与偏好；共同决策 | 现在做，还是等等看 |
| 17 | 17_health_economics | 一群人的账：钱有限时，一年健康的生命怎么算 | 机会成本；QALY；ICER；预算分配；阈值（NICE、Claxton）；救援冲动与公平 | 一笔预算 |
| 18 | 18_finale | 收官：三个问题，读懂任何一条医学新闻 | 回望；新闻稿的夸大（Sumner 2014）；三问清单；医学的边界；走向心理学 | 新闻解码器 |

Parts (kicker text, exact, from lessons.json): 00–02 `第一部分 · 看不见的身体：为什么「什么有效」这么难知道` · 03–04 `第二部分 · 有没有用：公平的比较，算清的好处` · 05–06 `第三部分 · 哪里出了错：诊断与筛查` · 07–08 `第四部分 · 值不值：剂量与伤害` · 09–11 `第五部分 · 入侵者：细菌、疫苗与多出来的寿命` · 12–14 `第六部分 · 慢慢来的病：数字、突变与做不了的实验` · 15–17 `第七部分 · 从证据到决定：总账、一个人、一群人` · 18 `第八部分 · 收官`.

**Seam rule:** the `.chain` left cell of lesson N = `batons["(N-1)-N"]` verbatim (00 uses `in00`); the right cell = `batons["N-(N+1)"]` + ` → NN+1` verbatim (18 uses `out18`, no arrow); the 下一步 callout **starts** with that same baton verbatim and then names `第 NN 课《h1》`. The subtitle retells the incoming question in narrative form ("上一课我们发现……"). verify.js enforces all of this — never paraphrase a baton.

---

## §3 House skeleton

```html
<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>NN · {h1} | 医学的逻辑</title>
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="../../../assets/theme.css" data-site-theme>
<script src="../../../assets/theme.js" data-site-theme></script>
</head>
<body>
<header class="topnav"><div class="inner"><a class="crumb-link" href="../../index.html">all_lessons</a><span class="crumb">/</span><a class="crumb-link" href="index.html">医学的逻辑</a><span class="crumb">/</span><span class="crumb">NN</span><span class="step-pill">第 {N+1} 课 / 共 19 课</span></div></header>

<main>

<p class="kicker">{part, exact}</p>
<h1>{h1, exact}</h1>
<p class="subtitle">{上一课我们发现…… retell the incoming question; state this lesson's job as a question}</p>

<div class="chain">
  <span><b>被什么逼出</b>{baton in, verbatim}</span>
  <span class="this"><b>本课</b>{2–3 sentences: the new idea this lesson adds}</span>
  <span><b>逼出下一课</b>{baton out, verbatim} → {NN+1}</span>
</div>

<div class="callout source-note"><div class="label">出处小注</div>{the lesson's main anchors from FACTS (study, year, venue); say that the widget's patients, drugs and numbers are a toy model's output (示意)}</div>

<div class="callout"><div class="label">本课路线</div>(1) … (2) … (n)。<strong>反直觉的是：……</strong></div>

<h2>一、…</h2>  … 5–8 numbered sections, one 「X、动手：{widget name}」 with an intro paragraph before and a "你会看到" paragraph after …

<div class="callout warn"><div class="label">模型的边界</div>… 这门课讲医学的逻辑，不是医疗建议：要不要接受某种检查或治疗，请和你的医生讨论。</div>
<div class="callout"><div class="label">回到主线</div>{tie back to the engine through the three questions}</div>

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

- 00's prev link: `<a href="index.html"><span class="dir">上一课</span><span class="ttl">← 课程总览</span></a>`. 18's next link: `<a class="next" href="index.html"><span class="dir">下一课</span><span class="ttl">回到课程总览 →</span></a>`; 18 has no 下一步 callout (its out-baton goes in the chain's right cell and in the closing paragraph), and its 自测 sits right before the footer.
- **自测 (self-check)** — exactly one `<section class="self-check">`, opening with `<h2>自测</h2>`, holding 2–3 `<details><summary>question</summary><p>answer</p></details>`, placed **after 一句话带走 and right before 下一步** (before the footer in 18). Questions make the reader *use* the lesson: compute a number, predict what changes when one knob moves, apply the idea to a case the lesson did not use, or explain why in one or two sentences. **At least one predict-or-apply question. Never a recall question** (「本课说的 X 是什么」), never a trick, never a fact the lesson did not teach, **never a question about the reader's own health**. Answers: the reasoning in 1–3 sentences, may point back (「见第三节」), add no new facts, and **every number in them is computed by a script you ran** (put it in `proto/wNN.js`). 00 and 18: two questions that tie the engine together. verify.js checks count, placement and form.
- Callouts: `.callout`, `.callout warn`, `.callout ok`, `.callout takeaway`, `.callout source-note`; also `.mini-flow`, `.trade-table`, `.prompt-list`, `.position-grid`, `.lesson-flow`, `p.ascii`, `span.math`.
- **Every `<div class="callout…">` closes with `</div>`, never `</p>`.** Run verify after every edit.
- Size 22–45 KB. Cross-refs inside the series: `第 NN 课《exact h1》` or bare `第 NN 课` (FILE numbers 00–18; the step pill shows N+1, prose never does). Sibling refs: `<a href="../../<track>/lessons/<file>">《Track》第 NN 课《exact h1》</a>` with the title from §7 — always with the series-name prefix, or verify reads it as an in-series reference.
- Prefer real, FACTS-backed cases (named trials with year, venue, n and absolute numbers) to invented ones; invented patients, diseases and drugs are fine and need no FACTS (「一种虚构的慢性病」「虚构的药 X」), but say they are invented.

## §4 Widget conventions

One `.widget` with `.title`, `.hint`, `.controls`, `.kpi-grid` of 3–5 `.kpi`, one `<canvas id="wNN-canvas" class="dist-canvas">`, optional `#wNN-note`; all ids `wNN-`; vanilla JS IIFE, `var`, no `Math.random`/`Date` (seeded LCG: `s = (Math.imul(s,1664525)+1013904223)>>>0`; Gaussian by Box–Muller with `while(u===0)u=r();`), DPR-aware `resize()` + `hFor(w)` stacked layout below 560 px; light canvas `#f8fafc`, slate text; 11 px labels (10 px when narrow). **No rotated canvas text** (put the y-axis label horizontally at the top-left). All text inside the canvas at 320 px. Look at `w03` in `03_fair_comparison.html` for a complete worked pattern (presets, select, checkbox, seed button, sliders, repeated-runs histogram).

**Colour convention for medicine (use consistently):** the treated arm / the intervention / the drug = indigo `#4f46e5`; the control / untreated / waiting arm = amber `#d97706`; harm, death, toxicity, resistant bacteria, false alarms = red `#dc2626`; benefit, "looks effective", people spared = green `#16a34a`; chance, noise, unpublished/unseen = violet `#7c3aed`; counterfactual, background, "would have been fine anyway" = slate `#94a3b8` (text/axes `#475569`/`#64748b`); thresholds, windows and theory curves = dashed slate, or a translucent band.

**The widget must COMPUTE** (formula, iteration, seeded simulation) — not animate a picture. Prototype in node first (`tools/med_qa/proto/wNN.js`) and *re-derive the spec's formulas yourself*: **if the spec's model is wrong or degenerate, fix it and say what you changed in your final reply — the model must be right, not literal.** KPI text never NaN/undefined/Infinity (print 「—」 or a sentence instead, e.g. 「没有发表的试验」「不会流行」); Chinese labels with units (人, 年, %, ‰, 每千人, 示意单位). Every control must change something visible (no dead sliders). 2–4 preset buttons that jump to the lesson's key cases and highlight when active (`className = 'primary'`; dragging a slider clears it). Seeded simulations show the seed and give a 「换一批运气」 button that changes it, so readers see the spread, not one lucky run. Units are 「示意单位」 unless FACTS gives the real one; fictional drugs, diseases and menus say so in the widget's `.hint`.

## §5 Per-lesson specs

(Writers: the Content bullets are a forced sequence — keep the order; the Widget block gives the model. Anything marked 【FACTS NN】 must come from that lesson's FACTS section; if the item is missing or under COULD NOT VERIFY, write qualitatively. "已核" numbers were produced by `proto/spec_check*.js` and are the model's, labelled 示意 in prose.)

### §5.0 Overrides from research (READ BEFORE YOUR SPEC — these beat anything written below)

The specs were drafted before the research came back and have been corrected against it; this list is the summary of what research changed or banned. Your FACTS file's COULD NOT VERIFY list is the full picture.

- **00 / 03** (lead-written): no "sealed envelopes" for MRC 1948 (write 「按随机数顺序装好卡片的信封」); MRC control deaths written 「十四五人」 (14 vs 15 sources disagree); no Sacks RCT percentage; no "bleeding killed Washington"; no Rush mortality numbers; Lind not "the first trial".
- **01**: Bernard 1849 quoted only in the English translation FACTS gives (no French); Cannon coined *homeostasis* 1926, book 1932; Wunderlich 1868 **without a sample size**; Protsiv 2020 drift is [~] (「约每十年 0.03 °C」 with 「据一项研究」); NCD deaths = **75% of non-pandemic deaths** (never "of all deaths"); no wound-healing times.
- **02**: common cold 「通常不到一周」, peak at 2–3 days (not 7–10 days); AOM: no placebo-arm percentage — use 「约六成孩子 24 小时内好转」 and the RR/NNTB/NNTH FACTS gives; Beecher only 「约三分之一」; Hróbjartsson & Gøtzsche cited as 「Cochrane 综述（2010 年版）」; no open-label-placebo numbers; no Kaptchuk numbers.
- **04**: WOSCOPS is [~] and only 「粗算约 5 年每 40 多人少 1 次」; no WOSCOPS 7.9%; 1995 pill scare numbers are 估计; no 4S here (4S belongs to 12).
- **05**: Gigerenzer training 「2007 年的一次培训」, cite as 「吉仁泽等人的报告」 (no publication year, or 「2007/2008」); **no Fagan nomogram**; **no 73% symptomatic rapid-test sensitivity** — use Cochrane 2025 asymptomatic 55.0% / 99.5% and its per-1,000 example; Yerushalmy 1947 coined the terms (no "tuberculosis" context); no D-dimer, no BCSC figures.
- **06**: Korea thyroid only 「十几倍 / 约 15 倍」 [~], no year range or rates; UK panel 2012 and ERSPC 2014 are [~] — use their 建议教学措辞 including the panel's own 「用不充分的数据做出的最佳估计」; no ERSPC 2009 numbers; neuroblastoma qualitative only.
- **07**: **no Trevan 1927**; no named Hill/Emax equation (draw 「示意曲线」); paracetamol is the leading cause of acute liver failure **in the US and UK** (never "worldwide"); no mercury background to Paracelsus.
- **08**: **no "typical pre-marketing trial size"** as a fact (the h1's 「几千人的试验」 is a hypothetical; prose says 「假设一场五千人的试验」); no WHO 1968 Uppsala programme; Vioxx only RR 4.25 (VIGOR) and 1.50 vs 0.78 per 100 person-years (APPROVe), no raw counts; the 88,000–139,000 estimate is Graham's **2004 Senate testimony** (a model estimate, contested), not a Lancet paper; Kefauver–Harris only 「1962 年收紧了新药审批」.
- **09**: **no Koch 1882, no Lister 1867**; Ehrlich: 「魔弹」 without a year, Salvarsan = compound 606, **found effective 1909** (with 秦佐八郎), Ehrlich's 1908 Nobel was for immunity (架构师补核); selective toxicity in general words only (「细菌有、人体细胞没有的东西」 — no 70S/80S); mutant selection window = Drlica & Zhao 2007 (架构师补核), MIC as a plain-language term without a source; Semmelweis: 18.3% (April 1847, single month) and 1841–46 averages are **two separate series**; AMR: WHO 「2021 年与超过 470 万例死亡相关」 [V] and GRAM 2024 1.14 million attributable [~] with the 归因/相关 distinction spelled out; **no Murray 2022**.
- **10**: smallpox 「1980 年 5 月，WHO 宣布根除」 only (no 8 May / WHA, no "唯一"); no Salk state counts; **no R₀ for any real disease** (R₀ belongs to biology and is not in our FACTS); the "elaborate fraud" phrase is a **BMJ editorial's**, not Deer's.
- **11**: 1800 world life expectancy 「不到 30 岁」 (OWID 28.5; pre-1950 is a rough estimate); France 1816 figures are 「15 岁的人预期活到 58 岁」 (an age, not remaining years); Szreter 1988 one sentence only; Omran 1971 without stage names; **no WHO "47%"**; Bunker: 「医疗大约贡献了 5 年」 (do not add "of 30").
- **12**: **no Framingham / Kannel / "risk factor" coinage**; VA 1967 **only** 143 men, 27 of 70 placebo with serious events, stopped early — no treatment-arm count, no NNT; Fleming & DeMets 1996 title only; no 4S arm sizes (use 12% vs 8%); Rose 1985 [~]: only the two-questions framing, **not** the prevention-paradox sentence as a quote.
- **13**: Armitage & Doll 1954 verified (架构师补核: 5–7 stages, incidence ∝ age^(r−1)); no Hanahan & Weinberg (best not mentioned); no CRUK age split; imatinib 「2001 年」 (no month); no Tomasetti & Vogelstein; no adaptive therapy.
- **14**: Doll & Hill 1950 verified only as 「伦敦 20 家医院」 + the 50× quotation (架构师补核) — **no 649/2 counts**; Cornfield 1959 title-level only (no "9 times"); E-value definition = VanderWeele & Ding 2017 (架构师补核) but **the formula is not credited to them** (「按 2017 年提出的『E 值』思路，部件算出……」); no Wynder & Graham, no Fisher, no 1964 Surgeon General; Nurses' Health Study only as 「此前的观察性研究普遍显示……」 with no RR; Charig labels 「开放手术 vs 一种微创（经皮）手术」.
- **15**: no Archie Cochrane 1972 book, no Liggins & Howie; no ICMJE/FDAAA dates; **no Egger test by name** (funnel asymmetry as a concept is fine); no magnesium/ISIS-4; **no ISIS-2 star-sign subgroup**; no Ioannidis 2005; Lau 1992: no "textbooks were N years late".
- **16**: no SPCG-4; **no ProtecT functional-outcome percentages**; no Stacey decision-aid numbers (shared decision-making described qualitatively, uncited); no ether 1846; **no real life-table figures** (the widget's survival is the model's, reused from 11).
- **17**: QALY definition, origin (Pliskin 1974 thesis; Zeckhauser & Shepard 1976 first in print) and NICE founded 1999 **verified** (架构师补核); no EQ-5D; NICE 2025 change is [~] — use its 建议教学措辞, no start date; Bertram 2016 weakened to 「讨论了其利弊与局限」; no OECD spending, no Oregon priority list numbers (only the 1992 ADA finding from 架构师补核), no Jonsen "rule of rescue" by name (the idea in plain words is fine).
- **18**: no "Know your chances", no Haneef spin study; Sumner 2014 is observational — 「新闻的夸大，多半在新闻稿里就已经出现」, never "press releases cause".

### 00 导览：放血两千年——为什么「什么有效」这么难知道 — (lead-written exemplar)

Done by the architect. Widget w00 (医生的账本): presets δ = +5 / +10 / +2 / −5 points (m0 20%, 100 patients/yr). 已核: 1,092 per group and ~21.8 yr to see +5 points; +10 → 291, 5.8 yr; +2 → 6,507, 130.1 yr; with a comparison group seed 1 stable from year 16. Read it before writing anything; its 地图 table and red-lines section set the series' tone.

### 01 身体：一台会自己拉回来的机器
- Content: (1) baton: 不放血的病人大多也会好——一个没人去治的身体，为什么常常自己好？ (2) 内环境（milieu intérieur）：Bernard 1849【FACTS 01, English translation only】；Cannon 1926 造词「稳态（homeostasis）」，1932 成书【FACTS 01】。(3) 负反馈：设定点、感受器、效应器；体温一天里在 36.4–37.5 °C 间起落【FACTS 01】；**发烧不是调节坏了，是设定点被调高了**（PGE2 机制，按 FACTS 措辞）。Wunderlich 的 37 °C 与近两百年的漂移【FACTS 01，[~] 照建议措辞】。(4) 动手：自己拉回来。(5) 调节怎样失灵，三种方式，正好对应部件的三种预设：**一个效应器没了**——胰岛素与 1922 年的 Leonard Thompson、1923 年诺贝尔奖【FACTS 01】，糖尿病的诊断线（WHO 2006 空腹血糖阈值，**这是诊断定义，不是治疗建议**）与 2022 年约 8.3 亿患者【FACTS 01】；**扰动超过能力**——代偿与失代偿（部件里 3.5 > 上限 3）；**调节器和药较劲**——耐受与停药反弹（一般性说法，不点任何真实药物名、不给剂量）。(6) 慢性病是调节点慢慢漂、调节器慢慢坏：WHO 2021 年非传染性疾病 ≥4300 万死亡、占非大流行死亡的 75%【FACTS 01】——为 11、12 埋线。(7) 心智也是一台自我维持的调节系统，可能掉进自我维持的回路 → cite 《心理学》第 25 课（不重讲）。Bridge → 02：症状自己起落，于是「刚做了什么」就会被记功。
- Widget 「自己拉回来」: 离散 PI 调节，x = 偏离正常的量。每步 **x ← x + d + u − c，c = g·x + I（|c| ≤ 上限 3），I ← I + h·x（|I| ≤ 3）**；d = 外来扰动（一次脉冲或持续推力），u = 药（在 t 20–80 之间持续推 x）。控件：扰动类型 select（一次扰动 / 持续推力 / 药，停药）、扰动大小（0–8）、调节器强弱（正常 g .3 h .05 / 变弱 g .05 h .005，用 select 或滑块）、时间 140 步。画：x(t) 曲线，灰带 ±1 =「正常范围」，药作用的时段用浅 indigo 底色；扰动 amber、x 线 indigo、反弹段 red。KPI：最大偏离、回到正常范围用了几步（或「回不来」）、药还剩几成作用（药模式）、停药后的反弹。Presets：「一次扰动」（脉冲 5）、「调节变弱」、「超出能力」（持续 3.5）、「药与耐受」（药 2）。**已核：脉冲 5 → 12 步回到 ±1，回摆最低 −1.19；调节变弱 → 53 步；持续 1.0 → 完全代偿（x 回到 0）；持续 3.5 → 失代偿，x 在第 30/60/139 步为 16.1/31.1/70.6；药 2（t 20–80）→ 早期峰值 4.37，到第 79 步药效剩 0%，停药后反弹到 −4.37。** **反直觉：一直在起作用的药，最后被身体完全抵消（剩 0%）；一停药，反弹的幅度和起初的药效一样大（4.37 对 −4.37）。** 同一台机器也解释了 02：多数偏离自己回来，「好了」就不需要药。
- 自测 ideas: 调节变弱时，同样的扰动要多久才回来（53 步）→ 为什么老人和重病人更「经不起」；预测：持续推力从 2.5 加到 3.5 会怎样（越过上限，失代偿）。

### 02 「我用了就好了」：自然病程、回归与安慰剂
- Content: (1) baton. (2) 嫌疑一：病会自己好。普通感冒通常不到一周、第 2–3 天最重【FACTS 02 CDC】；急性中耳炎：约六成孩子 24 小时内好转，抗生素在 24 小时时没有差别（RR 0.89），到第 2–3 天 RR 0.71、NNTB 20，不良事件 NNTH 14【FACTS 02 Cochrane 2023】——**这是一组数字，不是用药建议**；腰痛一个月内平均减轻约 58%（[~]）【FACTS 02】。(3) 嫌疑二：人在最难受的时候才去找药——回归均值。**cite 《心理学》第 07 课（它拥有回归均值和「什么也不做的诊所」部件），这里一段话 + 本课部件的「最难受那天」预设即可，不重讲。** (4) 嫌疑三：安慰剂。Beecher 1955 「约三分之一」的说法与 Kienle & Kiene 1997 的批评【FACTS 02】；Cochrane（2010 年版）：总体 RR 0.93，主观结局 SMD −0.23、疼痛 −0.28，「总体上没有发现重要的临床效应」【FACTS 02】——所谓安慰剂效应，很大一部分是嫌疑一和嫌疑二；真正的安慰剂作用不大，主要在主观感受上。疼痛为什么受期待影响 → cite 《心理学》第 10 课（一句）。(5) 动手：证言机。(6) 三个嫌疑同时在场时，一个人的经验分不出真假疗法（部件：无效 91.6% vs 真有效 97.6%）——唯一的办法是同时看一组没用它的人。(7) Bridge → 03.
- Widget 「证言机」: 1000 个模拟病人，种子 LCG。每人症状 **S(t) = A·(t/T)·e^{1−t/T} + σ·噪声**（自限的病：A ∈ [0.8,1.2]，峰值日 T ∈ [1.5,3.5]；慢性病：基线恒为 0.6），σ = 0.15。第 d 天开始用「疗法」（或在前 d 天里最难受的那天开始），w = 3 天后判断：**S(d+w) − b − e < S(d) − 0.05 → 「感觉好了」**；b = 期待带来的报告偏差，e = 疗法真正的作用。同时模拟一组平行的「什么也没用」的人（另一套噪声，b = e = 0）。控件：病的类型 select（自限 / 慢性起伏）、开始用的那天（1–5）、checkbox「在最难受的那天开始」、真正的作用 e（0–0.3）、期待偏差 b（0–0.2）、「换一批运气」。画：上，8–10 条示意症状曲线和开始日的竖线；下，两根条：「用了，感觉好了」（indigo）vs「没用，也好了」（amber），差值标在中间。KPI：用了之后说好了的比例、没用也好了的比例、两者之差（百分点）、疗法真正的作用（设定值，示意）。Presets：「自限的病，第 3 天开始」、「一病就用」（第 1 天）、「慢性病，最难受那天开始」（7 天内最难受）、「真有一点用」（e .15）。**已核（种子 7）：自限、第 3 天 → 91.6% vs 对照 91.1%；第 1 天 → 32.6% vs 33.7%；加期待偏差 b .1 → 96.8% vs 91.1%；慢性、任一天 → 43.5% vs 39.2%；慢性、最难受那天 → 86.8% vs 86.0%；真有作用 e .15 → 97.6% vs 91.1%。** **反直觉：一个完全无效的疗法，用过的人九成会说「我用了就好了」（91.6%）——和什么都不用的人一样多（91.1%）；一个真有用的疗法（97.6%）在证言里几乎和它分不开。**
- Dedup: regression → psych 07; pain/expectation → psych 10; therapy and mental disorders → psych 25–26 (one link in 常见误解 at most).

### 03 公平的比较：对照、随机与盲法 — (lead-written exemplar)

Done by the architect. Widget w03 (谁进哪一组): doctor-chooses default → useless drug looks like RR 0.45, 100% of 200 repeats "effective"; coin → median 1.01, 8%; historical control → 0.70, 83%; unblinded assessor → 0.85, 32%. Read it for the model-simulation house style (repeated runs, seed button, histogram of 200 trials).

### 04 算清好处：相对风险、绝对风险与需治疗人数
- Content: (1) baton: 「少了三成」落到你身上是多少？ (2) 同一个结果的三种说法：相对风险降低（RRR）、绝对风险降低（ARR）、需治疗人数（NNT = 1/ARR）——Laupacis, Sackett & Roberts 1988 NEJM 提出 NNT【FACTS 04】；页上推导 NNT。(3) 基线风险决定 NNT：ASCOT-LLA 2.67% vs 1.65%、RRR 36%、约 3.3 年 NNT ≈ 98【FACTS 04】；WOSCOPS 只按 [~] 措辞。(4) 动手：一千个人。(5) 伤害也这样数：需伤害人数（NNH）；1995 年英国避孕药恐慌——「风险翻倍」其实是 7000 分之 1 变成 7000 分之 2；随后约 1.3 万例额外的人工流产（估计）【FACTS 04】。(6) 人怎样读数字：Fahey 1995（140 人里只有 3 人看出几种说法是同一个结果）；Mühlhauser 2006；乳腺筛查「1000 名女性里少 1 人」【FACTS 04，照原措辞】。(7) 好处与伤害放在同一把尺上：伤害率不随基线变，好处随基线缩 → 低风险时伤害多于受益。Bridge → 05：所以先得知道这个人风险多大。
- Widget 「一千个人」: 40×25 的 1000 人图标阵。基线风险 p0（0.1%–50%，对数），相对风险 RR（0.2–2.0；<1 = 好处，>1 = 伤害），副作用率 hr（0–5%）、checkbox「显示副作用」。**ARR = p0·(1−RR)，NNT = 1/|ARR|（RR>1 时叫 NNH），每千人受益 = 1000·ARR，每千人受害 = 1000·hr**。图标颜色：本来就没事（slate）、用不用都会出事（red）、因为治疗而免于出事（green）、因为治疗反而出事（RR>1 时，red 加深色边）、副作用（小 red 点，叠在任何图标上）。人数不到 1 时 KPI 写「不到 1 人（x.x）」。KPI：相对风险变化、绝对风险变化（百分点）、需治疗人数 / 需伤害人数、每千人受益 : 受害。Presets：「高风险的人」（p0 20%，RR 0.7）、「低风险的人」（p0 1%，RR 0.7）、「风险翻倍」（p0 1/7000 ≈ 0.0143%，RR 2 — 若滑块下限 0.1%，就让这个预设单独设 p0；在 KPI 里写「每 7000 人多 1 人」）、「好处与伤害」（p0 1%，RR 0.7，hr 1%）。**已核：p0 20%、RRR 30% → ARR 6%、NNT 17、每千人少 60；5% → NNT 67；1% → NNT 334、每千人 3；0.1% → 3334；p0 1/7000、RR 2 → 每 7000 人多 1 人、NNH 7000；副作用 1%：p0 20% 时受益 : 受害 = 60 : 10，p0 1% 时 3 : 10。** **反直觉：同一个「减少三成」，在高风险的人里是一千人少六十个，在低风险的人里是一千人少三个；低风险时，一个 1% 副作用的疗法伤害的人比受益的还多。**

### 05 诊断：一次检验的意义，取决于检验之前有多可能
- Content: (1) baton. (2) 吉仁泽的问题：患病率 1%、敏感度 90%、假阳性率 9%，一个阳性的女性真患癌的可能？160 名妇科医生的回答；换成自然频数后从约五分之一到近九成答对【FACTS 05】。页上用 1000 人的自然频数算出「约十分之一」。(3) 敏感度和特异度——Yerushalmy 1947 造词【FACTS 05】；它们属于检验本身；阳性预测值随被检人群的患病率变。(4) 似然比：LR+ = 敏感度/(1−特异度)；**验前比值 × 似然比 = 验后比值**【FACTS 05】，页上推导；粪便潜血的示意例子（LR+ ≈ 7.4、PPV 10%）【FACTS 05】。(5) 动手：验前、验后。(6) 验前概率从哪来：被检的是谁——症状、病史、所在的人群；同一个检验在门诊里和在无症状人群里意义完全不同；Cochrane 2025：快速抗原检测用在无症状、患病率 0.5% 的人群，阳性里约六成是假的（每 1000 人约 6.7 人阳性、约 4.0 人其实没病）【FACTS 05】。再查一次：两次独立阳性把 1% 抬到约 50%（部件）——**真实的两次检验往往并不独立**。(7) 那条线划在哪：阳性的门槛在敏感度和特异度之间取舍 → cite 《犯罪心理学的逻辑》第 01 课（它拥有基率、区分度与阈值），一段话。Bridge → 06：给没有症状的一大群人做检验呢？
- Widget 「验前、验后」: 患病率（验前概率）p（0.1%–60%，对数）、敏感度 se（50–99%）、特异度 sp（80–99.9%）、checkbox「再独立查一次（两次都阳性）」。**PPV = se·p / (se·p + (1−sp)(1−p))；漏诊率 = (1−se)p / ((1−se)p + sp(1−p))；LR+ = se/(1−sp)，LR− = (1−se)/sp；两次阳性：验后比值 = 验前比值 × LR+²。** 画：上，一万人的自然频数树（有病 / 没病 → 阳性 / 阴性，四个方块按人数比例，真阳性 green、假阳性 red、漏诊 amber、真阴性 slate）；下，一条 0–100% 的概率轴，箭头从「验前」指到「验后」。KPI：阳性者里真有病的比例、阴性者里被漏掉的比例、阳性似然比、每一万人里真阳性 / 假阳性人数。Presets：「筛查人群（1%）」、「有症状的门诊（30%）」、「极罕见（0.1%）」、「快速检测·无症状（0.5%，se 55%，sp 99.6%）」。**已核：1%、se 90、sp 91 → PPV 9.2%、LR+ 10、LR− 0.11、阴性漏诊 0.11%；30% → 81.1%；0.1% → 1.0%；50% → 90.9%；两次独立阳性（1%）→ 50.3%；一万人 @1% → 有病 100、真阳性 90、假阳性 891；0.5%、se 55、sp 99.6 → PPV 40.9%（sp 99.5 → 35.6%），LR+ 137.5；30%、se 55、sp 99.6 → 98.3%，但阴性里仍有 16.2% 漏诊。** 注意：Cochrane 页面的「每千人 4.0 个假阳性」对应特异度约 99.6%；部件预设用 99.6%，prose 引 FACTS 的每千人数字。**反直觉：一个对病人和健康人都九成准的检验，用在患病率 1% 的人群里，阳性有九成是错的（PPV 9.2%）。**

### 06 筛查：早发现，为什么不一定活得更久
- Content: (1) baton. (2) 筛查是什么：给没有症状的人做检验。「早发现」听上去一定好；WHO 1968 Wilson & Jungner 十条原则里最常被忘的一条：先得了解这种病自己会怎么发展【FACTS 06】。(3) 领先时间：PSPI 的示意例子——67 岁确诊、70 岁死，5 年生存率 0%；60 岁查出、仍 70 岁死，5 年生存率 100%【FACTS 06】。(4) 过度诊断与病程长度偏倚：定义【FACTS 06】；PSPI 示意：1000 名进展性癌症 44% 存活 + 2000 名非进展性 → 81%【FACTS 06】。(5) 动手：早发现的账。(6) 唯一诚实的尺子是死亡率（随机分「邀请筛查 / 不邀请」后数死于此病的人）：美国 20 种实体瘤 5 年生存率的变化与死亡率的变化完全不相关（r = 0.0）；美英前列腺癌 5 年生存率 98% vs 71%，死亡率每 10 万 26 vs 27【FACTS 06】；韩国甲状腺癌（[~]）。(7) 诚实地数出来的账：英国 2012 独立评审（[~]）——1 万名女性筛查 20 年，约避免 43 人死于乳腺癌、约 129 人被过度诊断；ERSPC（[~]）——约邀请 781 人、多诊断约 27 人，少 1 人死于前列腺癌【FACTS 06】。**不做「该不该筛」的结论——那是 16 课「对这个人」的问题；这里只教怎么数。** 神经母细胞瘤只作定性例子。Bridge → 07.
- Widget 「早发现的账」: 每 1000 名受筛者在项目期间有 P = 20 例进展性癌症。不筛：临床发病时确诊，确诊后存活 X ~ 指数分布（均值 M = 4 年，用 200 格分位数网格代替随机）。筛查：比例 s = 0.7 被提前发现，领先时间 L ~ 指数（均值 λ，滑块 0–4 年），与 X 独立；被提前发现的进展性病例中比例 b 被治愈（滑块 0–0.3，「筛查真正的好处」）；另有 O 例非进展性病变只被筛查发现（滑块 0–20，「过度诊断」），全部「存活」。生存从确诊日算，5 年为界；死亡数按临床发病后 15 年内计。**不筛：5 年生存 = P(X>5)；筛查：存活者 = (1−s)P·P(X>5) + (sP − bsP)·P(L+X>5) + bsP + O，除以 (P+O)；死亡 = (1−s)·死亡率 + (sP − bsP)·P(X≤15)。** 画：两条时间线示意（确诊点、死亡点）+ 四根条：五年生存率（不筛 amber / 筛 indigo）与死于此病的人数（不筛 / 筛），过度诊断用 violet 叠在「被诊断人数」上。KPI：五年生存率（不筛 → 筛）、每千人死于此病（不筛 → 筛）、被诊断的人数、其中过度诊断。Presets：「只有领先时间」（O 0、b 0）、「加上过度诊断」（O 6、b 0）、「筛查真有好处」（O 6、b 0.2）、「过度诊断很多」（O 15）。**已核：只有领先时间 → 5 年生存 28.5% → 42.9%，死亡 19.5 = 19.5；加过度诊断 O 6 → 56.1%，死亡不变，诊断 20 → 26；b 0.2 → 61.6%，死亡 19.5 → 16.77；O 15 → 67.4%；λ 0.5 → 47.3%。** **反直觉：五年生存率翻了一倍（28.5% → 56.1%），却没有少死一个人（19.5 = 19.5）；真有好处时（b 0.2）死亡只少了不到 3 人，生存率却比「毫无好处」时只多几个点——生存率根本量不出筛查有没有用。**

### 07 剂量：同一种东西，多了就是毒
- Content: (1) baton. (2) 帕拉塞尔苏斯 1538 年的原句与它的重心（剂量让一物**不**成为毒）【FACTS 07】。(3) 量与效是一条曲线：效果随剂量升高、趋于饱和；毒性有自己的另一条曲线；治疗指数 TD50/ED50（或早期的 LD50/ED50）、治疗窗【FACTS 07】——用「示意曲线」，不引 Hill/Emax 出处；窄治疗指数的药（地高辛、华法林、锂盐）「常要抽血测浓度」，**只记性质，不记剂量**【FACTS 07】。(4) 时间：一剂药进来、被一级消除——半衰期；1/2/3/4/5 个半衰期剩 50/25/12.5/6.25/3.1%；按时给药一次次叠加，约 4–5 个半衰期到稳态；长半衰期药用负荷剂量【FACTS 07】。累积因子在页上推导：**R = 1/(1 − 2^{−τ/t½})**。(5) 动手：虚构药 X。(6) 同样的服法、不同的人：清除变慢（肝肾功能变差，一般性说法），半衰期翻倍 → 稳态峰值 6 → 10.24，第 32 小时越过中毒线；对乙酰氨基酚：美国与英国急性肝衰竭的头号原因，伤肝的是代谢副产物 NAPQI，平常剂量来得及清、过量清不过来【FACTS 07】——**不写任何剂量**。咖啡因的半衰期 → cite 《饮品的逻辑》第 02 课；酒精在身体里 → 《酒的逻辑》第 17 课（各一句）。(7) Bridge → 08：可预料的伤害放进窗里了，罕见的呢？
- Widget 「虚构药 X 的血药浓度」: 一室模型，分布容积 1，静脉推注（瞬时进入）。**C(t) = Σ D·2^{−(t − nτ)/t½}（对所有 n·τ ≤ t）**；负荷剂量 = 第一剂乘 R（让第一剂就到稳态峰值）。有效线 MEC = 2、中毒线 MTC = 8（示意单位，green 带 = 治疗窗，上方 red）。控件：每剂 D（1–6）、间隔 τ（4–24 h）、半衰期 t½（2–32 h）、checkbox「第一剂用负荷剂量」；画 0–96 h（若 t½ 大，可延长到 120 h）。KPI：积累倍数 R、稳态峰值 / 谷值、从第几剂起谷值也在有效线以上、何时首次超过中毒线（或「不会」）。**不要做「多久达到有效线」的 KPI**——推注后瞬间就超过了，没有意义。Presets：「刚刚好」（D 3、τ 8、t½ 8）、「清除变慢」（t½ 16）、「负荷剂量」（刚刚好 + 负荷）、「间隔太长」（τ 12）。**已核：刚刚好 → R 2、稳态峰 6、谷 3、首剂谷 1.5（低于有效线），从第 2 剂起谷值在线上（2.25）；t½ 16 → R 3.41、峰 10.24、谷 7.24，第 32 小时超过中毒线；t½ 24 → 峰 14.54，第 24 小时超线；负荷 → 首剂峰 6、谷 3，一开始就在稳态；τ 12 → R 1.55、峰 4.64、谷 1.64（谷值落到线下）；t½ 4 → 峰 4、谷 1；稳态分数 1–5 个半衰期：0.5/0.75/0.875/0.938/0.969。** **反直觉：同样的药、同样的服法，只要身体清除慢一半，结果就不只是「药效长一点」——它一剂一剂往上叠，稳态峰值从 6 涨到 10.24，在第五剂（第 32 小时）越过中毒线。**

### 08 罕见的伤害：几千人的试验，为什么看不见万分之一
- Content: (1) baton. (2) 沙利度胺：1957 年西德上市的镇静药；一万多名受影响的婴儿；1961 年 11 月 Lenz、12 月 McBride（[~]）；美国 FDA 的 Kelsey 因数据不够没批【FACTS 08】。(3) 算术：一场 n 人的试验里，至少看到 1 例发生率 p 的伤害的概率 = **1 − (1−p)<sup>n</sup>**（页上推导）；一例都没看到时，95% 上限约 3/n——「三的法则」（Hanley & Lippman-Hand 1983 JAMA）【FACTS 08】。**用「假设一场五千人的试验」，不说「上市前试验通常几千人」**。(4) 动手。(5) 上市之后人多了，可伤害要从背景里冒出来：沙利度胺造成的畸形本来极少见 → 一冒头就显眼；罗非昔布增加的是心脏病——本来就常见：VIGOR RR 4.25、APPROVe 每 100 人年 1.50 vs 0.78、2004 年 9 月 30 日撤市、全球超过 8000 万人用过；FDA 分析师的估计（[~]，2004 年参议院证词，模型估计、有争议）【FACTS 08】。(6) 系统：1962 年美国收紧审批（[~]）；1964 年英国黄卡（[~]）【FACTS 08】——上市后监测是这门算术的必然结论。(7) Bridge → 09.
- Widget 「看得见万分之一吗」: 两栏。**试验栏**：真实发生率 p（1/100–1/100,000，对数）、试验人数 n（100–100,000，对数）、「换一批运气」：用种子模拟 20 场同样的试验，画 20 个小格，每格写看到的例数（0 例用 slate，≥1 例用 red）。**P(≥1) = 1 − (1−p)<sup>n</sup>；三的法则上限 = 3/n；95% 把握看到 ≥1 例所需人数 = ln 0.05 / ln(1−p)。** **上市栏**：用药人数 N（10<sup>4</sup>–10<sup>7</sup>）、同类事件的背景发生率（0 / 万分之一 / 千分之一，select）；药造成的例数 = N·p，背景例数 = N·bg，信号强度 = 药造成的 / √背景（背景 0 时写「一冒头就显眼」）。KPI：至少看到 1 例的概率、一例没看到时最多能说「低于」多少、要多少人才有 95% 把握看到 1 例、上市后的信号强度。Presets：「五千人的试验」（p 1/10,000、n 5000）、「三万人」（n 30,000）、「上市后，背景罕见」（N 100 万、bg 1/10,000）、「上市后，背景常见」（bg 1/1000）。**已核：p 1e-4、n 5000 → P(≥1) 39.3%（一例都看不到 60.7%），上限 1/1667，95% 需要 29,956 人；n 1000 → 9.5%；n 30,000 → 95%；p 1e-3、n 3000 → 95%；上市 100 万人：药造成 100 例；背景 1/10,000 → 背景 100 例，信号 10；背景 1/1000 → 背景 1000 例，信号 3.2。** **反直觉：五千人的试验有六成机会一例都看不到万分之一的伤害；就算一例没有，也只能说「低于约 1/1667」；上市后同样是 100 例，落在罕见背景上一眼就看到，落在常见背景上几乎被淹没。**

### 09 细菌与抗生素：只打敌人的药，和敌人的演化
- Content: (1) baton: 有没有一种药，目标在入侵者身上？ (2) 看不见的敌人：塞麦尔维斯——维也纳两个产科 1841–1846 平均约 10% vs 不到 4%；1847 年 5 月中旬推行氯化石灰洗手，第一产科 4 月 18.3% → 6 月 2.2%（**单月数字，与年平均分开写**）【FACTS 09】。（不写 Koch、Lister。）(3) 魔弹：埃尔利希想要只打病原体、不碰人的药；1909 年与秦佐八郎找到第 606 号化合物【FACTS 09 架构师补核】。选择性毒性的原理：打细菌有、人体细胞没有的东西（一般性说法）——所以治疗窗可以很宽（回扣 07）。(4) 青霉素：Fleming 1928；1940 年 5 月 25 日 8 只小鼠 4 对 4；7 月 50 只；1941 年警察 Albert Alexander 因药用尽而复发去世；1945 年诺贝尔奖【FACTS 09】。(5) 耐药是选择：cite 《生命的逻辑》第 17 课（耐药是选择）与第 06 课（抗性突变在接触药物之前就有）——**不重讲**；本课新加的是浓度这一维。(6) 动手：突变选择窗（Drlica & Zhao 2007【FACTS 09 架构师补核】）。(7) 疗程与负担：Llewelyn 2017（[~]，观点分析文章、不是试验、问题仍在研究，**不得写成可以停药的建议**）；WHO 2021 年与超过 470 万例死亡相关、GRAM 2024 归因约 114 万（[~]，写明归因/相关口径）；滥用推动耐药【FACTS 09】。Bridge → 10.
- Widget 「突变选择窗」: 两种虚构细菌：敏感菌 S（MIC<sub>S</sub> = 1，示意浓度单位）和耐药突变株 R（MIC<sub>R</sub> = 8，滑块 2–16）。药浓度 C 恒定（滑块 0–32，按 0, 0.5, 1, 2, 4, 8, 16, 32 的对数刻度）。每种菌的净增长率 **r<sub>i</sub> = g·(1 − x²)/(1 + x²)，x = C/MIC<sub>i</sub>**（x<1 增长，x>1 净死亡），g = 每天对数增长率（示意）；共享容量 K = 10<sup>10</sup> 的逻辑斯谛竞争；起始 S<sub>0</sub> = 10<sup>9</sup>、R<sub>0</sub> = 10<sup>3</sup>（感染一开始就有少数耐药突变株——《生命的逻辑》第 06 课）；积分 10 天；数量 < 1 时记为清除。画：对数纵轴上 S（amber）与 R（red）的 10 天曲线；底部一条浓度轴，[MIC<sub>S</sub>, MIC<sub>R</sub>] 之间涂 violet =「选择窗」，当前 C 用 indigo 竖线标出。KPI：10 天后细菌总数、其中耐药菌占比、结局（敏感菌占优 / 耐药菌占优 / 被压住 / 清除）、当前浓度在窗内还是窗外。Presets：「不用药」（C 0）、「浓度落在窗里」（C 2）、「窗的上沿」（C 8）、「高于窗」（C 16）。**已核：C 0 / 0.5 → 总数 10<sup>10</sup>、耐药占比 ≈ 0；C 2 → 耐药菌占 100%、约 3.9×10<sup>9</sup>；C 4 → 耐药 4.4×10<sup>7</sup>；C 8 → 耐药停在 10<sup>3</sup>；C ≥ 16 → 清除。** **反直觉：一个不够高的浓度，比完全不用药更会养出耐药菌——不用药时耐药菌几乎为零，浓度落在窗里时，药替耐药菌清了场，10 天后满是耐药菌。** 模型的边界必须说明：浓度在真实身体里一直在变（07 课）、免疫系统会帮忙、真实的「窗」因药因菌而异；**这个部件不是给药建议，「浓度越高越好」也不是结论**（高浓度有 07 课的毒性）。

### 10 疫苗：一个人的账，一群人的账
- Content: (1) baton. (2) 詹纳 1796 年 5 月 14 日、Phipps（按今天的伦理不可接受，一句点出）、1798 年发表；1980 年 5 月 WHO 宣布天花根除【FACTS 10】。(3) 疫苗打在健康人身上，怎么知道有用：Salk 1954——约 180 万儿童；安慰剂区 200,745 人中 33 例麻痹型 vs 201,229 人中 115 例 → 效力 ≈ 71%（页上算：VE = 1 − RR），约每 2,460 名儿童接种少 1 例（一个流行季）；家长不同意而没接种的那组（121/338,778）比安慰剂组还低——自选的组不可比（回扣 03）；观察对照区算出约 62%——设计不同，答案不同【FACTS 10】。(4) 一个人的账：好处 = 效力 × 被感染的风险；伤害：过敏性休克约每百万剂 1.31 例（McNeil 2016）、MMR 后约每 3000–4000 名儿童多 1 次热性惊厥（Barlow 2001）；MMR 与自闭症：Wakefield 论文 2010 年撤稿、作者被除名，Hviid 2019 年 65 万多名丹麦儿童 HR 0.93——**直接说「不会导致自闭症」，不做平衡**【FACTS 10】。(5) 一群人的账：间接保护——给婴儿打的肺炎球菌结合疫苗让没打的成年人发病少 8%–32%（Whitney 2003）【FACTS 10】；群体免疫阈值 1 − 1/R<sub>0</sub> → cite 《生命的逻辑》第 17 课（**它拥有 R₀、SIR 和阈值**）；本课新加的是效力不到 100% 时：需要的覆盖率 = (1 − 1/R<sub>0</sub>)/VE（页上推导）。(6) 动手。(7) 边际接种者与搭便车：覆盖率越高，每多打一针挡住的感染越多，可不打的人自己的风险越小——私人理由和公共价值反向走 → cite 《经济的逻辑》第 09 课 和 《政治的逻辑》第 02 课；WHO 2025 年麻疹约 7.2 万人死亡、第一剂覆盖率 84%（2026 年 11 月页面）；Shattock 2024 模型估计 50 年约避免 1.54 亿例死亡【FACTS 10】。Bridge → 11.
- Widget 「一个人的账，一群人的账」: 「全有或全无」的疫苗（接种者中比例 VE 完全免疫）。R<sub>0</sub>（1.5–18，示意）、效力 VE（50–99%）、覆盖率 c（0–99%）。有效再生数 R<sub>eff</sub> = R<sub>0</sub>(1 − VE·c)；最终规模 z 解 **z = 1 − e<sup>−R<sub>eff</sub>·z</sup>**（迭代；R<sub>eff</sub> ≤ 1 时 z = 0，KPI 写「不会流行」）；未接种者被感染风险 = z，接种者 = (1 − VE)·z，人群总感染 = (1 − VE·c)·z；边际：c 增加 0.01 时总感染减少量 ÷ 0.01 =「每多接种一人少几次感染」。画：横轴覆盖率 0–100%：总感染（red）、未接种者的风险（amber）、边际挡住的感染（green，右轴）三条曲线，当前 c 一条 indigo 竖线，群体免疫所需覆盖率一条虚线。KPI：R<sub>eff</sub>、未接种者被感染的风险、每多接种一人少几次感染、达到群体免疫需要的覆盖率（> 100% 时写「这支疫苗单靠接种达不到」）。Presets：「传染性很强（R₀ 12，示意），覆盖 90%」、「再多 5%（95%）」、「传染性中等（R₀ 3，VE 90%，覆盖 70%）」、「越过门槛（R₀ 3，覆盖 75%）」。**已核：R₀ 12、VE 95% → 阈值 0.917，需覆盖 96.5%；边际：c 0 → 0.95，0.8 → 1.10，0.9 → 1.37，0.95 → 1.72；未接种者风险：c 0.9 → 70.9%，c 0.95 → 27.6%；R₀ 3、VE 90%：需覆盖 74.1%，c 0.7 → 边际 1.68、未接种者风险 19.1%，c 0.75 → 不会流行；R₀ 1.5、VE 60%、c 0.5 → 需覆盖 55.6%。个人账（示意，可作自测）：伤害每剂百万分之一、感染后严重并发症千分之一、不接种被感染概率 90% → 每百万接种者避免约 855 例并发症 vs 1 例伤害；被感染概率 1% → 9.5 vs 1；零 → 0 vs 1。** **反直觉：接种的人越多，每多打一针挡住的感染越多（0.95 → 1.72），可不打的那个人自己的风险却越小（70.9% → 27.6%）——私人的理由恰恰在公共价值最大的时候变弱。**

### 11 寿命：人类多活的几十年，从哪里来
- Content: (1) baton: 「过去的人三十多岁就死了」是真的吗？ (2) 出生时预期寿命是一个平均数，平均的是死亡年龄的整个分布；OWID：全世界 1800 年不到 30 岁（28.5，早期为粗估），2023 年 73.2 岁；瑞典 1800 年 32.2 → 2023 年 83.3【FACTS 11】。(3) 误读：1816 年的法国，熬过 15 岁的人预期活到 58 岁，65 岁的人到 76 岁【FACTS 11】——低的平均数主要来自没活过童年的孩子。(4) 动手：一张生命表。(5) 多出来的年头从哪来：McKeown（吃得好）vs Szreter 1988（[~]，一句）；Cutler & Miller 2005：过滤与加氯约占美国大城市总死亡率下降的一半、婴儿死亡率下降的约四分之三；Bunker：医疗本身约贡献 5 年（1950 年以来 7 年中约 3 年）；Shattock 2024：疫苗贡献婴儿死亡率下降的 40%（模型估计）【FACTS 11, 10】——**答案是「都有」，医学的份额比人们以为的小、但不是零**。(6) 冈珀茨 1825：成年后每约 8 年死亡概率翻倍；Makeham 加上与年龄无关的项【FACTS 11】——这就是部件里的三项；于是死亡挪到老年，死因从感染转向慢性病：Omran 1971（[~]，不写阶段名）；WHO 2023 前几位死因【FACTS 11】。(7) Bridge → 12.
- Widget 「一张生命表」: Siler 死亡率（每年）**μ(x) = a<sub>1</sub>·e<sup>−x</sup> + c + a<sub>2</sub>·e<sup>(ln2/8)·x</sup>**（儿童期 / 背景 / 衰老），按年算存活 l(x)、每年死亡 d(x)、e<sub>0</sub> = Σl(x)，15 岁时预期活到的年龄 = 15 + Σ<sub>x≥15</sub> l(x)/l(15)，最常见的死亡年龄 = 15 岁以后 d(x) 的峰。控件：儿童期死亡 a<sub>1</sub>（0–0.4）、背景死亡 c（0–0.015）、衰老速度 a<sub>2</sub>（2×10<sup>−5</sup>–1.2×10<sup>−4</sup>，对数），倍增期固定 8 年。画：存活曲线 l(x)（indigo）与死亡年龄直方图 d(x)（red），「过去」预设的曲线作为 slate 虚线参照。KPI：出生时预期寿命、婴儿死亡率（‰）、活过 5 岁的比例、活过 15 岁的人平均活到、成年人最常见的死亡年龄。Presets：「过去」（a<sub>1</sub> 0.35、c 0.012、a<sub>2</sub> 1×10<sup>−4</sup>）、「孩子不再大批死去」（a<sub>1</sub> 0.035）、「再加上干净的水」（a<sub>1</sub> 0.035、c 0.003）、「今天的富国」（a<sub>1</sub> 0.005、c 0.0005、a<sub>2</sub> 4×10<sup>−5</sup>）。**已核：过去 → e<sub>0</sub> 33.4、婴儿死亡 213‰、活过 5 岁 65.9%、15 岁者活到 55.5、最常见死亡年龄 74；儿童死亡减九成 → e<sub>0</sub> 45.8、15 岁者仍 55.5；再把背景降到四分之一 → 61.9、66.9、77；富国 → 79.9、4‰、81.0、89；富国衰老减半（a<sub>2</sub> 2×10<sup>−5</sup>）→ 87.5；过去只把衰老减半（a<sub>2</sub> 5×10<sup>−5</sup>）→ e<sub>0</sub> 只从 33.4 到 35.7。**（不要用 a<sub>2</sub> 2.5×10<sup>−5</sup> 作富国：85.1 偏高。）**反直觉：预期寿命 33 岁的社会里，成年人最常见的死亡年龄是 74 岁；把儿童死亡砍掉九成，出生时预期寿命多 12 年，而熬过 15 岁的人一年也没多活——反过来，把老年死亡率减半，只多 2.3 年。** 部件的预设不对应任何真实国家，是示意。

### 12 风险因素：治疗一个数字，是为了避开一件事
- Content: (1) baton: 病还没发生，该治什么？ (2) 风险因素是一个和将来的事件相关的数字：2019 年全球 30–79 岁约 12.8 亿人有高血压，约五分之一控制住【FACTS 12】（不写 Framingham/Kannel）。(3) 第一次证明「治数字能避开事件」：VA 1967——143 名男性，安慰剂组 70 人里 27 人出了严重事件，试验提前叫停【FACTS 12，只写这些】。(4) 替代终点的逻辑：治数字有用，要两个条件——这个数字在通往事件的路上；药没有从别的路伤人。动手。(5) 数字好看了，人却死得更多：CAST 1989（早搏压住了，全因死亡 3.0% → 7.7%）；ILLUMINATE 2007（HDL 升 72%，全因死亡 HR 1.58）；ACCORD 2008（血糖压得更低，死亡 257 vs 203）；Fleming & DeMets 1996 的标题（一个问句）；也有成功的：4S 1994（12% vs 8%）【FACTS 12】。(6) 回到绝对风险（04）：治的是人，不是数字；同一个药用在低风险者身上（部件：每千人 2.5）。Rose 1985 的两个问题（[~]）——为什么是这个人 vs 为什么这个人群。(7) Bridge → 13：癌症没有一个慢慢漂的数字。
- Widget 「治数字，还是治病」: 虚构的「数字 N」与「事件」。药让 N 下降 Δ（0–30 示意单位）；「数字在不在路上」强度 m（0–0.4，每降 10 单位事件风险乘以 1 − m）；药的「别的路」RR<sub>off</sub>（0.8–1.5）；基线事件风险 p<sub>0</sub>（1%–30%）。**按数字预测的 RR = (1 − m)<sup>Δ/10</sup>；实际 RR = 预测 × RR<sub>off</sub>；每千人少（多）的事件 = 1000·p<sub>0</sub>·(1 − 实际 RR)。** 画：左，一张因果小图：药 →（降 N）→ N → 事件，加一条药 → 事件的虚线「别的路」，线宽随参数；右，每千人事件数的条：不用药（amber）、按数字预测（slate 虚框）、实际（indigo；多于不用药时变 red）。KPI：按数字预测的相对风险、实际相对风险、每千人少（多）几件事、「数字改善了，人呢？」一句判语。Presets：「药 A」（Δ 10、m 0.25、RR<sub>off</sub> 1、p<sub>0</sub> 10%）、「药 B」（Δ 15、m 0.25、RR<sub>off</sub> 1.3）、「不在路上的数字」（m 0、RR<sub>off</sub> 1.3）、「药 A 用在低风险者」（p<sub>0</sub> 1%）。**已核：药 A → 预测 = 实际 RR 0.75，每千人少 25；药 B → 预测 0.65，实际 0.844，每千人只少 15.6；不在路上 + 别的路 1.3 → 预测 1，实际 1.3，每千人多 30；药 A、p<sub>0</sub> 1% → 每千人少 2.5。** **反直觉：把数字压得更低的药（药 B 降 15、药 A 降 10），救的人反而更少（15.6 对 25）；数字好看而人死得更多，完全可能——CAST 就是。**

### 13 癌症：身体里的一场演化
- Content: (1) baton. (2) 癌症是身体里的演化：Nowell 1976 克隆演化【FACTS 13】；作弊的细胞和单细胞瓶颈 → cite 《生命的逻辑》第 13 课；突变的来源与错误率 → 第 06 课（不重讲）。(3) 为什么主要是老年的病：Armitage & Doll 1954——许多常见癌症的发病率随年龄的五六次方上涨，解释为一个细胞要攒够 5–7 次突变【FACTS 13 架构师补核】；页上推导 **发病率 ∝ 年龄<sup>k−1</sup>** 的直觉（k 个独立的小概率步骤都要发生）。Knudson 1971 两次打击：天生已挨了一击的孩子更早发病、常双眼【FACTS 13】。(4) 动手。(5) 乘法：任何一步加速，风险按倍数乘；每一步都加速，倍数连乘（×2 六次 = ×64）——为 14 课「吸烟」埋线（不在本课下因果结论）。(6) 治疗是一次选择：杀死敏感细胞，留下耐药的亚克隆再长回来（回扣 09 的选择窗，一句）；靶向药：费城染色体 1960、Rowley 1972 年发现 t(9;22)、1973 年发表、伊马替尼 2001 年在美国获批——41 年【FACTS 13】。负担：GLOBOCAN 2022 约 2000 万新发、970 万死亡、约五分之一的人一生会患癌【FACTS 13】。(7) Bridge → 14.
- Widget 「攒够几次突变」: 多阶段模型（小概率近似）：**发病率 I(t) = C·(Π r<sub>i</sub>)·t<sup>k−1</sup>**，k = 需要的步骤数（1–7），r<sub>i</sub> = 每一步的速度倍数（基线 1）；**保持速率很小**（用幂律近似，不要用 Erlang 精确式——速率 0.02/年时幂律被破坏：70/40 比值 9.0 vs 16.4）。控件：步骤数 k、「加速哪一步」select（不加速 / 只加速一步 / 每一步都加速）、加速倍数（×1–×10）、横轴 20–90 岁，checkbox「对数纵轴」。画：发病率随年龄的曲线（indigo），基线 k = 6 曲线作 slate 虚线，40 与 70 岁两条竖线；对数纵轴时曲线变直、斜率 = k − 1。KPI：70 岁与 40 岁发病率之比、80 岁与 50 岁之比、60 岁时每多少年翻一倍、相对基线的风险倍数。Presets：「六步」（k 6）、「只要一步」（k 1：风险与年龄无关，像意外）、「一步加速一倍」（k 6、只加速一步 ×2）、「每一步都加速一倍」（k 6、每一步 ×2）。**已核：k 1 → 比值 1、不翻倍；k 2 → 1.8、1.6、60 年；k 4 → 5.4、4.1、15.6 年；k 6 → 16.4、10.5、8.9 年；k 7 → 28.7、16.8、7.3 年；k 6 一步 ×2 → ×2，一步 ×10 → ×10，六步都 ×2 → ×64。** **反直觉：每一步突变的速度一辈子都没变，70 岁的风险也是 40 岁的十几倍（16.4）；而每一步都快一倍，风险不是两倍，是 64 倍。**

### 14 观察性证据：不能随机分组时，怎么知道吸烟致癌
- Content: (1) baton. (2) 多尔与希尔：1950 年伦敦 20 家医院、风险随吸烟量上升、每天 25 支以上可能是不吸烟者的 50 倍【FACTS 14 架构师补核】；英国医生研究 1951 年起 40,701 人、2004 年 50 年随访：一直吸烟的人平均早死约 10 年，30/40/50/60 岁戒烟分别挽回约 10/9/6/3 年【FACTS 14】（不要和维基的「损失」序列混写）。(3) 质疑：也许有别的什么同时导致吸烟和肺癌——混杂（confounding）；1959 年 Cornfield 等撰文回应（只写到这）。(4) 动手：要多强的混杂，才能把它抹掉（E 值，VanderWeele & Ding 2017 的定义【FACTS 14 架构师补核】；公式不归给作者）。(5) 希尔 1965 的九个观点（强度、一致性、特异性、时间顺序、剂量–反应、合理性、连贯性、实验、类比），以及希尔自己说的「没有一条是铁证」【FACTS 14】。(6) 观察性证据骗过人的地方：激素替代——此前观察研究普遍显示用激素的女性心脏病更少（不写 RR），WHI 2002 随机试验 HR 1.29、每 1 万人年多 7 例冠心病【FACTS 14】；辛普森悖论（Charig 1986 肾结石表：分开看开放手术都更好，合起来微创更好——难治的大结石多数分去了开放手术）【FACTS 14】；回扣 10 课 Salk 的「家长没同意」组。结论：强、一致、有剂量梯度、对合理的混杂稳健 → 可以下因果判断（吸烟）；RR 1.3 这样的弱关联 → 很脆。(7) Bridge → 15.
- Widget 「要多强的混杂，才能抹掉它」: 观察到的 RR（0.3–20，对数）；一个看不见的混杂 U：在暴露组的比例 p<sub>1</sub>、未暴露组 p<sub>0</sub>（0–1），U 让结局风险乘以 RR<sub>UD</sub>（1–30）。**偏倚因子 B = (p<sub>1</sub>(RR<sub>UD</sub> − 1) + 1) / (p<sub>0</sub>(RR<sub>UD</sub> − 1) + 1)；校正后 RR = 观察 RR / B（RR < 1 时乘 B 的倒数方向，按 B 定义计算即可）；E 值 = RR\* + √(RR\*·(RR\* − 1))，RR\* = max(RR, 1/RR)。** 画：横轴「U 与暴露的关联强度」、纵轴「U 与结局的关联强度」（都 1–30，对数），画出刚好能抹掉观察 RR 的边界曲线 **RR<sub>EU</sub>·RR<sub>UD</sub>/(RR<sub>EU</sub> + RR<sub>UD</sub> − 1) = RR\***，对角线上的交点 = E 值；当前混杂的点（RR<sub>EU</sub> 取 p<sub>1</sub>/p<sub>0</sub> 的近似或直接用 B 的等效值，原型里自己定义并写在注释）在曲线下方 green「抹不掉」、上方 red「抹得掉」；旁边两根条：观察 RR vs 校正后 RR。KPI：偏倚因子、校正后的 RR、E 值、判语（关联还在 / 被抹掉了）。Presets：「强关联 + 普通混杂」（RR 10、0.5/0.25、×2）、「要抹掉强关联」（RR 10、0.95/0.05、×20）、「弱关联 + 普通混杂」（RR 1.3、0.6/0.3、×3）、「保护性关联」（RR 0.6、0.3/0.6、×2.5）。**已核：RR 10、0.5/0.25、×2 → B 1.2、校正 8.33、E 19.49；0.9/0.1、×5 → B 3.29、校正 3.04；0.95/0.05、×20 → B 9.77、校正 1.02；RR 1.3、0.5/0.25、×2 → 1.08；0.6/0.3、×3 → B 1.38、校正 0.95、E 1.92；RR 0.6、0.3/0.6、×2.5 → B 0.76、校正 0.79、E 2.72。** 部件的强关联叫「强关联（示意）」，不叫「吸烟」。**反直觉：关联越强，越难被藏着的混杂抹掉——要抹掉 RR 10，混杂得让结局风险高约 20 倍、在两组里还得一边倒；可 RR 1.3 碰上一个再普通不过的混杂就没了。**

### 15 证据的总账：把几十项研究加起来，以及没被看见的那些
- Content: (1) baton. (2) 小试验为什么各说各话：运气（cite 《数学的逻辑》第 10b 课：方差随样本量缩小；《心理学》第 02 课：p 值与「挑选」，**它拥有发表偏倚的概念，本课拥有合并与漏斗**）；按精度加权（权重 = 1/方差，页上推导）；森林图；Cochrane 1993 年成立、标志本身就是一张森林图（不写试验细节）【FACTS 15】。(3) 累积荟萃分析：Lau 1992——链激酶治心梗，到 1973 年 8 项试验、2,432 名病人合起来已经显著；此后又有 25 项试验、34,542 名病人；ISIS-2 1988 年 17,187 人：链激酶 9.2% vs 12.0%，两药合用 8.0% vs 13.2%（NNT ≈ 19，5 周）【FACTS 15】——**不写「教科书晚了 N 年」**。(4) 动手：漏斗图。(5) 没被看见的那些：Turner 2008——74 项 FDA 登记的抗抑郁药试验，期刊里 94% 看起来阳性，FDA 手里只有 51%；效应量虚增 32%；2022 年的更新：阴性试验如实发表从 11% 升到 47%【FACTS 15】。漏斗不对称作为概念（不点 Egger）。(6) 对策：试验先登记、监管机构的数据、综述者去查登记库（不写 ICMJE/FDAAA 日期）。(7) Bridge → 16.
- Widget 「漏斗图」: K = 40 项试验，每组人数 n 在 10–400 间（种子），标准误 se = √(2/n)，观察效应 = θ + se·z（z 标准正态，Box–Muller）。发表规则：**z 值 > 1.96 一定发表；0 < z 值 ≤ 1.96 以概率 q 发表；z 值 ≤ 0 以概率 q² 发表。** 合并：逆方差加权均值与其 z。控件：真实效应 θ（0–0.3）、「不显著的试验被发表的概率」q（0–1）、checkbox「显示没发表的试验」、「换一批运气」（种子）。另算 200 次重复（种子 1–200）：只看已发表时合并结果「显著」的比例。画：漏斗图——横轴效应、纵轴精度（1/se，上大下小），已发表 = 实心 indigo，没发表 = 空心 violet；竖线：已发表的合并（indigo）、全部的合并（slate 虚线）、真实 θ（green 细线）；0 处一条参考线。KPI：发表了几项（共 40）、只看已发表的合并效应（z）、全部试验的合并效应（z）、200 次重复里「已发表的合并显著」的比例。**发表数为 0 时 KPI 写「没有发表的试验」，不许出现 NaN。** Presets：「全部发表」（θ 0、q 1）、「一半发表」（θ 0、q 0.5，种子 2 — 部件默认）、「几乎只发表阳性」（θ 0、q 0.1）、「真有小效应」（θ 0.1、q 0.5）。**已核：θ 0：q 1 → 重复中显著 3.8%；q 0.5 → 25.3%（平均发表 15.8 项）；q 0.3 → 39.3%；q 0.1 → 52.5%（平均 3.4 项，有时 0 项）；θ 0.1：q 1 → 合并约 0.103；q 0.5 → 0.145；q 0.3 → 0.172；种子 2、θ 0、q 0.5 → 发表 15 项，全部合并 0.016（z 0.67）vs 已发表 0.078（z 2.18）。** **反直觉：一种完全无效的药，只要不显著的试验有一半没被发表，把已发表的试验合起来，就有四分之一的机会「显著有效」（25.3%，本该约 4%）；加更多已发表的试验也治不好它。**

### 16 一个病人：平均的证据，怎样变成这个人的决定
- Content: (1) baton. (2) 平均与个人：试验给的是一群人的平均；病人带来自己的基线风险、别的病（竞争风险）和自己在乎的东西。(3) 一个真实的两难——局限性前列腺癌：PIVOT 2012，中位随访 10 年，全因死亡手术 47.0% vs 观察 49.9%（差别不显著），多数人死于别的病；ProtecT 2023，15 年，前列腺癌死亡 3.1/2.2/2.9%、转移 9.4/4.7/5.0%，主动监测组 24.4% 到最后都没接受过任何治疗【FACTS 16】——**不写功能结局的百分比，只说「手术和放疗各有对排尿、性功能的长期影响」**。(4) 竞争风险：年纪越大，慢病来不及伤你，手术本身的风险却越高 → 动手（部件的背景死亡率复用 11 课的冈珀茨）。(5) 价值与偏好：同样的数字，在乎术后生活质量的人和在乎「切掉才安心」的人会做不同的决定；部件的「术后生活质量」把这一点量化（QALY 的思路，17 课正式定义）。共同决策只作定性描述（不引 Stacey）。(6) **本课不对任何真实疾病给出建议**：部件是一种虚构的慢病。(7) Bridge → 17.
- Widget 「现在做，还是等等看」: 一种虚构的慢性病。手术死亡风险 **m = m<sub>50</sub>·2<sup>(年龄−50)/10</sup>**（m<sub>50</sub> 0.5–3%）；不做手术，此病每年死亡风险 h<sub>0</sub>（0.01–0.06）；做了手术降到 h<sub>1</sub> = 0.01；背景死亡按 11 课的冈珀茨–梅卡姆（c 0.0005、a<sub>2</sub> 4×10<sup>−5</sup>、8 年倍增）。按年算两条存活曲线：**等待：S(t+1) = S(t)·(1 − h<sub>0</sub> − μ(x))；手术：S(0) = 1 − m，之后 (1 − h<sub>1</sub> − μ(x))**；余寿 = 曲线下面积；按生活质量折算：手术后每年乘 q<sub>S</sub>（0.8–1）。回本年数 = 手术曲线追上等待曲线的那一年。控件：年龄（40–95）、m<sub>50</sub>、h<sub>0</sub>、q<sub>S</sub>。画：上，从当前年龄起的两条存活曲线（等待 amber、手术 indigo），两线之间的面积按正负涂 green / red；下，净得失随年龄的小曲线和当前点。KPI：手术本身的死亡风险、预期余寿（等待 / 手术）、净得失（年）、按生活质量折算的得失、几年回本。Presets：「50 岁」、「70 岁」、「85 岁」、「80 岁，很在意术后生活」（q<sub>S</sub> 0.95）。**已核（m<sub>50</sub> 1%、h<sub>0</sub> 0.03）：50 岁 → 手术风险 1%、余寿 20.1 vs 27.44、+7.34 年、0.5 年回本；60 → 2%、+4.45、1 年；70 → 4%、+2.14、2 年；80 → 8%、+0.51、4.2 年；85 → 11.3%、−0.05；90 → 16%、−0.45；q<sub>S</sub> 0.95：60 岁 → +3.40，80 岁 → +0.04；80 岁、m<sub>50</sub> 2% → −0.31；85 岁、h<sub>0</sub> 0.06 → +0.98。** **反直觉：同一个手术、同样的相对好处，50 岁时多活七年多，85 岁时却是亏的——不是手术变差了，是手术本身的风险在涨、它能救回的年头在缩。**

### 17 一群人的账：钱有限时，一年健康的生命怎么算
- Content: (1) baton. (2) 机会成本：花在一处的钱就是别处买不到的健康 → cite 《经济的逻辑》第 01 课（它拥有「成本是你放弃的那个最好的选择」），本课只讲健康版。(3) 共同的货币：QALY——1 = 一年完全健康，0 = 死亡，可以有负值；Pliskin 1974、Zeckhauser & Shepard 1976【FACTS 17 架构师补核】。(4) 增量成本效果比 ICER = 多花的钱 / 多得的 QALY（页上推导）。(5) 动手：一笔预算。(6) 门槛从哪来：Claxton 2015——NHS 每多花约 1.3 万英镑（12,936）能在别处买到一个 QALY；所以批一种 3 万英镑/QALY 的药，等于在别处让出约 2.3 个 QALY；NICE 1999 年起用「每 QALY 多少英镑」、长期门槛 2 万–3 万、2025 年底宣布提高到 2.5 万–3.5 万（[~]，2026 年起）；WHO 专家 2016 年讨论了以人均 GDP 为基础的阈值的利弊与局限【FACTS 17】。(7) 算不进去的东西：一个看得见的病人 vs 统计上的生命（「救援冲动」用白话讲，不点 Jonsen）；QALY 的批评——可能不利于老人、残障者（俄勒冈方案 1992 年被认定违反《美国残疾人法》）、罕见病【FACTS 17 架构师补核】。**本课不判断哪种分配「对」，只算清每种分配的代价。** Bridge → 18.
- Widget 「一笔预算」: 一张虚构的菜单（示意货币：万元；不对应任何真实疗法或价格）：A 一种便宜的预防针（每人 0.05 万、0.02 QALY、10 万人）、B 一种常见手术（3 万、1.5 QALY、2000 人）、C 一种慢病药（一年；1 万、0.15 QALY、2 万人）、D 一种昂贵的新药（60 万、1.2 QALY、100 人）、E 一种筛查项目（0.2 万、0.01 QALY、5 万人）、F 一种罕见病基因疗法（1500 万、8 QALY、5 人）。**ICER = 每人成本 / 每人 QALY**；策略 select：「按每 QALY 成本从低到高」（贪心）/「先救最重的（F、D 先），再按成本」；预算滑块（5,000–60,000 万元）。**原型时先核对上面的每人数字能复现下面的总数与 ICER；若不能，以 spec_check3.js 里的菜单为准。** 画：每一项的条形（长度 = 可受益人数，已资助部分着色：按策略 indigo/amber），下方一条「花出去的钱 → 买到的 QALY」累计曲线（两种策略各一条）。KPI：买到的 QALY、受益人数、最后一笔钱的价格（每 QALY 万元）、比另一种策略多 / 少的 QALY。Presets：「2 亿 · 最便宜的先」、「2 亿 · 先救最重」、「4 亿 · 先救最重」、「6 亿（钱够了）」。**已核（spec_check3 菜单）：ICER A 2.5、B 2、C 6.67、D 50、E 20、F 187.5 万元/QALY；预算 2 亿：贪心 6350 QALY、11.1 万人，最后一笔 6.67；先救最重 3360 QALY、12,105 人；4 亿：8450 vs 7485；6 亿：两种都 8660、172,105 人、剩 5500 万；示意的机会成本：一种 10 万/QALY 的药挤掉 1.3 万/QALY 的医疗 → 每得 1 个 QALY 在别处丢 7.7 个。** **反直觉：先救最重的，买到的健康只有一半多一点（3360 对 6350 QALY），受益的人只有约十分之一（12,105 对 111,000）；而钱一旦够多，两种策略的结果完全一样——两难只来自预算有限。**

### 18 收官：三个问题，读懂任何一条医学新闻
- Content: (1) baton. (2) 回望：一张表把 00–17 放回三个问题（像 00 的地图，换成「学到了什么」），引擎全文 verbatim。(3) 新闻怎样变形：Sumner 2014——462 份大学新闻稿里，40% 建议改变行为、33% 把相关说成因果、36% 把动物研究推到人；新闻稿夸大时，新闻多半跟着夸大【FACTS 18】（观察性研究：「多半在新闻稿里就已经出现」）。(4) 动手：新闻解码器。(5) 三问清单（问题，不是规则）：哪里出了错（被检查的是谁？验前概率？筛查报的是生存率还是死亡率？）；有没有用（公平的比较？随机？观察性的话 E 值多大？看到的是全部研究吗？按绝对数是多少？）；值不值（伤害按绝对数？对谁？花多少、挤掉了什么？）——每一问指回一课。(6) 医学不知道的、这门课没讲的：心理障碍与治疗 → 《心理学》第 25、26 课；本课 out18 baton 走向心理学。(7) 无下一步 callout；自测在 footer 前。
- Widget 「新闻解码器」: 标题类型 select（「风险降低」/「风险增加」），相对变化（降低 5–90% 或增加 5–300%）、基线风险（0.1%–30%，对数）、证据类型 select（随机试验 / 观察性研究）。**绝对变化 = 基线 × 相对变化；NNT 或 NNH = 1/|绝对变化|；观察性时显示 E 值（RR\* = max(RR, 1/RR)）；生成一句「翻译」：「每 1000 个像这样的人里，多（少）x 人出事；要治 / 暴露 N 人才多（少）1 人」，观察性时加一句「要抹掉它，一个混杂需要和两边都有约 E 倍的关联」。** 画：两排各 100 个（或 1000 个缩略）人形「之前 / 之后」，变化的人着色（green 少了 / red 多了），旁边一条 E 值刻度（1–10，标出 1.5、2、5 作参照）。KPI：每千人的绝对变化、需治疗 / 需伤害人数、E 值（随机试验时写「随机分组，不需要」）、一句话翻译（作为 note）。Presets：「风险减半·基线千分之二」、「风险减半·基线 20%」、「观察性 +30%·基线 1%」、「降低 20%·基线 10%」。**已核：减半、2/1000 → 每千人少 1、NNT 1000、E 3.41；减半、20% → 少 100、NNT 10；+30% 观察性、1% → 多 3、NNH 333、E 1.92；−20%、10% → 少 20、NNT 50、E 1.81。** **反直觉：同一个「风险减半」的标题，可以是治 10 个人救 1 个，也可以是治 1000 个人救 1 个。**
- 自测: two questions that use all three questions on a made-up headline (numbers computed by script).

---

## §6 Dedup red lines (cite, don't re-teach)

- **Mental disorders and therapy** → 《心理学》第 25 课《心理障碍：当推断掉进自我维持的回路》、第 26 课《心理治疗：在安全的关系里，送去推翻旧预测的证据》. This series has **no** psychiatry lesson; 00 links them, 01 links 25 (self-maintaining loops), 02 may link 26 once, 18 sends the reader on.
- **Regression to the mean** → 《心理学》第 07 课 (owns it and the "clinic doing nothing" widget); 02 uses it in one paragraph and a preset. **Pain and expectation** → 《心理学》第 10 课. **p-values, "挑选", publication bias as a concept** → 《心理学》第 02 课; 15 owns pooling, forest/funnel plots, cumulative meta-analysis and Turner. **Noise in expert judgement** → 《心理学》第 08 课 (optional cite in 05).
- **Base rates, d′, the threshold line** → 《犯罪心理学的逻辑》第 01 课; 05 owns likelihood ratios, pre-test → post-test and natural frequencies.
- **Immunity, clonal selection** → 《生命的逻辑》第 16 课; **R₀, SIR, herd-immunity threshold 1 − 1/R₀, overshoot, resistance as selection** → 第 17 课 (10 cites it and adds VE, the marginal vaccinee and free-riding; 09 cites it and adds the concentration window). **Mutations pre-exist the drug (Luria–Delbrück)** → 第 06 课. **Cheater cells, single-cell bottleneck, cancer as a breakdown of cooperation** → 第 13 课 (13 cites it and adds the multistage age curve and treatment-as-selection).
- **Iatrogenics, naive intervention** → 《反脆弱》第 05 课《别去打扰它：天真的干预与医源性伤害》 (00 cites; 06/12 may cite once).
- **Probability; variance and sample size** → 《数学的逻辑》第 10 课、第 10b 课 (00, 03, 08, 15 cite). **Exponential/half-life maths** → 第 08b 课 (07 cites for 2<sup>−t/t½</sup>).
- **Opportunity cost** → 《经济的逻辑》第 01 课; **public goods and free-riding** → 第 09 课 and 《政治的逻辑》第 02 课 (10 and 17 cite).
- **Caffeine's half-life and effects** → 《饮品的逻辑》第 02 课; **alcohol metabolised in the body** → 《酒的逻辑》第 17 课 (07 cites each once).
- **Evidence-based practice in training** → 《训练的逻辑》第 13 课 (15 or 18 may cite once).
- **Historical epidemics, Columbian exchange** → 《人类与文明简史》第 11、12 课 (09/10 may cite once).
- Inside this series: 引擎 00 (18 reuses); 调节 01 (07, 11, 12 reuse); 三个嫌疑 02 (03, 06, 14 reuse); 公平的比较 03 (10, 14, 15 reuse); 绝对数 04 (05, 06, 08, 10, 12, 16, 18 reuse); 验前概率 05 (06, 12, 18 reuse); 筛查的偏倚 06 (18 reuses); 剂量与半衰期 07 (09 reuses); 罕见伤害 08 (10 reuses); 选择窗 09 (13 reuses); 个人/群体 10 (17 reuses); 冈珀茨 11 (13, 16 reuse); 替代终点 12; 多阶段 13 (14 reuses); 混杂与 E 值 14 (18 reuses); 合并与发表偏倚 15; 竞争风险 16 (17 reuses QALY idea); QALY 17; 三问 18.

## §7 Sibling titles (exact, read from disk 2026-12-07)

《心理学》 `../../psychology/lessons/`: 02_evidence 证据怎么称重：运气、挑选与重复 · 07_regression_to_mean 回归均值：极端之后的「变好」，不一定是你做了什么 · 08_noise 噪声：同一位专家，换一天就换一个判断 · 10_pain 痛不等于伤：疼痛是大脑对危险的估计 · 25_disorders 心理障碍：当推断掉进自我维持的回路 · 26_therapy 心理治疗：在安全的关系里，送去推翻旧预测的证据.
《生命的逻辑》 `../../biology/lessons/`: 06_mutation 突变：抄写必然出错，而且错得不看需要 · 13_multicellularity 多细胞：细胞为什么愿意放弃自己繁殖 · 16_immunity 免疫：在你身体里跑的一场演化 · 17_epidemics 传染病：一个数决定流行还是熄灭.
《犯罪心理学的逻辑》 `../../criminal_psychology/lessons/`: 01_base_rates_thresholds 罕见事件的检验：基率、区分度与那条线.
《数学的逻辑》 `../../math/lessons/`: 08b_exp_log 指数与对数：会自己长大的量，和 1/x 下面那块面积 · 10_probability 与不确定性讲道理：概率 · 10b_variance_poisson 运气有多大：方差、样本量与泊松.
《反脆弱》 `../../antifragile/lessons/`: 05_iatrogenics 别去打扰它：天真的干预与医源性伤害.
《经济的逻辑》 `../../economics/lessons/`: 01_scarcity_tradeoffs 稀缺与取舍：成本是你放弃的那个最好的选择 · 09_public_goods 公共品与公地：挡不住人，价格就长不出来.
《政治的逻辑》 `../../politics/lessons/`: 02_collective_action 合作的困境：囚徒困境、公地悲剧与搭便车.
《饮品的逻辑》 `../../beverages/lessons/`: 02_caffeine 咖啡因：植物的杀虫剂，人类的闹钟.
《酒的逻辑》 `../../drinks/lessons/`: 17_alcohol_in_the_body 酒在身体里：同一个反应，倒着跑一遍.
《训练的逻辑》 `../../training/lessons/`: 13_evidence_based 训练的数据革命：从"老法师"到循证与自我调节.
《人类与文明简史》 `../../history/lessons/`: 11_age_of_exploration 大航海与哥伦布大交换 · 12_guns_germs_steel 枪炮、病菌与钢铁：为何强弱悬殊.
**Do not link** to `war/` (being built in parallel) or to any track not listed in lessons.json `siblings`; if a lesson wants one, note it in your final reply and the coordinator adds it.

## §8 QA

```
node tools/med_qa/verify.js all_lessons/medicine/lessons/NN_slug.html     # must end errors=0 (links to lessons not yet written are warnings)
node tools/cooking_qa/kpi.js all_lessons/medicine/lessons/NN_slug.html click:wNN-x set:wNN-y=V chk:wNN-z
node tools/cooking_qa/layout.js all_lessons/medicine/lessons/NN_slug.html 320   # and 700; after every button/preset state
```
Warnings "planned but not written yet" are expected while other lessons are being written. Self-check before replying: balance of `<p>/<strong>/<em>/<div>` tags; no stray `</p>` inside callouts; 常见误解 has 4–6 items; exactly 1 `.widget` and 1 `<canvas>`; a `callout warn` titled 模型的边界 ending with the §0.2 sentence; a `callout source-note` titled 出处小注; one `section.self-check` with 2–3 `<details>` right before 下一步, its numbers computed by your proto script; every prose number traceable to FACTS or derived on the page; no 他/她; no real-drug dose; no advice to the reader; no false balance; 回到主线 names at least one of the three questions.

**Machine rule (16 GB Mac).** Every heavy check (full test suites, full lint, builds, integration gates) goes through `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command>`, one per call, never in the background, never with `&` or a second thread. The checks above (`verify.js` on one file, `kpi.js`, `layout.js`, `proto/wNN.js`, `proto/spec_check*.js`) are light single-file node probes and run directly. No http.server, browser or headless Chrome. No commits. Do not spawn agents.
