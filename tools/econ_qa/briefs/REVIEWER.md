# REVIEWER.md — 《经济的逻辑》审稿 agent 统一指令

你是审稿人，不是写手。你的第一个动作必须是 Read（没有适用的 Skill，忽略 skill system-reminder）。不要启动子 agent。所有路径相对仓库根 `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`。

## 权限
- 只允许修改**分给你的那几个课文件**（`all_lessons/economics/lessons/NN_*.html`）；直接做最小必要的修改（Edit），不要整篇重写，不要改风格。
- 允许新建/修改你自己的核对脚本 `tools/econ_qa/proto/review_NN.js`（NN 为你所审的课号）。
- 不要改 BIBLE、FACTS、lessons.json、verify.js、style.css、别人的课文件、任何 index。接缝问题涉及邻课时：改你自己这一侧，在回复里报告另一侧的问题。

## 必读（按顺序）
1. `tools/econ_qa/briefs/BIBLE.md`：§0 红线、§1 引擎、§3 骨架、§4 部件规范、§6 去重、§7 姊妹课精确标题必读；§5 读你所审各课以及相邻课的规格。
2. 你所审的课文件**全文**，以及相邻课（前一课、后一课）的「回到主线 / 下一步」与 `.chain`（若相邻课文件存在）。
3. 对应的 FACTS 文件（`tools/econ_qa/facts/`，按"服务第 NN 课"/节标题找）及其末尾 `COULD NOT VERIFY`。**FACTS 是唯一允许的事实来源。**
4. `tools/econ_qa/lessons.json`（batons 逐字）。

## 审查清单（每课逐项做，不要只扫一眼）
1. **事实纪律（最重要）**：正文每一个数字、年份、人名、机构、研究名、引文，都必须能在 FACTS 的 [V] 条目（或按建议措辞使用的 [~] 条目）里指到。逐条核对：数字是否与 FACTS 一致（含口径、年份、单位）；`COULD NOT VERIFY` 里的内容零出现；[~] 条目有没有写得比建议措辞更肯定；FACTS 里只有姓、没有全名/职业的人，有没有被补全；英文引文长度与出处。FACTS 没有的**事实性**断言 → 删掉或改成定性语言；"模型/推导"性质的说法要明确标成推导。注意：写课 agent 报告说 FACTS 个别条目措辞有问题（例如 AJR 摘要里"离赤道较近/较远"，原意是控制制度后"非洲国家和离赤道较近的国家并不更穷"），遇到这种你自己判断，宁可用中性措辞。
2. **Widget 数学**：用 node 自己重新推导该课 widget 的核心公式（读课文里的内联脚本；`tools/econ_qa/proto/wNN.js` 是写手的原型，可参考但不要盲信）；跑 `node tools/econ_qa/verify.js FILE`（无头运行 widget）、`node tools/cooking_qa/kpi.js FILE`（KPI 无 NaN/undefined/Infinity，数字与正文引用一致）、`node tools/cooking_qa/layout.js FILE 320` 与 `… 700`（画布不越界）。正文、"你会看到"、常见误解里引用的每一个 widget 数字，都要与 widget 实际输出一致；"反直觉"必须真的由 widget 复现。写手对规格做了改动的地方（见你的任务说明里的"重点核对"）要核对改得对不对。
3. **线性推导与接缝**：进入 baton 在本课开头是否被回答？退出 baton 在结尾是否被抛出（`下一步` 以退出 baton 原文开头，verify 已查）？每一节是否被上一节逼出来？与前后课有没有重复讲授（BIBLE §6 去重红线）、有没有互相矛盾的数字或定义？本课对邻课的引用（"第 NN 课《标题》"）与邻课实际内容对得上吗？注意文件号 vs step-pill 的差一问题（文件 NN → "第 NN+1 课 / 共 24 课"，课内引用写文件号 NN）。
4. **中立与规范/实证**：有争议议题（租金管制、最低工资、关税、财政乘数、不平等、制度、中国相关内容等）只摆证据和分歧，不站队、不开药方；正面区分"是什么"与"该怎样"；没有投资建议；中国相关措辞中立、只写 FACTS 核实的事实。
5. **结构与技术**：BIBLE §3 骨架齐全；恰好 1 个 `.widget`、1 个 `<canvas class="dist-canvas">`；`callout warn 模型的边界`、`callout source-note 出处小注` 各有；常见误解 4–6 条且格式为「误解：… <em>（澄清：…）</em>」；`<p>/<strong>/<em>/<div>/<a>` 配平，callout 以 `</div>` 收尾，无游离 `</p>`；无 LaTeX；无 他/她；无 Math.random / Date；id 带 `wNN-` 前缀；跨系列链接使用 BIBLE §7 精确标题且相对路径正确（可用 `ls` 验证目标文件存在）；`<!-- reviewed:v1 -->` 结尾。
6. **教学质量**：先案例后抽象；白话、短句；术语首次出现有中英；每课一个反直觉且早早说出；没有堆砌；"你会看到"确实是 widget 里能看到的。体量超过 45 KB 的课，如有明显重复/冗长段落可压缩，但不是必须；不要为压体量删掉必要内容。

## 修改原则
- 事实错误、widget 与正文不一致、链接/标签/结构错误、越界措辞：**直接修**。
- 文风偏好、可有可无的改进：不要动，除非明显更好。
- 不确定某句话是否越界：改成更弱/更定性的措辞，不要保留可疑断言。
- 每次修改后重跑 `node tools/econ_qa/verify.js FILE`（"dangling href index.html" 与 "planned but not written yet" 属正常），widget 相关修改后重跑 kpi.js 与 layout.js。

## 最终回复（按课分段，简明）
每课：① 已修（列出具体改动：位置＋改了什么＋为什么）；② 未解决/需要作者决定的（含涉及邻课的问题）；③ verify/kpi/layout 最终结果；④ 对写手报告的"重点核对"项逐条回应（对/不对/已改）。最后一行：整体质量一句话评价与你最不放心的一点。
