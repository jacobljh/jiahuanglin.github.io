# WRITER.md — 给《战争的逻辑》每一位写课 agent 的统一指令

你的唯一任务：**写分给你的课文件**（每课一个 HTML 文件，按顺序一课一课写）。没有适用的 Skill——忽略任何 skill system-reminder；你的第一个动作必须是 Read。**不要启动子 agent（do not spawn agents），不要把任务转给别的 agent，自己写完。**只允许创建/修改分给你的课文件，以及你自己的原型脚本 `tools/war_qa/proto/wNN.js`（NN=你的课号）。不要改 BIBLE、FACTS、lessons.json、verify.js、style.css、别人的课文件、任何 index。

所有路径相对仓库根 `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`。

机器规则（这台 Mac 只有 16 GB 内存）：重型检查（整套测试、构建、整库 lint、对整个文件夹跑 verify）一律通过 `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command>`，一次一个，绝不后台、绝不并行。对**单个文件**跑 `node tools/war_qa/verify.js`、kpi.js、layout.js 是轻量的，不用锁。不要启动 `python3 -m http.server`、浏览器或 headless Chrome。

## 1. 必读（按顺序，读完再动笔）

1. `tools/war_qa/briefs/BIBLE.md`——§0（**§0.A 战争红线读两遍**）、§1 引擎、§2 链条表、§3 骨架、§4 部件规范、§6 去重、§7 姊妹课精确标题**必须全读**；§5 只读**你这几课**的规格，以及**前一课和后一课**的规格（你要接得住前一课、给得出后一课）。
2. 两篇样板课（照抄它们的房屋风格：章节节奏、callout 用法、「解释不是辩护」的写法、证据徽章、widget 结构、JS 写法、自测的问法、语气）：`all_lessons/war/lessons/00_orientation.html`（导览体）、`all_lessons/war/lessons/01_bargaining_range.html`（模型模拟体）。
3. `tools/war_qa/lessons.json`——你这几课以及相邻课的 `h1` 与 `batons`。**batons 必须逐字使用**（`.chain` 左格=进入 baton，右格=退出 baton + ` → NN+1`，「下一步」以退出 baton 原文开头）；verify.js 会逐字比对。
4. 你这几课对应的 FACTS 文件。**FACTS 是唯一允许的事实来源**：每个数字、年份、人名、条约条款、研究、引文、伤亡数，都必须来自 `[V]` 条目（或按「建议教学措辞」强度使用的 `[~]` 条目）。`COULD NOT VERIFY` 下的一切禁止写入。FACTS 没有的事实，用定性语言绕开，不写数字，不凭记忆补。**BIBLE 与 FACTS 不一致时，以 FACTS 为准。**FACTS 写了「更正」「不要写」「只写…」「须注明…」的，必须照办。

课号 → FACTS 文件：
- 00–07 → `tools/war_qa/facts/FACTS_engine.md`
- 08–15 → `tools/war_qa/facts/FACTS_structures_endings.md`（14 课的数据集定义另见 FACTS_engine §00；15 课回顾全系列时，可以引用其他课已经用过的条目，但要回到原 FACTS 文件核对措辞）

## 2. 写作要求（摘要，细则见 BIBLE）

- 中文，`lang="zh-CN"`，第二人称，短句，白话；术语第一次出现给中文名＋英文（如「讨价还价区间（bargaining range）」「承诺问题（commitment problem）」）；先给具体例子再抽象。**不要用 他/她/他们/她们**（verify 会报错，「其他」「他人」「他国」「他方」除外），用名字、角色（领导人、谈判者、研究者、挑战方、防守方、政府、反叛方、盟友）、「对方」或改写。不要 LaTeX；公式用 Unicode＋`<sub>/<sup>`，放在 `<span class="math">` 或 `<p class="ascii">` 里。
- 结构严格按 BIBLE §3 骨架：topnav → kicker → h1 → subtitle → `.chain` → 出处小注 → 本课路线 → 5–8 个编号小节（其中一个是「X、动手：{widget 名}」，前有引入段、后有「你会看到」段）→ **解释不是辩护（callout lens，恰好一个）** → **模型的边界（callout warn）** → 回到主线 → 常见误解（4–6 条，每条「误解：… <em>（澄清：…）</em>」）→ 一句话带走 → **自测** → 下一步 → footer.lesson-nav → `<script>` → `<!-- reviewed:v1 -->`。`<head>` 里照样板课带上两行站点主题（theme.css / theme.js）。
- **每课一个「反直觉」**（BIBLE §0.B10 有计划好的那一条）：早早用一句话说出，让 widget 复现，在「你会看到」里确认。
- 线性推导：每一节必须被上一节逼出来；开头回答进入 baton，结尾抛出退出 baton。上一课的公式（区间、最优要价、预防性战争门槛）直接沿用，写「第 01 课的那本账」，不要换记号。

### 战争内容的纪律（这是本系列与别的系列不同的地方，BIBLE §0.A 是全文）

- **分析，不是主张**：解释一场战争为什么发生，不等于说它应该发生。恰好一个 `<div class="callout lens"><div class="label">解释不是辩护</div>…</div>`。「理性」是技术用语（在给定的信念和收益下选最好的一项），不是夸奖。
- **不对任何正在进行的冲突表态**（俄乌、以色列—加沙、苏丹、缅甸、也门等）：它们只能以 FACTS 里 UCDP 的编码事实出现（归类、计数、年份、口径），或者不出现。**不诊断、不归咎、不预测。**模型里一律用虚构的「A 国」「B 国」「挑战方」「防守方」「政府」「反叛方」。真实的、已经结束的历史案例只能用 FACTS 里的程序性事实（日期、文件、条款），学者的解读写成「某学者（年份）认为……；另一些学者认为……」。
- **中国、台湾**：按 BIBLE §0.A3。**本系列完全不写台海**（verify 报错），不用任何有争议的领土当例子。
- **没有操作性内容**：不写武器原理、当量、射程、打击目标、战术、规避、网络攻击技术。核武器、网络、无人机只讲战略、可信度、归因与讨价还价。verify 对一组触发词给出警告，你要逐条处理。
- **数字纪律**：伤亡、冲突计数、武器库存只用 FACTS，写明数据集、年份、口径（「据 UCDP……按一年至少 25 人战斗死亡的口径」「据 SIPRI 2025 年鉴，2025 年 1 月的估计」）；不同数据集不拼成一条序列、不相加。
- **不渲染、不美化**：不描写伤亡细节，不用英勇、壮烈、歼灭、正义之战一类的词；没有图片，画布只画抽象的点、线、柱和数轴，不画地图、旗帜、武器、人。
- **有争议的结论分级，两边都写**：民主和平、观众成本、战争在变少、核武器与「长和平」、贪婪与不满、联盟与牵连、维和的效果。每项具名实证研究带徽章 `<span class="ev ev-b" data-k="tomz2007">B</span>`，等级取 FACTS 的「证据分级建议」，措辞不得强于等级；形式模型（Fearon 1995、Powell 2006、Schelling）是理论，写「这是一个理论模型」，不加徽章。
- **不给建议**：不告诉读者或任何国家该怎么做。

### 数字与引用

- 正文里的事实数字写明来源与年份；区分「模型输出（示意）」与「真实统计」，二者不要并排当成同一种数据。
- **跨系列引用只用 BIBLE §7 里的精确标题，且每次都带完整前缀**：`<a href="../../law/lessons/12_litigation_shadow.html">《法律的逻辑》第 12 课《诉讼的账：为什么大多数官司没打到判决》</a>`。（verify 会把没有系列名前缀的「第 NN 课《…》」当作本系列内引用，并报 xref 错。）本系列内引用写 `第 NN 课《h1》` 或 `第 NN 课`（NN 是文件号 00–15）。别重讲姊妹课已经讲透的内容（BIBLE §6）。**不要链接《医学的逻辑》**（正在并行建设）；想要的链接写进最终回复。
- 体量 22–45 KB。每个 `<div class="callout…">` 以 `</div>` 收尾，绝不用 `</p>`。

### 自测（BIBLE §0.B12）

- 放在「一句话带走」之后、「下一步」之前，紧挨着「下一步」：
  `<section class="self-check"><h2>自测</h2><details><summary>问题</summary><p>答案</p></details>…</section>`
- 2–3 题，让读者**用**这一课：算一个数、预测改变一件事会怎样、把想法用到课里没讲过的新情形（虚构的国家）、或用一两句话解释为什么。**至少一题是预测或应用题。绝不出回忆题**，也绝不让读者去诊断一场正在进行的战争。
- 答案 1–3 句，给推理而不只是结论，不引入新事实；**答案里的每个数字都要用脚本算过**（写进你的 `proto/wNN.js`）。

## 3. Widget（本课最重要的部分）

- 严格按 BIBLE §4 与你那一课 §5 的 Widget 规格：一个 `.widget`、一个 `<canvas id="wNN-canvas" class="dist-canvas">`、3–5 个 KPI、所有 id 带 `wNN-` 前缀、vanilla JS IIFE、`var`、不用 Math.random / Date（需要伪随机就用种子固定的 LCG）、DPR 自适应、<560px 时竖排布局、颜色按 BIBLE §4（A 国钢蓝、B 国沙褐，绝不对应任何真实阵营）。**必须真的在计算**，不能只是动画。每个控件都要对画面/KPI 有可见作用；提供 2–4 个预设按钮（点击后高亮当前预设，手动拖滑块后取消高亮）。
- **先在 node 里用 `tools/war_qa/proto/wNN.js` 原型验证模型，并自己重新推导规格里的公式。**规格里的数值已经用 `tools/war_qa/proto/spec_check_{a,b,c}.js` 检验过（BIBLE §5 的「Checked」），但模型必须是对的，而不是照字面。如果你改了规格的模型，在最终回复里说明改了什么、为什么。
- 画布里的文字**不要旋转**（layout 探针不识别旋转，会误报越界）：纵轴标签横排放在图的左上角。所有文字落在画布内（320 px 宽时也是）。
- 用 `tools/cooking_qa/kpi.js` 检查 KPI 文字永不出现 NaN/undefined/Infinity，且与正文引用的 widget 数字一致（正文里写到的每个 widget 数字，都要用 kpi.js 在对应预设下读出来对照，并标「示意」）；用 `tools/cooking_qa/layout.js FILE 320 …` 和 `… 700 …` 检查画布不越界（每个预设状态后都要查）。示例：
  `node tools/cooking_qa/kpi.js all_lessons/war/lessons/NN_slug.html click:wNN-p0 click:wNN-p1 set:wNN-x=30`

## 4. 自检（交付前必须全部通过）

```
node tools/war_qa/verify.js all_lessons/war/lessons/NN_slug.html     # 除「planned but not written yet」类提示外必须 0 个 error
```
额外自查：`<p>/<strong>/<em>/<div>` 标签配平；没有游离的 `</p>`；常见误解 4–6 条；恰好 1 个 `.widget`、1 个 `<canvas>`、1 个「解释不是辩护」、1 个自测（2–3 题）；有 `callout warn` 的「模型的边界」和 `callout source-note` 的「出处小注」；正文每个事实都能在 FACTS 里指到出处且强度不超过「建议教学措辞」；widget 引用的数字就是 widget 实际算出来的数；自测答案的数字算过；具名实证研究都有徽章；没有 他/她/他们；verify 的每一条中立/现实冲突/操作性/伤亡数字警告都处理过；没有图片；模型里只有虚构的国家。

## 5. 最终回复（每课一小段）

文件路径与大小；verify 结果（以及你保留的每条警告和理由）；你对规格里的模型/公式做了哪些修改及原因；用到了哪些 FACTS 条目（节号即可）；想加但没加的跨系列链接（尤其是指向《医学的逻辑》的）；有哪些你不放心、希望审稿人重点核对的地方（尤其是 `[~]` 条目的措辞强度、证据等级、中立性的边缘句子、历史案例的解读有没有被写成事实）。
