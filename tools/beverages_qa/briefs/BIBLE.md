# BIBLE — 《饮品的逻辑 · The Logic of Beverages》

Series folder: `all_lessons/beverages/lessons/` (23 lessons, 00–22, Chinese, `lang="zh-CN"`).
Siblings: 《烹饪的逻辑》 `../../cooking/lessons/`, 《从零学会做饭》 `../../cooking_play/lessons/`, 《酒的逻辑》 `../../drinks/lessons/` (wine/beer/spirits + bar business).
Master table (slugs, h1s, parts, **verbatim batons**): `tools/beverages_qa/lessons.json` — the single source of truth for chrome and seams.
Exemplars (read before writing — all three exist and pass QA): `04_extraction.html` (physics/math-widget mode), `00_orientation.html` (导览 mode, composition widget), `16_milk_tea.html` (synthesis / China-street mode, time-simulation widget). Copy their house style: how they cite (「据……报道」, author + year), how they hedge ([~] items), how the hint promises only what kpi.js confirms, how the narrow layout stacks.
Facts: `tools/beverages_qa/facts/FACTS_{coffee,tea,market,body,water_shelf}.md` — **the ONLY permitted source of facts** (see §0).
Verifier: `node tools/beverages_qa/verify.js all_lessons/beverages/lessons/NN_slug.html` (run from the repo root). KPI probe: `node tools/cooking_qa/kpi.js FILE click:ID set:ID=V …`. Layout probe: `node tools/cooking_qa/layout.js FILE 320 [click:ID …]` and `… 700` — run it after EVERY preset/button state, not just init.

---

## §0 Red lines (read twice)

1. **Facts come only from the FACTS files.** Every number, date, name, standard (GB …), company figure, study, or health claim in prose must be a `[V]` or `[D]` item in a FACTS file. `[~]` items: use the teaching phrasing the file recommends, or give the range/both sources. Anything under a file's "COULD NOT VERIFY" is **banned**. If you need a fact that isn't there, write around it (qualitatively, no number) — do not look it up yourself and do not use memory.
2. **Widget numbers are model outputs, not facts.** Every widget is a deterministic model; its constants are chosen so magnitudes match FACTS; prose that quotes a widget number must say it is the model's (示意/量级), and must be what the widget really prints (check with kpi.js).
3. **Numbers discipline:** give ranges where sources give ranges; name the source with any market/consumption figure (e.g. 「据美团等《2024中国城市咖啡发展报告》」); never splice two sources' series into one trend; dates for company facts ("截至 2024 年底").
4. **Health:** neutral, evidence-graded. Say what the evidence is (observational vs trial; agency guideline). No diagnosis, no "治疗", no scare words. Caffeine/sugar limits = quote the agency. Pregnancy/children = quote the agency only.
5. **Brands:** describe what is public and sourced (filings, official statements, court/arbitration outcomes). No mockery, no unsourced allegations, no "最好/最差" rankings. Marketing slogans may be quoted as slogans and examined ("宣称 vs 机制").
6. **People are pronoun-neutral:** never 他/她 for a real or hypothetical person; use the name, 「这位创始人」「品鉴的人」「你」. (Founder names are fine.)
7. **No LaTeX.** Math is Unicode in `<span class="math">` / `<p class="ascii">`; sub/superscripts via `<sub>/<sup>`.
8. **Second person, plain Chinese, short sentences.** Explain every term the first time (中文名＋必要时英文). No 黑话.
9. **Linear thinking is the point:** every section must be *forced* by the previous one. If a section could be moved elsewhere without breaking anything, it's in the wrong place.
10. **Physical constants are allowed** without a FACTS entry if you call them 物理常数/物理 (latent heat of ice ≈334 J/g, water ≈4.18 J/(g·°C), Atwater 4/9/4 kcal/g, Henry's-law form, diffusion t ∝ r²). Anything about a product, brand, study, standard, or the body still needs FACTS.
11. **The engine wording is fixed:** 「一杯饮品，主角是水；人回来要的，是溶进去的那一小撮」. NEVER write 「九成五」/「不到 5%」 — false for sweet drinks (black coffee <1.5% dissolved, cola ≈10% sugar). Echo "那一小撮" in 回到主线.
12. **No unsourced claims about what shops do** ("很多店会……", "行业都在……"). Either a FACTS item names the shop/brand + date, or write it as a model assumption / inference (「照这个道理……」「这是推论」).
13. Prices and company numbers always carry their date and source in the sentence (「2022 年 2 月……（据界面新闻）」).

---

## §1 Engine (全程中心引擎) and three throughlines

**Engine (state it in 00 and the finale; echo it in every lesson's 回到主线):**
> 一杯饮品，主角是水。人买的、记住的、每天回来要的，全在溶进去的那一小撮里：一杯黑咖啡不到 1.5%，一罐可乐一成上下，一杯奶茶也多半是水。这一小撮里有一个让身体回来的分子（咖啡因）、一份让舌头当场奖赏的甜（糖）、一团让大脑记住的香与口感。造出这一小撮只有两种手法——**从植物里把东西「拿出来」**（萃取：茶、咖啡），或**把东西「加进去」**（组装：糖、酸、气、奶、冰、料）。而「苦要学，甜天生」，解释了中国这条街为什么长成今天这样。

**Throughline ① 水＋一小撮：** every lesson says *what* is dissolved and *how much* (dose per cup).
**Throughline ② 拿出来 vs 加进去：** Parts 2–3 are extraction (萃取); Parts 4–5 are assembly (组装); Part 6 is the business of making it at scale.
**Throughline ③ 苦要学，甜天生：** bitter (caffeine plants) is learned through the drug's reward; sweet is innate. China's path: 三合一 → 奶茶 → 生椰拿铁 = sweet + fat escorting bitter in (03, 11, 12, 16).

Two seats: lessons 00–18 are about the cup (science, body, reading a label); 19–21 are about the shop (a takeaway shop sells **出杯 / throughput**, unlike a bar that sells seat-time — contrast with 《酒的逻辑》第 17 课 and the third place in 第 22 课). 22 returns to the drinker.

---

## §2 The chain (verbatim batons in lessons.json)

| # | slug | h1 | part | job (one line) |
|---|---|---|---|---|
| 00 | 00_orientation | 导览：一条街上的一百杯饮品，主角都是水 | 一 | the hook; engine; map; widget = take one cup apart |
| 01 | 01_water | 水：杯里最多的那样东西——身体只要它，杯子从它开始 | 一 | hydration needs; water is a solvent with ions; water sets what can be extracted; bottled-water categories |
| 02 | 02_caffeine | 咖啡因：植物的杀虫剂，人类的闹钟 | 一 | why plants make it; adenosine; PK; doses; limits |
| 03 | 03_bitter | 苦为什么会被爱上：先天怕苦，后天学会 | 一 | bitter = alarm; conditioned liking; masking; the gateway path |
| 04 | 04_extraction | 萃取：热水从植物里拿东西，有先有后 | 二 | dissolve+diffuse; size², temperature; the race; EY |
| 05 | 05_six_teas | 一片叶子，六种颜色：茶类由酶决定 | 二 | PPO oxidation, 杀青 freezes the state; six classes |
| 06 | 06_brewing_tea | 泡茶：水温、投茶量与第几泡 | 二 | 04 applied to 05; infusions deplete a finite leaf; >65 °C |
| 07 | 07_tea_quality | 茶的鲜、涩、香：品质从哪来，价格又从哪来 | 二 | theanine vs catechins (season, shade); aroma by craft; price = quality × scarcity × story |
| 08 | 08_coffee_bean | 咖啡豆：一颗果实的种子，在火之前装了什么 | 三 | species, precursors, processing, Yunnan |
| 09 | 09_roasting | 烘焙：风味是在火里造出来的 | 三 | roast stages; sucrose & CGA down, melanoidins up; origin vs roast character; CO₂ |
| 10 | 10_brewing_coffee | 冲煮：浓度和萃取率是两个旋钮 | 三 | TDS vs EY; ratio vs grind/time; methods; cold brew |
| 11 | 11_milk_coffee | 牛奶进杯：拿铁、奶泡与生椰，苦是怎么被护送进来的 | 三 | milk proteins/foam/temperature; plant milks; masking; China = milk coffee |
| 12 | 12_sweet | 甜：为什么畅销饮品几乎都是甜的 | 四 | innate sweet; relative sweetness; temperature; grams per cup; guidelines |
| 13 | 13_sweeteners | 代糖：零糖为什么还能甜，又为什么总差一口 | 四 | intensity vs time-profile vs body; blends; evidence status; labels |
| 14 | 14_sour_balance | 酸与糖酸比：柠檬水、果茶与酸梅汤 | 四 | mutual suppression; ratio; pH & teeth; juice categories |
| 15 | 15_bubbles | 气泡：一口二氧化碳的刺痛 | 四 | Henry's law; carbonic acid; CA4 sour-cell bite; going flat; cola |
| 16 | 16_milk_tea | 奶茶：一杯被倒着设计出来的组装品 | 五 | design backward from the final cup; dilution; creamer vs milk; pearls |
| 17 | 17_shelf_life | 瓶装饮品：一瓶凭什么在货架上放一年 | 五 | hurdles: pH, heat, aseptic, preservative, water activity; the 无糖茶 paradox |
| 18 | 18_claims | 一杯能承诺什么：凉茶、豆浆、能量饮料与配料表 | 五 | claim vs mechanism; label reading; regulation |
| 19 | 19_cup_economics | 一杯的账：4 元柠檬水和 30 元拿铁，怎么都能赚钱 | 六 | per-cup COGS; rent/labor; franchise model; pickup vs third place |
| 20 | 20_throughput | 出杯：标准化、午高峰与外卖 | 六 | seconds per cup; queueing near capacity; delivery-proof design |
| 21 | 21_novelty | 上新：饮品店为什么总要出新品 | 六 | habituation; hit decay; copy lag; launch cadence |
| 22 | 22_why_we_drink | 饮品的逻辑（收官）：从一杯水到一条街 | 七 | recap; why we drink; one day's ledger; the 5-question reading checklist |

Parts (kicker text, exact): 00–03 `第一部分 · 为什么不只喝水` · 04–07 `第二部分 · 拿出来：萃取与一片叶子` · 08–11 `第三部分 · 一颗种子和一把火：咖啡` · 12–15 `第四部分 · 加进去：甜、代糖、酸、气` · 16–18 `第五部分 · 走上街头：组装、保质与宣称` · 19–21 `第六部分 · 一杯的生意` · 22 `第七部分 · 收官`.

**Seam rule:** the `.chain` left cell of lesson N = `batons["(N-1)-N"]` verbatim; the right cell = `batons["N-(N+1)"]` + ` → NN+1` verbatim; the 下一步 callout **starts** with that same baton verbatim and then names `第 NN 课《h1》`. The subtitle of lesson N retells the incoming question in narrative form ("上一课我们发现……"). verify.js enforces all of this — never paraphrase a baton.

---

## §3 House skeleton (copy exactly; fill the braces)

```html
<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>NN · {h1} | 饮品的逻辑</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<header class="topnav"><div class="inner"><a class="crumb-link" href="../../index.html">all_lessons</a><span class="crumb">/</span><a class="crumb-link" href="index.html">饮品的逻辑</a><span class="crumb">/</span><span class="crumb">NN</span><span class="step-pill">第 {N+1} 课 / 共 23 课</span></div></header>

<main>

<p class="kicker">{part, exact}</p>
<h1>{h1, exact}</h1>
<p class="subtitle">{上一课我们发现…… retell the incoming question; state this lesson's job as a question}</p>

<div class="chain">
  <span><b>被什么逼出</b>{baton in, verbatim}</span>
  <span class="this"><b>本课</b>{2–3 sentences: the new idea this lesson adds}</span>
  <span><b>逼出下一课</b>{baton out, verbatim} → {NN+1}</span>
</div>

<div class="callout source-note"><div class="label">科学小注</div>{optional: one historical/scientific anchor from FACTS; say what the widget's numbers are (示意/量级)}</div>

<div class="callout"><div class="label">本课路线</div>(1) … (2) … (n)</div>

<h2>一、…</h2>  … 5–8 numbered sections (一、二、三…), one of them 「X、动手：{widget name}」 with an intro paragraph before the widget and a "what you'll see" paragraph after it …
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

- 00's prev link: `<a href="index.html"><span class="dir">上一课</span><span class="ttl">← 课程总览</span></a>`. 22's next link: `<a class="next" href="index.html"><span class="dir">下一课</span><span class="ttl">回到课程总览 →</span></a>`; 22 has no 下一步 callout (its chain right cell is `batons.out22`, no arrow).
- Callouts available: `.callout` (neutral), `.callout warn`, `.callout ok`, `.callout takeaway`, `.callout source-note`. Also `.mini-flow > .step > .n`, `.trade-table`, `.prompt-list`, `.position-grid`, `.lesson-flow`, `p.ascii`, `span.math`.
- **Every `<div class="callout…">` is closed with `</div>`, never `</p>`.** No `<p>` inside a callout unless you also close it. Run verify after every edit.
- Size: 22–45 KB per file. Cross-refs inside the series: `第 NN 课《exact h1》` (two-digit NN, h1 exactly as in lessons.json) — bare `第 NN 课` is fine too. Sibling refs: `《烹饪的逻辑》第 NN 课《exact h1》` with a link `<a href="../../cooking/lessons/NN_slug.html">…</a>` (titles in §7).

---

## §4 Widget conventions

- Exactly one `.widget` with: `.title`, `.hint` (tell the reader exactly what to try, and what they'll see — must be TRUE for the model; verify with kpi.js), `.controls` (buttons/`label.inline` sliders with a `.val` span), `.kpi-grid` of 3–5 `.kpi`, one `<canvas id="wNN-canvas" class="dist-canvas">`, optionally a `<div class="hint" id="wNN-note" style="margin-top:8px">—</div>` sentence that narrates the current state.
- **Every element id starts with `wNN-`** (verify enforces it).
- Vanilla JS in one trailing IIFE, `var` style, no libraries, **no Math.random / Date** (use an LCG `seed=(seed*1103515245+12345)&0x7fffffff` if you need noise). DPR-aware `resize()` (copy 04's), `hFor(w)` that gives a taller stacked layout below 560 px, redraw on `resize`. Canvas background is the light `--code-bg`; draw with slate colors (`#0f172a` strong text, `#334155` text, `#64748b` labels, `#94a3b8` axes) and a few saturated series colors (`#d97706` amber, `#16a34a` green, `#7c3aed` violet, `#2563eb` blue, `#dc2626` red, `#0891b2` cyan, `#475569` slate). Font `11px sans-serif` for labels.
- **The widget must COMPUTE the lesson's mechanism** (a formula or a small simulation), not illustrate a fixed picture. Constants are 示意 but must be physically sensible and give magnitudes consistent with FACTS. If the spec's model is physically wrong, fix the model and say so in your final message — the model must be right, not literal.
- KPI text must never show NaN/undefined/Infinity. Format numbers with sensible precision and units (°C, mg, g, %, 分钟).
- Write the KPIs/note in Chinese. Keep canvas text inside the canvas at 320 px width (check with layout.js).

---

## §5 Per-lesson specs

(See §5 below the cross-reference table — written after the FACTS files landed.)

---

## §6 Dedup red lines (cross-ref, don't re-teach)

- Retronasal smell / flavor is built by the brain → 《烹饪的逻辑》第 02 课. Quote in one line, link, move on.
- Maillard & caramelization as a RATE not a switch → 《烹饪的逻辑》第 03 课. 09 roasting applies it to beans; don't re-derive.
- Heat diffusion ∝ thickness² → 《烹饪的逻辑》第 06 课 (04 uses it for mass diffusion).
- Food safety D/z values, pH 4.6 → 《烹饪的逻辑》第 07 课 (17 builds the hurdle model on it).
- Salt suppresses bitterness → 《烹饪的逻辑》第 08 课; acid → 第 10 课; mixture suppression & balance → 第 11 课; sensory-specific satiety → 第 14 课.
- Fermentation by microbes → 《酒的逻辑》第 01 课 (coffee processing & 黑茶 only cite it).
- Tannin/astringency in wine → 《酒的逻辑》第 04 课; expectation/price effects → 第 14 课 (07 tea price cites it); tasting protocol → 第 12 课.
- Bar economics (seat × time) → 《酒的逻辑》第 17 课; third place → 第 22 课; restaurant economics → 《烹饪的逻辑》第 27 课; menu engineering → 第 28 课. 19–21 take the takeaway-cup angle only.
- 《从零学会做饭》第 10 课 (dairy/casein), 第 12 课 (starch), 第 18 课 (cooking wine) — cite if relevant.

Inside this series: caffeine pharmacology lives in 02 (others just cite mg); sugar guidelines live in 12 (13/16/18/22 cite); the extraction race lives in 04 (06/10/16 apply it — do not re-explain diffusion, cite 第 04 课); hot-beverage >65 °C lives in 06 (22 cites).

---

## §7 Sibling titles (for exact cross-refs)

《烹饪的逻辑》 `../../cooking/lessons/`: 02_aroma_retronasal 鼻子才是主角：鼻后嗅觉与风味的真正带宽 · 03_maillard 美拉德与焦糖化：火如何凭空造出几百种香味 · 05_starch_texture 口感从哪来：淀粉、面筋与细胞壁 · 06_heat_transfer 火怎么走进食物：传热、梯度与厚度 · 07_food_safety 熟了≠安全了：细菌、时间与温度 · 08_salt 盐：味道的放大器 · 09_fat 脂肪：风味的载体与口感的来源 · 10_acid 酸：让一切「活」过来 · 11_balance 平衡与对比：一口好菜的结构 · 13_fermentation 发酵：让微生物与时间替你烹饪 · 14_palate_meal 味觉会疲劳：为什么一顿饭要分道上、有头有尾 · 15_plating_context 摆盘与环境：用眼睛和情境先尝一口 · 27_restaurant_economics 餐厅的经济账：成本、毛利与翻台率 · 28_menu_engineering 菜单工程：菜单是你最强的销售工具 · 30_people_systems 人与系统：让一支普通团队稳定地交付 · 35_cold_chain 冷链与时间：从产地到砧板的倒计时.
《酒的逻辑》 `../../drinks/lessons/`: 01_one_reaction 那一个反应：酵母为什么把糖变成酒 · 04_wine 葡萄酒：把一颗葡萄读成一片风土 · 07_sparkling_fortified 气泡与加强：把发酵的两个「废料」变成新酒类 · 11_blending 调配：把善变的农产品，变成可靠的风格 · 12_tasting_protocol 品酒协议：看·摇·闻·尝·余味，每一步在读什么 · 14_expectation 风土、年份与期待：贵，真的等于好喝吗 · 15_pairing 配餐：酒与食物为什么能互相成全 · 17_bar_economics 酒吧到底卖什么：一晚的经济账 · 22_what_makes_a_good_bar 什么是好酒吧（收官）：兑现承诺，并且每次都兑现.
《从零学会做饭》 `../../cooking_play/lessons/`: 09_eggs_tofu 蛋与豆腐：把液体变成一块凝胶 · 10_dairy_cheese 奶与奶酪：同一张酪蛋白的网，化开还是结块 · 12_rice_flour 米与面：一粒种子，淀粉管软硬，面筋管筋道.

---

## §8 QA (writers run this themselves; the lead re-runs it on everything)

```
node tools/beverages_qa/verify.js all_lessons/beverages/lessons/NN_slug.html     # must end errors=0
node tools/cooking_qa/kpi.js all_lessons/beverages/lessons/NN_slug.html click:wNN-x set:wNN-y=V   # check every number your prose/hint quotes
node tools/cooking_qa/layout.js all_lessons/beverages/lessons/NN_slug.html 320   # and 700; fix off-canvas text
```
Warnings "planned but not written yet" are expected while other lessons are being written.
