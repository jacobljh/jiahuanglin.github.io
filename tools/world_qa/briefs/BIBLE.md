# BIBLE — 《世界的逻辑 · The Logic of the World》

Series folder: `all_lessons/world_regions/lessons/` (27 lessons, 00–26, Chinese, `lang="zh-CN"`).
Master table (slugs, h1s, parts, focus countries, **verbatim batons**): `tools/world_qa/lessons.json` — the single source of truth for chrome and seams.
Per-lesson specs: `tools/world_qa/briefs/SPECS.md` (read your lesson's section + any "Final-facts amendments" at its top).
Facts: `tools/world_qa/facts/FACTS_*.md` — **the ONLY permitted source of facts** (§0). Country numbers: `tools/world_qa/facts/countries_master.json` (World Bank WDI 2024) and the pre-built table snippet `tools/world_qa/facts/tables/NN.html`.
Exemplars (read before writing): `00_orientation.html` (导览 mode), `01_the_hand.html` (tool/model mode: the reach widget), `04_china.html` (region mode — the template every region lesson copies).
Verifier: `node tools/world_qa/verify.js all_lessons/world_regions/lessons/NN_slug.html` (from the repo root). KPI probe: `node tools/cooking_qa/kpi.js FILE click:ID set:ID=V …`. Layout probe: `node tools/cooking_qa/layout.js FILE 320 [click:ID …]` and `… 700`.

Siblings (cite, don't re-teach): 《地理的逻辑》 `../../geography/lessons/`, 《人类与文明简史》 `../../history/lessons/`, 《政治的逻辑》 `../../politics/lessons/`, 《人类学》 `../../anthropology/lessons/`, 《刘仲敬思想的逻辑》 `../../liu_zhongjing/lessons/`. Titles in §7.

---

## §0 Red lines (read twice)

1. **Facts come only from the FACTS files.** Every number, date, name, treaty, statistic, study, quote, or claim about a country must be a `[V]`, `[D]` or `[~]` item in a FACTS file (or a World Bank number from countries_master.json). `[~]` items: give the range / both sources the way the file does. Anything under a file's **COULD NOT VERIFY** is banned. If you need a fact that isn't there, write around it (qualitatively, no number) — do not look it up yourself and do not use memory. General geography that a FACTS file states is fine; "common knowledge" that isn't in FACTS is not.
2. **Widget numbers are model outputs, not facts.** Every widget is a deterministic model; its constants are chosen so magnitudes match FACTS; prose quoting a widget number says it is the model's (示意/量级) and must be what the widget really prints (check with kpi.js).
3. **Neutrality is structural, not a disclaimer.** On every disputed issue (Taiwan, Hong Kong, Kashmir, Israel/Palestine, Crimea and Russian-occupied Ukrainian territory, Western Sahara, Kosovo, Cyprus, Nagorno-Karabakh, South China Sea, the Armenian genocide terminology, etc.) write: who controls what since when → each party's stated position (「X 方认为……；Y 方认为……」) → the relevant UN resolution / court ruling / recognition count with its date. No adjectives that take a side. Name events by the term the FACTS file records, and where terms are contested, say so. Never draw a disputed border in a widget.
4. **No essentialism.** Never explain a people by innate character (「X 人天生……」「民族性」). Culture is explained as the sediment of conditions and history (the engine). No ranking of cultures, religions or peoples. No mockery.
5. **Anti-determinism.** Geography deals, it does not decide. Every region lesson contains at least one **「同一手牌，不同打法」** moment — a place where choices, institutions or accidents mattered more than the land (the engine's third throughline). Never write "地理决定了……" without a qualifier; write 「地理抬高/压低了……的成本」.
6. **Numbers discipline:** ranges where sources give ranges; source named with every statistic in prose (「据世界银行 2024 年数据」「据联合国人口司」); dates with every count that changes ("截至 2025 年 10 月"); deaths always a range + who estimated + that the figure is disputed if it is; never splice two sources into one trend.
7. **Present-day politics:** describe institutions and events, not personalities; name current leaders only when the FACTS file does and only with their office and date; no predictions, no policy advice, no "should".
8. **People are pronoun-neutral:** never 他/她 for a real or hypothetical person (verify.js errors on it); use the name, 「这位国王」「当地人」「你」. Avoid 他们 too (prefer 「这些人」「移民」「农民」).
9. **No LaTeX.** Math is Unicode in `<span class="math">` / `<p class="ascii">`; sub/superscripts via `<sub>/<sup>`.
10. **Second person, plain Chinese, short sentences.** Explain every term the first time (中文名＋必要时原文). No 黑话.
11. **Linear thinking is the point:** every section is *forced* by the previous one; every lesson is forced by the previous lesson's baton. If a paragraph could be moved to another lesson without loss, it is in the wrong place.
12. **Big countries only.** The 国家速览 table lists exactly the focus countries in lessons.json (`countries`). Smaller states appear in prose only when they illustrate the lesson's mechanism.
13. **Dedup:** physical mechanisms (why monsoons happen, plate tectonics, the 30° desert belt, why cities sit where they do) are taught in 《地理的逻辑》; world-historical mechanisms (agriculture, river civilizations, empires, universal religions, the Columbian exchange, guns-germs-steel, industrialization) in 《人类与文明简史》. Cite them in one line with a link and move on (§6).

---

## §1 Engine (全程中心引擎) and three throughlines

**Engine (state it in 00 and the finale; echo it in every lesson's 回到主线):**
> **地理发牌，历史出牌。** 住在一块土地上的人，都要回答同样几道题：吃什么、怎么守住、谁说了算、我们是谁。土地先发下一手牌——热不热、有没有水，有没有大河，靠不靠海，被什么挡着，邻居是谁——它把每道题的「成本」定了下来；然后几股外来的力量一轮轮出牌——农业、草原骑兵、普世宗教与文字、跨洋的船、民族国家的旗帜——把成本一次次改写。**文化，是打过的牌留下的记忆；政治，是今天桌上的牌面。**

**Throughline ① 发牌卡「热、河、海、墙、邻」** (lesson 01): every region lesson opens with the `.hand-card` and says what each variable makes cheap or expensive.
- 热 = 温度与水（纬度、降水、季风）：能种什么、能养多少人。
- 河 = 大河：把人聚起来（灌溉），把粮食和命令运出去（航运）。
- 海 = 海岸与良港：能不能接上远方。
- 墙 = 屏障（山、沙漠、海峡、密林）：挡住谁，也困住谁。
- 邻 = 位置：夹在谁之间，挡在谁的路上。

**Throughline ② 出牌条「农、马、经、船、旗」** (lesson 02): every region lesson shows its `.force-strip` — which forces arrived, in what order, with dates.
- 农 = 农业与大河国家（定居、粮食剩余、文字、官僚）。
- 马 = 草原骑兵（机动的武力；征服者与贸易者）。
- 经 = 普世宗教与文字圈（佛教、基督教、伊斯兰、儒家与汉字）——共同体的「软件」。
- 船 = 跨洋的船（约 1500 年后：大航海、殖民、奴隶贸易、全球市场）。
- 旗 = 民族国家的旗帜与二十世纪的意识形态（民族主义、去殖民化、冷战）。

**Throughline ③ 同一手牌，不同打法：** the hand sets costs, not outcomes. Korea (05) is the series' cleanest proof; every lesson has its own instance.

**Today's board「权、钱、人、盟」** (lesson 03): every region lesson ends its story with the `.board-card`:
- 权 = 谁说了算（政体：宪法上的形式 + 实际怎样运作，可引 V-Dem 分类及年份）。
- 钱 = 靠什么吃饭（收入水平、主要产业、资源）。
- 人 = 我们是谁（语言、宗教、族群；内部的裂缝与粘合剂）。
- 盟 = 站在哪边（联盟、通道、邻居关系）。

**Tour device:** the walk goes around the world along real connections — each station is where the previous station's things (文字、季风、骑兵、信仰、帝国、船) flowed. Start at the reader's own land (China), go east, south with the monsoon, west through the steppe and the deserts, through the Ottoman lands into Europe, across the Atlantic with the ships, through the Americas and Africa, across the Pacific, and back to Asia's door.

**Mechanism ladder (这一站的机制)** — each region adds ONE named mechanism that later lessons may cite by name + lesson number:
| # | 机制名 | one line |
|---|---|---|
| 04 | 能重新统一的大地 | 核心区够大够连通、边缘有屏障、制度能复制 → 分裂之后总有人能重新拼回来 |
| 05 | 天然实验 | 同一手牌、两套制度 → 七十年后收入差出几十倍 |
| 06 | 可调节的门 | 海让岛国能选择什么时候、学谁、学多少 |
| 07 | 国家的海拔线 | 国家住在平地上，伸不上山；山成了逃离国家的地方 |
| 08 | 风向表上的港口 | 季风让船在同一个地方等风，等风的地方长成转口港与咽喉 |
| 09 | 季风的赌局 | 一年的雨集中在几个月、年年不同，储存与灌溉成了生存的头号工程 |
| 10 | 草原与农田的交换 | 牧民离不开农区的产品；开市就交易，闭市就劫掠 |
| 11 | 王座与语言 | 征服者拿走王座，语言的存亡却看地位与人数 |
| 12 | 不收税的国家 | 钱从地下来，不从国民来 → 统治者与国民的交易被改写 |
| 13 | 画出来的边界 | 边界画在人群分布之外 → 每个国家都有大块的「少数」 |
| 14 | 一条河的账本 | 人挤在一条河上，河的水量就是国家的上限 |
| 15 | 咽喉的钥匙 | 别人没有替代路线时，握住通道的人就握住了筹码 |
| 16 | 追赶的速度 | 加入一个更富的俱乐部，穷的一方会跑得更快——但不会自动追平 |
| 17 | 用纵深换安全 | 没有屏障，就用距离当屏障；越扩张，边界越长 |
| 18 | 海路便宜几十倍 | 水运比陆运便宜得多 → 一片内海能把沿岸连成一个世界 |
| 19 | 没人能全禁掉 | 许多国家互相竞争时，被一国禁掉的东西会在另一国活下来 |
| 20 | 土地、自由与人手 | 土地多、人手少时，精英会想办法把人绑住（多马的三选二） |
| 21 | 原料的过山车 | 靠出口原料的国家，财政跟着价格一起上天、一起落地 |
| 22 | 雨带上的生计 | 雨量从北到南一条条变化，生计跟着雨带分层，雨带一挪人就挪 |
| 23 | 海拔、温度与蚊子 | 高地凉、疟疾少 → 殖民者定居在高地 |
| 24 | 便宜的安全与便宜的运输 | 两洋当护城河、一张河网连通内陆 |
| 25 | 距离的暴政 | 离一切都远，决定了谁能来、能来多少、怎样活下去 |

---

## §2 The chain (verbatim batons in lessons.json)

| # | slug | h1 | part |
|---|---|---|---|
| 00 | 00_orientation | 导览：世界为什么长成这张地图 | 一 |
| 01 | 01_the_hand | 地理发牌：热、河、海、墙、邻 | 一 |
| 02 | 02_the_plays | 历史出牌：农、马、经、船、旗 | 一 |
| 03 | 03_the_board | 今天的牌面：一个国家的四个读数 | 一 |
| 04 | 04_china | 中国：一片能被反复统一的大地 | 二 |
| 05 | 05_korea | 朝鲜半岛：夹在大国之间，与一场天然实验 | 二 |
| 06 | 06_japan | 日本：可以自己决定开门关门的岛 | 二 |
| 07 | 07_mainland_sea | 东南亚大陆：河谷里的王国，山上的人 | 三 |
| 08 | 08_maritime_sea | 东南亚海岛：海峡、季风与一万七千个岛 | 三 |
| 09 | 09_south_asia | 南亚：山墙围起的次大陆，为什么很少统一 | 三 |
| 10 | 10_central_asia | 中亚、蒙古与阿富汗：草原、绿洲与帝国的十字路口 | 四 |
| 11 | 11_iran | 伊朗：高原上的堡垒，与一个不肯消失的身份 | 四 |
| 12 | 12_arabia_gulf | 阿拉伯半岛与海湾：沙漠、信仰与石油 | 四 |
| 13 | 13_levant | 新月沃地与黎凡特：最早的农田，最晚画定的边界 | 五 |
| 14 | 14_egypt_north_africa | 埃及与北非：一条河的国家，一片沙漠的海岸 | 五 |
| 15 | 15_turkey | 土耳其：帝国的心脏，与两道海峡的钥匙 | 五 |
| 16 | 16_central_eastern_europe | 巴尔干与中东欧：几个帝国之间的碎片带 | 五 |
| 17 | 17_russia | 俄罗斯及其近邻：无边的平原与安全的焦虑 | 六 |
| 18 | 18_mediterranean | 地中海与南欧：一片内海连起来的世界 | 六 |
| 19 | 19_western_europe | 西欧与北欧：分裂为什么成了发动机 | 六 |
| 20 | 20_mexico_caribbean | 墨西哥、中美洲与加勒比：征服、白银与糖 | 七 |
| 21 | 21_south_america | 南美洲：安第斯、亚马逊与繁荣萧条的循环 | 七 |
| 22 | 22_west_africa | 西非与萨赫勒：沙漠之岸与大西洋之岸 | 七 |
| 23 | 23_africa_east_south | 中部、东部与南部非洲：高原、裂谷与殖民者的土地 | 七 |
| 24 | 24_north_america | 北美：两洋护城河与一张河网 | 七 |
| 25 | 25_oceania | 大洋洲：最后被抵达的大陆 | 八 |
| 26 | 26_finale | 收官：一张卡片读懂任何一个国家 | 八 |

Parts (kicker text, exact — see lessons.json): 00–03 `第一部分 · 读牌的工具` · 04–06 `第二部分 · 东亚：从脚下这块地出发` · 07–09 `第三部分 · 季风亚洲：东南亚与南亚` · 10–12 `第四部分 · 草原、高原与沙漠` · 13–16 `第五部分 · 帝国的遗产：从新月沃地到巴尔干` · 17–19 `第六部分 · 欧洲：从平原到海洋` · 20–24 `第七部分 · 大西洋的两岸` · 25–26 `第八部分 · 回到起点`.

**Seam rule:** the `.chain` left cell of lesson N = `batons["(N-1)-N"]` verbatim (00 uses `in00`); the right cell = `batons["N-(N+1)"]` + ` → NN+1` verbatim (26 uses `out26`, no arrow); the 下一步 callout **starts** with that same baton verbatim and then names `第 NN 课《h1》`. The subtitle of lesson N retells the incoming question in narrative form ("上一课我们……"). verify.js enforces all of this — never paraphrase a baton.

---

## §3 House skeleton

### 3a. Chrome (all lessons)

```html
<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>NN · {h1} | 世界的逻辑</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<header class="topnav"><div class="inner"><a class="crumb-link" href="../../index.html">all_lessons</a><span class="crumb">/</span><a class="crumb-link" href="index.html">世界的逻辑</a><span class="crumb">/</span><span class="crumb">NN</span><span class="step-pill">第 {N+1} 课 / 共 27 课</span></div></header>

<main>

<p class="kicker">{part, exact}</p>
<h1>{h1, exact}</h1>
<p class="subtitle">{上一课我们…… retell the incoming question; state this lesson's job as a question}</p>

<div class="chain">
  <span><b>被什么逼出</b>{baton in, verbatim}</span>
  <span class="this"><b>本课</b>{2–3 sentences: the new idea this lesson adds}</span>
  <span><b>逼出下一课</b>{baton out, verbatim} → {NN+1}</span>
</div>

<div class="callout source-note"><div class="label">{立场与数据 / 读这一课之前}</div>{which FACTS sources the numbers come from (World Bank 2024 etc.); what the widget's numbers are (示意/量级); for sensitive regions the neutrality note}</div>

<div class="callout"><div class="label">本课路线</div>(1) … (2) … (n)</div>
 … sections …
<h2>常见误解</h2>
<ul class="prompt-list">
<li>误解：… <em>（澄清：…）</em></li>   ← 4–6 items
</ul>

<div class="callout takeaway"><div class="label">一句话带走</div>…</div>

<div class="callout"><div class="label">下一步</div>{baton out verbatim} → 第 NN 课《{next h1}》会……</div>

<footer class="lesson-nav"><a href="{prev file}"><span class="dir">上一课</span><span class="ttl">{NN-1} · {prev h1}</span></a><a class="next" href="{next file}"><span class="dir">下一课</span><span class="ttl">{NN+1} · {next h1}</span></a></footer>
</main>
<script>
/* 部件逻辑：{what it models, the formula, which constants are 示意}。纯原生 JS + canvas 2D，所有 id 带 wNN- 前缀；不用随机数（需要扰动时用 LCG）。 */
(function(){ … })();
</script>
<!-- reviewed:v1 -->
</body>
</html>
```
- 00's prev link: `<a href="index.html"><span class="dir">上一课</span><span class="ttl">← 课程总览</span></a>`. 26's next link: `<a class="next" href="index.html"><span class="dir">下一课</span><span class="ttl">回到课程总览 →</span></a>`; 26 has no 下一步 callout (its chain right cell is `batons.out26`, no arrow).

### 3b. Region lessons 04–25 — fixed section order (verify.js checks the h2 prefixes)

```html
<div class="callout"><div class="label">本课路线</div>(1) 发牌 … (2) 出牌 … (3) 沉淀 … (4) 今天的牌面 … (5) 动手 … (6) 这一站的机制 …</div>

<h2>一、发牌：{one-line verdict on the hand}</h2>
<div class="hand-card">
<div><div class="k"><b>热</b><span>温度与水</span></div>{1–2 sentences}</div>
<div><div class="k"><b>河</b><span>大河</span></div>…</div>
<div><div class="k"><b>海</b><span>海岸与港口</span></div>…</div>
<div><div class="k"><b>墙</b><span>屏障</span></div>…</div>
<div><div class="k"><b>邻</b><span>位置</span></div>…</div>
</div>
<p>… what this hand makes cheap / expensive for 吃饭、守住、谁说了算 …</p>

<h2>二、出牌：{the forces that hit, in order}</h2>
<ul class="force-strip">
<li><b>农</b>{short label}<i>{date}</i></li>   ← only the forces that matter here, in arrival order; a force may appear twice
…
</ul>
<p>… the history, told as hand × forces; one 「同一手牌，不同打法」 moment …</p>

<h2>三、沉淀：{what culture kept}</h2>
<p>… language, religion, family, food, cities — each explained by §一/§二, never by "national character" …</p>

<h2>四、今天的牌面：{one-line verdict}</h2>
<div class="board-card">
<div><div class="k"><b>权</b><span>谁说了算</span></div>…</div>
<div><div class="k"><b>钱</b><span>靠什么吃饭</span></div>…</div>
<div><div class="k"><b>人</b><span>我们是谁</span></div>…</div>
<div><div class="k"><b>盟</b><span>站在哪边</span></div>…</div>
</div>
<table class="trade-table countries"> … paste tools/world_qa/facts/tables/NN.html and fill the two text columns from FACTS … </table>
<p>… the disputed issues of the region, written per §0.3 …</p>

<h2>五、动手：{widget name}</h2>
<p>{intro: what question the widget answers}</p>
<div class="widget"> … </div>
<p>{what you'll see; tie numbers back to FACTS as 量级}</p>

<h2>六、这一站的机制：{机制名 from §1}</h2>
<div class="mech"><div class="label">这一站的机制</div><div class="name">{机制名}</div>{2–4 sentences: the general mechanism, stated so it can be reused; which later/earlier regions show it too}</div>
<div class="callout"><div class="label">回到主线</div>{tie back to 地理发牌，历史出牌 and to the tour}</div>

<h2>常见误解</h2> …
```
- Section h2s must START with exactly `一、发牌` `二、出牌` `三、沉淀` `四、今天的牌面` `五、动手` `六、这一站的机制` (then `：` and your phrase). You may add h3s inside sections.
- The `.hand-card` and `.board-card` closing `</div>` must be on its own line (verify parses `\n</div>`). Each cell is `<div><div class="k"><b>X</b><span>…</span></div>…</div>`.
- Callouts: `.callout` (neutral), `.callout warn`, `.callout ok`, `.callout takeaway`, `.callout source-note`. Also `.mini-flow > .step > .n`, `.trade-table`, `.prompt-list`, `p.ascii`, `span.math`.
- **Every `<div class="callout…">` is closed with `</div>`, never `</p>`.** Run verify after every edit.
- Size: 26–50 KB per file. Cross-refs inside the series: `第 NN 课《exact h1》` (two-digit NN; h1 exactly as in lessons.json; prose numbers are FILE numbers, not the step-pill position). Sibling refs: `《地理的逻辑》第 NN 课《exact h1》` with a link `<a href="../../geography/lessons/NN_slug.html">…</a>` (titles in §7).

### 3c. Tool lessons 00–03 and finale 26
Free-form numbered sections (一、二、三…), one of them 「X、动手：{widget}」; same callouts/常见误解/一句话带走/下一步. 00 shows the whole tour map (the 22 region stations, the five 发牌 variables, the five 出牌 forces, the four 牌面 readings). 26 shows the whole tour again, compressed.

---

## §4 Widget conventions

- Exactly one `.widget` with: `.title`, `.hint` (exactly what to try and what you'll see — must be TRUE for the model; verify with kpi.js), `.controls` (buttons/`label.inline` sliders with a `.val` span), `.kpi-grid` of 3–5 `.kpi`, one `<canvas id="wNN-canvas" class="dist-canvas">`, optional `<div class="hint" id="wNN-note" style="margin-top:8px">—</div>` narrating the current state.
- **Every element id starts with `wNN-`** (verify enforces it).
- Vanilla JS in one trailing IIFE, `var` style, no libraries, **no Math.random / Date** (LCG `seed=(seed*1103515245+12345)&0x7fffffff` if you need noise). DPR-aware `resize()` (copy 01's), `hFor(w)` giving a taller stacked layout below 560 px, redraw on `resize`. Canvas background `#f8fafc`; slate text colors (`#0f172a` strong, `#334155` text, `#64748b` labels, `#94a3b8` axes) and a few series colors (`#d97706` amber, `#16a34a` green, `#7c3aed` violet, `#2563eb` blue, `#dc2626` red, `#0891b2` cyan, `#475569` slate). Font `11px sans-serif` for labels.
- **The widget must COMPUTE the lesson's mechanism** (a formula or a small simulation), not illustrate a fixed picture. Constants are 示意 but physically/economically sensible and give magnitudes consistent with FACTS. If the spec's model is wrong, fix the model and say so in your final message — the model must be right, not literal.
- **Maps are schematic.** Draw stylized terrain/grids/cross-sections, never real country outlines and never any disputed border. Label schematic drawings 「示意」.
- KPI text never shows NaN/undefined/Infinity. Units in Chinese (天, km, %, 亿, 美元, 年).
- Keep canvas text inside the canvas at 320 px width (layout.js).

---

## §5 Per-lesson specs → `SPECS.md`

---

## §6 Dedup red lines (cite, don't re-teach)

- Why the sun heats the planet unevenly, Coriolis, the three-cell circulation & the 30° desert belt, ocean currents, monsoon physics, climate zones, biomes, plate tectonics, landforms & rivers → 《地理的逻辑》01–09. Where people live and why cities sit where they do → 10–11. Chokepoints/sea power vs land power/borders as lines → 12 (our 15 and 03 take the country angle only). Humans remaking the planet → 13.
- Agriculture & its threshold → 《人类与文明简史》03; river civilizations → 04; writing → 05; axial age → 06; money → 07; empires → 08; universal religions & Silk Road → 09; medieval Eurasia → 10; exploration & Columbian exchange → 11; guns, germs and steel → 12; scientific revolution → 13; capitalism → 14; industrial revolution & the great divergence → 15; nation-states, world wars, great acceleration → 16.
- Legitimacy → 《政治的逻辑》04; constraining power → 05; democracy → 06; nation & identity ("imagined communities") → 09; international anarchy & the security dilemma → 10; revolutions & decay → 12.
- Culture, relativism, kinship, religion, race-as-social-category → 《人类学》01/02/07/10/12.
- China in 《刘仲敬思想的逻辑》: 05 编户齐民, 08 内亚, 09 从华夏到中国 present ONE contested theory. Our 04 may cite them as 「一种有争议的解读，详见……」 — never as the account.
- Inside this series: the reach model lives in 01 (07, 22 apply it — cite 第 01 课); the diffusion network lives in 02; the fractionalization index 1 − Σsᵢ² lives in 03 (09, 13, 16 cite it); chokepoint logic lives in 15 (08 and 12 cite it); the rentier mechanism lives in 12 (21 cites it); Domar lives in 20 (23, 24 cite it).

---

## §7 Sibling titles (exact, for cross-refs)

《地理的逻辑》 `../../geography/lessons/`: 03_atmospheric_circulation 大气环流：三圈环流与 30° 沙漠带 · 05_water_cycle_rain 水往哪下：水循环、地形雨与季风 · 06_climate_zones 气候带：把温度与降水叠成一张地图 · 08_plate_tectonics 板块构造：地球内部的引擎 · 09_landforms_rivers 地貌与河流：抬升与侵蚀的拉锯 · 10_where_people_live 人往哪里住：人口分布的地理逻辑 · 11_cities_networks 城市与网络：为什么城市长在那里 · 12_geopolitics_resources 地缘政治与资源：地图如何塑造权力 · 13_humans_remake_earth 人类改写地球：反向的箭头.
《人类与文明简史》 `../../history/lessons/`: 03_agricultural_revolution 农业革命与文明的门槛 · 04_river_civilizations 大河文明：地理如何决定起点 · 05_writing_and_numbers 记忆的外包：文字与数字 · 08_empires 帝国：把多样性熔成一炉 · 09_universal_religions_silk_road 普世宗教与丝绸之路 · 10_medieval_eurasia 中世纪欧亚：多中心与连接 · 11_age_of_exploration 大航海与哥伦布大交换 · 12_guns_germs_steel 枪炮、病菌与钢铁：为何强弱悬殊 · 15_industrial_revolution 工业革命与大分流 · 16_modern_world 现代世界：民族、战争与大加速.
《政治的逻辑》 `../../politics/lessons/`: 04_sovereignty_legitimacy 主权与合法性：我们为什么服从？ · 06_democracy 谁来统治：民主及其悖论 · 09_nation_identity 民族、认同与归属：谁算「我们」？ · 10_international_order 国家之间：无政府状态的回归 · 12_political_change 秩序为何兴衰：革命、合法性危机与制度衰败.
《人类学》 `../../anthropology/lessons/`: 05_subsistence 生计方式：先解决吃饭，再谈其他 · 07_kinship 亲属制度：社会最早的骨架 · 10_religion_ritual 宗教与巫术：为什么每个社会都信点什么 · 12_race 种族：生物学上不存在，社会学上很真实.
《刘仲敬思想的逻辑》 `../../liu_zhongjing/lessons/`: 05_bianhu_qimin 编户齐民：汲取与生产的两难 · 08_inner_asia 内亚：秩序从外面输入 · 09_inventing_china 从华夏到中国：一个概念的发明史.

---

## §8 QA (writers run this themselves; the lead re-runs it on everything)

```
node tools/world_qa/verify.js all_lessons/world_regions/lessons/NN_slug.html     # must end errors=0
node tools/cooking_qa/kpi.js all_lessons/world_regions/lessons/NN_slug.html click:wNN-x set:wNN-y=V   # check every number your prose/hint quotes
node tools/cooking_qa/layout.js all_lessons/world_regions/lessons/NN_slug.html 320   # and 700; after every preset/button state
```
Warnings "planned but not written yet" are expected while other lessons are being written.
