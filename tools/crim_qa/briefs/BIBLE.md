# BIBLE — 《犯罪心理学的逻辑》 forced-chain re-chain (2026-12)

Staging folder: `all_lessons/criminal_psychology_next/lessons/` (20 lessons, 00–19, Chinese, `lang="zh-CN"`). The live track `all_lessons/criminal_psychology/` stays untouched until the coordinator swaps (redirects: `tools/crim_qa/moves_pending.json`). The staging folder has the same depth, so `../../psychology/lessons/…` links work unchanged.
Master table (slugs, h1s, parts, **verbatim batons**, siblings): `tools/crim_qa/lessons.json` — the single source of truth for chrome and seams.
Facts (the **ONLY** permitted source, §0.1): `tools/crim_qa/facts/FACTS_00_01_engine.md` (课 00, 01, 19) · `FACTS_02_08_crime_causes_scene.md` (02–08) · `FACTS_09_11_confession_memory.md` (09–11) · `FACTS_12_18_court_risk_online.md` (12–18). Each is sectioned by lesson. **When this BIBLE and a FACTS file disagree, FACTS wins.**
Evidence grades: `tools/crim_qa/facts/GRADES.md` (built by `python3 tools/crim_qa/build_grades.py` from the GRADE lines in FACTS; the build checks every `psy=` key against psychology's ledger).
Exemplars (read before writing): `00_orientation.html` (导览 mode) and `11_eyewitness_memory.html` (model-simulation mode, evidence-heavy). Copy their house style.
Verifier: `node tools/crim_qa/verify.js all_lessons/criminal_psychology_next/lessons/NN_slug.html`. KPI probe: `node tools/cooking_qa/kpi.js FILE click:ID set:ID=V …`. Layout probe: `node tools/cooking_qa/layout.js FILE 320 [actions]` and `… 700`.
Numeric spec checks (already run; §5 quotes what they showed): `node tools/crim_qa/proto/spec_check.js` (all 20 widget models; 0 failures after 4 spec fixes, see §5 notes marked 「已改」).

---

## §0 Red lines (read twice)

1. **Facts come only from the FACTS files.** Every number, date, name, study, statute article, quotation in prose must be a `[V]` item, or a `[~]` item phrased the way its 「建议教学措辞」 says. Anything under COULD NOT VERIFY is **banned** (several old-lesson claims are there now: 「精神变态占囚犯 15%–25%」「成功的精神变态」「专家识谎也≈五成、只是更自信」「Wicklander-Zulawski 2017」「PEACE 1992」「Copson 2.7%」「Wolfgang 6%→52%」「对低风险者反而有害」…). If you need a fact that is not there, write around it qualitatively.
2. **Evidence badge on every named study.** Whenever the prose names a study (authors + year, or a named report / meta-analysis / experiment), put `<span class="ev ev-x" data-k="KEY">X</span>` right after the name, with KEY and letter from `facts/GRADES.md`. The letter grades the *specific claim you use* — pick the key whose 「管」 sentence matches your sentence; if your sentence is stronger than every key, weaken the sentence. A = 稳健, B = 成立但有限定, C = 有争议, D = 站不住. verify errors on a Latin surname + year with no badge nearby, on unknown keys, and on letter mismatches. Statutes, official statistics (NCVS, CSEW, IC3, Innocence Project counts) and court cases take no badge.
3. **Consistent with psychology.** Where psychology grades the same claim, our letter is the same (build_grades enforces it). Series rulings: confidence–accuracy per Wixted & Wells 2017 (initial pristine confidence is diagnostic; later confidence is not); MAOA × maltreatment **C**; mental illness and violence per Fazel 2009 (raised relative risk, low absolute risk, more often victims); polygraph per NRC 2003 (well above chance, well below perfection); heritability of antisocial behaviour ≈ four in ten (Rhee & Waldman 2002), a population statistic, never a per-person share.
4. **Math needs no FACTS entry** when derived on the page (Bayes in odds form, likelihood ratios, d′ and AUC, ROC, the threshold β = [(1−π)/π]·[C<sub>FP</sub>/C<sub>FN</sub>], PPV/NPV, PAF = p(r−1)/[1+p(r−1)], Condorcet). Empirical magnitudes always need FACTS.
5. **Widget numbers are model outputs (示意).** Prose that quotes a widget number says so and equals what kpi.js reads. Never put a toy number next to a real statistic as if both were data.
6. **Models are maps.** Every lesson has ONE `<div class="callout warn"><div class="label">模型的边界</div>…</div>`. Lessons 06, 14, 17 add 「本课不构成医疗或法律意见」 in that callout.
7. **Safety red lines (strict).** No operational guidance for committing a crime or evading investigation: no interrogation scripts, no polygraph or forensic countermeasures, no scam scripts, no radicalisation content, no 作案细节. Famous cases only from FACTS, procedural facts only (年份、机构、结论), no sensational detail, no victim's or offender's private details, never glamorise an offender. No real private individuals; invented people are 甲/乙 or 阿青/小周 and are named neutrally.
8. **Stance: 把恶翻译成行为——但翻译不是宽恕.** Explaining is not excusing. Every lesson that touches blame (02, 04, 06, 14, 16, 17, 19) keeps 实然 (what the evidence shows) apart from 应然 (who ought to be punished, how much). The engine says where the 应然 enters: **the threshold** — the price a society puts on wrongly convicting versus wrongly freeing. Do not take sides on 死刑、具体在办案件、政党或政治人物.
9. **Jurisdiction tags.** Any statement of what "the law" says names the jurisdiction and version: 「中国《刑法》第十八条」「中国《刑事诉讼法》（2018 年修正）第 123 条」「美国伊利诺伊州（2021）」「英格兰和威尔士」. China appears next to the US/UK/Germany wherever FACTS has the Chinese item (辨认 rules in 11, 讯问录音录像 in 09, 第十八条 and 强制医疗 in 14, 人民陪审员 in 15, 反电信网络诈骗法 in 18). Describe procedures side by side; **never rank countries or evaluate a political system**; follow `tools/world_qa/briefs/BIBLE.md` §0 for China/Taiwan/Tibet/Xinjiang matters, or leave them out.
10. **Pronoun-neutral:** never 他/她/他们/她们 for a person (「其他」「他人」 are fine). Use 嫌疑人、证人、被告、研究者、对方、这个人, a name, or restructure. verify errors on them. (The old track had ~237.)
11. **No LaTeX.** Unicode math in `<span class="math">` / `<p class="ascii">`, `<sub>/<sup>`.
12. **Second person, short plain sentences, concrete case first.** A term's first use gives Chinese + English: 「区分度（d′，d-prime）」「基率（base rate）」「暗数（dark figure of crime）」.
13. **Linear thinking:** the lesson answers its incoming baton, every section is forced by the one before, and it ends by raising its outgoing baton (§2 seam rule).
14. **One 「反直觉」 per lesson**, said early (本课路线 or §一), reproduced by the widget, confirmed in the 「你会看到」 paragraph. Planned set in §5.
15. **Self-check (自测)** per §3: 2–3 `<details>` questions that make the reader *use* the lesson (compute, predict, apply to a new case, explain why); at least one predict-or-apply; never recall; answers 1–3 sentences, no new facts, every number computed by script.

---

## §1 Engine and throughlines

**Engine (state it in 00 and 19; echo in every 回到主线) — use verbatim:**
> 一桩案子的每一步——报不报案、怀疑谁、问出什么、认不认得出、信不信、判不判、放不放——都是对一件罕见的事做一次带噪声的检验。这次检验能告诉你多少，取决于三个数：这件事本来有多常见（基率），这次检验能把真假拉开多远（区分度），以及把「够了」的线画在哪里（阈值）。前两个数是事实，可以研究；第三个数是选择：社会给冤枉一个人和放过一个人分别标了价，线就画在两种代价打平的地方。所以，把恶翻译成行为——但翻译不是宽恕：理解，改变的是基率和区分度；要不要追责、追到多重，是那条线的问题。

**The three numbers, short labels (use these exact words everywhere):** 基率 · 区分度 · 那条线（阈值）.

**Throughline ① 基率（这件事本来有多常见）:** 01 → 02 (definition moves it) → 03 (what we see is filtered) → 05 (places have high base rates, persons low) → 06 (rare violence, PAF) → 07 (database size) → 12 (screening) → 16 (rare recidivism) → 18 (the scammer's own base-rate problem).
**Throughline ② 区分度（能把真假拉开多远）:** 01 → 04 (risk factors are weak tests) → 08 (Barnum statements have LR≈1) → 09 (pressure lowers a confession's LR) → 11 (memory d′; confidence as a readout) → 12 (people ≈0.2, polygraph ≈1.5) → 13 (context fakes certainty) → 15 (correlated judges) → 19.
**Throughline ③ 那条线（谁替谁吃亏）:** 00 → 01 → 09/10 (what counts as enough corroboration) → 14 (where responsibility ends) → 15 (who decides) → 16 (preventive detention) → 17 (where resources go) → 19.
**Stance throughline 「翻译不是宽恕」:** 00 → 02 → 04 → 06 → 14 → 17 → 19.

**The three finale questions (out19, and the 收官):** 这件事本来有多常见？这条证据能把真假分开多远？那条线画在哪里，冤枉一个人和放过一个人，各被标了什么价？

---

## §2 The chain

| # | slug | h1 | job (one line) | widget |
|---|---|---|---|---|
| 00 | 00_orientation | 把「恶」翻译成「行为」 | 怪物叙事什么也解释不了；一桩案子是一串检验；引擎；全课地图 | 一桩案子的漏斗 (lead exemplar) |
| 01 | 01_base_rates_thresholds | 罕见事件的检验：基率、区分度与那条线 | 一次检验的四格；d′ 与 ROC；基率决定「阳性」的意思；阈值 = 代价比 × 基率 | 一次检验的四格与 ROC |
| 02 | 02_what_is_crime | 犯罪是什么：越轨、法律与标签 | 越轨 vs 犯罪；定义会移动；自陈调查；标签与次级越轨 | 把定义放宽一点 |
| 03 | 03_dark_figure | 看不见的犯罪：受害者、报案与「暗数」 | 被害调查；报案是第一道检验；暗数；重复受害；受害与加害重叠 | 记录的犯罪 vs 真实的犯罪 |
| 04 | 04_roots_of_crime | 犯罪的根源：先天、后天，还是选择 | 遗传约四成（群体统计）；MAOA（C）；童年逆境；风险因素是弱检验；预防悖论 | 风险因素是一次很弱的检验 |
| 05 | 05_place_opportunity | 机会与地点：犯罪为什么扎堆 | 日常活动理论；犯罪集中定律；热点警务；转移与扩散；年龄–犯罪曲线 | 警力撒开用，还是集中用 |
| 06 | 06_psychopathy | 精神变态与精神疾病：那一小撮人，和「疯子危险」的误会 | ASPD/精神变态/精神病之分；Fazel 2009；相对 vs 绝对风险；PAF；多为受害者 | 相对风险、绝对风险与归因比例 |
| 07 | 07_behavioral_evidence | 行为留痕：犯罪现场的心理签名 | 一致性 + 区分性；串并案研究；MO vs 签名（C）；案库越大越难 | 案库越大，「相似」越不值钱 |
| 08 | 08_profiling | 犯罪侧写：科学还是占卜 | 有序/无序二分的失败；Snook；巴纳姆；侧写 = 似然比；地理侧写 | 侧写的每一句值多少 |
| 09 | 09_interrogation | 讯问的心理学：如何让人开口 | 指控式 vs 信息收集式；Meissner 2014 / Catlin 2024；认罪的似然比随压力下降；录音录像 | 压力越大，认罪越不值钱 |
| 10 | 10_false_confessions | 假供：无辜者为什么会认罪 | 三类假供；Kassin & Kiechel；陪审员不打够折扣；假供招来「印证」（检验不再独立） | 一份假供之后 |
| 11 | 11_eyewitness_memory | 记忆不是录像：目击者与冤案 | 记忆科学回扣；列队辨认是一次检验；信心是读数；纯净程序；反馈污染；中美程序并列 | 一次列队辨认 (lead exemplar) |
| 12 | 12_deception_detection | 测谎：人看不穿的谎，机器能看穿多少 | 人 54%；线索多弱；NRC 0.86；CQT vs CIT；筛查的基率；反制（不写方法） | 识谎的区分度与筛查 |
| 13 | 13_investigator_bias | 侦查员的思维陷阱：隧道视野与确认偏误 | 隧道视野；Dror；NAS 2009；Mayfield（程序事实）；线性顺序揭示；竞争假设 | 知道了认罪的鉴定员 |
| 14 | 14_insanity_responsibility | 疯癫与罪责：精神病辩护与刑事责任能力 | 两个主人相撞；中国第十八条 vs M'Naghten vs 德国 §20/21；罕见、难成；鉴定是带噪声的测量 | 责任能力的线画在哪里 |
| 15 | 15_jury_courtroom | 陪审团与法庭里的心理学 | 故事模型；审前报道；CSI（C）；人民陪审员、裁判员、陪审团；Condorcet 与相关误差 | 人多，就判得准吗 |
| 16 | 16_risk_assessment | 危险性评估：预测暴力的科学与限度 | 公式 ≥ 专家；PPV 41% / NPV 91%；基率；COMPAS 与公平的不可能 | 被标「高危」的一千个人 |
| 17 | 17_rehabilitation | 矫正与再犯：惩罚、治疗，还是绝望 | 威慑一句带过（法律 08）；RNR；CBT；Scared Straight（A/B）；风险原则；坐牢与再犯（C） | 两百个名额给谁 |
| 18 | 18_online_crime | 网络诈骗与激进化：同一套逻辑搬到线上 | IC3 规模；CSEW 诈骗占一半；Herley：骗子的基率题；反电信网络诈骗法；没有恐怖分子画像；两座金字塔 | 骗子也在解基率题 |
| 19 | 19_synthesis | 收官：理解与追责之间 | 回放整条链；徽章盘点；三根杠杆；「理解改变基率与区分度，追责选那条线」 | 三根杠杆 |

Parts (kicker text, exact; from lessons.json): 00–01 `第一部分 · 引擎：怎样检验一件罕见的事` · 02–05 `第二部分 · 犯罪是什么、有多少、为什么发生、在哪里发生` · 06–08 `第三部分 · 是谁干的：从那一小撮人，到现场与画像` · 09–13 `第四部分 · 人这台仪器：口供、记忆、谎言与侦查员` · 14–15 `第五部分 · 要不要负责、由谁来判` · 16–17 `第六部分 · 会不会再来、能不能改` · 18–19 `第七部分 · 新战场与收官`.

**Seam rule:** the `.chain` left cell of lesson N = `batons["(N-1)-N"]` verbatim (00 uses `in00`); the right cell = `batons["N-(N+1)"]` + ` → NN+1` verbatim (19 uses `out19`, no arrow); the 下一步 callout **starts** with that same baton verbatim and then names `第 NN 课《h1》`. The subtitle retells the incoming question in narrative form ("上一课我们发现……"). verify.js enforces all of this.

---

## §3 House skeleton

```html
<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>NN · {h1} | 犯罪心理学的逻辑</title>
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="../../../assets/theme.css" data-site-theme>
<script src="../../../assets/theme.js" data-site-theme></script>
</head>
<body>
<header class="topnav"><div class="inner"><a class="crumb-link" href="../../index.html">all_lessons</a><span class="crumb">/</span><a class="crumb-link" href="index.html">犯罪心理学的逻辑</a><span class="crumb">/</span><span class="crumb">NN</span><span class="step-pill">第 {N+1} 课 / 共 20 课</span></div></header>

<main>

<p class="kicker">{part, exact}</p>
<h1>{h1, exact}</h1>
<p class="subtitle">{上一课我们发现…… retell the incoming question; state this lesson's job as a question}</p>

<div class="chain">
  <span><b>被什么逼出</b>{baton in, verbatim}</span>
  <span class="this"><b>本课</b>{2–3 sentences: the new idea this lesson adds}</span>
  <span><b>逼出下一课</b>{baton out, verbatim} → {NN+1}</span>
</div>

<div class="callout"><div class="label">先读</div>{one or two links to the sibling lesson(s) this lesson applies, with exact titles (§7), and one sentence: 「那里讲 X，本课不重讲，只讲 Y」}</div>

<div class="callout source-note"><div class="label">出处小注</div>{the lesson's anchor studies with badges, and one line saying the widget's numbers are 示意}</div>

<div class="callout"><div class="label">本课路线</div>(1) … (n)。<strong>反直觉的是：…</strong></div>

<h2>一、…</h2>  … 5–8 numbered sections, one 「X、动手：{widget name}」 with an intro paragraph before and a 「你会看到」 paragraph after …

<div class="callout warn"><div class="label">模型的边界</div>…</div>
<div class="callout"><div class="label">回到主线</div>{tie back to the engine: which of the three numbers this lesson moved}</div>

<h2>常见误解</h2>
<ul class="prompt-list">
<li>误解：… <em>（澄清：…）</em></li>   ← 4–6 items (keep the old track's myth/truth spirit here)
</ul>

<div class="callout takeaway"><div class="label">一句话带走</div>…</div>

<section class="self-check"><h2>自测</h2>
<details><summary>question</summary><p>answer</p></details>
<details><summary>question</summary><p>answer</p></details>
</section>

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

- 00's prev link: `<a href="index.html"><span class="dir">上一课</span><span class="ttl">← 课程总览</span></a>`. 19's next link: `<a class="next" href="index.html"><span class="dir">下一课</span><span class="ttl">回到课程总览 →</span></a>`; 19 has no 下一步 callout (its self-check sits right before the footer).
- 先读 is required in 01–18 (verify errors without it), optional in 00 and 19. It must contain at least one link into `psychology`, `law`, `reconnaissance`, `philosophy` or `math`, and sit before 本课路线.
- Evidence badge legend: 00 carries the legend (`<div class="ev-legend">` with keys starting `legend-`); other lessons may repeat a one-line legend in 出处小注.
- Callouts: `.callout`, `.callout warn`, `.callout ok`, `.callout takeaway`, `.callout source-note`; also `.mini-flow`, `.trade-table`, `.prompt-list`, `p.ascii`, `span.math`, `.ev`.
- **Every `<div class="callout…">` closes with `</div>`.** Size 22–45 KB.
- Cross-refs inside the series: `第 NN 课《exact h1》` or bare `第 NN 课` (file numbers 00–19; the step pill shows N+1, prose never does). Sibling refs: `<a href="../../psychology/lessons/05_memory.html">《心理学》第 05 课《记忆：不是录像，是每次重新建构的故事》</a>` — series name, number and exact title (§7).
- **Self-check rules:** 2–3 questions; at least one predict-or-apply (a new case, a changed parameter); answers give the reasoning in 1–3 sentences, add no new facts, point back to the section (「见第三节」); every number in a question or answer is computed by a script (put it in `tools/crim_qa/proto/selfcheck_NN.js`, or in a 「-- self-check」 block of `proto/wNN.js` as the exemplars do in `w00.js` / `w11.js`). Orientation and finale: two questions that tie the engine together.

## §4 Widget conventions and palette

One `.widget` with `.title`, `.hint`, `.controls`, `.kpi-grid` of 3–5 `.kpi`, one `<canvas id="wNN-canvas" class="dist-canvas">`, optional `#wNN-note`; all ids `wNN-`; vanilla JS IIFE, `var`, no Math.random/Date (seeded LCG if needed), DPR-aware `resize()` + `hFor(w)` with a stacked layout below 560 px; light canvas `#f8fafc`, slate text, 11 px labels (10 px when narrow); no rotated canvas text (put axis labels horizontally at the top-left); all canvas text inside the canvas at 320 px. 2–4 preset buttons that highlight (`class="primary"`) when active and un-highlight when a slider moves. Every control changes something visible. KPI text never NaN/undefined/Infinity: guard empty denominators and print 「—（没有人）」. Units in Chinese (人、起、%、倍). The widget **computes** the model; it does not animate a picture.

**Colour convention (whole series):** 真的那一类（有罪者、真凶、真说谎者、真再犯、同一人所为的案对）= blue `#2563eb`; 不是的那一类（无辜者、诚实者、不再犯、不同人所为）= amber `#d97706`; 错误（冤枉 / 虚报 / 误判）= red `#dc2626`, 漏放 = light red `rgba(220,38,38,.25)`; 正确 / 保护 / 预防 = green `#16a34a`; 那条线（阈值）、法律、制度 = violet `#7c3aed`; axes / neutral = slate `#475569`; secondary series = cyan `#0891b2`. The track accent (page chrome) is deep rust `#9a3412` (in style.css; never on the canvas).

**Shared math helpers** (copy, do not import): `Phi(x)` (Abramowitz–Stegun 26.2.17, as in `tools/crim_qa/proto/spec_check.js`), `phi(x)`, `PhiInv(p)` by bisection, `AUC = Phi(d′/√2)`, `d′ = √2·PhiInv(AUC)`.

## §5 Per-lesson specs

(Content bullets are a forced sequence — keep the order. 【F】 = from the named FACTS section; if missing or COULD NOT VERIFY there, write qualitatively. 「已核」 = spec_check.js output. 先读 = the lesson(s) linked in the 先读 callout. 不重讲 = cite, do not re-teach.)

### 00 把「恶」翻译成「行为」 — (lead-written exemplar)
导览. Engine stated verbatim; the funnel widget; badge legend; map of the 20 lessons by part. 反直觉: 「把每一道关都放宽一点，定罪的真凶多了一半，被定罪的无辜者却多了约十倍」 (已核: c 1→0: 真凶 157→246 (×1.57), 无辜 4.5→45 (×9.9)). Widget model = W00 (§5.19 reuses it).

### 01 罕见事件的检验：基率、区分度与那条线
- 先读: 《侦查与反侦察的逻辑》第 02 课《信噪之间：一切探测都是一场赌博》、第 03 课《先验与基率：你只能看见你预期的东西》 (the general SDT and Bayes); 《法律的逻辑》第 10 课 (proof standards). 不重讲 the courtroom standards; this lesson owns the *case-step* version that the rest of the track uses.
- Content: (1) baton: one step of a case = one test; a concrete step (a 「高危」 flag on a released person, or a sniffer-dog alert) — pick one invented case and keep it. (2) The four cells (命中、虚报、漏报、正确否定) and two rates (命中率 H, 虚报率 F). (3) 区分度 d′: two overlapping bell curves; AUC = Φ(d′/√2) as 「随机抽一真一假，检验把真的排在前面的概率」; numbers from FACTS 01-C (AUC .86 ↔ d′≈1.53, 54% ↔ d′≈0.2 in a simplified model). (4) 基率: the same test in a 50% pool vs a 1% pool; natural frequencies per 1000; Casscells 1978 【F 01-A, badge B `casscells-1978`】. (5) 动手. (6) 那条线: expected cost → optimal threshold β = [(1−π)/π]·[C<sub>FP</sub>/C<sub>FN</sub>]; in z units c* = ln β / d′ + d′/2; **both** the price ratio and the base rate move it; Blackstone's ten 【F 01-B】 one sentence + link to law 10. (7) Why this is the whole track: list the next lessons as tests (报案 03、风险因素 04、串并 07、侧写 08、认罪 09、指认 11、测谎 12、鉴定 13、风险评估 16). (8) boundary: equal variances, one test, known base rate; real tests are correlated (10, 13) and base rates are unknown (03).
- 反直觉: 「同一台检验，区分度 1.5，在一半有罪的嫌疑人里，说『是』的多半对；拿去筛查 1% 的人群，说『是』的 97% 是冤枉的——而罕见事件下最省代价的做法，几乎是从不说『是』。」
- Widget 「一次检验的四格与 ROC」 (W01): innocent x~N(0,1), true x~N(d′,1); say 是 if x ≥ c. Sliders: 基率 π (0.1%–50%, log-ish steps: 0.1, 0.5, 1, 2, 5, 10, 20, 50%), 区分度 d′ (0–3, step 0.1), 阈值 c (−1 to 5, step 0.05), 冤枉比放过贵几倍 k (1–20). Button 「把线放到最省代价处」 sets c = c*. KPIs: 命中率 H; 虚报率 F; 「是」里面真的占几成 (PPV); 每抓到 1 个真的，连带几个假的 (FP/TP); 期望代价（每 1000 次，放过 = 1）. Canvas: top = two weighted curves (scale each by π and 1−π, but draw the rare one magnified ×(1/π) up to ×20 with a label 「放大 N 倍」 so it stays visible), shaded F (red) and misses (light red), violet line; bottom = ROC curve with the current (F, H) point and a dashed iso-cost line of slope β. Presets: 「一半有罪」 (π 50, d 1.5, c 0.75, k 1), 「全员筛查」 (π 1, same d, c), 「冤枉贵十倍」 (π 50, k 10, c = c*), 「更好的检验」 (π 1, d 3, c 1.5). 已核: π.5 d1.5 c.75 → H .773 F .227 PPV .773 AUC .856; π.01 same → PPV .033, 29 假/1 真; c*(π.01,k1) = 3.81 → H .010; π.5 k10 → c* 2.29, H .216 F .011 PPV .951; π.01 d3 c1.5 → PPV .124.
- FACTS: FACTS_00_01_engine §01.

### 02 犯罪是什么：越轨、法律与标签
- 先读: 《法律的逻辑》第 07 课《罪：为什么有些错要交给国家来罚》 (why some wrongs are crimes; 罪刑法定). 不重讲 the legal theory of crime; this lesson owns deviance vs crime, moving definitions and labelling.
- Content: (1) baton: before testing, define the event. (2) 越轨（deviance）vs 犯罪（crime）: two overlapping circles. (3) The line moves: one neutral, procedural example from FACTS (US Prohibition via the 18th/21st Amendments if in 【F 课 02】); no hot-button examples. (4) Self-report: most people admit an offence 【F 课 02, `self-report-offending-common` A; OCJS 49% figure】 → 「罪犯」 is not a natural kind. (5) 动手. (6) Labelling: Becker 【F `becker-labelling-insight` B】, secondary deviance; formal processing vs diversion of juveniles 【F `petrosino-2010-processing` B】. (7) Brake: 「被定义」 ≠ 「伤害不存在」. (8) What this does to the engine: the definition sets the base rate; the record measures detection as much as behaviour.
- 反直觉: 「把『犯罪』的定义放宽一点，『犯过罪的人』就从少数变成多数；而被记录在案的，只是犯过的人里很小的一部分——『罪犯』这个标签，很大程度上取决于被谁发现。」
- Widget 「把定义放宽一点」 (W02): six behaviour types with 示意 lifetime prevalence p<sub>i</sub> and chance an offender of that type gets a record q<sub>i</sub>: 严重暴力 (2%, .5), 入室盗窃 (4%, .25), 打架斗殴 (25%, .08), 小偷小摸 (35%, .04), 酒后驾车 (15%, .10), 非法下载 (55%, .001). Checkboxes = which types the law counts; independence. 曾触法 = 1 − ∏(1−p<sub>i</sub>); 有记录 = 1 − ∏(1 − p<sub>i</sub>q<sub>i</sub>). Add one slider 「执法力度」 that scales every q<sub>i</sub> (×0.5–×2). KPIs: 曾触法的人; 有记录的人; 有记录者占触法者; 没被记录的触法者 (per 1000). Canvas: two stacked bars (触法 / 有记录) per checked type plus a total row. Presets: 「只算重罪」 (first two), 「加上常见轻罪」 (first five), 「全部」, 「执法加倍」. 已核: 5.9% / 2.0% (33.6%); 61.0% / 6.7% (11.0%); 82.5% / 6.8% (8.2%). All numbers 示意 — never quote them as survey results.
- FACTS: FACTS_02_08 课 02.

### 03 看不见的犯罪：受害者、报案与「暗数」
- 先读: 《侦查与反侦察的逻辑》第 03 课 (what you expect shapes what you see) and 《心理学》第 02 课《证据怎么称重：运气、挑选与重复》 (selection). 不重讲 sampling theory.
- Content: (1) baton: recorded crime is filtered. (2) Two instruments: police records vs victimisation surveys (NCVS; CSEW) 【F 课 03】. (3) Reporting is the first noisy test, run by the victim: NCVS 2024 reported shares (violent 48%, property 30%) 【F `ncvs-half-unreported` A】; why people do not report (only reasons that are in FACTS). (4) 动手. (5) Fraud: since its inclusion, nearly half of CSEW crime (4.5M of 9.7M, year ending June 2026) 【F `csew-fraud-largest` A】 — seeds 18. (6) Victimisation is concentrated: repeat victimisation 【F `repeat-victimisation` A】; victim–offender overlap 【F `victim-offender-overlap` B】. (7) Back to the engine: every trend line mixes the true rate with the reporting threshold; read a 「犯罪率上升」 headline by asking which moved.
- 反直觉: 「一场成功的『鼓励报案』宣传，会让警方记录的犯罪先上升——哪怕真实的犯罪在下降。」
- Widget 「记录的犯罪 vs 真实的犯罪」 (W03): 10 years; true incidents T<sub>y</sub> = 1000·(1−g)<sup>y−1</sup> (slider g: −3%…+5% per year, default 3% decline); reporting rate r<sub>0</sub> (default 35%) switches to r<sub>1</sub> (default 55%) from a campaign year (slider 1–10, default 5); recording rate 80% (slider 50–100%). A survey line = true incidents × survey coverage (fixed 100%, it is the benchmark). KPIs: 真实变化 %, 警方记录变化 %, 最后一年的暗数（未进入记录的比例）, 记录与真实方向是否一致 (「同向」/「反向」). Canvas: two lines over years (true = blue, recorded = violet), shaded gap = dark figure. Presets: 「宣传年」 (default), 「没有宣传」 (r<sub>1</sub>=r<sub>0</sub>), 「真实不变」 (g=0), 「报案变少」 (r<sub>1</sub>=25%). 已核: 真实 −24.0%, 记录 +19.5%, 暗数 56.0%; no campaign → 记录 −24.0%; g=0 + campaign → +57.1%.
- FACTS: FACTS_02_08 课 03.

### 04 犯罪的根源：先天、后天，还是选择
- 先读: 《心理学》第 24 课《人格与智力：同一台机器，为什么人和人不一样》 (heritability, G×E) and 第 16 课《发展：一台机器如何从零搭起》. 不重讲 how twin studies work; one paragraph + link.
- Content: (1) baton. (2) Four answers, each partly right: biology, psychology, society, development/choice. (3) Genes: Rhee & Waldman 2002 ≈ four in ten, **a population statistic** 【F `rhee-waldman-2002-heritability` B】; MAOA × maltreatment as a replication-crisis case: Caspi 2002 → Haberstick 2014 null → Byrd & Manuck 2014 → Duncan & Keller 2011 【F `maoa-maltreatment-gxe` C, `candidate-gxe-publication-bias` B】; what does hold: maltreatment predicts antisocial behaviour 【F `maltreatment-predicts-antisocial` A】. (4) Childhood adversity: ACE dose–response 【F `felitti-1998-ace-dose-response` B, `hughes-2017-ace-violence` B】 — correlational, not destiny. (5) Lombroso and Goring 【F 课 04 补充, `lombroso-born-criminal` D】; modern face-reading claims only if in FACTS (they are not — leave out). (6) 动手: a risk factor is a weak test. (7) Turning points: Sampson & Laub 【F `sampson-laub-turning-points` B】; Moffitt's two groups 【F `moffitt-1993-taxonomy` B】 (seeds 05). (8) Back to the engine + stance: understanding causes tells you where to intervene; it does not decide blame.
- 反直觉: 「一个让风险翻三倍的因素，带着它的人里仍有近九成从不犯罪；把三个这样的因素叠在一起，确实圈出了一群高风险的人——可这群人太少，大多数犯罪者根本不在里面。」
- Widget 「风险因素是一次很弱的检验」 (W04): base rate b (slider 1–20%, default 5%); three factors, each with prevalence p<sub>i</sub> (slider 5–50%, default 20%) and relative risk RR<sub>i</sub> (slider 1–6, default 3), multiplicative and independent; checkboxes = which factors define the flagged group 「带着这些因素的人」. b<sub>0</sub> = b / ∏[(1−p<sub>i</sub>) + p<sub>i</sub>RR<sub>i</sub>]; risk of flagged = b<sub>0</sub>·∏<sub>checked</sub>RR<sub>i</sub>·∏<sub>unchecked</sub>[(1−p<sub>i</sub>)+p<sub>i</sub>RR<sub>i</sub>]; flagged share = ∏<sub>checked</sub>p<sub>i</sub>. A protective toggle (RR 0.5 for a 30% 示意 factor, e.g. 「一位稳定的成年人」) multiplies in the same way. KPIs: 被圈出的人占人口; 他们的风险; 他们里从不犯罪的比例; 全部犯罪者里有几成在这个圈里. Canvas: a 1000-dot grid (colour = flagged × offends) + a bar for sensitivity. Presets: 「一个因素」, 「三个都带」, 「加上保护因素」, 「基率更高」 (b 15%). 已核: one factor → risk 10.7%, never 89.3%, sensitivity 42.9%; all three → 0.80% of people, risk 49.2%, sensitivity 7.9%.
- FACTS: FACTS_02_08 课 04 + 课 04 补充. **Do not write** 「40%–60%」, Gottfredson & Hirschi numbers, Pratt & Cullen, Wu & Zhang (COULD NOT VERIFY).

### 05 机会与地点：犯罪为什么扎堆
- 先读: 《法律的逻辑》第 08 课《刑罚：罚得重，就一定吓得住吗》 (deterrence theory is law's) and 《经济的逻辑》 is **not** linked (no title in §7). 不重讲 deterrence; one sentence: certainty beats severity → link law 08.
- Content: (1) baton: same person, different place and age. (2) Routine activity: offender + target + absent guardian 【F `routine-activity-theory` B】. (3) Law of crime concentration (Weisburd: ~50% of crime on ~2–6% of street segments) 【F `crime-concentration-law` A】 → places have **high** base rates, persons **low**: predicting places is feasible where predicting persons is not. (4) 动手. (5) Hot-spot policing works, modestly 【F `braga-2019-hot-spots` A】; displacement is not the rule, diffusion as common 【F `guerette-bowers-2009-displacement` B】. (6) Age–crime curve 【F `age-crime-curve` A】 and the chronic few 【F `wolfgang-1972-chronic-few` B — **no 6%/52%**】; Moffitt (cite 04). (7) Situational prevention as an idea (Clarke) — qualitative only (no FACTS figures). (8) Boundary + ethics: concentrating police also concentrates errors and contact on the same streets (state as a model consequence, no empirical claim unless in FACTS).
- 反直觉: 「同样的警力，平均撒开几乎看不出效果；集中到 5% 的地点，效果约是平均撒的十倍——而被赶走的犯罪，通常不会原样搬家。」
- Widget 「警力撒开用，还是集中用」 (W05): share of crime in the top x of places S(x) = x<sup>α</sup>; slider 「集中程度」 α (0.1–1; preset value α = ln 0.5 / ln 0.04 ≈ 0.215 so that 4% of places hold 50%); patrol fraction k (1–50%); local reduction e (示意 0–40%, default 20%); displacement δ (0–100%, default 25%) and diffusion φ (0–50%, default 25%). Prevented per 1000 crimes = 1000·S(k)·e·(1 − δ + φ). KPIs: 巡逻地点里的犯罪占比; 预防的犯罪（每 1000 起）; 比平均撒强几倍 (S(k)/k); 净转移. Canvas: Lorenz-type curve with the patrolled segment shaded + bar of prevented vs displaced. Presets: 「平均撒」 (α 1, k 5%), 「集中到 5%」 (α .215), 「最坏：全部转移」 (δ 100%, φ 0), 「撒太开」 (α .215, k 50%). 已核: 10.0 vs 104.9 prevented (×10.5), worst case 0, k 50% efficiency ×1.72.
- FACTS: FACTS_02_08 课 05.

### 06 精神变态与精神疾病：那一小撮人，和「疯子危险」的误会
- 先读: 《心理学》第 25 课《心理障碍：当推断掉进自我维持的回路》 and 第 24 课. 不重讲 diagnosis in general.
- Content: (1) baton: the chronic few — are they 「疯子」 or 「怪物」? (2) A ladder: offender → ASPD (DSM-5, behavioural; ~half of male prisoners 【F `fazel-danesh-2002-aspd-prisoners` B】) → psychopathy (PCL-R, two factors; under 1% of the general population 【F `psychopathy-rare-population` B】; courtroom scoring limits 【F `pcl-r-courtroom-limits` B】) → psychosis, a different thing. (3) Psychopathy ≠ psychosis ≠ violence: PCL-R predicts violence only moderately 【F `yang-2010-risk-tools-moderate` B; `pcl-r-factor1-chance` B】. (4) Severe mental illness and violence: Fazel 2009 (OR ≈2.1 without, ≈8.9 with substance comorbidity) 【F `fazel-2009-or` B, `fazel-2009-substance` B】. (5) 动手. (6) Population view: ~5% of violent crime attributable (Sweden) 【F `fazel-grann-2006-paf` B】; people with SMI far more often victims 【F `teplin-2005-smi-victims` B】. (7) Stance: 去污名不是假装风险为零 — separate relative, absolute and attributable risk. (8) Boundary + 「本课不构成医疗意见」.
- 反直觉: 「重性精神病让暴力的相对风险翻一倍，可病人里九成五以上一年内不施暴；就算把所有这类病人都算上，社会上的暴力也只少约二十分之一。」
- Widget 「相对风险、绝对风险与归因比例」 (W06): prevalence p (0.5–10%), relative risk r (1–10; label 「相对风险（结果罕见时近似等于 OR）」), annual base rate of violence b (0.5–5%). b<sub>1</sub> = b/(pr + 1 − p); risk in group = r·b<sub>1</sub>; PAF = p(r−1)/[1 + p(r−1)]. KPIs: 这群人一年内施暴的比例; 这群人里不施暴的比例; 全部暴力里可归于这群人的比例 (PAF); 拿「属于这群人」去预测暴力：被标出的人里真施暴的比例. Canvas: 1000-person grid (group highlighted) + a PAF bar. Presets: 「重性精神病，无物质滥用」 (p 1%, r 2.1), 「合并物质滥用」 (p 1%, r 8.9 — label that p is 示意), 「对照瑞典的量级」 (p 3%, r 2.8 → PAF ≈5%), 「一般风险因素」 (p 20%, r 2). 已核: p1 r2.1 b2 → 4.15%, never 95.8%, PAF 1.1%; r8.9 → 16.5%, PAF 7.3%; p3 r2.8 → PAF 5.1%. Say clearly: Fazel's OR is from a meta-analysis; the widget's p and b are 示意.
- FACTS: FACTS_02_08 课 06. **Do not write** 「15%–25% of prisoners」, 「成功的精神变态」, Rice 1992 (COULD NOT VERIFY / not researched).

### 07 行为留痕：犯罪现场的心理签名
- 先读: 《侦查与反侦察的逻辑》第 01 课《签名：万物皆有影》 (every action leaves a trace) and 第 16 课《事后追凶：取证与反取证》 (physical forensics). 不重讲 physical forensics. **No 作案 or staging details.**
- Content: (1) baton. (2) Locard's principle as it is usually summarised 【F 课 07 — not as a quote】. (3) Behaviour as a fingerprint needs two properties: consistency (same person behaves alike) and distinctiveness (different people differ) — that is d′. (4) Case-linkage research: above-chance linkage, distance and time often the strongest cues 【F `behavioural-case-linkage` B】; the old 「只能靠签名，不能靠手法」 is graded C 【F `signature-linkage-claim` C】 — teach MO vs signature as a practitioner distinction with weak empirical testing. (5) 动手. (6) The database problem: pairs grow as N²; true pairs grow as N. (7) What linkage can and cannot do (it says 「同一人」, never 「谁」) → baton.
- 反直觉: 「案库越大，『作案手法很像』就越不说明问题：同一个相似度标准，在 50 起案子里标出的配对一半是真的，在 5000 起里只剩不到百分之一。」
- Widget 「案库越大，『相似』越不值钱」 (W07): N cases (slider 10–10,000, log steps), each offender commits m (2–10, default 5); total pairs N(N−1)/2, same-offender pairs N(m−1)/2; same-offender pair score ~N(d′,1), other pairs ~N(0,1); link if ≥ c. Sliders d′ (0.5–4), c (0–5). KPIs: 配对总数; 真正同一人的配对; 被标「串并」的配对里真的占几成; 漏掉的真配对. Canvas: two curves (weighted, rare one magnified with label) + a log-scale bar of true vs false links. Presets: 「一个城区 50 案」 (d 2, c 1.5), 「全省 5000 案」, 「更有区分力的特征」 (5000, d 3.5, c 3), 「更严的线」 (5000, d 2, c 3.5). 已核: 50 → 47.9%; 5000 → 0.82%; d3.5 c3 → 29.1%.
- FACTS: FACTS_02_08 课 07.

### 08 犯罪侧写：科学还是占卜
- 先读: 《心理学》第 06 课 (judgement, Barnum-like effects) and 《侦查与反侦察的逻辑》第 03 课. 不重讲 Bayes (cite 01).
- Content: (1) baton. (2) Two lineages: FBI organised/disorganised — Canter 2004 found no such two types in crime-scene data 【F `canter-2004-org-disorg` B】; investigative psychology (Canter) as the statistical alternative; geographic profiling (Rossmo), evidence thin 【F `geo-profiling-heuristics-equal` C】. (3) Does it work? Snook 2007: few studies, mixed 【F `snook-2007-profiler-accuracy` C】, literature mostly common-sense argument 【F `profiling-evidence-thin` B】; Kocsis claims contested 【F `kocsis-profiler-superiority` C】. **Write the corrected sentence**: profilers have not been shown to beat comparison groups (the old 「甚至优于」 sentence is banned). (4) Why profiles feel accurate: Forer/Barnum 【F `forer-barnum` B; 「约 4.3 / 5」】. (5) A profile statement is a test: its value is its likelihood ratio P(statement | offender)/P(statement | anyone). (6) 动手. (7) What a good profile can do: rank a list, never name a person; and it can make investigators look away from the real offender (seeds 13).
- 反直觉: 「听着越准的侧写往往越没用：一句对谁都成立的话，对真凶当然也成立，似然比却接近 1——巴纳姆式的三句话每句都『对』，却一个人也排除不掉。」
- Widget 「侧写的每一句值多少」 (W08): pool of N people (slider 50–5000, default 500) that contains the offender; up to 4 statement checkboxes, each with s = P(true of offender) and r = P(true of a random person) (示意): 「性格有两面」 (.95/.85), 「对外人有防备」 (.95/.85), 「近期压力大」 (.95/.85), 「住在案发地 2 公里内」 (.6/.05), 「有同类前科」 (.6/.05) — 5 checkboxes allowed if the layout holds; else 4. Outputs: 听上去有多准 (mean s of checked), 似然比 ∏s/∏r, 池里符合全部描述的人数 1 + (N−1)∏r, 符合者是真凶的概率 ∏s/[∏s + (N−1)∏r], 真凶本人符合全部描述的概率 ∏s. Canvas: N-dot pool with matching people lit, the offender marked. Presets: 「巴纳姆三句」, 「一句有区分力的」, 「两句有区分力的」, 「大池子」 (N 5000, two diagnostic). 已核: Barnum → felt 95%, LR 1.40, 307 match, posterior 0.28%; one diagnostic → LR 12, 26 match, 2.35%; two → LR 144, 2 match, 22.4%, offender matches only 36%.
- FACTS: FACTS_02_08 课 08. **Do not write** Copson figures; FBI interview counts.

### 09 讯问的心理学：如何让人开口
- 先读: 《心理学》第 17 课《社会心理：别人如何改写你的判断》 (compliance, obedience). 不重讲 Milgram/Asch (if named, badge `milgram`/`asch` are psychology keys — **not** in our GRADES; so do not name them; link instead).
- Content: (1) baton: words of the suspect. (2) Two paradigms: accusatorial (Reid; names of steps only, no script) vs information-gathering (PEACE, UK early 1990s) 【F 09-A】. (3) The meta-analytic evidence: Meissner 2014 【F `meissner-2014` B】; Catlin 2024 network meta-analysis: false-confession odds ≈3× vs direct questioning, ≈4.4× vs information-gathering; information-gathering raises true confessions 【F `catlin-2024` B】. (4) Resolve the old 06/07 contradiction explicitly: guilt raises the chance of confessing under any method; pressure raises it for the innocent too; so **the likelihood ratio of a confession falls as pressure rises**. (5) 动手. (6) Law: China 《刑事诉讼法》（2018）第 52 条（不得强迫自证其罪）、第 55 条（不轻信口供）、第 120 条、第 123 条（重大案件讯问录音录像）; Illinois 2021 (juveniles, deception) 【F 09-C, [~] wording】; Germany §136a only with the [~] wording. Side by side, no ranking. (7) Boundary + baton.
- 反直觉: 「压力越大，认罪的人越多，一份认罪能证明的却越少：在本课的模型里，把施压从零加到很高，认罪者里真有罪的比例从约 94% 掉到约 80%；嫌疑本来就弱的案子里，只剩一半。」
- Widget 「压力越大，认罪越不值钱」 (W09): logit P(认|有罪) = −0.85 + 0.70·A + 0.89·I; logit P(认|无辜) = −3.9 + ln(3.03)·A (+0·I), where A = 指控式施压 (0–2; 1 = 「一套完整的指控式讯问」, 2 = 「再加长时与虚构证据」) and I = 信息收集 (0–1). The slope ln 3.03 is calibrated to Catlin 2024's false-confession OR (say so: 「模型按 2024 年综述的几率比量级设定，其余系数为示意」); the guilty-side coefficients are 示意. Slider π = 被讯问者里真有罪的比例 (5–90%, default 50%). KPIs: 有罪者认罪率; 无辜者认罪率; 一份认罪的似然比; 认了罪的人里真有罪的比例. Canvas: two curves of confession probability vs A (blue guilty, amber innocent) with the current A marked, plus LR vs A on a second panel. Presets: 「直接提问」 (0,0), 「指控式」 (1,0), 「指控式加码」 (2,0), 「信息收集」 (0,1); optional 「嫌疑本来就弱」 (A 2, π 20%). 已核: (0,0) 29.9% / 2.0% / LR 15.1 / 93.8%; (1,0) 46.3 / 5.8 / 8.0 / 88.9%; (2,0) 63.4 / 15.7 / 4.0 / 80.2%; (0,1) 51.0 / 2.0 / 25.7 / 96.3%; (2,0,π.2) → 50.3%. LR falls monotonically in A (checked).
- FACTS: FACTS_09_11 课 09 + 共用. **Do not write** Wicklander-Zulawski, PEACE 1992.

### 10 假供：无辜者为什么会认罪
- 先读: 《心理学》第 05 课《记忆：不是录像，是每次重新建构的故事》 (false memories) and 第 17 课. 不重讲 memory implantation.
- Content: (1) baton. (2) The three kinds (voluntary / compliant / internalised), qualitative 【F 课 10, no author-year】. (3) Kassin & Kiechel 1996: direction only 【F `kassin-kiechel-1996` B】. (4) Who: Innocence Project — 29% of the first 375 DNA exonerations; among false confessors 49% ≤21 and 31% ≤18 at arrest 【F 共用】. (5) 52% of false confessions contained non-public facts — where did they come from? (inference, worded as such). (6) Jurors discount a coerced confession but not enough (Kassin & Sukel 1997) 【F `kassin-sukel-1997` B】. (7) 动手: confessions corrupt other evidence (Kassin, Bogart & Kerner 2012) 【F `kassin-2012-corrupt` B】 — the later tests are no longer independent. (8) Reform as engine: record the whole interrogation; keep later examiners blind to the confession (seeds 13); 中国《刑事诉讼法》第 55 条「只有被告人供述，没有其他证据的，不能认定」 — and why 「其他证据」 helps only if independent.
- 反直觉: 「一份假供会给自己找来『印证』：先有供词，后面的鉴定和指认更可能错在同一个方向——于是冤案往往看起来证据最足。」
- Widget 「一份假供之后」 (W10): 1000 innocent suspects who confessed falsely; two later tests (鉴定, 指认) with false-positive rates f<sub>1</sub> (default 5%) and f<sub>2</sub> (default 10%); contamination ρ (0–60%, default 0): each later test reports a match with probability f + ρ(1−f). Count suspects with 2 / 1 / 0 「印证」. A fact-finder who multiplies likelihood ratios as if independent (示意 LR: 供词 8, 鉴定 10, 指认 4; prior 50%) computes an apparent probability of guilt for a case with all three. KPIs: 有两项「印证」的冤案（每 1000）; 有至少一项的; 表面上的有罪概率（三项都有时）; 其实是无辜者的比例（100%，fixed reminder — show as text 「全部无辜」). Canvas: stacked bars for ρ = current vs ρ = 0; small panel 「表面概率」. Presets: 「检验彼此独立」 (ρ 0), 「后面的人知道已有供词」 (ρ 30%), 「强污染」 (ρ 60%), 「鉴定更严」 (f<sub>1</sub> 1%, ρ 30%). 已核: ρ0 → 5.0 / 140.0 / 855.0; ρ.3 → 123.9 / 457.1 / 419.0; apparent 99.7% (only confession 88.9%).
- FACTS: FACTS_09_11 课 10 + 共用. **Do not write** Kassin & Kiechel percentages; Kassin 2010 white-paper numbers.

### 11 记忆不是录像：目击者与冤案 — (lead-written exemplar)
Model mode. Lineup as a test; confidence as a readout; pristine vs contaminated; China's 辨认 rules next to AP-LS recommendations. 反直觉: 「在干净的程序下，第一次、当场记下的高信心指认相当可靠；同一位证人听了一句『对，就是嫌疑人』之后，高信心就说明不了多少了——变的不是记忆，是信心这把尺。」 Widget W11 (see the exemplar's script header for the model). 已核 (n=7, π 50%): pristine 73.5% / 90.9% / 98.3% (低/中/高); feedback δ 1.2 → 低档没人 / 64.7% / 91.1%, hit and innocent-ID rates unchanged; unfair u 1.2 → innocent IDs 8.2% → 40.0%, high 77.3%; poor view d 1 → hit 33.0%.

### 12 测谎：人看不穿的谎，机器能看穿多少
- 先读: 《心理学》第 09 课《情绪：身体的价值信号，还是大脑的解释？》 (faces are not read-outs) and 《侦查与反侦察的逻辑》第 02 课. 不重讲 emotion theory.
- Content: (1) baton. (2) People: 54% (47% of lies, 61% of truths; truth bias) 【F `deception-judgment-54pct` A】; cues mostly weak 【F `deception-cues-mostly-weak` A】; in a simplified model 54% ↔ d′≈0.2 (FACTS 01-C). **Do not** claim experts are no better (banned) — say it is not shown. (3) The polygraph measures arousal: NRC 2003 「远高于随机，但远低于完美」, with its three qualifiers; median accuracy index 0.86 (≈ d′ 1.5 in the model) 【F `polygraph-above-chance-below-perfect` B】. (4) Two formats: comparison-question test vs concealed information test; CIT lab effect sizes 【F `cit-lab-validity` B】; NRC: CIT 0.88 vs CQT 0.85, not significant. (5) 动手. (6) Screening: NRC's own table — 10 spies in 10,000 【F 12-C】; countermeasures exist (no methods). (7) Back to the engine.
- 反直觉: 「测谎仪比人准得多，可拿去做单位筛查，『没通过』的人里绝大多数是诚实的——NRC 自己算过：要抓住 10 个间谍里的 8 个，得同时冤枉约 1,600 人。」
- Widget 「识谎的区分度与筛查」 (W12): method select → d′: 「普通人」 0.20, 「测谎仪（实验室、具体事件）」 1.53 (AUC .86), 「隐蔽信息测试（实验室）」 1.66 (AUC .88 per NRC's CIT median; label 示意 conversion); toggle 「受过反制训练（示意：区分度减半）」; slider 被测者里说谎的比例 (0.1–50%); threshold slider. KPIs: AUC; 冤枉诚实者的比例（虚报率）; 放过说谎者的比例; 判「说谎」的人里真说谎的比例. Canvas: curves + a 10,000-person screening bar. Presets: 「一桩案子的嫌疑人」 (π 50%), 「单位筛查」 (π 0.1%), 「普通人察言观色」, 「NRC 的例子」 (π 0.1%, d′ 1.81 = AUC .90, the accuracy NRC's Table S-1 assumed; threshold set so H = 0.80). 已核 for this preset: c = 0.97, F = 16.6% → ≈1,657 of 9,990 innocents fail, PPV ≈ 0.5%. NRC's own table says 1,598 (its ROC is not our equal-variance curve): quote **NRC's 1,598 as the fact**, and the widget's ≈1,657 only as 示意 — never as the same number. CIT d′ = √2·Φ⁻¹(.88) = 1.66. 已核: CQT π.5 c=d′/2 → F 22.2%, miss 22.2%, PPV 77.8%; π.01 → PPV 3.4%; d′ halved → PPV 64.9%; human → 54.0% correct.
- FACTS: FACTS_12_18 课 12. **Do not write** experts no better / more confident, EPPA 1988, Japan's CIT use, admissibility in US courts.

### 13 侦查员的思维陷阱：隧道视野与确认偏误
- 先读: 《心理学》第 06 课 (confirmation bias) and 第 08 课《噪声：同一位专家，换一天就换一个判断》 (Ulery, noise). 不重讲 the general biases or noise.
- Content: (1) baton. (2) Tunnel vision = early lock-in + confirmation bias (qualitative). (3) Forensic confirmation bias: Dror's context studies (「多数」 experts changed — **no 4/5**) and Ulery's examiners: accurate on average but context moves them 【F `fingerprint-accurate-but-context-moves` B】; laypeople and handwriting 【F `confession-taints-handwriting` C】. (4) The Mayfield misidentification (2004 Madrid bombing; DOJ OIG wording 「overlooked or rationalized」) — procedural facts only 【F 课 13】. (5) 动手. (6) NAS 2009 recommendations (independence; study of contextual bias) 【F 课 13, no badge — report】; linear sequential unmasking as procedure; competing hypotheses / devil's advocate as procedures (no efficacy numbers). (7) Back to the engine: context moves the **line**, not the evidence; the court still prices the evidence as if the line had not moved.
- 反直觉: 「同一枚模糊的指纹，告诉鉴定员『嫌疑人已经认罪』，误判吻合的比例就翻三倍以上；法庭却仍按盲检时的分量来用这个『吻合』。」
- Widget 「知道了认罪的鉴定员」 (W13): comparison score ~N(d′·match, 1); the examiner calls 「吻合」 if score ≥ d′/2 + m − s (m = conservative margin 1, fixed; s = criterion shift from context, slider 0–1.5; toggle 「线性顺序揭示 / 盲检」 forces s = 0). Sliders: 清晰度 d′ (0.5–4), 送检里真吻合的比例 π (5–90%). KPIs: 误判吻合率; 「吻合」里真吻合的比例; 法庭以为的似然比 (H<sub>0</sub>/F<sub>0</sub> at s = 0); 实际似然比 (H/F at the current s). Canvas: two curves with the blind line (dashed) and the shifted line (solid violet). Presets: 「模糊指纹、盲检」 (d 1, s 0), 「模糊指纹、知道认罪」 (d 1, s .8), 「清楚指纹、知道认罪」 (d 3, s .8), 「线性顺序揭示」. 已核 (已改: threshold scales with d′): d1 blind F 6.7%, LR 4.62; d1 s.8 F 24.2%, true LR 2.55; d3 s.8 F 4.5% (blind 0.62%), claimed LR 111 vs true 20.3.
- FACTS: FACTS_12_18 课 13. **Do not write** 「4 of 5」, OIG 「circular reasoning」/「confirmation bias」 wording.

### 14 疯癫与罪责：精神病辩护与刑事责任能力
- 先读: 《法律的逻辑》第 07 课 (罪过, mens rea) and 《哲学》第 11 课《自由意志：决定论与选择》. 不重讲 free will or the theory of guilt.
- Content: (1) baton: the two masters collide (understand vs blame) — now as a threshold question. (2) Three lines side by side 【F 课 14】: China 《刑法》第十八条 (不能辨认或者不能控制；经法定程序鉴定确认；尚未完全丧失的可以从轻或者减轻；醉酒应当负责), 强制医疗 《刑事诉讼法》（2018）第 302–305 条; England's M'Naghten (1843; knowing nature / knowing wrong); Germany StGB §20/§21 (insight/control; diminished). A `.trade-table`, only FACTS cells. (3) Competence to stand trial vs responsibility at the time (qualitative). (4) Myth: rare and rarely successful — Callahan 1991, ~1% raised, ~26% succeeded (eight US states) 【F `insanity-plea-1pct-26pct` B】; confinement afterwards: evidence mixed 【F `ngri-confinement-not-shorter` C】 — do not say 「往往更长」. (5) Evaluation is a noisy measurement: three independent evaluators agreed in about 55% of cases (Hawaii) 【F `sanity-evaluator-agreement-55pct` B】. (6) 动手. (7) Stance: a cause is not an excuse unless the law's line says so; the line is drawn by law (应然), the measurement by science (实然). (8) Boundary + 「不构成医疗或法律意见」.
- 反直觉: 「法律多分一档『可以从轻』，是为了更贴近真实的连续谱；代价是鉴定人更难意见一致——在本课的模型里，三位鉴定人完全一致的比例从约 88% 降到约 68%。」
- Widget 「责任能力的线画在哪里」 (W14): impairment θ ~ N(0,1) among evaluated defendants; each expert reads θ + N(0, σ); lines t<sub>1</sub> (不负刑事责任, slider 0.5–2.5, default 1.5) and optional t<sub>2</sub> (从轻/减轻, toggle + slider, default 0.75). σ slider (0.1–1, default 0.5). KPIs: 真正越过「不负责任」线的比例; 落在「从轻」档的比例; 三位鉴定人完全一致的比例; 单个鉴定人把人归错档的比例. Canvas: θ density with the lines and the expert-noise band; a bar of agreement. Presets: 「一条线（M'Naghten 式）」, 「两条线（中国三档）」, 「鉴定更准」 (σ .25), 「线画得更低」 (t<sub>1</sub> 1.0). 已核: one line → agree 87.9%, mis 5.6%; two lines → 68.4%, 16.6%; σ.25 → 82.0%, 8.6%. The 55% Hawaii figure is real data on a different design — never put it next to the widget numbers as if comparable.
- FACTS: FACTS_12_18 课 14. **Do not write** Kahler v. Kansas.

### 15 陪审团与法庭里的心理学
- 先读: 《心理学》第 20 课《群体：什么时候一群人比一个人聪明，什么时候更笨》 and 《法律的逻辑》第 10 课. 不重讲 wisdom of crowds or proof standards.
- Content: (1) baton. (2) Who decides, side by side 【F 课 15】: China 人民陪审员 (2018 law: three-person panels vote on facts and law; seven-person panels = 3 judges + 4 assessors, assessors vote on facts — articles 14, 21, 22); Japan saiban-in (2009; usually 6 citizens + 3 judges; a majority must include a professional judge); US jury (12, qualitative). Germany only if FACTS has it (it does not — leave out). (3) Story model 【F `story-model-juror` B】. (4) Pretrial publicity 【F `pretrial-publicity-guilt` B】; CSI effect mixed 【F `csi-effect` C】. (5) Aggregation: Condorcet (math; the claim about real panels is B 【F `condorcet-jury-theorem` B】). (6) 动手: a shared story correlates errors. (7) What the institutions do against it (instructions, deliberation, appeal) — qualitative; no ranking of systems.
- 反直觉: 「十三个人若有八成时候都在听同一个故事，加起来还不如三个各自独立判断的人准。」
- Widget 「人多，就判得准吗」 (W15): n (1, 3, 5, 7, 9, 11, 13 — odd only, select or slider step 2), individual accuracy p (0.5–0.95, default 0.7), shared-story probability ρ (0–1, default 0): accuracy = ρ·p + (1−ρ)·P(Binomial(n,p) ≥ (n+1)/2). KPIs: 合议体判对的概率; 比一个人高多少; 「相当于几个独立的人」 (smallest odd n′ with ρ=0 accuracy ≥ current); 判错的概率. Canvas: accuracy vs n for ρ = 0 and for the current ρ. Presets: 「一位法官」, 「三人合议」, 「七人合议」, 「十三人一个故事」 (n 13, ρ .8). 已核: 1 .700 · 3 .784 · 7 .874 · 13 .938 · 13 with ρ .8 → .748 (< 3 independent .784).
- FACTS: FACTS_12_18 课 15. Juror-instruction comprehension: not in FACTS — leave out.

### 16 危险性评估：预测暴力的科学与限度
- 先读: 《心理学》第 08 课 (clinical vs mechanical, Meehl — psychology owns the general result). 不重讲 Meehl; one sentence + badge `clinical-vs-mechanical` A.
- Content: (1) baton. (2) Formula ≥ expert (badge A, link). (3) Tools: actuarial (Static-99), structured professional judgement (HCR-20) — procedural. (4) Fazel 2012: median PPV 41%, NPV 91% 【F `risk-tools-ppv41-npv91` A】 — and why: base rate. (5) 动手. (6) Fairness: COMPAS no better than laypeople / two-feature model 【F `compas-no-better-than-lay` B】; ProPublica's false-positive gap (44.9% vs 23.5%) 【F `propublica-compas-fpr-gap` B】; impossibility of satisfying all fairness criteria at different base rates 【F `fairness-impossibility` A】 — derive the intuition from the base-rate math. (7) The threshold question: preventive detention prices a future harm against a present liberty — 应然, no side taken. (8) Oskamp only as an example (C) or not at all.
- 反直觉: 「风险工具最可靠的，反而是说『低危』：基率 5% 时，被标『高危』的人里真再犯的只有一成多，被标『低危』的人里九成七真的不再犯。」
- Widget 「被标『高危』的一千个人」 (W16): base rate π (2–50%), AUC (0.55–0.95) → d′ = √2·Φ⁻¹(AUC), 「标出前百分之几为高危」 q (5–50%); threshold solved by bisection so that the flagged fraction = q. KPIs: 「高危」里真再犯的比例 (PPV); 「低危」里真不再犯的比例 (NPV); 每标对 1 个，连带标错几个; 漏掉的再犯者. Canvas: a 1000-dot matrix (blue = 真再犯被标, red = 被标却不再犯, light = 漏掉, grey = 正确否定). Presets: 「典型工具」 (π 5%, AUC .72, q 20%), 「更好的工具」 (AUC .85), 「基率更高的人群」 (π 30%, q 30%), 「只标前 5%」. 已核: π5 .72 q20 → PPV 11.8%, NPV 96.7%, 7.5 per true, 26.4 missed; .85 → 17.5%, 98.1%; π30 → 50.8%, 78.9%.
- FACTS: FACTS_12_18 课 16. **Do not write** Grove's 136/94%, Singh 2011 AUCs, Steblay/Dressel exact percentages not in FACTS.

### 17 矫正与再犯：惩罚、治疗，还是绝望
- 先读: 《法律的逻辑》第 08 课 (deterrence: law owns it) and 《心理学》第 26 课《心理治疗：在安全的关系里，送去推翻旧预测的证据》 (therapy evidence, Scared Straight). 不重讲 deterrence theory or therapy mechanisms.
- Content: (1) baton. (2) Four purposes in one line each → link law 08; certainty over severity 【F `deterrence-certainty-over-severity` B】; prison vs non-custodial 【F `prison-vs-noncustodial-reoffending` C】. (3) What works: RNR (Andrews 1990: appropriate service φ ≈ .30 vs criminal sanctions −.07) 【F `rnr-andrews-1990` B】; CBT programmes 【F `cbt-offenders-reduce-recidivism` B, no numbers】. (4) What backfires: Scared Straight — no benefit (A) and probably harm (B, OR 1.72) 【F `scared-straight-no-benefit` A, `scared-straight-increases` B】. (5) The risk principle as engine: absolute benefit = base rate × relative effect; Lowenkamp 2006 【F `risk-principle-lowenkamp-2006` B】. (6) 动手. (7) Psychopathy and treatment: **not researched** — one qualitative sentence at most, no claim. (8) Stance: rehabilitation is 「理解」 acting on base rates; it does not decide how much punishment is deserved.
- 反直觉: 「同一个项目、同样的相对效果，给高风险的人能预防的再犯，是给低风险的人的四倍——效果取决于给谁，不只取决于项目本身。」
- Widget 「两百个名额给谁」 (W17): 1000 people: 400 低 (baseline 15%), 400 中 (35%), 200 高 (60%) — 示意; slots S (0–1000, default 200); relative reduction e (0–50%, default 30%); policy select 「先给高风险」/「随机」/「先给低风险」; optional 「对低风险者的副作用（示意）」 λ (0–50%, default 0 — label clearly that FACTS has no verified figure). KPIs: 预防的再犯（人）; 每个名额预防; 比随机分配多几倍; 剩下的再犯总数. Canvas: three group bars (baseline vs after) with slots shaded. Presets: 「先给高风险」, 「随机分配」, 「先给低风险」, 「名额加倍」 (S 400, high first). 已核 (已改: λ default 0): high 36.0, random 19.2, low 9.0; with λ .4, low-first −3.0.
- FACTS: FACTS_12_18 课 17 + 课 17 补充. **Do not write** Landenberger & Lipsey 25%, 「对低风险者有害」 as fact.

### 18 网络诈骗与激进化：同一套逻辑搬到线上
- 先读: 《侦查与反侦察的逻辑》第 13 课《数字之影：你以为删了就没了》 and 第 17 课《普通人的威胁建模：先问谁会盯你》 (protective side). 不重讲 cyber attack chains. **Strict red line: no scam scripts, no radicalisation content, no evasion.**
- Content: (1) baton. (2) Scale: CSEW fraud ≈ half of crime (from 课 03 FACTS); FBI IC3 2024: 859,532 complaints, $16.6 billion reported losses (+33%), investment fraud largest, over-60s most losses — self-reported to IC3 【F 18-A, no badge】. (3) The scammer is a detector too: Herley's model — responders cost effort, most will not pay; an absurd pitch filters for the most likely victims 【F `herley-scam-self-selection` C — teach as a model】. (4) 动手. (5) Protective translation (no how-to): the lesson for a reader is 「觉得一封信荒唐，不说明它不是冲着谁来的」 and 「越往后走、越被单独照顾，越要警惕」 (only as generic advice, no technique). (6) China: 《反电信网络诈骗法》（2022-12-01 施行）articles 1, 2, 9, 16 — gatekeeping at the phone-card and bank-account level 【F 18-B】. (7) Radicalisation: no psychological profile (Horgan 2008) 【F `no-terrorist-profile` B】; opinion vs action, two pyramids 【F `two-pyramids-opinion-vs-action` B】; online and offline go together 【F `terrorist-internet-online-offline` B】; base rates: reuse NRC's screening arithmetic (12) — prediction of rare acts floods with false positives. (8) Back to the engine.
- 反直觉: 「骗局写得越像真的，骗子反而越亏：在 Herley 的模型里，最赚钱的是一封大多数人一眼就能看穿的信——它让最可能上钩的人自己举手。」
- Widget 「骗子也在解基率题」 (W18): 1,000,000 messages; viable fraction θ (1–100 per 100,000; default 10 per 100,000 = 1e-4); viable people respond w.p. 0.9 and pay w.p. 0.5 (gain G = 1000 示意单位); non-viable respond w.p. 0.01·p² where p = 「可信度」 (0.01–1); each responder costs C (slider 5–50, default 20). KPIs: 回复的人; 最终被骗的人; 白回复（骗子的「虚报」）; 骗子的净收益（示意单位）. Canvas: profit vs plausibility curve with the current p and the optimum marked; bar of responders split. Presets: 「写得很像真的」 (p 1), 「半真半假」 (p .5), 「荒唐的信」 (p .05), 「受害者更少」 (θ 1e-5, p .05). 已核: p1 → 10,089 responders, 45 victims, profit −156,780; p.5 → −6,795; p.2 → +35,201; p.05 → +42,700; optimum p ≈ 0.01. Units are 示意, never 元 or dollars.
- FACTS: FACTS_12_18 课 18 + FACTS_02_08 课 03. **Do not write** Gill's 61%, China case statistics.

### 19 收官：理解与追责之间
- 先读: optional (link 《法律的逻辑》第 20 课《收官：法律的边界，与读懂任何一条法律新闻的六个问题》 as the sister finale).
- Content: (1) baton. (2) Replay the chain as a table: each lesson → which test → which of the three numbers it moved. (3) The ledger: badge counts per lesson (built by `python3 tools/crim_qa/ledger.py --write` between `<!--LEDGER:begin-->` / `<!--LEDGER:end-->`; never hand-written). (4) The myths the track put down (one line each, with the lesson). (5) 动手: three levers. (6) 「理解 ↔ 追责」 resolved: understanding acts on base rates (prevention 05, 17) and on 区分度 (better procedures 09, 11, 13); blame chooses the line (14, 16) — a value judgement science informs but does not make. (7) Engine verbatim + the three questions.
- 反直觉: 「想同时少冤枉、少放过，只有两条路：让事情少发生，或让证据更能分辨真假；『变狠』或『变宽』都只是在两种错之间滑动。」
- Widget 「三根杠杆」 (W19): W00's pipeline plus three sliders: 预防 (offences −0…−50%), 区分度提升 Δd′ (0–1.5, added to both test stages), 那条线 (c shift −1…+1). KPIs: 发生的犯罪; 被定罪的真凶; 被冤枉的人; 没被定罪的犯罪. Canvas: two-way bar per lever vs baseline. Presets: 「变狠」 (c −0.5), 「变宽」 (c +0.5), 「提高区分度」 (Δd′ +0.5), 「预防」 (−20%). 已核: baseline 1000 / 157.1 / 4.53 / 842.9; 预防 800 / 125.7 / 3.62 / 674.3; Δd′ .5 → 212.0 / 4.53; 变狠 → 212.0 / 17.14; 变宽 → 93.3 / 0.80.
- Self-check: two questions that tie the engine together.

## §6 Dedup red lines (cite, don't re-teach)

| Topic | Owner | This track does |
|---|---|---|
| Signal detection, two curves, threshold see-saw (general) | 侦查与反侦察 02 | 01 owns the case-step version; others cite 01 |
| Priors and base rates (general), base-rate neglect | 侦查与反侦察 03; 心理学 06 | cite in 01, 03, 08 |
| Proof standards, Blackstone ratio, exclusion rules | 法律 10 | one sentence in 01, 15 |
| Why some wrongs are crimes; 罪刑法定; mens rea | 法律 07 | link in 02, 14 |
| Deterrence theory (certainty vs severity), purposes of punishment | 法律 08 | one sentence + link in 05, 17 |
| Memory science: reconstruction, misinformation, implantation, DRM | 心理学 05 | one paragraph + badges in 10, 11; crim owns lineup procedure and confidence as a readout |
| Confirmation bias, heuristics | 心理学 06 | crim 13 owns forensic confirmation bias (Dror) |
| Noise, clinical vs mechanical prediction (Meehl), Ulery | 心理学 08 | crim 16 owns risk tools; 13 cites Ulery via the shared key |
| Emotion and faces | 心理学 09 | link in 12 |
| Development, heritability, twin designs | 心理学 16, 24 | 04 applies them to crime |
| Compliance, obedience (Milgram, Asch) | 心理学 17 | link in 09, 10; do not name the studies |
| Crowds, aggregation | 心理学 20 | 15 adds correlated errors and real panels |
| Disorders, therapy, Scared Straight in therapy context | 心理学 25, 26 | 06, 17 (crim owns RNR/CBT programmes) |
| Free will | 哲学 11 | link in 14 |
| Signature / traces; physical forensics | 侦查与反侦察 01, 16 | 07 owns behavioural linkage |
| Digital traces; personal threat modelling | 侦查与反侦察 13, 17 | 18 links for the protective side |
| Inside this series | 引擎 01 (all reuse); 定义 02; 暗数 03 (18 reuses CSEW); 根源 04; 地点 05; 那一小撮 06; 串并 07; 侧写 08; 讯问 09; 假供 10 (13 reuses independence); 目击 11; 测谎 12 (18 reuses NRC screening table); 侦查员 13; 责任 14; 合议 15; 风险 16; 矫正 17; 线上 18; 收官 19 | |

## §7 Sibling titles (exact, read from disk 2026-12-07)

《心理学》 `../../psychology/lessons/`: 02_evidence 证据怎么称重：运气、挑选与重复 · 05_memory 记忆：不是录像，是每次重新建构的故事 · 06_thinking_biases 思维与判断：捷径是缺陷，还是算力有限下的最优解 · 08_noise 噪声：同一位专家，换一天就换一个判断 · 09_emotion 情绪：身体的价值信号，还是大脑的解释？ · 16_development 发展：一台机器如何从零搭起 · 17_social 社会心理：别人如何改写你的判断 · 20_crowds 群体：什么时候一群人比一个人聪明，什么时候更笨 · 24_persons 人格与智力：同一台机器，为什么人和人不一样 · 25_disorders 心理障碍：当推断掉进自我维持的回路 · 26_therapy 心理治疗：在安全的关系里，送去推翻旧预测的证据.
《侦查与反侦察的逻辑》 `../../reconnaissance/lessons/`: 01_signature 签名：万物皆有影 · 02_signal_noise 信噪之间：一切探测都是一场赌博 · 03_prior_baserate 先验与基率：你只能看见你预期的东西 · 13_digital_shadow 数字之影：你以为删了就没了 · 16_forensics 事后追凶：取证与反取证 · 17_threat_model 普通人的威胁建模：先问谁会盯你 · 18_rules_oversight 规则与授权：谁来约束侦查方.
《法律的逻辑》 `../../law/lessons/`: 07_why_state_punishes 罪：为什么有些错要交给国家来罚 · 08_punishment_purposes 刑罚：罚得重，就一定吓得住吗 · 09_procedure 程序：为什么「怎么判」比「判什么」更先 · 10_proof_standards 证据与证明标准：不确定里，多确定才够判 · 20_finale 收官：法律的边界，与读懂任何一条法律新闻的六个问题.
《哲学》 `../../philosophy/lessons/`: 11_free_will 自由意志：决定论与选择.
《数学的逻辑》 `../../math/lessons/`: 10_probability 与不确定性讲道理：概率.
(Do **not** link biology, physics, religion, computational_mind_next or ml_math — they are being built in parallel; list wanted links in your final reply.)

## §8 QA

```
node tools/crim_qa/verify.js all_lessons/criminal_psychology_next/lessons/NN_slug.html   # must end errors=0 (warnings for unwritten planned lessons are expected)
node tools/cooking_qa/kpi.js all_lessons/criminal_psychology_next/lessons/NN_slug.html click:wNN-p0 set:wNN-x=V
node tools/cooking_qa/layout.js all_lessons/criminal_psychology_next/lessons/NN_slug.html 320   # and 700; after every preset
python3 tools/crim_qa/build_grades.py --check                                                # if you think a key is missing: ask, do not invent
```
Self-check before replying: tag balance; no stray `</p>` in callouts; 常见误解 4–6; exactly 1 `.widget` and 1 `<canvas>`; 先读 + 出处小注 + 模型的边界 present; every named study badged with a FACTS key whose 「管」 sentence matches yours; every prose number traceable to FACTS or derived on the page; self-check numbers computed by script; no 他/她; no operational detail.
