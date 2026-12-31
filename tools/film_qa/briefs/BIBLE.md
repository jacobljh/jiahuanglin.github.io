> **2026-12-30: real films only.** `REAL.md` and `CASES.md` override this file; the 《雾港来信》 running example and every number built on it are void.

# BIBLE — 《电影的逻辑》 lessons 19–34: 现代制作链与电影产业

Folder `all_lessons/film/lessons/`. Existing lessons 00–18 are the first half; 19–34 are new. Plan (slugs, h1s, parts, **verbatim batons**): `tools/film_qa/lessons.json`.
Facts, the ONLY permitted source: `tools/film_qa/facts/FACTS_money_before.md` (19–23), `FACTS_production.md` (24–27), `FACTS_money_back.md` (28–33). 34 reuses items already used.
Style exemplars (read first): `12_production_pipeline.html` and `14_exhibition_future.html`. Verifier: `node tools/film_qa/verify.js FILE`. KPI probe `node tools/cooking_qa/kpi.js FILE click:ID set:ID=V`; layout probe `node tools/cooking_qa/layout.js FILE 320 [actions]` and `… 700`.
Machine rule (16 GB Mac): only single-file checks here. No full builds or suites, no http.server, no browser, nothing in the background.

## 1. The argument
The first half's engine: 电影控制你此刻看到什么、知道什么、感觉到什么. The effect happens **inside the viewer's head**, so nobody can test it before the film is finished. Two facts follow, and the whole industry follows from them:

> **事实一：第一份拷贝几乎承担全部成本，之后每一份几乎免费。**
> **事实二：钱要先付，结果后知道，而且事先几乎猜不准。**

Every strange-looking arrangement in the business answers one of **三个问题：谁先付？谁担风险？谁先拿回？**
19 states the two facts and the three questions word for word. Every later lesson's 「回到主线」 paragraph says which fact forced it and which question it answers. Do not add a third fact or a fourth question.

**Linear thinking is the product.** Each lesson is forced by the incoming baton, each section by the one before. If a paragraph could move to another lesson without loss, it does not belong. Never open a section with 「另外还有……」. No glossary dumps: a term appears only when the argument needs it. Lead with a concrete case, then the abstraction.

### Running example (fictional, always marked 虚构、示意)
《雾港来信》, one film followed from 19 to 34. Canon, never change it:
制作成本 1.5 亿元 = 剧本、导演、主演 3500 万 + 拍摄现场 7200 万 + 后期 2500 万 + 其他（保险、管理、1000 万预备金）1800 万. 宣发 5000 万. So 总投入 2 亿.
60 个拍摄日 × 每天 120 万；一天 10 小时 → **每分钟 2000 元**. 剧组约 300 人. 成片约 1800 个镜头，其中特效镜头 600 个.
平均票价按 42 元. 片方到手比例 k = (1 − 3.3% − 5%) × 43% × (1 − 10% 发行代理费) ≈ 35.5% → 回本票房 ≈ 5.64 亿元 ≈ 1342 万张票（29 derives this; lessons before 29 must not use k, only 「片方拿到的净收入」）.
开发阶段花费 150 万（含在 3500 万里）.
`tools/film_qa/proto/spec_check.js` prints these and the model checks below.

## 2. Lessons
Per lesson: job → forced steps → 反直觉 (state early, widget reproduces it) → widget model. Steps are the intended argument; improve the wording, not the direction. If FACTS contradicts a step, FACTS wins: change the step and report it.

**19 第一份拷贝** — why pay first, and for what. Steps: 一份拷贝从哪来 → 预算四块（线上 / 线下 / 后期 / 其他，用《雾港来信》） → 胶片拷贝 vs DCP：再复制一份多便宜 → 沉没：拍一半停下，几乎什么都卖不掉 → 所以票价和成本脱钩 → 只剩一条路：人多 → 两个事实 + 三个问题. 反直觉: 一部很贵的片和一部很便宜的片，票价差不多. Widget: sliders 制作成本 F, 宣发 M, 观影人次 N (log); per-viewer cost = (F+M)/N + c (c = tiny). Canon: 10万人 2000 元, 100 万人 200 元, 1000 万人 20 元.
**20 没人知道** — can audiences be computed in advance? Steps: 体验品：没看完就不知道 → 数据长什么样：少数几部拿走大部分 → 平均数骗人（右偏 / 重尾） → 明星、类型、续集能解释多少 → 什么时候开始猜得准：越靠近上映越准，而钱早花完了. 反直觉: 「平均票房」是大多数片子都够不到的数. Widget: lognormal, slider σ; draws a sorted slate of 100 films; KPIs mean/median = e^{σ²/2}, share below mean = Φ(σ/2), top-10% share = Φ(σ − 1.2816). σ=1.6: 3.60, 78.8%, 62.5%. Say clearly this is a model shape, and that whether the true tail is even heavier is debated.
**21 开发与绿灯** — buy information cheaply. Steps: 不确定时最值钱的是「还能停」 → 选择权（option）：先付一小笔 → 剧本、审读、改稿、故事板：一次次小赌注 → 备案与审查也是一道筛 → 绿灯会：从小钱到大钱的唯一门 → 筛子的盲点：信号弱，而且偏爱像过去成功的片. 反直觉: 大多数项目死在开发阶段，这恰恰是系统在省钱. Widget: n scripts, signal–truth correlation ρ, choose 1; mean revenue/cost of the pick and loss probability (random pick 0.6; ρ=0.3 → about 1.19, still loses about 70%). Deterministic seeded simulation.
**22 片单与 IP** — spread the bet. Steps: 一次赌一批 → 重尾让分散来得很慢 → 所以要么更多片、要么更稳的片 → 续集与 IP：买的是方差变小和现成的知名度 → 代价：中等成本片变少、同一世界观一起跌（相关性） → 只有大公司付得起片单. 反直觉: 每部片平均都赚钱，20 部的片单仍有约 45% 的机会整体亏钱. Widget: n, share of sequels; seeded MC (orig σ=1.4 mean 1.2; sequel σ=0.6 mean 1.2). n=1 71.6%, 10 52.6%, 20 45.2%, 50 34.5%; half sequels at 20 → 36.3%.
**23 凑钱** — one film, no slate. Steps: 把未来的收入切开、提前卖掉（预售、保底） → 政府付一块（退税、返还）→ 借（贷款、缺口融资）→ 最后才是股权 → 于是还钱有次序（waterfall） → 「赚了钱」和「你拿到钱」是两件事 → 完片担保：银行只认一件事，片子会交出来. 中国的保底发行放在预售那一步. 反直觉: 片子的净收入超过了总投入，最后一位投资人仍可能没回本. Widget: slider 片方净收入 R (0–5 亿, before distribution fee); order: 发行费 10% → 宣发 0.5 亿 → 贷款 0.5 亿 +10% 利息 → 股权 1.0 亿 → 20% 溢价 → 剩余对半分. Buttons to swap 贷款/股权 mix. Fill buckets on canvas.
**24 从剧本到排期** — deliver on time. Do NOT re-teach 12 (three phases, shooting out of order, moving by location): cite it and go on. Steps: 剧本拆成八分之一页和元素 → 排期条 → 最稀缺的资源定日程（演员档期、场地、天光） → 每天都有 20% 的机会出点岔子 → 逐日很稳、全程必超 → 预备金是算出来的 → 每日成本报告 → 完片担保人有权接管. 反直觉: 每天都有八成把握顺利，60 天全部顺利的机会几乎是零. Widget: D days, daily slip prob p, slip size 0.5 day, contingency days c; P(within contingency) exact binomial, cost at 120 万/天. (D=60, p=0.2: mean 6 days; 1000 万 buys about 8 days.)
**25 只存在几个月的公司** — strangers coordinate. Steps: 每次从零组队 → 角色标准化 → 指挥链与通告单 → 一个镜头位的准备是一条关键路径 → 大家都在等最慢的那一环 → 下次雇不雇你：署名与口碑 → 没有固定雇主，保障从哪来：工会、最低标准、追加酬金（residuals）、休息时间 → 中国的横店与合同惯例. 反直觉: 把化妆时间减半，整个剧组一分钟也没省下. Widget: critical path of one setup: max(布景+灯光+max(机位,收音), 化妆)+走位+实拍; base 10,25,10,6,20,8,12 → 65 min, 9.2 setups/10 h; ¥2000/min; halve 化妆 → 65; halve 灯光 → 52.5.
**26 把决定往前搬** — Steps: 同一个决定，晚做一天贵多少 → 故事板 → 动态预演 → 技术预演 → 绿幕把决定推到后期（链接 13） → LED 墙把背景决定拉回开机前 → 换来什么：现场真实的光、演员看得见 → 付出什么：开机前就得定稿，改不了 → 所以它是搬动成本，不是消灭成本. 反直觉: LED 墙上的画面拍完再想改，往往比绿幕更贵. Widget: three routes (实景 / 绿幕 / LED); fixed prep, per-shot cost, cost of a change by stage; sliders 改动次数 and 改动发生在开机前的比例; KPI total cost per route and cheapest. The writer designs constants so each route wins somewhere, labels them 示意, and reports the crossovers.
**27 后期流水线** — Do NOT re-teach 12's five post steps or 13's techniques. Steps: 素材回来是乱序的 → 场记与元数据让它有序 → 粗剪 → **锁定剪辑**是后期的绿灯：锁之前改便宜，锁之后每个部门重做 → 特效分包、按镜头固定报价 → 多改一轮由谁付 → 调色、声音、混录并行汇合 → 试映 → 母版与交付（DCP / IMF / 国际声轨 M&E）. 反直觉: 片子越改越好，做特效的公司却可能越做越亏. Widget: 600 shots, bid 6 (万元/镜头), base cost 2.4 + 1.6 per round; margin at 2 rounds 6.7%, 3 → −20%, 4 → −46.7%; slider rounds, slider share of extra rounds paid as change orders.
**28 宣发** — Steps: 没人知道它存在 → 注意力要一次点燃：为什么集中在一个周末（影厅、话题、下一部马上来） → 大规模同时上映的历史 → 开画由宣发决定，尾巴由口碑决定 → 排片每天重算：上座率说话 → 中国：档期、预售、点映、平台. 反直觉: 宣发费翻倍，总票房只多约三成七；而每周少掉一点的口碑更值钱，却买不到. Widget: reach a = 1 − e^{−M/0.5亿}; opening = N·a·…; each week × r (quality); total = opening/(1 − r). M 0.5→1: +37%; r 0.5→0.65: +43%.
**29 一张票怎么分** — Steps: 一张 42 元的票走进结算系统 → 税与专项资金 → 影院与院线 → 发行代理费 → 片方；每一步说清为什么这一方该拿 → k → 回本票房 → 美国怎么分（逐周滑动 / 平均约一半） → 进口分账片 → 影院为什么靠爆米花. 反直觉: 总投入 2 亿的片子卖出 5 亿票房，还没回本. Widget: ticket price, F, M, gross; split bar; break-even 5.64 亿. If FACTS gives different current rates, report it instead of changing canon.
**30 窗口期** — Steps: 同一份拷贝，人们愿付的价和愿等的时间不同 → 用时间分开卖（影院→点播→订阅→电视） → 窗口太短：有人不去影院了 → 太长：热度凉了、盗版补位 → 所以有一个中间的最优 → 历史：录像带 / DVD 曾是利润大头，后来没了 → 窗口缩短是在重算这道题 → 片库. 反直觉: 对出品方来说，窗口并不是越长越好，也不是越短越好. Widget: T weeks; cinema income 15 元 × 2000 万 × (1 − 0.5e^{−T/4}); home 9 元 × 1500 万 × e^{−T/20}; optimum near 8–9 weeks; slider for how patient viewers are, how fast heat fades.
**31 流媒体的账** — Steps: 收入不跟着单部走 → 一部片的价值 = 拉来的新用户 + 留下的老用户 → 看的人多 ≠ 值得多 → 成本加成买断：谁担风险变了，创作者的上限也没了 → 摊销与下架 → 平台为什么也开始要票房和广告. 反直觉: 三千万人看过的片，可能不如三百万人看过的片值钱. Widget: two titles, viewers × 本来会退订的比例 × 多留的月数 × 每月净收入 + new subs, vs cost.
**32 谁说了算** — Steps: 一家全包有真好处：不用两头加价 → 模型：各自加价时票价更高、两边合计赚得更少；分账合同解决了大半 → 也有真坏处：能把对手挡在门外 → 1948 派拉蒙案与 2020 终止 → 今天的合并 → 换一套规则：中国（院线制、专项资金、进口配额、公映许可、国产片放映时间）、韩国、法国 → 规则能改分法，改不掉两个事实. Neutral on every policy. 反直觉: 影院和片方各自多加一点价，两边加起来反而赚得更少. Widget: demand q = 1 − p, zero marginal cost; 批发价 p=.75 q=.25 total .1875; 合并 p=.5 total .25; 分账 p=.5; toggle 爆米花 income: cinema wants a lower ticket price than the film side.
**33 AI** — Steps: 先问便宜的是哪一段（用 19 的预算四块逐块看） → 供给会涌进来 → 观众的时间没有变多 → 新的稀缺：被发现、被相信 → 音乐、书、微短剧已经走过（链接 14） → 规则：署名、授权、可版权性、标识 → 仍属于人的那部分（14 第五步的结论）. 反直觉: 拍摄成本降到十分之一，片子只多到 2.5 倍，而宣发从成本的三分之一涨到八成多. Widget: free entry: films n = R/(F+m), R=1500, m=5; F 10 → 1. Say what the model leaves out (audience pool may grow; quality).
**34 收官** — backwards along the chain. Steps: 一张 42 元的票根 → 影院 → 片方 → 宣发 → 母版 → 片场 → 排期 → 投资人 → 绿灯 → 剧本第一行；每退一步问「这一步在回答哪个问题」 → 剧本和开发摊到每张票只有几分到一毛多钱，却决定其余一切 → 两台机器合上：引擎（00–18）制造效果，产业（19–33）让它有机会被制造 → 全课 35 课一览 → 随身的钥匙. Widget: end-to-end 《雾港来信》 simulator (预算, 宣发, 口碑, 观众多少) → who gets what.

## 3. Page skeleton (house style of 12 and 14; keep element order)
head exactly like 12 (`<title>NN · {h1} | 电影的逻辑</title>`, style.css, theme.css, theme.js) → topnav (`第 {NN+1} 课 / 共 35 课`) → `p.kicker` = part name → h1 → `p.subtitle` → `<div class="callout"><div class="label">线性回顾</div><strong>上一课：</strong>…<br><strong>留下的问题：</strong>{baton in, verbatim}<br><strong>本课新增：</strong>…</div>` → `callout source-note` 「历史小注」 (one real case from FACTS) → callout 「本课路线」 (numbered; contains the 反直觉) → 5–8 `<h2>` sections, one of them the widget (intro before, 「你会看到」 paragraph after) → `callout warn` 「模型的边界」 → callout 「回到主线」 → `<h2>常见误解</h2><ul class="prompt-list">` 4–5 × `<li>误解：… <em>（澄清：…）</em></li>` → `callout takeaway` 「一句话带走」 → `<section class="self-check"><h2>自测</h2>` 2–3 `<details><summary>…</summary><p>…</p></details>` (at least one compute or predict; never recall) → callout 「下一步」 starting with the exit baton verbatim, then `→ 第 NN 课《h1》` and one clause → `callout source-note` 「来源」 (linked sources used, with 「数据截至」 dates) → `footer.lesson-nav` like 12 → script → `<!-- reviewed:v1 -->`.
Size 24–42 KB. Every callout closes with `</div>`.

## 4. Writing rules
- 中文, second person, short plain sentences. Terms: Chinese + English on first use. Sections need real headings that carry the claim.
- **Never 他/她/他们/她们** for people (其他/他人 are fine).
- FACTS only. [~] items no stronger than 建议教学措辞. COULD NOT VERIFY is banned. Missing fact → write around it, no memory. Time-sensitive numbers carry a year in the sentence. Trade-press budgets are 「据报道估计」.
- Never put 示意 numbers and real numbers side by side as if they were the same kind of data.
- Policy, unions, strikes, mergers, censorship and AI: neutral, attributed, both sides' reasons. No accusations against living people. No investment or legal advice.
- Bold sparingly: at most one phrase per paragraph. No LaTeX, no images, no emoji.
- Cross-refs: `第 NN 课《exact h1》` in series; other tracks as a link with 《系列》第 NN 课《exact h1》. Useful, one sentence each, do not re-teach: 《经济的逻辑》 02 边际, 10 信息不对称, 11 垄断, 12 激励, 14 公司; 《法律的逻辑》 05 合同, 15 知识产权; 《品味的逻辑》 08 喜欢会传染; 《金融》 35, 80 (check the series name and h1 in the file).

## 5. Widget rules
One `.widget`, one `<canvas class="dist-canvas" id="wNN-canvas">`, `.kpi-grid` with 3–5 KPIs, all ids prefixed `wNN-`, vanilla JS IIFE. At least one `<input type="range">` with an id in the first `.controls` (the e-book build sweeps it), plus 2–4 preset buttons (`class="primary"` marks the preset that is **currently showing**: the start state on load, the clicked one after a click, none after a slider is dragged). Copy 12's structure, including the fallback `.hint`.
It must compute the model, not animate a picture. No Math.random / Date (seeded generator: hash the seed, drop the first output; never loop over small consecutive seeds raw). DPR-aware, redraw on resize, readable at 320 px, no rotated text, text inside the canvas, readable in light and dark theme (12 and 14 show the canvas colours; check how they handle the theme). Every control changes a KPI or the picture.
Prototype in `tools/film_qa/proto/wNN.js`, re-derive the formula yourself, and read every number quoted in prose back with kpi.js.
