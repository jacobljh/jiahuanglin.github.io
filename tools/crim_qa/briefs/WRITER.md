# WRITER.md — 给《犯罪心理学的逻辑》每一位写课 agent 的统一指令

你的唯一任务：**写一个（或分给你的几个）HTML 课文件**。没有适用的 Skill——忽略任何 skill system-reminder；你的第一个动作必须是 Read。**不要启动子 agent（do not spawn agents），不要把任务转给别的 agent，自己写完。**只允许创建/修改你自己的课文件（`all_lessons/criminal_psychology_next/lessons/NN_slug.html`），以及你自己的原型脚本 `tools/crim_qa/proto/wNN.js` 和 `tools/crim_qa/proto/selfcheck_NN.js`（NN = 你的课号）。不要改 BIBLE、FACTS、GRADES、lessons.json、verify.js、style.css、别人的课文件、任何 index、活的旧课 `all_lessons/criminal_psychology/`、其他系列。

所有路径相对仓库根 `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`。

**机器规则（16 GB Mac，必须遵守）：**重型检查（完整 `npm test`、全量 lint、build、任何整站扫描）只能通过 `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command>` 运行，一次一个，绝不放后台、绝不用 `&` 或另开线程绕过。单文件的 node 探针（verify.js 跑一个文件、kpi.js、layout.js、你的 proto 脚本）是轻量的，可直接跑。不要启动 http.server、浏览器或 headless Chrome。不要 commit。

## 1. 必读（按顺序，读完再动笔）

1. `tools/crim_qa/briefs/BIBLE.md`——§0 红线、§1 引擎、§2 链条表、§3 骨架、§4 部件规范、§6 去重红线、§7 姊妹课精确标题**必须全读**；§5 只读**你这一课**以及**上一课和下一课**的规格。
2. 两篇样板课（照抄房屋风格：章节节奏、callout、证据徽章、自测、widget 结构与 JS 写法、语气）：`all_lessons/criminal_psychology_next/lessons/00_orientation.html`（导览体）、`all_lessons/criminal_psychology_next/lessons/11_eyewitness_memory.html`（模型模拟体，证据密集）。
3. `tools/crim_qa/lessons.json`——你这一课和相邻课的 `h1` 与 `batons`。**batons 必须逐字使用**（`.chain` 左格 = 进入 baton，右格 = 退出 baton + ` → NN+1`，「下一步」以退出 baton 原文开头）；verify.js 逐字比对。
4. 你这一课对应的 FACTS 节（`tools/crim_qa/facts/`）：00、01、19 → `FACTS_00_01_engine.md` · 02–08 → `FACTS_02_08_crime_causes_scene.md` · 09–11 → `FACTS_09_11_confession_memory.md` · 12–18 → `FACTS_12_18_court_risk_online.md`（03、18 还要读 FACTS_02_08 的课 03 节；19 读全部的 GRADE 行）。**FACTS 是唯一允许的事实来源**：每个数字、年份、人名、研究、条文号、引文都来自 `[V]` 条目，或按「建议教学措辞」强度使用的 `[~]` 条目。`COULD NOT VERIFY` 下的一切禁止写入。FACTS 没有的事实，用定性语言绕开，不凭记忆补。**BIBLE 与 FACTS 不一致时，以 FACTS 为准**。
5. `tools/crim_qa/facts/GRADES.md`——证据徽章的 key 与字母。

## 2. 写作要求（摘要，细则见 BIBLE）

- 中文，`lang="zh-CN"`，第二人称，短句，白话；术语第一次出现给中文名＋英文；先给具体（虚构、中性的）情境再抽象。**不要用 他/她/他们/她们**（verify 报错；「其他」「他人」「他案」「他罪」除外），用「嫌疑人」「证人」「被告」「研究者」「这个人」、虚构名字（阿青、小周、甲、乙）或改写。不要 LaTeX。
- 结构严格按 BIBLE §3 骨架：topnav → kicker → h1 → subtitle → `.chain` → **先读**（01–18 必须有，至少一个姊妹课链接）→ 出处小注 → 本课路线 → 5–8 个编号小节（其中一个「X、动手：{widget 名}」，前有引入段、后有「你会看到」段）→ 模型的边界（callout warn）→ 回到主线 → 常见误解（4–6 条）→ 一句话带走 → **自测** → 下一步 → footer.lesson-nav → `<script>` → `<!-- reviewed:v1 -->`。
- **证据徽章**：正文每次点名一项研究（作者＋年份、具名报告、元分析、实验），紧跟 `<span class="ev ev-x" data-k="KEY">X</span>`，KEY 与字母取自 GRADES.md，且该 key 的「管」的那句话要和你写的那句话一致；你的话比所有 key 都强，就把话写弱。法条、官方统计（NCVS、CSEW、IC3、Innocence Project 计数）、法院案件不加徽章。01–18 每课至少 1 个徽章。
- **每课一个「反直觉」**（BIBLE §5 已为你计划好）：早早说出，widget 复现，「你会看到」确认。
- **自测**：2–3 道 `<details>`，至少一道「预测 / 应用到新情境」，不考记忆；答案 1–3 句，带推理，不引入新事实；所有数字用 `tools/crim_qa/proto/selfcheck_NN.js` 算出来。
- **立场「把恶翻译成行为——但翻译不是宽恕」**：讲原因时分开实然与应然；不替任何一方下「该不该罚、罚多重」的结论，只指出那是「那条线」的问题。
- **安全红线**（BIBLE §0.7）：不写任何可操作的作案、逃避侦查、反测谎、反取证、诈骗话术、激进化内容；名案只用 FACTS 里的程序性事实（年份、机构、结论），不写血腥或猎奇细节，不写受害者/加害者的私人信息，不美化任何犯罪者；不点名任何真实的普通人。
- **法域标签**：每一句关于「法律规定」的话标明法域和版本（「中国《刑事诉讼法》（2018 年修正）第 123 条」「英格兰和威尔士」）；中外并列，不排名，不评价任何政治制度。
- 数字纪律：区分「模型输出（示意）」与「真实统计」，二者不并排当成同一种数据；不同来源的数字不拼成一条序列。
- 跨系列引用只用 BIBLE §7 的精确标题，带完整前缀和链接：`<a href="../../psychology/lessons/05_memory.html">《心理学》第 05 课《记忆：不是录像，是每次重新建构的故事》</a>`。本系列内引用写 `第 NN 课《h1》` 或 `第 NN 课`（NN 是文件号 00–19）。**不要链接**生物、物理、宗教、computational_mind_next、ml_math（并行在建）；想链的写进最终回复。别重讲姊妹课已讲透的内容（BIBLE §6）。
- 体量 22–45 KB。每个 `<div class="callout…">` 以 `</div>` 收尾。

## 3. Widget（本课最重要的部分）

- 严格按 BIBLE §4 与你这一课 §5 的规格：一个 `.widget`、一个 `<canvas id="wNN-canvas" class="dist-canvas">`、3–5 个 KPI、所有 id 带 `wNN-`、vanilla JS IIFE、`var`、不用 Math.random / Date、DPR 自适应、<560px 竖排、颜色按 BIBLE §4。**必须真的在计算**。每个控件都有可见作用；2–4 个预设按钮（点击高亮，拖滑块取消高亮）。
- **先在 node 里用 `tools/crim_qa/proto/wNN.js` 原型验证模型**，并对照 `tools/crim_qa/proto/spec_check.js` 里你这一课的 W 块重新推导。BIBLE 写的「已核」数字是 spec_check 的输出；你改了模型，在最终回复里说明改了什么、为什么。
- 画布文字不旋转；320 px 宽时所有文字在画布内。
- 用 `node tools/cooking_qa/kpi.js FILE click:wNN-p0 set:wNN-x=V` 检查 KPI 永不出现 NaN/undefined/Infinity，且正文引用的每个 widget 数字等于 kpi.js 在对应预设下读出的数；用 `node tools/cooking_qa/layout.js FILE 320 …` 和 `… 700 …` 在每个预设后查越界。

## 4. 自检（交付前必须全部通过）

```
node tools/crim_qa/verify.js all_lessons/criminal_psychology_next/lessons/NN_slug.html     # errors=0（「planned but not written yet」这类 warn 属正常）
python3 tools/crim_qa/build_grades.py --check
```
额外自查：标签配平；没有游离 `</p>`；常见误解 4–6 条；恰好 1 个 `.widget`、1 个 `<canvas>`；先读、出处小注、模型的边界、自测都在；每个点名研究都有正确徽章；每个事实能在 FACTS 指到出处且强度不超过「建议教学措辞」；widget 数字 = kpi.js 读数；没有 他/她；没有操作性细节。

## 5. 最终回复（一小段）

文件路径与大小；verify 结果（errors / warnings）；对规格模型的修改及原因；用到的 FACTS 节与徽章 key；你不放心、希望审稿人重点核对的地方（`[~]` 措辞强度、法条号、徽章是否管得住那句话）；想加但按规则没加的跨系列链接。
