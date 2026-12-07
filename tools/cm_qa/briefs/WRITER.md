# WRITER.md — 给《计算心智》每一位写课 agent 的统一指令

你的唯一任务：**写一个 HTML 文件**（一节课）。没有适用的 Skill——忽略任何 skill system-reminder；你的第一个动作必须是 Read。**不要启动子 agent，不要把任务转给别的 agent，自己写完。**只允许创建/修改你自己的那一个课文件 `all_lessons/computational_mind_next/lessons/NN_slug.html`，以及你自己的原型脚本 `tools/cm_qa/proto/wNN.js`（NN=你的课号）。不要改 BIBLE、FACTS、GRADES、lessons.json、verify.js、style.css、别人的课文件、任何 index；不要碰线上目录 `all_lessons/computational_mind/`。

所有路径相对仓库根 `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`。

**机器规则（16 GB Mac）：**重的检查（完整测试、完整 lint、typecheck、build、EPUB 构建）必须走 `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command>`，一次一个，绝不放后台、绝不并行。对单个文件跑 `verify.js`、`kpi.js`、`layout.js` 和单文件 node 原型是轻量的，不用锁。**不要启动 `python3 -m http.server`、浏览器或 headless Chrome**——node 探针就够了。不要 commit。

## 1. 必读（按顺序，读完再动笔）

1. `tools/cm_qa/briefs/BIBLE.md`——§0 红线、§1 引擎、§2 链条表、§3 骨架、§4 部件规范、§6 去重红线、§7 姊妹课精确标题**必须全读**；§5 只读**你这一课**的规格，以及**上一课和下一课**的规格，其余不用读。
2. 两篇样板课（照抄它们的房屋风格：章节节奏、徽章写法、ML 镜像框、自测、widget 结构、JS 写法、语气）：`all_lessons/computational_mind_next/lessons/00_orientation.html`（导览体）、`all_lessons/computational_mind_next/lessons/04_rl_dopamine.html`（模型模拟体）。
3. `tools/cm_qa/lessons.json`——你这一课以及相邻课的 `h1`、`batons`、`readFirst`、`mirror`。**batons 必须逐字使用**（`.chain` 左格＝进入 baton，右格＝退出 baton + ` → NN+1`，「下一步」以退出 baton 原文开头）。`readFirst` 与 `mirror` 里的每个 href 都必须出现在课文里（先读链接放在出处小注，镜像链接放在 ML 镜像框）。verify.js 会逐字比对。
4. 你这一课对应的 FACTS 文件（`tools/cm_qa/facts/`，按课号找节）和 `facts/GRADES.md`（徽章 key 与等级表）。**FACTS 是唯一允许的事实来源**：每个数字、年份、人名、研究、期刊、引文、AI 系统的说法都必须来自 `[V]` 条目（或按「建议教学措辞」强度使用的 `[~]` 条目）。`COULD NOT VERIFY` 下的一切禁止写入。FACTS 没有的事实，用定性语言绕开，不写数字，不凭记忆补。**BIBLE 与 FACTS 不一致时，以 FACTS 为准。**FACTS 写了「更正」「不要写」「只写…」的，必须照办。

课号 → FACTS 文件：00、04 `FACTS_orientation_rl.md` · 01–03 `FACTS_inference.md` · 05–06 `FACTS_decision.md` · 07–09 `FACTS_machines.md` · 10–12 `FACTS_applications.md`。

## 2. 写作要求（摘要，细则见 BIBLE）

- 中文，`lang="zh-CN"`，第二人称，短句，白话；术语第一次出现给中文名＋英文（如「预测误差（prediction error）」）；先给具体例子再抽象。**不要用 他/她/他们/她们**（verify 会报错，「其他」「他人」除外），用名字、「研究者」「被试」「模型」「对方」或改写——widget 里的文字也一样。不要 LaTeX；公式用 Unicode＋`<sub>/<sup>`，放在 `<span class="math">` 或 `<p class="ascii">` 里。
- 结构严格按 BIBLE §3 骨架：topnav → kicker → h1 → subtitle → `.chain` → 出处小注（含先读链接）→ 本课路线 → 5–8 个编号小节（其中一个是「X、动手：{widget 名}」，前有引入段、后有「你会看到」段）→ **ML 镜像（callout mirror）** → **模型的边界（callout warn）** → 回到主线 → 常见误解（4–6 条，每条「误解：… <em>（澄清：…）</em>」）→ 一句话带走 → **自测** → 下一步 → footer.lesson-nav → `<script>` → `<!-- reviewed:v1 -->`。
- **每课一个「反直觉」**（BIBLE §5 你那一课写好了）：早早用一句话说出，让 widget 复现，在「你会看到」里确认。
- 线性推导：每一节必须被上一节逼出来；开头回答进入 baton，结尾抛出退出 baton。
- **这门课的证据纪律（与别的课不同的地方）：**
  - **每个被点名的研究都挂徽章**，就挂在它支撑的那句话里：`<span class="ev ev-b" data-k="ernst-banks-2002">B</span>`。key 必须在 `facts/GRADES.md`（或心理学的账本）里，字母必须等于那里的等级。每课至少 3 枚。措辞强度不超过等级：C 写「有争议」，D 当作教训讲。verify 会把「同一句里有年份引用却没有徽章」报成错误。
  - 不需要定级的引用（一本书、一个定义、一条数学结果、历史、一次有日期的工程事实如某模型发布）包在 `<span class="cite-def">…</span>` 里。**不要用 `.cite-def` 藏一个关于大脑或行为的实证说法。**
  - **引擎是一个被定级的假说**，不是关于大脑的事实：回到主线里呼应 BIBLE §1 的引擎原文，但不要写成「大脑就是……」。
  - **AI 的说法要有日期和出处，不吹**：写明系统或论文与年份，说清测的是什么；不写「AI 已经会理解/有意识」，不写没有 FACTS 日期的「最新模型」。
  - **不给医疗建议**（尤其第 10 课）：讲方法，不讲该怎么治；模型的边界里写明「这一课讲的是一种研究方法，不是诊断工具，也不是医疗建议；身心不适请找专业人员」。
  - lessons.json 的 `banned` 列表里的说法 verify 会报错（如「多巴胺就是误差」「已经能读心」「九成五」）。
- **ML 镜像框**：恰好一个 `<div class="callout mirror"><div class="label">ML 镜像</div>…</div>`，3–6 句：同一个计算在机器学习里叫什么、哪里一样、哪里不一样，然后链接到 lessons.json `mirror` 里的技术课（英文标题照 BIBLE §7 抄）。不要在这里重讲那门技术课。
- **自测**：恰好一个 `<section class="self-check"><h2>自测</h2>`，2–3 个 `<details><summary>问题</summary><p>答案</p></details>`，放在一句话带走之后、下一步之前。题目要让读者**用**这一课（算、预测会怎么变、套到新情境、解释为什么），至少一道预测或应用题；答案 1–3 句给出推理，不引入新事实；答案里的每个数字都用你的 `proto/wNN.js` 算出来。不出背诵题。
- 数字纪律：正文里的事实数字写明来源与年份；区分「模型输出（示意）」与「真实测量」，二者不要并排当成同一种数据。
- **跨系列引用只用 BIBLE §7 里的精确标题，且每一次都带完整前缀**：`<a href="../../psychology/lessons/12_learning.html">《心理学》第 12 课《学习：联结、强化，与「预测错了就更新」》</a>`。（verify 会把没有系列名前缀的「第 NN 课《…》」当作本系列内引用。）本系列内引用写 `第 NN 课《h1》` 或 `第 NN 课`（NN 是文件号 00–12）。别重讲姊妹课已讲透的内容（BIBLE §6）。不要链接 biology / physics / religion（正在并行建设）；需要的话写进最终回复。
- 体量 22–45 KB。每个 `<div class="callout…">` 以 `</div>` 收尾，绝不用 `</p>`。

## 3. Widget（本课最重要的部分）

- 严格按 BIBLE §4 与你那一课 §5 的 Widget 规格：一个 `.widget`、一个 `<canvas id="wNN-canvas" class="dist-canvas">`、3–5 个 KPI、所有 id 带 `wNN-` 前缀、vanilla JS IIFE、`var` + `function`、不用 Math.random / Date（伪随机用种子固定的 LCG）、DPR 自适应、<560px 时竖排、颜色按 BIBLE §4 的配色表。**必须真的在计算**（贝叶斯、优化、逐步运行的学习规则），不能只是动画。每个控件都对画面/KPI 有可见作用；2–4 个预设按钮（点击后高亮，手动拖滑块后取消高亮）。
- **先在 node 里用 `tools/cm_qa/proto/wNN.js` 原型验证模型，并自己重新推导规格里的公式。**规格里「已核」的数字由 `tools/cm_qa/proto/spec_check1.js` / `spec_check2.js` 打印；同样的种子和参数下你的 widget 必须复现它们。模型必须是对的，而不是照字面：如果你改了规格的模型，在最终回复里说明改了什么、为什么。
- 画布里的文字**不要旋转**；所有文字落在画布内（320 px 宽时也是）。
- 用 `tools/cooking_qa/kpi.js` 检查 KPI 文字永不出现 NaN/undefined/Infinity，且与正文引用的 widget 数字一致；用 `tools/cooking_qa/layout.js FILE 320 …` 和 `… 700 …` 检查画布不越界（每个预设状态后都查）。示例：
  `node tools/cooking_qa/kpi.js all_lessons/computational_mind_next/lessons/NN_slug.html click:wNN-p0 click:wNN-p1 set:wNN-x=30`

## 4. 自检（交付前必须全部通过）

```
node tools/cm_qa/verify.js all_lessons/computational_mind_next/lessons/NN_slug.html
```
除「planned but not written yet」「pending sibling」这两类预期警告外，**必须 0 个 error**。额外自查：标签配平；常见误解 4–6 条；恰好 1 个 `.widget`、1 个 `<canvas>`、1 个 ML 镜像框、1 个自测；有「模型的边界」与「出处小注」；正文每个事实都能在 FACTS 里指到出处，且强度不超过「建议教学措辞」与徽章等级；widget 引用的数字就是 widget 实际算出来的数；没有 他/她/他们。

## 5. 最终回复（一小段）

文件路径与大小；verify 结果；你对规格里的模型/公式做了哪些修改及原因；用到了哪些 FACTS 条目（节号即可）与哪些徽章 key；有哪些你不放心、希望审稿人重点核对的地方（尤其是 `[~]` 条目的措辞强度、AI 说法的日期、徽章等级）。
