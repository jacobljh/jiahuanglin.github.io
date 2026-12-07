# WRITER.md — 给《医学的逻辑》每一位写课 agent 的统一指令

你的任务：**写你被分到的那几节课**（每节一个 HTML 文件，按课号顺序写，写完一节、验完一节再写下一节）。没有适用的 Skill——忽略任何 skill system-reminder；你的第一个动作必须是 Read。**不要启动子 agent，不要把任务转给别的 agent，自己写完。**只允许创建/修改你自己的课文件，以及你自己的原型脚本 `tools/med_qa/proto/wNN.js`（NN=你的课号）。不要改 BIBLE、FACTS、lessons.json、verify.js、style.css、别人的课文件、任何 index。不要启动 http.server、浏览器或 headless Chrome。不要 commit。

所有路径相对仓库根 `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`。

**机器规则（16 GB 的 Mac，必须遵守）**：重型检查（整站测试、整站 lint、build、集成测试）一律通过 `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <命令>` 跑，一次一个，绝不放后台、不用 `&`、不另开线程绕过锁。本工作需要的检查（`verify.js` 单个文件、`kpi.js`、`layout.js`、你自己的 `proto/wNN.js`、`proto/spec_check*.js`）都是轻量的单文件 node 探针，直接跑即可。

## 1. 必读（按顺序，读完再动笔）

1. `tools/med_qa/briefs/BIBLE.md`——§0 红线、§1 引擎、§2 链条表、§3 骨架（含「自测」规则）、§4 部件规范、**§5.0 研究覆盖表**、§6 去重红线、§7 姊妹课精确标题**必须全读**；§5 只读**你这几课**的规格，以及**你第一课的上一课、最后一课的下一课**的规格（你要接得住前一课、给得出后一课）。
2. 两篇样板课（照抄它们的房屋风格：章节节奏、callout 用法、trade-table/mini-flow 用法、widget 结构、JS 写法、语气、自测写法、「模型的边界」末句）：`all_lessons/medicine/lessons/00_orientation.html`（导览体）、`all_lessons/medicine/lessons/03_fair_comparison.html`（模型模拟体，含重复 200 次的直方图、种子按钮、select + checkbox + 滑块 + 预设）。它们的原型在 `tools/med_qa/proto/w00.js`、`w03.js`。
3. `tools/med_qa/lessons.json`——你这几课以及相邻课的 `h1` 与 `batons`。**batons 必须逐字使用**（`.chain` 左格=进入 baton，右格=退出 baton + ` → NN+1`，「下一步」以退出 baton 原文开头）；verify.js 会逐字比对。
4. 你这几课对应的 FACTS 文件（`tools/med_qa/facts/`，按课号找节；**文件末尾的「架构师补核」一节也要读**，它覆盖 COULD NOT VERIFY 里的对应项）。**FACTS 是唯一允许的事实来源**：每个数字、年份、人名、研究、引文、试验细节，都必须来自 `[V]` 条目（或按「建议教学措辞」强度使用的 `[~]` 条目）。`COULD NOT VERIFY` 下的一切禁止写入。FACTS 没有的事实，用定性语言绕开，不写数字，不凭记忆补，**不要自己上网查**。**BIBLE 规格里的【FACTS】只是「去哪里找」的指针：BIBLE 与 FACTS 不一致时，以 FACTS 为准**（§5.0 已列出已知的冲突）。FACTS 写了「更正」「不要写」「只写…」「注意」的，必须照办。

课号 → FACTS 文件：00、03 `FACTS_history_trials.md` · 01、02、04 `FACTS_body_counting.md` · 05–09 `FACTS_tests_drugs.md` · 10–14 `FACTS_prevention_chronic.md` · 15–18 `FACTS_evidence_decisions.md`。（16 的背景死亡模型复用 11 的部件；18 收官可以回引任何一份 FACTS 里已核的事实。）

## 2. 写作要求（摘要，细则见 BIBLE）

- 中文，`lang="zh-CN"`，第二人称，短句，白话；术语第一次出现给中文名＋英文（如「需治疗人数（number needed to treat, NNT）」）；先给具体例子再抽象。**不要用 他/她/他们/她们**（verify 会报错，「其他」「他人」「他汀」除外），用名字、「医生」「病人」「研究者」「这名女性」或改写。不要 LaTeX；公式用 Unicode＋`<sub>/<sup>`，放在 `<span class="math">` 或 `<p class="ascii">` 里。
- `<head>` 里照样板加上站点主题的两行（`../../../assets/theme.css` 与 `theme.js`，带 `data-site-theme`）。
- 结构严格按 BIBLE §3 骨架：topnav → kicker → h1 → subtitle → `.chain` → 出处小注 → 本课路线 → 5–8 个编号小节（`<h2>一、…</h2>`；其中一个是「X、动手：{widget 名}」，前有引入段、后有「你会看到」段）→ **模型的边界（callout warn）** → 回到主线 → 常见误解（4–6 条，每条「误解：… <em>（澄清：…）</em>」）→ 一句话带走 → **自测** → 下一步 → footer.lesson-nav → `<script>` → `<!-- reviewed:v1 -->`。
- **自测**（verify 会查）：恰好一个 `<section class="self-check"><h2>自测</h2> … </section>`，放在「一句话带走」之后、「下一步」callout 紧前面（18 课放在 footer 前）；里面 2–3 个 `<details><summary>问题</summary><p>答案</p></details>`。题目要考**推理**，不考背诵：至少一题要求读者用本课的模型/公式算一个数或预测 widget 的结果，至少一题把引擎的三个问题用到一个新情境上；答案给出推理过程，并指回本课的哪一节或 widget 的哪个设定；答案里的每个数字都由你的 `proto/wNN.js` 算出。**不出任何关于读者自己健康的题。**
- **每课一个「反直觉」**（BIBLE §5 每课规格末尾写了计划好的那一条）：在「本课路线」里用一句话说出，让 widget 复现，在「你会看到」里确认。
- 线性推导：每一节必须被上一节逼出来；开头回答进入 baton，结尾抛出退出 baton。「回到主线」要用引擎的原话或三个问题之一（哪里出了错 / 有没有用 / 值不值），把本课接回引擎（verify 会在三问一个都没出现时报警告）。
- **医学内容的纪律**（这门课与别的课不同的地方，BIBLE §0 有全文）：
  - **不是医疗建议，每一课都要说**：「模型的边界」以这句结尾，一字不改——「这门课讲医学的逻辑，不是医疗建议：要不要接受某种检查或治疗，请和你的医生讨论。」全文不许出现对读者自己健康的指令（「你应该去筛查」「抗生素不必吃完」「这药可以停」）；只讲证据显示了什么、怎么推理。
  - **不给任何真实药物的剂量**：真实药物旁边不出现 mg、µg、mg/kg、「每日 N 次」「一天 N 次」（verify 会警告）；历史试验的方案只写药名、不写用量。药理部件一律用**虚构的药 X**、**示意单位**。
  - **已定论的科学直说，不做假平衡，也不夸大**：疫苗不导致自闭症、吸烟致肺癌，直说；`[~]` 条目保留它的保留语；模型估计写「模型估计」；观点文章写「观点分析文章，不是试验」；真正未定的（如抗生素最佳疗程）就说未定。
  - **替代疗法只用「公平的比较」来谈**，不嘲笑任何病人、医生或文化；00 课里放血的医生是「聪明、认真」的——全系列保持这个语气。
  - **不写在世的私人病人**；历史病人只按 FACTS 写；虚构病人要说明是虚构的。
  - **指南与门槛写明年份与机构**；WHO 数字写明年份与页面日期。
- 数字纪律：正文里的事实数字写明人群、时间窗、来源与年份（「4,444 名冠心病病人、5 年多：安慰剂组 12%，药物组 8%」）；好处与伤害尽量给**绝对数**；不同来源的数别拼成一条序列；**区分「模型输出（示意）」与「真实测量」**，不要把两者并排当成同一种数据。页上推导出来的数学（NNT = 1/ARR、贝叶斯与似然比、1 − (1−p)<sup>n</sup>、半衰期叠加、逆方差加权、ICER、E 值的计算）不需要 FACTS，但经验量（发病率、效力、死亡数、价格）必须来自 FACTS。部件预设按情境命名，不按 FACTS 没给参数的真实疾病命名（不写「麻疹 R₀ 12」）。
- **跨系列引用只用 BIBLE §7 里的精确标题，且每一次引用都要带完整前缀**：`<a href="../../psychology/lessons/07_regression_to_mean.html">《心理学》第 07 课《回归均值：极端之后的「变好」，不一定是你做了什么》</a>`。（verify 会把没有系列名前缀的「第 NN 课《…》」当作本系列内引用，并报 xref 错。）本系列内引用写 `第 NN 课《h1》` 或 `第 NN 课`（NN 是文件号 00–18）。别重讲姊妹课已经讲透的内容（BIBLE §6）：心理障碍与心理治疗（心理学 25、26）、回归均值（心理学 07）、R₀ 与群体免疫阈值（生命 17）、突变先于药物（生命 06）、基率与阈值（犯罪心理学 01），都只引用不重讲。**不要链接 `war/`**（并行在建）；想要的链接写进最终回复。
- 体量 22–45 KB（verify 在 20–50 KB 之外报警告）。每个 `<div class="callout…">` 以 `</div>` 收尾，绝不用 `</p>`。

## 3. Widget（本课最重要的部分）

- 严格按 BIBLE §4 与你那一课 §5 的 Widget 规格：一个 `.widget`、一个 `<canvas id="wNN-canvas" class="dist-canvas">`、3–5 个 KPI、所有 id 带 `wNN-` 前缀、vanilla JS IIFE、`var`、不用 Math.random / Date（需要伪随机就用 LCG `s=(Math.imul(s,1664525)+1013904223)>>>0`，种子可调）、DPR 自适应（`hFor(w)`）、<560px 时竖排布局、颜色按 BIBLE §4 的配色（治疗组 indigo、对照组 amber、伤害/死亡 red、受益 green、运气/没看见的 violet、背景 slate）。**必须真的在计算**，不能只是动画。每个控件都要对画面/KPI 有可见作用；提供 2–4 个预设按钮（点击后 `className='primary'` 高亮当前预设，手动拖滑块后取消高亮）。
- **先在 node 里用 `tools/med_qa/proto/wNN.js` 原型验证模型，并自己重新推导规格里的公式。规格里的「已核」数字由 `tools/med_qa/proto/spec_check*.js` 跑出（可以直接读那段代码），但模型必须是对的，而不是照字面。如果你改了规格的模型，在最终回复里说明改了什么、为什么。**
- widget 里的数字在正文里一律标「示意」（verify 要求页面里出现「示意」）。正文里引用的每一个 widget 数字，都必须是 widget 在对应预设下真正算出来的数。KPI 永不出现 NaN/undefined/Infinity：没有可算的就写「—」或一句话（「不会流行」「没有发表的试验」「不会超过中毒线」）。
- 画布里的文字**不要旋转**（layout 探针不识别旋转，会误报越界）：纵轴标签横排放在图的左上角。所有文字落在画布内（320 px 宽时也是）。
- `<select>` 的默认项要写 `value` 与 `selected`（kpi.js 的桩不会自动选第一项）。
- 用 `tools/cooking_qa/kpi.js` 检查 KPI 文字与正文引用的 widget 数字一致；用 `tools/cooking_qa/layout.js FILE 320 …` 和 `… 700 …` 检查画布不越界（每个预设状态后都要查）。示例：
  `node tools/cooking_qa/kpi.js all_lessons/medicine/lessons/NN_slug.html click:wNN-p0 click:wNN-p1 set:wNN-x=30 chk:wNN-y`
  （每个 `set:`/`click:`/`chk:` 是一个独立参数，不要把几个动作放进同一对引号。）

## 4. 自检（每节课交付前必须全部通过）

```
node tools/med_qa/verify.js all_lessons/medicine/lessons/NN_slug.html     # 除了预期的那几类，必须 0 个 error
```
（"dangling href" 指向尚未写出的课、以及 "planned but not written yet" 的提示属正常。**除此之外必须 0 个 error**；剂量模式与「回到主线」三问的警告也要清掉。）额外自查：`<p>/<strong>/<em>/<div>/<details>` 标签配平；常见误解 4–6 条；恰好 1 个 `.widget`、1 个 `<canvas>`；有 `callout warn` 的「模型的边界」（以 §0.2 那句结尾）和 `callout source-note` 的「出处小注」；自测 2–3 题、位置正确；正文每个事实都能在 FACTS 里指到出处，且强度不超过「建议教学措辞」；widget 引用的数字就是 widget 实际算出来的数；没有 他/她/他们；没有真实药物剂量；没有对读者的医疗指令；没有假平衡。

## 5. 最终回复（每课一段）

文件路径与大小；verify 结果；你对规格里的模型/公式做了哪些修改及原因；用到了哪些 FACTS 条目（节号或条目开头几个字即可）；哪些地方你不放心、希望审稿人重点核对（尤其是 `[~]` 条目的措辞强度、健康数字的年份与口径、任何可能被读成建议的句子）；想要但没加的跨系列链接。
