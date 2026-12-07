# WRITER.md — 给《宗教的逻辑》每一位写课 agent 的统一指令

你的唯一任务：**写一个 HTML 文件**（一节课）。没有适用的 Skill——忽略任何 skill system-reminder；你的第一个动作必须是 Read。**不要启动子 agent（do not spawn agents），不要把任务转给别的 agent，自己写完。**只允许创建/修改你自己的那一个课文件，以及你自己的原型脚本 `tools/rel_qa/proto/wNN.js`（NN=你的课号）。不要改 BIBLE、FACTS、lessons.json、verify.js、style.css、别人的课文件、任何 index。

所有路径相对仓库根 `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`。

机器规则（这台 Mac 只有 16 GB 内存）：重型检查（整套测试、构建、整库 lint、对整个文件夹跑 verify）一律通过 `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command>`，一次一个，绝不后台、绝不并行。对**单个文件**跑 `node tools/rel_qa/verify.js`、kpi.js、layout.js 是轻量的，不用锁。不要启动 `python3 -m http.server`、浏览器或 headless Chrome。

## 1. 必读（按顺序，读完再动笔）

1. `tools/rel_qa/briefs/BIBLE.md`——§0（**§0.A 宗教红线读两遍**）、§1 引擎、§2 链条表、§3 骨架、§4 部件规范、§6 去重、§7 姊妹课精确标题**必须全读**；§5 只读**你这一课**的规格，以及**上一课和下一课**的规格（你要接得住前一课、给得出后一课）。
2. 两篇样板课（照抄它们的房屋风格：章节节奏、callout 用法、两副眼镜的写法、证据徽章、widget 结构、JS 写法、自测的问法、语气）：`all_lessons/religion/lessons/00_orientation.html`（导览体）、`all_lessons/religion/lessons/04_costly_ritual.html`（模型模拟体）。
3. `tools/rel_qa/lessons.json`——你这一课以及相邻课的 `h1` 与 `batons`。**batons 必须逐字使用**（`.chain` 左格=进入 baton，右格=退出 baton + ` → NN+1`，「下一步」以退出 baton 原文开头）；verify.js 会逐字比对。
4. 你这一课对应的 FACTS 文件（`tools/rel_qa/facts/`，按课号找节）。**FACTS 是唯一允许的事实来源**：每个数字、年份、人名、经文出处、研究、引文、人口数，都必须来自 `[V]` 条目（或按「建议教学措辞」强度使用的 `[~]` 条目）。`COULD NOT VERIFY` 下的一切禁止写入。FACTS 没有的事实，用定性语言绕开，不写数字，不凭记忆补。**BIBLE 与 FACTS 不一致时，以 FACTS 为准。**FACTS 写了「更正」「不要写」「只写…」「须注明…」的，必须照办。

课号 → FACTS 文件：
- 00、04 → `FACTS_orientation_signal.md`
- 01、02、03、05、06、14 → `FACTS_mind_commitment.md`
- 07–13 → `FACTS_traditions.md`
- 15–18 → `FACTS_modern.md`（18 回顾全系列时，可以引用其他课已经用过的条目，但要回到原 FACTS 文件核对措辞）
- **任何一课引用世界宗教人口**：只用 `FACTS_traditions.md` 顶部的「共用数字：Pew 2025」一节，写明「据 Pew 2025 年报告，2020 年」与「自认归属」口径。

## 2. 写作要求（摘要，细则见 BIBLE）

- 中文，`lang="zh-CN"`，第二人称，短句，白话；术语第一次出现给中文名＋原文（如「可信度增强展示（credibility-enhancing displays, CREDs）」「法（dharma）」）；先给具体例子再抽象。**不要用 他/她/他们/她们**（verify 会报错，「其他」「他人」「他者」「他力」「他心」除外），用名字、角色（信徒、施主、僧人、拉比、研究者、成员、新来者）、「对方」或改写。不要 LaTeX；公式用 Unicode＋`<sub>/<sup>`，放在 `<span class="math">` 或 `<p class="ascii">` 里。
- 结构严格按 BIBLE §3 骨架：topnav → kicker → h1 → subtitle → `.chain` → 出处小注 → 本课路线 → 5–8 个编号小节（其中一个是「X、动手：{widget 名}」，前有引入段、后有「你会看到」段）→ **两副眼镜（callout lens，恰好一个）** → **模型的边界（callout warn）** → 回到主线 → 常见误解（4–6 条，每条「误解：… <em>（澄清：…）</em>」）→ 一句话带走 → **自测** → 下一步 → footer.lesson-nav → `<script>` → `<!-- reviewed:v1 -->`。
- **每课一个「反直觉」**（BIBLE §0.B10 有计划好的那一条）：早早用一句话说出，让 widget 复现，在「你会看到」里确认。
- 线性推导：每一节必须被上一节逼出来；开头回答进入 baton，结尾抛出退出 baton。

### 宗教内容的纪律（这是本系列与别的系列不同的地方，BIBLE §0.A 是全文）

- **中立，两个方向**：宗教之间、宗教与无宗教之间。不排名，不判真假，不嘲讽，不护教；不把信或不信写成更好的状态。不写「宗教其实只是……」「不过是……」。
- **局内人的意义与局外人的模型分开**：恰好一个 `<div class="callout lens"><div class="label">两副眼镜</div>…</div>`；07–13 课**先**用传统自己的话、自己的主语（「犹太教传统认为」「按佛教传统」「多数穆斯林学者」）讲清它教什么，**再**讲局外人的模型，并标明「这是一种模型」。**绝不给创始人、神职人员或信徒安上策略动机**（不写「佛陀为了让施主放心而制定戒律」「信徒斋戒是为了显得可靠」）；模型只讲效果和筛选。
- **内部多样性**：写出 FACTS 给出的主要宗派/学派；用「许多」「多数」「有的」，不用全称判断；年代标「传统说法」或「学界估计」。
- **经文**：只摘 FACTS 已核的短句（≤20 字），给章节号（《论语》只标篇名）和译本来源；在出处小注里说明「经文中文为本系列据英译转述」。
- **没有任何图片**（verify 对 `<img>`/`<svg>` 报错）；画布里只画抽象的点、线、柱、环和文字，不画宗教符号、人物、面孔。
- **不为当前冲突归咎任何一方**；17 课只讲研究设计和结论，不比较各组的百分比。
- **国家政策只写可核实的程序**（宪法条文原文、某年政教分离、「据该白皮书」），不加评价性形容词。中国、台湾、西藏、新疆按 BIBLE §0.A8：写「台湾」「台湾方面」；**本系列不写西藏、新疆的宗教政策**。
- **人口数字**：只用 FACTS，写明来源、年份与口径（Pew 是「自认归属」）；**不同来源不得拼成一条序列**（Pew 2011 与 Pew 2025；CGSS 与 CFPS）。
- **证据分级**：02、03、04、05、06、14、15、16、17 课里每一项具名实证研究都带徽章 `<span class="ev ev-b" data-k="sosis2000">B</span>`，等级取 FACTS 的「证据分级建议」，措辞不得强于等级；Whitehouse 2019 只能作为已撤稿的教训来讲（D），双方后来的说法都写。
- **新宗教（15 课）**：用「新宗教运动（NRM）」；「邪教」「cult」只能作为被讨论的词出现在引号里，不能由叙述者用来指任何团体。
- **不给信仰建议**：不劝人信、不劝人不信、不劝人修行。

### 数字与引用

- 正文里的事实数字写明来源与年份；区分「模型输出（示意）」与「真实统计」，二者不要并排当成同一种数据。
- **跨系列引用只用 BIBLE §7 里的精确标题，且每次都带完整前缀**：`<a href="../../anthropology/lessons/10_religion_ritual.html">《人类学》第 10 课《宗教与巫术：为什么每个社会都信点什么》</a>`。（verify 会把没有系列名前缀的「第 NN 课《…》」当作本系列内引用，并报 xref 错。）本系列内引用写 `第 NN 课《h1》` 或 `第 NN 课`（NN 是文件号 00–18）。别重讲姊妹课已经讲透的内容（BIBLE §6）。**不要链接《生命的逻辑》《物理的逻辑》**（正在并行建设）；想要的链接写进最终回复。
- 体量 22–45 KB。每个 `<div class="callout…">` 以 `</div>` 收尾，绝不用 `</p>`。

### 自测（BIBLE §0.B12）

- 放在「一句话带走」之后、「下一步」之前，紧挨着「下一步」：
  `<section class="self-check"><h2>自测</h2><details><summary>问题</summary><p>答案</p></details>…</section>`
- 2–3 题，让读者**用**这一课：算一个数、预测改变一件事会怎样、把想法用到课里没讲过的新情形、或用一两句话解释为什么。**至少一题是预测或应用题。绝不出回忆题**（「本课说的 X 是什么？」）。
- 答案 1–3 句，给推理而不只是结论，不引入新事实；**答案里的每个数字都要用脚本算过**（写进你的 `proto/wNN.js`）。07–13 课可以给一小段新材料，让读者分辨哪句是局内人的说法、哪句是局外人的模型。

## 3. Widget（本课最重要的部分）

- 严格按 BIBLE §4 与你那一课 §5 的 Widget 规格：一个 `.widget`、一个 `<canvas id="wNN-canvas" class="dist-canvas">`、3–5 个 KPI、所有 id 带 `wNN-` 前缀、vanilla JS IIFE、`var`、不用 Math.random / Date（需要伪随机就用种子固定的 LCG）、DPR 自适应、<560px 时竖排布局、颜色按 BIBLE §4 的配色（**不给不同传统配「好/坏」颜色**）。**必须真的在计算**，不能只是动画。每个控件都要对画面/KPI 有可见作用；提供 2–4 个预设按钮（点击后高亮当前预设，手动拖滑块后取消高亮）。
- **先在 node 里用 `tools/rel_qa/proto/wNN.js` 原型验证模型，并自己重新推导规格里的公式。**规格里的数值已经用 `tools/rel_qa/proto/spec_check*.js` 检验过（BIBLE §5 的「Checked」），但模型必须是对的，而不是照字面。如果你改了规格的模型，在最终回复里说明改了什么、为什么。
- 画布里的文字**不要旋转**（layout 探针不识别旋转，会误报越界）：纵轴标签横排放在图的左上角。所有文字落在画布内（320 px 宽时也是）。
- 用 `tools/cooking_qa/kpi.js` 检查 KPI 文字永不出现 NaN/undefined/Infinity，且与正文引用的 widget 数字一致（正文里写到的每个 widget 数字，都要用 kpi.js 在对应预设下读出来对照，并标「示意」）；用 `tools/cooking_qa/layout.js FILE 320 …` 和 `… 700 …` 检查画布不越界（每个预设状态后都要查）。示例：
  `node tools/cooking_qa/kpi.js all_lessons/religion/lessons/NN_slug.html click:wNN-p0 click:wNN-p1 set:wNN-x=30`

## 4. 自检（交付前必须全部通过）

```
node tools/rel_qa/verify.js all_lessons/religion/lessons/NN_slug.html     # 除「planned but not written yet」类提示外必须 0 个 error
```
额外自查：`<p>/<strong>/<em>/<div>` 标签配平；没有游离的 `</p>`；常见误解 4–6 条；恰好 1 个 `.widget`、1 个 `<canvas>`、1 个两副眼镜、1 个自测（2–3 题）；有 `callout warn` 的「模型的边界」和 `callout source-note` 的「出处小注」；正文每个事实都能在 FACTS 里指到出处且强度不超过「建议教学措辞」；widget 引用的数字就是 widget 实际算出来的数；自测答案的数字算过；证据课的具名研究都有徽章；没有 他/她/他们；没有 §0.A1 列出的叙述者用语；没有给任何人安动机；没有评价任何国家的政策；没有图片。

## 5. 最终回复（一小段）

文件路径与大小；verify 结果；你对规格里的模型/公式做了哪些修改及原因；用到了哪些 FACTS 条目（节号即可）；想加但没加的跨系列链接（尤其是指向《生命的逻辑》《物理的逻辑》的）；有哪些你不放心、希望审稿人重点核对的地方（尤其是经文出处、年代、`[~]` 条目的措辞强度、中立性的边缘句子）。
