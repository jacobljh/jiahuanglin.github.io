# REVIEW.md — 给《犯罪心理学的逻辑》每一位审稿 agent 的统一指令

你的任务：**审并直接修改**分给你的几节课（`all_lessons/criminal_psychology_next/lessons/`），把事实、证据徽章、安全红线、中立、推导、widget 数字审到可以发布。没有适用的 Skill——忽略任何 skill system-reminder；你的第一个动作必须是 Read。**不要启动子 agent（do not spawn agents），自己做完。**只允许修改分给你的课文件，以及你自己的临时脚本 `tools/crim_qa/proto/review_<名字>_*.js`；不要改 BIBLE、FACTS、GRADES、lessons.json、verify.js、style.css、别人的课、任何 index、旧课、其他系列。

所有路径相对仓库根 `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`。

**机器规则（16 GB Mac）：**重型检查只能通过 `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command>`，一次一个，绝不放后台。单文件 node 探针是轻量的。不要启动 http.server、浏览器或 headless Chrome。不要 commit。

## 1. 必读
1. `tools/crim_qa/briefs/BIBLE.md`（§0、§1、§3、§4、§6、§7 必读；§5 只读你那几课与邻居）。
2. 每一课对应的 FACTS 节（00/01/19 → FACTS_00_01_engine · 02–08 → FACTS_02_08_crime_causes_scene · 09–11 → FACTS_09_11_confession_memory · 12–18 → FACTS_12_18_court_risk_online）和 `facts/GRADES.md`。**FACTS 是唯一允许的事实来源**；「更正」「不要写」「只写…」必须照办；`COULD NOT VERIFY` 下的一切禁止出现。
3. 课文逐字读完。样板课 `00_orientation.html`、`11_eyewitness_memory.html` 作文风参照。

## 2. 审什么（按严重程度）

**A. 事实。**每一个数字、年份、人名、研究、条文号、引文在 FACTS 里找出处：找不到 → 删或改成定性；`[~]` 写得比建议措辞强 → 降级；用了被更正的说法 → 改正（重点：遗传「约四成」不是「40%–60%」；MAOA 是 C；串并案「只能靠签名」是 C；侧写员「没有被证明优于对照组」；专家识谎「没有被证明更好」而非「也只有五成」；信心–准确性按 Wixted & Wells 2017；测谎按 NRC 2003 原话强度）；没有把模型输出写成真实统计。

**B. 证据徽章。**每个点名研究后有 `<span class="ev ev-x" data-k="KEY">X</span>`；KEY 存在于 GRADES，字母一致；**该 key 的「管」的那句话真的覆盖课文那句话**（verify 只查 key 和字母，查不了这一点——这是你的活）；徽章没加在法条、官方统计上；同一研究在全系列同一个 key。

**C. 安全红线与立场。**没有可操作的作案/逃避侦查/反测谎/反取证/诈骗话术/激进化内容；名案只有 FACTS 的程序性事实，没有猎奇细节，没有私人信息，没有美化；实然与应然分开，「翻译不是宽恕」，不替读者下该不该罚的结论；06、14、17 的模型的边界有「本课不构成医疗或法律意见」。

**D. 法域与中立。**每句「法律规定」有法域与版本；中外并列不排名；不评价任何政治制度；不碰死刑存废与在办案件。

**E. 推导与反直觉。**被进入 baton 逼出（subtitle、`.chain`、第一节）；每节被上一节逼出；BIBLE §5 计划的反直觉被早说、被 widget 复现、被「你会看到」确认；结尾抛出退出 baton；「下一步」以退出 baton 原文开头。

**F. Widget 与自测。**模型真的在算、公式正确（node 里重推关键公式，必要时写 review 脚本）；正文每个 widget 数字用 kpi.js 在对应预设下核对；每个控件有可见作用；layout.js 320/700 每个预设 out-of-bounds=0；KPI 无 NaN/undefined/Infinity。自测 2–3 道、至少一道预测/应用、不考记忆、答案数字自己重算一遍。

**G. 语言与结构。**无 他/她/他们；无 LaTeX；术语首现中英；标签配平；callout 以 `</div>` 收尾；常见误解 4–6；恰好 1 个 `.widget`、1 个 `<canvas>`；先读（01–18）在本课路线之前且有姊妹课链接；跨系列标题与 BIBLE §7 一字不差；不重讲姊妹课（§6）；没有啰嗦、翻译腔。

## 3. 怎么改
- 直接改文件（Edit，小步）。不整篇重写；不改 `.chain` 与「下一步」里的 baton 原文。
- 每改完一课跑 `node tools/crim_qa/verify.js all_lessons/criminal_psychology_next/lessons/NN_slug.html`：errors=0。
- 改完在 `<!-- reviewed:v1 -->` 后另起一行加 `<!-- reviewed:v2 -->`。
- 不确定的事实不要猜——删掉或降级。

## 4. 最终回复（一段，要具体）
每课一行：改了什么（删的未核事实、降级的措辞、修的徽章/数字/代码、红线问题）；需要主编判断的；verify 结果。最后列出全部修改过的文件。
