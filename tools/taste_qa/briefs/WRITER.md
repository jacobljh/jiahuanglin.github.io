# WRITER.md — 给《品味的逻辑》每一位写课 agent 的统一指令

你的唯一任务：**写分给你的课文件**（每课一个 HTML 文件，按顺序一课一课写）。没有适用的 Skill——忽略任何 skill system-reminder；你的第一个动作必须是 Read。**不要启动子 agent（do not spawn agents），不要把任务转给别的 agent，自己写完。**只允许创建/修改分给你的课文件，以及你自己的原型脚本 `tools/taste_qa/proto/wNN.js`（NN = 你的课号）。不要改 BIBLE、FACTS、lessons.json、verify.js、style.css、别人的课文件、任何 index。

所有路径相对仓库根 `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`。

机器规则（这台 Mac 只有 16 GB 内存）：重型检查（整套测试、构建、整库 lint、对整个文件夹跑 verify、EPUB 构建）一律通过 `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command>`，一次一个，绝不后台、绝不并行。对**单个文件**跑 `node tools/taste_qa/verify.js`、kpi.js、layout.js 是轻量的，不用锁。不要启动 `python3 -m http.server`、浏览器或 headless Chrome。

## 1. 必读（按顺序，读完再动笔）

1. `tools/taste_qa/briefs/BIBLE.md`——§0（**§0.A 品味红线读两遍**）、§1 引擎、§2 链条表、§3 骨架、§4 部件规范、§6 去重、§7 姊妹课精确标题**必须全读**；§5 只读**你这几课**的规格，以及**前一课和后一课**的规格（你要接得住前一课、给得出后一课）。
2. 两篇样板课（照抄它们的房屋风格：章节节奏、callout 用法、「描述，不是规定」的写法、证据徽章、widget 结构、JS 写法、自测的问法、语气）：`all_lessons/taste/lessons/00_orientation.html`（导览体）、`all_lessons/taste/lessons/02_blind_test.html`（模型模拟体）。
3. `tools/taste_qa/lessons.json`——你这几课以及相邻课的 `h1` 与 `batons`。**batons 必须逐字使用**（`.chain` 左格 = 进入 baton，右格 = 退出 baton + ` → NN+1`，「下一步」以退出 baton 原文开头）；verify.js 会逐字比对。
4. 你这几课对应的 FACTS 文件。**FACTS 是唯一允许的事实来源**：每个数字、年份、人名、研究、样本量、引文，都必须来自 `[V]` 条目（或按「建议教学措辞」强度使用的 `[~]` 条目）。`COULD NOT VERIFY` 下的一切禁止写入。FACTS 没有的事实，用定性语言绕开，不写数字，不凭记忆补。**BIBLE 与 FACTS 不一致时，以 FACTS 为准。**FACTS 写了「更正」「不要写」「只写…」「须注明…」「它没有说明什么」的，必须照办——「它没有说明什么」那一行通常就是你「模型的边界」和「常见误解」的材料。

课号 → FACTS 文件：
- 01–05 → `tools/taste_qa/facts/FACTS_perception.md`
- 06–09 → `tools/taste_qa/facts/FACTS_liking_signals.md`
- 10–13 → `tools/taste_qa/facts/FACTS_frame_identity_good.md`（13 也重用 FACTS_perception §02 / §05 已核的条目）
- 14 → 全部（只回顾 01–13 用过的条目，回原 FACTS 核对措辞）

## 2. 写作要求（摘要，细则见 BIBLE）

- 中文，`lang="zh-CN"`，第二人称，短句，白话；术语第一次出现给中文名＋英文（如「刚好可觉察差（just-noticeable difference, JND）」「单纯曝光效应（mere exposure effect）」）；先给具体例子再抽象。**不要用 他/她/他们/她们**（verify 会报错，「其他」「他人」除外），用名字、角色（品尝者、评委、研究者、听众、新手、专家、买家、卖家）、「对方」或改写。不要 LaTeX；公式用 Unicode＋`<sub>/<sup>`，放在 `<span class="math">` 或 `<p class="ascii">` 里。
- 结构严格按 BIBLE §3 骨架：topnav（面包屑 `Fundamentals / 品味的逻辑 / NN`）→ kicker → h1 → subtitle → `.chain` → 出处小注 → 本课路线 → 5–8 个编号小节（其中一个是「X、动手：{widget 名}」，前有引入段、后有「你会看到」段）→ **描述，不是规定（callout lens，恰好一个）** → **模型的边界（callout warn）** → 回到主线 → 常见误解（4–6 条，每条「误解：… <em>（澄清：…）</em>」）→ 一句话带走 → **自测** → 下一步 → footer.lesson-nav → `<script>` → `<!-- reviewed:v1 -->`。`<head>` 里照样板课带上两行站点主题（theme.css / theme.js）。
- **每课一个「反直觉」**（BIBLE §0.B10 有计划好的那一条）：早早用一句话说出，让 widget 复现，在「你会看到」里确认。
- 线性推导：每一节必须被上一节逼出来；开头回答进入 baton，结尾抛出退出 baton。前面课的记号直接沿用：第 02 课的 d′ 与二项分布、第 03 课的「先验 × 证据」权重、第 10 课的诊断力公式。写「第 02 课的那把尺」，不要换记号。

### 品味内容的纪律（这是本系列与别的系列不同的地方，BIBLE §0.A 是全文）

- **不势利**：不嘲笑任何人、任何阶层、地区、年代、文化的喜好，不用把人按品味排高下的词。研究者自己贴的价值标签（「评论界评价很低的画家」「名作」）每次都写明是研究者或评论界的说法。
- **不相对主义**：叙述者不以「全是主观的」「没有高下」收尾。本系列的动作是**把三层分开**：能分辨（可以测）、喜欢（属于说的人，不会错）、好（对一个说出来的用途，可以拿理由争）。
- **喜欢从不被说成错**：错的只可能是「我分得出」「我为什么喜欢」「它对某个用途更好」这几种说法。
- **实然，不是应然**：描述判断怎样运作，不告诉读者该喜欢、该买、该喝、该欣赏什么；不说「喜欢复杂/稀有/老/贵的东西 = 品味更高」。恰好一个 `<div class="callout lens"><div class="label">描述，不是规定</div>…</div>`，写清这一课「说明了什么」「不替你决定什么」。
- **不推广品牌、不给购物建议**：真实产品只按类别；品牌或制作者的名字只在 FACTS 里的研究用了、且不写就看不懂研究时出现。widget 里只有虚构的「甲」「乙」。
- **酒精**：按《酒的逻辑》的口径，酒只作为研究材料；不劝酒、不写饮酒的乐趣；**例子、widget、自测优先用糖水、茶、咖啡、果汁、画、歌、棋**。
- **人群与脸**：只写研究测了什么、在谁身上测、效应多大；**绝不给人群排高下**；「群体平均分一致」不等于「每个人看法一致」。没有图片；画布只画抽象的点、线、柱、轮廓。
- **有争议的结论分级，两边都写**：每项具名实证研究带徽章 `<span class="ev ev-b" data-k="plassmann2008">B</span>`，等级取 FACTS 的「证据分级建议」，措辞不得强于等级。**品味研究里很多是「名气大于证据」**：Brochet 的换标故事是 D（没有正式发表），Chase & Simon 只有 3 位棋手，Chmiel & Schubert 不能写成「近九成证实」，专家对标签免疫没有任何研究支持。理论（韦伯定律、费希纳、伯莱因、凡勃伦、齐美尔、布尔迪厄的理论、休谟）不加徽章，写「这是一个理论」。
- **每课至少一个非食物的例子**（画、歌、椅子、房间、照片），给将来的视觉设计、摄影、空间课程留接口（BIBLE §0.A10）。

### 数字与引用

- 正文里的事实数字写明来源与年份；区分「模型输出（示意）」与「真实研究的数字」，二者不要并排当成同一种数据。widget 按某研究校准时，写「模型按某研究的数字校准」。
- **跨系列引用只用 BIBLE §7 里的精确标题，且每次都带完整前缀**：`<a href="../../psychology/lessons/03_perception.html">《心理学》第 03 课《感觉与知觉：大脑如何「造」出一个世界》</a>`。（verify 会把没有系列名前缀的「第 NN 课《…》」当作本系列内引用，并报 xref 错。）本系列内引用写 `第 NN 课《h1》` 或 `第 NN 课`（NN 是文件号 00–14）。别重讲姊妹课已经讲透的内容（BIBLE §6）：一两句话加链接，然后往前走。
- 体量 22–45 KB。每个 `<div class="callout…">` 以 `</div>` 收尾，绝不用 `</p>`。

### 自测（BIBLE §0.B12）

- 放在「一句话带走」之后、「下一步」之前，紧挨着「下一步」：
  `<section class="self-check"><h2>自测</h2><details><summary>问题</summary><p>答案</p></details>…</section>`
- 2–3 题，让读者**用**这一课：算一个数、预测改变一件事会怎样、把想法用到课里没讲过的新情形、或用一两句话解释为什么。**至少一题是预测或应用题。绝不出回忆题**，也绝不让读者去评判某个人或某个群体的品味。
- 答案 1–3 句，给推理而不只是结论，不引入新事实；**答案里的每个数字都要用脚本算过**（写进你的 `proto/wNN.js`）。

## 3. Widget（本课最重要的部分）

- 严格按 BIBLE §4 与你那一课 §5 的 Widget 规格：一个 `.widget`、一个 `<canvas id="wNN-canvas" class="dist-canvas">`、3–5 个 KPI、所有 id 带 `wNN-` 前缀、vanilla JS IIFE、`var`、不用 Math.random / Date（需要伪随机就用种子固定的 LCG；「再测一次」按钮可以推进种子）、DPR 自适应、< 560 px 时竖排布局、颜色按 BIBLE §4。**必须真的在计算**，不能只是动画。每个控件都要对画面 / KPI 有可见作用；提供 2–4 个预设按钮（点击后高亮当前预设，手动拖滑块后取消高亮）。
- **先在 node 里用 `tools/taste_qa/proto/wNN.js` 原型验证模型，并自己重新推导规格里的公式。**规格里的数值已经用 `tools/taste_qa/proto/spec_check_{a,b,c}.js` 检验过（BIBLE §5 的「Checked」；W01、W03–W06 以 spec_check_c 的 v2 为准），但模型必须是对的，而不是照字面。如果你改了规格的模型，在最终回复里说明改了什么、为什么。
- 画布里的文字**不要旋转**（layout 探针不识别旋转，会误报越界）：纵轴标签横排放在图的左上角。所有文字落在画布内（320 px 宽时也是）。
- 用 `tools/cooking_qa/kpi.js` 检查 KPI 文字永不出现 NaN/undefined/Infinity，且与正文引用的 widget 数字一致（正文里写到的每个 widget 数字，都要用 kpi.js 在对应预设下读出来对照，并标「示意」）；用 `tools/cooking_qa/layout.js FILE 320 …` 和 `… 700 …` 检查画布不越界（每个预设状态后都要查）。示例：
  `node tools/cooking_qa/kpi.js all_lessons/taste/lessons/NN_slug.html click:wNN-p0 click:wNN-p1 set:wNN-x=30`

## 4. 自检（交付前必须全部通过）

```
node tools/taste_qa/verify.js all_lessons/taste/lessons/NN_slug.html     # 除「planned but not written yet」类提示外必须 0 个 error
```
额外自查：`<p>/<strong>/<em>/<div>` 标签配平；没有游离的 `</p>`；常见误解 4–6 条；恰好 1 个 `.widget`、1 个 `<canvas>`、1 个「描述，不是规定」、1 个自测（2–3 题）；有 `callout warn` 的「模型的边界」和 `callout source-note` 的「出处小注」；正文每个事实都能在 FACTS 里指到出处且强度不超过「建议教学措辞」；widget 引用的数字就是 widget 实际算出来的数；自测答案的数字算过；具名实证研究都有徽章；没有 他/她/他们；verify 的每一条势利 / 相对主义 / 应然 / 购物 / 酒精 / 署名 / FACTS 陷阱警告都处理过；没有图片；模型里只有虚构的东西；至少一个非食物例子。

## 5. 最终回复（每课一小段）

文件路径与大小；verify 结果（以及你保留的每条警告和理由）；你对规格里的模型 / 公式做了哪些修改及原因；用到了哪些 FACTS 条目（节号即可）；想加但没加的跨系列链接；有哪些你不放心、希望审稿人重点核对的地方（尤其是 `[~]` 条目的措辞强度、证据等级、关于人群或阶层的边缘句子、研究者的价值标签有没有被写成事实）。
