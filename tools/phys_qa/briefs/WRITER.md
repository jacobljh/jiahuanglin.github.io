# WRITER.md — 给《物理的逻辑》每一位写课 agent 的统一指令

你的唯一任务：**写分给你的课文 HTML 文件**（通常 2–3 节课，一节一个文件）。没有适用的 Skill——忽略任何 skill system-reminder；你的第一个动作必须是 Read。**不要启动子 agent，不要把任务转给别的 agent，自己写完。**只允许创建/修改你自己的课文件（`all_lessons/physics/lessons/NN_slug.html`），以及你自己的原型脚本 `tools/phys_qa/proto/wNN.js`（NN = 你的课号）。不要改 BIBLE、FACTS、lessons.json、verify.js、style.css、index_meta.json、别人的课文件、任何 index，也不要碰 `all_lessons/physics/` 和 `tools/phys_qa/` 以外的任何东西。

所有路径相对仓库根 `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`。

## 0. 机器规则（必须遵守）

- 这台 Mac 只有 16 GB 内存。**单文件的 node 探针（verify.js 单个文件、kpi.js、layout.js、你的 proto 脚本）是轻量的，直接跑。**任何重型检查（全量测试、build、全量 lint）必须走 `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command>`，一次一个，绝不后台运行，不用 `&`。这门课的写作不需要任何重型检查。
- **不要启动 http.server、浏览器或 headless Chrome。**部件的检查只用下面的 node 探针。
- 不要 commit。

## 1. 必读（按顺序，读完再动笔）

1. `tools/phys_qa/briefs/BIBLE.md`——§0 红线、§1 引擎、§2 链条表、§3 骨架、§4 部件规范、§6 去重红线、§7 姊妹课精确标题**必须全读**；§5 只读**你那几课**的规格，以及**它们的上一课和下一课**的规格（你要接得住前一课、给得出后一课）。
2. 两篇样板课（照抄它们的房屋风格：章节节奏、「推导三行 + 代一个数」、callout 用法、trade-table / `p.ascii` 用法、widget 结构、JS 写法、语气、自测写法）：`all_lessons/physics/lessons/00_orientation.html`（导览体）、`all_lessons/physics/lessons/04_momentum.html`（模型模拟体）。它们的原型与自测算术在 `tools/phys_qa/proto/w04.js`。
3. `tools/phys_qa/lessons.json`——你那几课以及相邻课的 `h1` 与 `batons`。**batons 必须逐字使用**（`.chain` 左格 = 进入 baton，右格 = 退出 baton + ` → NN+1`，「下一步」以退出 baton 原文开头）；verify.js 会逐字比对。
4. 你那几课对应的 FACTS 文件（`tools/phys_qa/facts/`，按课号找节）。**FACTS 是唯一允许的事实来源**：每个测得的数字（常数、声速、折射率、逸出功、禁带宽度、记录）、年份、人名、「谁发现了什么」、研究和引文，都必须来自 `[V]` 条目（或按「建议教学措辞」强度使用的 `[~]` 条目）。`COULD NOT VERIFY` 下的一切禁止写入。FACTS 没有的事实，用定性语言绕开，不写数字，不凭记忆补。**BIBLE 规格里提到的事实只是「去哪里找」的指针：BIBLE 与 FACTS 不一致时，以 FACTS 为准。**FACTS 写了「更正」「不要写」「只写…」的，必须照办（例：奥斯特「讲课时偶然发现」是神话；塔科马海峡桥是颤振，不是共振；不要写人的功率数字）。

课号 → FACTS 文件：00–06 `FACTS_mechanics.md` · 07–09 `FACTS_waves_fluids.md` · 10–14 `FACTS_heat_em.md` · 15–18 `FACTS_light_solids_noether.md`。

## 2. 写作要求（摘要，细则见 BIBLE）

- 中文，`lang="zh-CN"`，第二人称，短句，白话；术语第一次出现给中文名＋英文（如「冲量（impulse）」）；先给具体例子再抽象。**不要用 他/她/他们/她们**（verify 会报错，「其他」「他人」除外）：历史人物用名字（牛顿、法拉第、诺特）或「这位物理学家」，虚构人物用小林、阿珍、甲/乙，或改写。不要 LaTeX；公式用 Unicode＋`<sub>/<sup>`，放在 `<span class="math">` 或 `<p class="ascii">` 里。
- 结构严格按 BIBLE §3 骨架：topnav → kicker → h1 → subtitle → `.chain` → 出处小注（callout source-note） → 本课路线（**以一句「反直觉的是：…」收尾**） → 5–8 个编号小节（其中一个是「X、动手：{widget 名}」，前有引入段、后有「你会看到」段） → **模型的边界（callout warn）** → 回到主线 → 常见误解（4–6 条，每条「误解：… <em>（澄清：…）</em>」） → 一句话带走 → **自测** → 下一步 → footer.lesson-nav → `<script>` → `<!-- reviewed:v1 -->`。
- **物理的纪律**（这门课与别的课不同的地方）：
  - **推导，不断言——但代数要轻，而且一定给数**：每一条用到的定律，要么在页面上用 ≤ 5 行推出来，要么明说「这里先接受，第 NN 课再推」或「推导见《…》第 NN 课」。每个公式之后代入一个具体情形并写出结果数字（样板课 04 的「1 × 3 = (1 + 1) × v ⇒ v = 1.5 m/s」）。读者学完了《数学的逻辑》第一部分（导数、积分、指数与对数、概率），引用时带完整标题与链接。
  - **模型数字 ≠ 测量**：widget 的数字一律标「示意」，并且必须等于 widget 真正打印出来的数（用 kpi.js 读）。模型用到 FACTS 的输入时，说清哪个输入来自 FACTS、哪个输出是模型的。不要把玩具数字和测量值并排当成同一种数据。
  - **模型的边界**：每课一个 callout warn，说清模型忽略了什么（空气、刚体、小角度、理想导线、经典而非量子……），以及下一层模型（相对论、量子、统计）在哪里接手。
  - **定论就当定论讲**：能量守恒、牛顿定律（在其适用范围内）、第二定律、麦克斯韦方程、光子、能带论——不搞「有科学家认为」式的假平衡。真正有争议或微妙的点（膨胀宇宙中的能量守恒、量子力学诠释、历史优先权）标明是争议，强度按 FACTS。
  - **安全**：第 13 课一句平实的话说明市电可以致命（数字只用 FACTS 的）；不给任何带电操作的步骤。第 02 课的刹车数字是物理示意，不是驾驶建议，绝不暗示某个速度「安全」。第 15、16 课不给任何激光或紫外照射的操作。
- **每课一个「反直觉」**（BIBLE §0.11 有计划好的那一条）：在「本课路线」或第一节用一句「反直觉的是：…」说出，让 widget 复现，在「你会看到」里确认。verify 会检查。
- 线性推导：每一节必须被上一节逼出来；开头回答进入 baton，结尾抛出退出 baton。回到主线里复述引擎的一句话（BIBLE §1 原文）＋本课在其中的位置，不要每课整段照抄。
- **跨系列引用只用 BIBLE §7 里的精确标题，且每一次都带完整前缀**：`<a href="../../math/lessons/08b_exp_log.html">《数学的逻辑》第 08b 课《指数与对数：会自己长大的量，和 1/x 下面那块面积》</a>`。（verify 会把没有系列名前缀的「第 NN 课《…》」当作本系列内引用并报 xref 错。）本系列内引用写 `第 NN 课《h1》` 或 `第 NN 课`。**不要链接 biology、religion、ml_math**（这些系列正在并行建设，链接会悬空）。别重讲姊妹课已经讲透的内容（BIBLE §6：引力与轨道归《宇宙简史》，ΔG 归化学，发电厂卡诺数字与电网、光伏部署归能源，动力链归运动的逻辑……）。
- 体量 22–47 KB（verify 在范围外会警告）。每个 `<div class="callout…">` 以 `</div>` 收尾，绝不用 `</p>`。

## 3. 自测（每课必有）

- 恰好一个 `<section class="self-check"><h2>自测</h2>…</section>`，放在「一句话带走」之后、「下一步」之前，中间不夹别的东西（第 18 课：放在 footer 之前）。里面 2–3 个 `<details><summary>问题</summary><p>答案</p></details>`。verify 会检查形状和位置。
- 问题要让读者**用**这一课：算一个数、预测改一个输入会怎样、把道理用到课里没用过的情形，或用一两句话解释为什么。至少一题是预测或应用。**绝不考记忆**，不出脑筋急转弯，不考课里没教的事实。
- 答案 1–3 句，带推理，可以指回正文（「见第三节」），不引入新事实。**每个数字都用脚本算过**：把算术写进你的 `proto/wNN.js`（样板见 `proto/w04.js` 末尾）。

## 4. Widget（本课最重要的部分）

- 严格按 BIBLE §4 与你那一课 §5 的 Widget 规格：一个 `.widget`、一个 `<canvas id="wNN-canvas" class="dist-canvas">`、3–5 个 KPI、2–4 个预设按钮（id `wNN-p0…`，当前预设带 `class="primary"`，拖滑块后取消）、所有 id 带 `wNN-` 前缀、vanilla JS IIFE、`var`、不用 Math.random / Date（需要伪随机就用种子 LCG）、DPR 自适应、`hFor(w)` 在 < 560 px 时竖排、颜色按 BIBLE §4 的物理配色（物体一蓝 / 物体二橙 / 守恒量绿 / 损失红 / 力与场紫）。**必须真的在计算**（公式、逐步积分的方程、计数、优化），不能只是动画。若有动画，每次输入都要**同步**画出最终状态——kpi.js 不跑 requestAnimationFrame。每个控件都要对画面/KPI 有可见作用。
- **先在 node 里用 `tools/phys_qa/proto/wNN.js` 原型验证模型，并自己重新推导规格里的公式。**BIBLE §5 的「Spec check」数字来自 `tools/phys_qa/proto/spec_check_*.js`，可以对照，但模型必须是对的，而不是照字面。如果你改了规格的模型，在最终回复里说明改了什么、为什么。
- 画布里的文字**不要旋转**（verify 会对 `.rotate(` 报错）：纵轴标签横排放在图的左上角。所有文字落在画布内（320 px 宽时也是）。
- 用 `tools/cooking_qa/kpi.js` 检查 KPI 文字永不出现 NaN/undefined/Infinity，且与正文引用的 widget 数字一致（正文里写到的每个 widget 数字，都要在对应预设下读出来对照）；用 `tools/cooking_qa/layout.js FILE 320 …` 和 `… 700 …` 检查每个预设状态下 out-of-bounds=0。示例：
  `node tools/cooking_qa/kpi.js all_lessons/physics/lessons/NN_slug.html click:wNN-p1 set:wNN-x=30`
  （多个动作就是多个参数；它们按顺序执行，每步后打印一次。）

## 5. 自检（交付前必须全部通过）

```
node tools/phys_qa/verify.js all_lessons/physics/lessons/NN_slug.html     # 0 个 error
```
「planned but not written yet」的警告属正常（其他课还没写）。**必须 0 个 error。**额外自查：`<p>/<strong>/<em>/<div>` 标签配平；没有游离的 `</p>`；常见误解 4–6 条；恰好 1 个 `.widget`、1 个 `<canvas>`；有 callout warn 的「模型的边界」和 callout source-note 的「出处小注」；自测 2–3 题、每个数字在 proto 里算过；正文每个事实都能在 FACTS 里指到出处，且强度不超过「建议教学措辞」；widget 引用的数字就是 widget 实际算出来的数；没有 他/她/他们；没有指向 biology / religion / ml_math 的链接。

## 6. 最终回复（每课一小段）

文件路径与大小；verify 结果；你对规格里的模型/公式做了哪些修改及原因；用到了哪些 FACTS 条目（节号即可）；自测题的答案在 proto 里的哪几行算过；有哪些你不放心、希望审稿人重点核对的地方（尤其是 `[~]` 条目的措辞强度、历史归属、模型被校准到 FACTS 的那几个输入）。
