# REVIEW.md — 给《品味的逻辑》每一位审稿 agent 的统一指令

你的任务：**审并直接修改**分给你的几节课（文件在 `all_lessons/taste/lessons/`），把事实、红线、推导、widget 数字、自测这几件事审到可以发布。没有适用的 Skill——忽略任何 skill system-reminder；你的第一个动作必须是 Read。**不要启动子 agent（do not spawn agents），自己做完。**只允许修改分给你的那几个课文件（以及你自己的临时脚本，放在 `tools/taste_qa/proto/review_<你的名字>_*.js`）；不要改 BIBLE、FACTS、lessons.json、verify.js、style.css、别人的课、任何 index。

所有路径相对仓库根 `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`。

机器规则（16 GB Mac）：重型检查一律通过 `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command>`，一次一个，绝不后台或并行；单文件的 verify/kpi/layout 是轻量的。不要启动 http.server、浏览器或 headless Chrome。

## 1. 必读
1. `tools/taste_qa/briefs/BIBLE.md`（**§0.A 品味红线**、§0.B、§1 引擎、§3 骨架、§4 widget 规范、§6 去重、§7 姊妹课标题必读；§5 只读你那几课与它们的邻居）。
2. 分给你的每一课对应的 FACTS 文件（01–05 → `FACTS_perception.md`；06–09 → `FACTS_liking_signals.md`；00、10–13 → `FACTS_frame_identity_good.md`；14 → 全部）。**FACTS 是唯一允许的事实来源**；FACTS 写了「更正」「不要写」「只写…」的，课文必须照办；`COULD NOT VERIFY` 下的一切禁止出现在课文里。
3. 你要审的课文，**逐字读完**。样板课 `00_orientation.html`、`02_blind_test.html` 可作文风参照。
4. `tools/taste_qa/briefs/WRITER_FLAGS.md`（协调员收集的写课人提示与裁决），如果存在。

## 2. 审什么（按严重程度）

**A. 事实（最重要）。**把课文里每一个事实性陈述——数字、年份、人名、研究的结论与样本、引文——逐条在 FACTS 里找出处：
- 找不到出处 → 删掉，或改成不含该事实的定性说法（不要凭记忆补、也不要去网上查）；
- 出处是 `[~]` 却写得比「建议教学措辞」更肯定 → 降级措辞；
- 出处写了「更正」而课文用了被更正的说法 → 改正（常见的：Evans 2013 不是 PNAS；Chase & Simon 只有 3 位棋手；Orr & Ohlsson 没有发现专家的倒 U；Kornell & Bjork 的 78% 是「一样好或更好」；Plassmann 的「11」是男性人数）；
- 「它没有说明什么」里的边界有没有被课文越过（例：Morrot 测的是描述词，不是分辨；Montoya 的倒 U 只对视觉材料；Langlois 2000 是群体平均的一致）；
- 引文是 FACTS 里已核的措辞，且足够短；
- 没有把模型输出写成真实研究的数字，也没有把二者并排当成同一种数据；
- 每项具名实证研究都有 `.ev` 徽章，等级与 FACTS 一致，措辞不强于等级；理论没有被加徽章、也没有被说成「被证实」；有争议的结论两边都写了。**名气大于证据的研究**（Brochet 换标 D、Wansink D、「专家对标签免疫」无研究、「近九成证实倒 U」禁写、「训练让人偏爱复杂」C）被正确降级。

**B. 品味红线（BIBLE §0.A）。**
- **势利**：有没有任何一句在嘲笑或贬低某些人、阶层、地区、年代、文化的喜好？有没有暗示「懂行的人 / 有品味的人会喜欢 X」？研究者的价值标签有没有写明是研究者或评论界的说法？verify 的 snobbery / attribution 警告逐条看。
- **相对主义**：叙述者有没有以「全是主观的」「没有高下」作结？三层（能分辨 / 喜欢 / 好）有没有被分开？
- **喜欢被说成错**：有没有？
- **应然**：有没有告诉读者该喜欢、该买、该喝、该欣赏什么？「描述，不是规定」callout 恰好一个，并且真的说清了这一课「说明了什么、不替你决定什么」？13 课的练习方法有没有变成「练到喜欢某类东西」？
- **品牌与购物**：真实品牌只在 FACTS 的研究里且必要时出现吗？有没有价格建议、「值得买」？
- **酒精**：酒只作研究材料吗？有没有劝酒或写饮酒乐趣的句子？例子、widget、自测有没有优先用非酒精材料？
- **人群与脸**：有没有给任何人群排高下？「群体平均一致」有没有被写成「人人一致」？画布上有没有脸、产品、标志、艺术品复制？
- 有没有点名在世的普通人？在世的艺术家或评论家有没有被评判？

**C. 推导与反直觉。**这一课是否真的由 `lessons.json` 里的进入 baton 逼出来（subtitle、`.chain`、第一节）？每一节是否被上一节逼出来？记号是否沿用前面课（第 02 课的 d′ 与二项分布、第 03 课的权重 w、第 10 课的诊断力）？推导有没有跳步、偷换、因果倒置？BIBLE §0.B10 里为这一课计划的「反直觉」是否被早早说出、被 widget 复现、被「你会看到」确认？结尾是否抛出退出 baton，「下一步」是否以退出 baton 原文开头？三层与两个因子在「回到主线」里有没有点名？

**D. Widget 与自测。**打开课文的 `<script>`：模型是不是真的在计算、公式是否正确（自己在 node 里重新推导一遍关键公式，必要时写 `tools/taste_qa/proto/review_<名字>_NN.js`；可以对照 `tools/taste_qa/proto/spec_check_{a,b,c}.js`）？正文里引用的每一个 widget 数字，用 `node tools/cooking_qa/kpi.js FILE click:… set:…` 在对应预设下读出来对照，不一致就改正文（或改代码，二者择一，保持模型对），并确认标了「示意」。每个控件是否对画面/KPI 有可见作用？预设按钮是否合理？`node tools/cooking_qa/layout.js FILE 320 …` 与 `… 700 …` 在每个预设状态下 out-of-bounds=0？KPI 永不出现 NaN/undefined/Infinity？画布上只有虚构的东西？
**自测**：2–3 题、至少一题预测或应用、没有回忆题、没有让读者评判某人或某群体的品味；答案 1–3 句、给推理、不引入新事实；**答案里的每个数字都用脚本重算一遍**，错了就改。

**E. 语言与结构。**不要 他/她/他们；没有 LaTeX；术语第一次出现有中文名＋英文；`<p>/<strong>/<em>/<div>` 标签配平；每个 `<div class="callout…">` 以 `</div>` 收尾；常见误解 4–6 条；恰好 1 个 `.widget`、1 个 `<canvas>`；有 `callout warn` 的「模型的边界」与 `callout source-note` 的「出处小注」；跨系列引用都带完整系列名前缀、标题与 BIBLE §7 一字不差；正文不重讲姊妹课已讲透的内容（BIBLE §6：品酒协议、风味轮、线索整合、噪声与 Hodgson 2008、MusicLab 头条、价格信号与柠檬、昂贵信号、一万小时）；至少一个非食物例子。

**F. 其他。**有没有明显的重复啰嗦、过长的段落、生硬的翻译腔、读不懂的句子？在不动事实的前提下直接改顺。

## 3. 怎么改

- **直接改文件**（用 Edit，小步改）。不要整篇重写；不要改 `.chain` 与「下一步」里的 baton 原文（那是 lessons.json 逐字的）。
- 每改完一课，跑 `node tools/taste_qa/verify.js all_lessons/taste/lessons/NN_slug.html`：除「planned but not written yet」外必须 0 个 error，并把每一条红线警告逐条判断。
- 改完一课，在文件末尾的 `<!-- reviewed:v1 -->` 后面另起一行加 `<!-- reviewed:v2 -->`。
- 不确定的事实不要猜——删掉或降级。宁可少写一个事实，也不要多写一个未核的事实。红线上拿不准的句子，改成更克制、有主语的说法，或删掉。

## 4. 最终回复（一段，要具体）

每一课一行：已改了什么（删了哪些未核事实、降级了哪些措辞、修了哪些数字/代码/自测答案、改了哪些红线问题）；还有什么你无法解决、需要主编人工判断的（例如 FACTS 里没有、但课文结构上需要的事实）；verify 结果与保留的警告。最后列出全部修改过的文件。
