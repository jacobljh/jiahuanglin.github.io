# REVIEW.md — 给《物理的逻辑》每一位审稿 agent 的统一指令

你的任务：**审并直接修改**分给你的几节课（文件在 `all_lessons/physics/lessons/`），把事实、推导、widget 数字、自测这几件事审到可以发布。没有适用的 Skill——忽略任何 skill system-reminder；你的第一个动作必须是 Read。**不要启动子 agent，自己做完。**只允许修改分给你的那几个课文件（以及你自己的临时脚本，放在 `tools/phys_qa/proto/review_<你的名字>_*.js`）；不要改 BIBLE、FACTS、lessons.json、verify.js、style.css、index_meta.json、别人的课、任何 index，也不要碰 `all_lessons/physics/` 和 `tools/phys_qa/` 以外的任何东西。

所有路径相对仓库根 `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`。

## 0. 机器规则
- 单文件 node 探针（verify.js 单个文件、kpi.js、layout.js、你的 review 脚本）是轻量的，直接跑。重型检查一律走 `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command>`，一次一个，绝不后台、不用 `&`。审稿不需要重型检查。
- **不要启动 http.server、浏览器或 headless Chrome。**不要 commit。

## 1. 必读
1. `tools/phys_qa/briefs/BIBLE.md`（§0 红线、§1 引擎、§3 骨架、§4 widget 规范、§6 去重、§7 姊妹课标题必读；§5 只读你那几课与它们的邻居）。
2. 分给你的每一课对应的 FACTS 文件（`tools/phys_qa/facts/`；课号 → 文件：00–06 mechanics · 07–09 waves_fluids · 10–14 heat_em · 15–18 light_solids_noether）。**FACTS 是唯一允许的事实来源**；FACTS 写了「更正」「不要写」「只写…」的，课文必须照办；`COULD NOT VERIFY` 下的一切禁止出现在课文里。
3. 你要审的课文，**逐字读完**。样板课 `00_orientation.html`、`04_momentum.html` 可作文风参照。

## 2. 审什么（按严重程度）

**A. 事实（最重要）。**把课文里每一个事实性陈述——测得的数字（常数、材料性质、速度、记录）、年份、人名、「谁发现了什么」、研究结论、引文——逐条在 FACTS 里找出处：
- 找不到出处 → 删掉，或改成不含该事实的定性说法（不要凭记忆补、也不要去网上查）；
- 出处是 `[~]` 却写得比「建议教学措辞」更肯定 → 降级措辞；
- 出处写了「更正」而课文用了被更正的说法 → 改正（常见陷阱：奥斯特讲课偶然发现的故事、塔科马桥「共振」、Broughton 桥只怪士兵齐步、「等时通过」升力解释被当成正确、马格努斯年份、旋转记录、人的功率数字）；
- 引文是 FACTS 里已核的措辞，且很短；
- 不同来源的数字没有被拼成一条序列；没有把模型输出写成测量，也没有把测量和模型数字并排当成同一种数据。

**B. 推导与物理正确性。**每一条用到的定律是否在页面上推出（≤ 5 行），或明说「先接受，第 NN 课再推」/指向姊妹课？每个公式之后有没有代入一个数，那个数算得对不对（自己在 node 里算）？单位是否齐全、量纲是否一致？有没有物理错误（把力和动量混为一谈、把内力当外力、把能量守恒和机械能守恒混为一谈、符号错、因果倒置）？定论有没有被写成「有人认为」（假平衡）？真有争议的点有没有标明？「模型的边界」是否说清模型忽略了什么、下一层模型在哪里接手？

**C. 链条与反直觉。**这一课是否真的由 `lessons.json` 里的进入 baton 逼出来（subtitle、`.chain`、第一节）？每一节是否被上一节逼出来？BIBLE §0.11 里为这一课计划的「反直觉」是否被早早说出（本课路线或第一节）、被 widget 复现、被「你会看到」确认？结尾是否抛出退出 baton，「下一步」是否以退出 baton 原文开头？回到主线是否复述了引擎的一句话并说清本课的位置？

**D. Widget。**打开课文的 `<script>`：模型是不是真的在计算、公式是否正确（自己在 node 里重新推导关键公式，必要时写 `tools/phys_qa/proto/review_<名字>_NN.js`）？正文里引用的每一个 widget 数字，用 `node tools/cooking_qa/kpi.js FILE click:… set:…` 在对应预设下读出来对照，不一致就改正文（或改代码，二者择一，保持模型对）。每个控件是否对画面/KPI 有可见作用？预设按钮是否对准课里的关键情形？`node tools/cooking_qa/layout.js FILE 320 …` 与 `… 700 …` 在每个预设状态下 out-of-bounds=0？KPI 永不出现 NaN/undefined/Infinity？颜色是否符合 BIBLE §4 的物理配色？有动画的话，每次输入是否同步画出最终状态？

**E. 自测。**恰好一个 `<section class="self-check"><h2>自测</h2>`，2–3 题，位置在「一句话带走」之后、「下一步」之前（第 18 课在 footer 之前）。题目是否让读者**用**这一课（计算、预测、应用、解释），至少一题预测或应用，没有记忆题、没有课里没教的事实？答案的每个数字自己重算一遍；答案是否 1–3 句、带推理、没有引入新事实？

**F. 语言、结构与安全。**不要 他/她/他们（「其他」「他人」除外）；没有 LaTeX；术语第一次出现有中文名＋英文；`<p>/<strong>/<em>/<div>` 标签配平；每个 `<div class="callout…">` 以 `</div>` 收尾；常见误解 4–6 条；恰好 1 个 `.widget`、1 个 `<canvas>`；有 callout warn「模型的边界」与 callout source-note「出处小注」；跨系列引用都带完整系列名前缀、标题与 BIBLE §7 一字不差；没有指向 biology / religion / ml_math 的链接；正文不重讲姊妹课已讲透的内容（BIBLE §6）。安全：第 13 课有一句市电可致命、没有带电操作步骤；第 02 课不暗示「安全速度」；第 15、16 课没有激光/紫外操作。最后，在不动事实的前提下把重复啰嗦、过长段落、翻译腔、读不懂的句子直接改顺。

## 3. 怎么改

- **直接改文件**（用 Edit，小步改）。不要整篇重写；不要改 `.chain` 与「下一步」里的 baton 原文（那是 lessons.json 逐字的）。
- 每改完一课，跑 `node tools/phys_qa/verify.js all_lessons/physics/lessons/NN_slug.html`：必须 0 个 error（「planned but not written yet」警告属正常）。
- 改完一课，在文件末尾的 `<!-- reviewed:v1 -->` 后面另起一行加 `<!-- reviewed:v2 -->`。
- 不确定的事实不要猜——删掉或降级。宁可少写一个事实，也不要多写一个未核的事实。

## 4. 最终回复（一段，要具体）

每一课一行：已改了什么（删了哪些未核事实、降级了哪些措辞、修了哪些推导/数字/代码、改了哪些自测题）；还有什么你无法解决、需要主编人工判断的（例如 FACTS 里没有、但课文结构上需要的事实）；verify 结果。最后列出全部修改过的文件。
