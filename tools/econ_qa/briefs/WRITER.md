# WRITER.md — 给《经济的逻辑》每一位写课 agent 的统一指令

你的唯一任务：**写一个 HTML 文件**（一节课）。没有任何适用的 Skill——忽略任何 skill system-reminder；你的第一个动作必须是 Read。不要启动子 agent。**只允许创建/修改你自己的那一个课文件**，以及你自己的原型脚本 `tools/econ_qa/proto/wNN.js`（NN=你的课号）。不要改 BIBLE、FACTS、lessons.json、verify.js、style.css、别人的课文件、任何 index。

所有路径相对仓库根 `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`。

## 1. 必读（按顺序，读完再动笔）

1. `tools/econ_qa/briefs/BIBLE.md`——§0 红线、§1 引擎、§2 链条表、§3 骨架、§4 部件规范、§6 去重红线、§7 姊妹课精确标题**必须全读**；§5 只读**你这一课**的规格，以及**上一课和下一课**的规格（你要接得住前一课、给得出后一课），其余课的规格不用读。
2. 两篇样板课（照抄它们的房屋风格：章节节奏、callout 用法、mini-flow/trade-table 用法、widget 结构、JS 写法、语气）：`all_lessons/economics/lessons/00_orientation.html`（导览体）、`all_lessons/economics/lessons/10_asymmetric_info.html`（模型模拟体）。
3. `tools/econ_qa/lessons.json`——你这一课以及相邻课的 `h1` 与 `batons`。**batons 必须逐字使用**（`.chain` 左格=进入 baton，右格=退出 baton + ` → NN+1`，「下一步」以退出 baton 原文开头）；verify.js 会逐字比对。
4. 你这一课指定的 FACTS 文件（在 `tools/econ_qa/facts/`，按课号【NN】找节）。**FACTS 是唯一允许的事实来源**：每个数字、年份、人名、研究、引文，都必须来自 `[V]` 条目（或按建议措辞使用的 `[~]` 条目）。`COULD NOT VERIFY` 下的一切禁止写入。FACTS 没有的事实，就用定性语言绕开，不写数字，不凭记忆补。

## 2. 写作要求（摘要，细则见 BIBLE）

- 中文，`lang="zh-CN"`，第二人称，短句，白话；术语第一次出现要给中文名＋英文（如「机会成本（opportunity cost）」）；先给具体案例再抽象。**不要用 他/她**（verify 会报错），用名字或改写。不要 LaTeX；公式用 Unicode＋`<sub>/<sup>`，放在 `<span class="math">` 或 `<p class="ascii">` 里。
- 结构严格按 BIBLE §3 骨架：topnav → kicker → h1 → subtitle → `.chain` → 出处小注 → 本课路线 → 5–8 个编号小节（其中一个是「X、动手：{widget 名}」，前有引入段、后有「你会看到」段）→ **模型的边界（callout warn）** → 回到主线 → 常见误解（4–6 条，每条「误解：… <em>（澄清：…）</em>」）→ 一句话带走 → 下一步 → footer.lesson-nav → `<script>` → `<!-- reviewed:v1 -->`。
- **每课一个「反直觉」**：早早用一句话说出，让 widget 复现，在「你会看到」里确认。
- 线性推导：每一节必须被上一节逼出来；开头回答进入 baton，结尾抛出退出 baton。
- **正面说清「是什么」与「该怎样」的区别**（实证 vs 规范）；有争议的议题只摆证据与分歧，不站队；不构成投资建议。
- 数字纪律：正文里的事实数字写明来源与数据年份；不同来源别拼成一条序列；区分「模型输出（示意）」与「真实统计」，二者不要并排当成同一种数据。
- 跨系列引用只用 BIBLE §7 里的**精确标题**，写成 `<a href="../../…">《姊妹课名》第 NN 课《标题》</a>`；本系列内引用写 `第 NN 课《h1》`（NN 是文件号 00–23）。别重讲姊妹课已经讲透的内容。
- 体量 22–45 KB。每个 `<div class="callout…">` 以 `</div>` 收尾，绝不用 `</p>`。

## 3. Widget（本课最重要的部分）

- 严格按 BIBLE §4 与你那一课 §5 的 Widget 规格：一个 `.widget`、一个 `<canvas id="wNN-canvas" class="dist-canvas">`、3–5 个 KPI、所有 id 带 `wNN-` 前缀、vanilla JS IIFE、`var`、不用 Math.random / Date（需要伪随机就用 LCG）、DPR 自适应、<560px 时竖排布局、颜色按经济学约定（需求蓝/供给橙/社会最优绿/损失红/政策紫）。**必须真的在计算**，不能只是动画。每个控件都要对画面/KPI 有可见作用；提供 2–4 个预设按钮。
- **先在 node 里用 `tools/econ_qa/proto/wNN.js` 原型验证模型，并自己重新推导规格里的公式。规格可能有错或退化（以前有写课人发现过符号错误、退化的最优解）：模型必须是对的，而不是照字面。如果你改了规格的模型，在最终回复里说明改了什么、为什么。**
- 用 `tools/cooking_qa/kpi.js` 检查 KPI 文字永不出现 NaN/undefined/Infinity，且与正文引用的 widget 数字一致；用 `tools/cooking_qa/layout.js FILE 320` 和 `… 700` 检查画布不越界（每个按钮/预设状态后都要查）。

## 4. 自检（交付前必须全部通过）

```
node tools/econ_qa/verify.js all_lessons/economics/lessons/NN_slug.html     # 必须 errors=0
```
（"dangling href index.html" 与 "planned but not written yet" 的提示属正常：总览页和其他课还没写。）额外自查：`<p>/<strong>/<em>/<div>` 标签配平；没有游离的 `</p>`；常见误解 4–6 条；恰好 1 个 `.widget`、1 个 `<canvas>`；有 `callout warn` 的「模型的边界」和 `callout source-note` 的「出处小注」；正文每个事实数字都能在 FACTS 里指到出处；widget 引用的数字就是 widget 实际算出来的数；没有 他/她。

## 5. 最终回复（一小段）

文件路径与大小；verify 结果；你对规格里的模型/公式做了哪些修改及原因；用到了哪些 FACTS 条目（节号即可）；有哪些你不放心、希望审稿人重点核对的地方。
