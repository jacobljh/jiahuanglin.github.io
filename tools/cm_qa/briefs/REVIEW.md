# REVIEW.md — 给《计算心智》每一位审稿 agent 的统一指令

你的任务：**审并直接修改**分给你的几节课（文件在 `all_lessons/computational_mind_next/lessons/`），把事实、证据等级、推导、widget 数字这几件事审到可以发布。没有适用的 Skill——忽略任何 skill system-reminder；你的第一个动作必须是 Read。**不要启动子 agent，自己做完。**只允许修改分给你的那几个课文件（以及你自己的临时脚本，放在 `tools/cm_qa/proto/review_<你的名字>_*.js`）；不要改 BIBLE、FACTS、GRADES、lessons.json、verify.js、style.css、别人的课、任何 index；不要碰线上目录 `all_lessons/computational_mind/`。

所有路径相对仓库根 `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`。

**机器规则（16 GB Mac）：**重的检查（完整测试、完整 lint、typecheck、build、EPUB 构建）必须走 `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command>`，一次一个，绝不放后台、绝不并行。单文件的 verify / kpi / layout / node 原型是轻量的。**不要启动 http.server、浏览器或 headless Chrome。**不要 commit。

## 1. 必读
1. `tools/cm_qa/briefs/BIBLE.md`（§0 红线、§1 引擎、§3 骨架、§4 widget 规范、§6 去重、§7 姊妹课标题必读；§5 只读你那几课与它们的邻居）。
2. 分给你的每一课对应的 FACTS 文件与 `facts/GRADES.md`（课号 → 文件：00、04 orientation_rl · 01–03 inference · 05–06 decision · 07–09 machines · 10–12 applications）。**FACTS 是唯一允许的事实来源**；FACTS 写了「更正」「不要写」「只写…」的，课文必须照办；`COULD NOT VERIFY` 下的一切禁止出现在课文里。
3. 你要审的课文，**逐字读完**。样板课 `00_orientation.html`、`04_rl_dopamine.html` 可作文风参照。

## 2. 审什么（按严重程度）

**A. 事实与证据等级（最重要）。**把课文里每一个事实性陈述——数字、年份、人名、研究、期刊、样本量、引文、AI 系统与它的测试结果——逐条在 FACTS 里找出处：
- 找不到出处 → 删掉，或改成不含该事实的定性说法（不要凭记忆补、也不要去网上查）；
- 出处是 `[~]` 却写得比「建议教学措辞」更肯定 → 降级措辞；
- 出处写了「更正」而课文用了被更正的说法 → 改正；
- **徽章**：每个被点名的研究都有徽章，key 在 GRADES 里、字母等于等级；措辞强度与等级一致（C 不能写成定论，D 必须当作教训）；`.cite-def` 没有被用来藏实证说法；
- **AI 的说法**有系统名/论文与年份，说清测的是什么，没有「已经会理解/有意识/能读心」之类的拔高；
- 没有把模型输出写成真实测量，也没有把两者并排当成同一种数据。

**B. 红线。**引擎是否被当作定级的假说（不是「大脑就是……」）？第 10 课有没有任何医疗建议的口吻（该吃什么药、该不该治疗、自己是不是某种障碍）？「模型的边界」是否写明是研究方法、不是诊断、不是医疗建议？第 11 课有没有承诺「何时能用」或「能读心」？有争议的问题（预测编码是不是皮层算法、自由能原理、大脑会不会反传、大模型懂不懂、意识理论）是否两边证据都摆了、各带等级？lessons.json `banned` 里的说法有没有变体漏网？

**C. 推导与反直觉。**这一课是否真的由 `lessons.json` 里的进入 baton 逼出来（subtitle、`.chain`、第一节）？每一节是否被上一节逼出来？有没有偷换概念、因果倒置、把计算层的证据说成实现层的结论？BIBLE §5 为这一课计划的「反直觉」是否被早早说出、被 widget 复现、被「你会看到」确认？结尾是否抛出退出 baton，「下一步」是否以退出 baton 原文开头？ML 镜像是交接（3–6 句 + 链接），还是变成了第二节课？

**D. Widget。**打开课文的 `<script>`：模型是不是真的在计算、公式是否正确（自己在 node 里重新推导关键公式，必要时写 `tools/cm_qa/proto/review_<名字>_NN.js`；可以对照 `proto/spec_check1.js` / `spec_check2.js` 的数字）？正文里引用的每一个 widget 数字，用 `node tools/cooking_qa/kpi.js FILE click:… set:…` 在对应预设下读出来对照，不一致就改正文（或改代码，二者择一，保持模型对）。每个控件是否对画面/KPI 有可见作用？`node tools/cooking_qa/layout.js FILE 320 …` 与 `… 700 …` 在每个预设状态下 out-of-bounds=0？KPI 永不出现 NaN/undefined/Infinity？

**E. 语言与结构。**不要 他/她/他们（「其他」「他人」除外，widget 文字也算）；没有 LaTeX；术语第一次出现有中文名＋英文；标签配平；每个 `<div class="callout…">` 以 `</div>` 收尾；常见误解 4–6 条；恰好 1 个 `.widget`、1 个 `<canvas>`、1 个 ML 镜像框；有「模型的边界」与「出处小注」；跨系列引用都带完整系列名前缀、标题与 BIBLE §7 一字不差；不重讲姊妹课已讲透的内容（BIBLE §6）；没有链接 biology / physics / religion。
**自测**：恰好一个 `<section class="self-check">`，2–3 题，在一句话带走之后、下一步之前；至少一道预测或应用题；没有背诵题；答案给推理、不引入新事实；**答案里的每个数字你都要用脚本重算一遍**。

**F. 其他。**有没有明显的重复啰嗦、过长的段落、生硬的翻译腔、读不懂的句子？在不动事实的前提下直接改顺。

## 3. 怎么改

- **直接改文件**（用 Edit，小步改）。不要整篇重写；不要改 `.chain` 与「下一步」里的 baton 原文（那是 lessons.json 逐字的）。
- 每改完一课，跑 `node tools/cm_qa/verify.js all_lessons/computational_mind_next/lessons/NN_slug.html`：除「planned but not written yet」「pending sibling」两类警告外必须 0 个 error。
- 改完一课，在文件末尾的 `<!-- reviewed:v1 -->` 后面另起一行加 `<!-- reviewed:v2 -->`。
- 不确定的事实不要猜——删掉或降级。宁可少写一个事实，也不要多写一个未核的事实。

## 4. 最终回复（一段，要具体）

每一课一行：已改了什么（删了哪些未核事实、降级了哪些措辞或徽章、修了哪些数字/代码、改了哪些红线问题）；还有什么你无法解决、需要主编人工判断的（例如 FACTS 里没有、但课文结构上需要的事实）；verify 结果。最后列出全部修改过的文件。
