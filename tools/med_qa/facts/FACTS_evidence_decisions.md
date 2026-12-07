# FACTS_evidence_decisions.md — 《医学的逻辑》课 15–18 事实底稿

研究日期：2026-12-07
**写课人只可使用本文件内容。**本文件之外的数字、人名、年份一律不得写入课文。

标记说明：
- `[V]` = 研究员打开了页面，并在页面里看到了该数字/措辞。
- `[~]` = 只有检索摘要/二手来源、来源之间有分歧、或只核到一部分；条目里写明分歧与建议措辞。
- 文末 `## COULD NOT VERIFY`：没核到的预设项，**一律禁止写入课文**。
- 「更正：…」= 主编预设与来源不符之处。

不是医疗建议；不收录真实药物给药剂量（历史试验方案若出现，仅作史实，课文不写剂量）。

Europe PMC 摘要查询的通用 URL 形式：`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:<PMID>&resultType=core&format=json`（下文写作「Europe PMC 摘要，PMID xxx」）。

## 课 15 · 证据的机器：把几百项研究加起来，以及没被看见的那些

- [V] Lau, Antman, Jimenez-Silva, Kupelnick, Mosteller & Chalmers 1992, "Cumulative meta-analysis of therapeutic trials for myocardial infarction", *N Engl J Med* 327(4):248–254（PMID 1614465）。静脉链激酶治疗急性心梗：1959–1988 年共 33 项试验；**到 1973 年，8 项试验、2,432 名病人的累积荟萃分析已达统计学显著**；此后 25 项试验又纳入 34,542 名病人（至 1988 年）；合并 OR 0.74（95% CI 0.59–0.92）。其中大型试验 GISSI（1986，11,712 人）与 ISIS-2（1988，17,187 人）。该文共分析 15 种疗法/预防措施，并与同期教科书和综述的推荐作比较。 — Europe PMC 摘要，PMID 1614465, https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:1614465&resultType=core&format=json
  - [~] 「教科书多年后才推荐」：摘要概述未给具体年数。课文可写「此后十几年里，又有三万多名病人被随机分组——其中一半拿到了安慰剂」（34,542 人这一数字已核；「一半」是随机对照的一般设计，算作合理推论），不要写「教科书晚了 N 年」。
  - 建议教学措辞：「早在 1973 年，把已有 8 项试验加起来就能看出链激酶有效。」
- [V] ISIS-2 Collaborative Group 1988, "Randomised trial of intravenous streptokinase, oral aspirin, both, or neither among 17,187 cases of suspected acute myocardial infarction: ISIS-2", *Lancet* 2(8607):349–360（PMID 2899772）。417 家医院、17,187 名疑似急性心梗病人（发病 24 小时内，中位 5 小时），2×2 析因设计（方案仅作史实，课文不写剂量）。5 周血管性死亡：
  | 比较 | 治疗组 | 对照组 | 比值降低 |
  |---|---|---|---|
  | 链激酶 vs 安慰剂 | 791/8,592（9.2%） | 1,029/8,595（12.0%） | 25%（SD 4） |
  | 阿司匹林 vs 安慰剂 | 804/8,587（9.4%） | 1,016/8,600（11.8%） | 23%（SD 4） |
  | 两者合用 vs 都不用 | 343/4,292（8.0%） | 568/4,300（13.2%） | 42%（95% CI 34–50%） |
  链激酶：需输血的出血 0.5% vs 0.2%，确诊脑出血 0.1% vs 0.0%，总卒中 0.7% vs 0.8%。中位随访 15 个月。 — Europe PMC 摘要，PMID 2899772
  - 研究员算术：两者合用 vs 都不用，绝对差 5.2 个百分点，NNT ≈ 19（5 周）。
  - [~] 按星座（双子座、天秤座）分亚组的著名演示：本研究员未在摘要中看到，**未核**（见 COULD NOT VERIFY）。
  - 建议教学措辞：「一万七千人：两种便宜的药一起用，5 周死亡从 13.2% 降到 8.0%。」
- [V] Turner, Matthews, Linardatos, Tell & Rosenthal 2008, "Selective publication of antidepressant trials and its influence on apparent efficacy", *N Engl J Med* 358(3):252–260（PMID 18199864）。12 种抗抑郁药、12,564 名病人的 **74 项 FDA 登记试验**；31%（涉及 3,449 名受试者）从未发表。FDA 判定：阳性 38 项，其中 37 项发表、1 项未发表；阴性或可疑 36 项，其中 22 项未发表、11 项以「传达阳性结果」的方式发表、3 项（例外）如实发表为阴性。**已发表文献中 94% 的试验看起来是阳性；FDA 的分析中只有 51% 是阳性。**发表文献使效应量虚增：单药 11%–69%，总体 32%。 — Europe PMC 摘要，PMID 18199864
  - 研究员算术：阴性/可疑合计 22 + 11 + 3 = 36；38 + 36 = 74；51% ≈ 38/74。
  - 建议教学措辞：「看期刊，94% 的试验说药有效；看监管机构手里的全部试验，只有 51%。」
- [V] 后续更新：Turner, Cipriani, Furukawa, Salanti & de Vries 2022, *PLoS Med* 19(1):e1003886（PMID 35045113）。2008 年后获批的 4 种新药的 30 项试验（13,747 人）：阳性试验 15/15（100%）如实发表，阴性试验 7/15（47%）如实发表；阴性试验的如实报告率从旧药的 11% 升至 47%；效应量虚增从旧药的 0.10 降到新药的 0.05（FDA 数据 0.24 vs 期刊 0.29）。 — Europe PMC 摘要，PMID 35045113
  - 建议教学措辞：「登记制度之后情况改善了，但阴性试验仍有一半没被如实发表。」

- [V] Cochrane 协作网（今称 Cochrane）于 1993 年在 Iain Chalmers 领导下成立；其标志里有一幅森林图，来自一篇关于产前皮质类固醇（给即将早产的孕妇）的有影响的随机试验系统综述。Archie Cochrane 曾呼吁对随机对照试验做持续更新的系统综述。 — Wikipedia "Cochrane (organisation)", https://en.wikipedia.org/wiki/Cochrane_(organisation)
  - [~] 维基页面未写 Archie Cochrane 1972 年著作 *Effectiveness and Efficiency* 的书名年份、Liggins & Howie 1972 首个试验、以及该综述显示早产儿死亡减少多少——这些均未核（见 COULD NOT VERIFY）。
  - 建议教学措辞：「Cochrane 的标志本身就是一张森林图：把多个小试验叠起来，结论才清楚。」不写试验细节与百分比。

（Egger 1997 漏斗图、镁剂/ISIS-4、Ioannidis 2005：Europe PMC 多次超时，未核，见 COULD NOT VERIFY。）

## 课 16 · 一个病人：平均的证据，怎样变成这个人的决定

- [V] PIVOT：Wilt et al. 2012, "Radical prostatectomy versus observation for localized prostate cancer", *N Engl J Med* 367(3):203–213（PMID 22808955）。1994 年 11 月–2002 年 1 月随机 731 名局限性前列腺癌男性（平均 67 岁，中位 PSA 7.8 ng/mL），随访至 2010 年 1 月，中位 10.0 年。**全因死亡：手术 171/364（47.0%）vs 观察 183/367（49.9%）**，HR 0.88（95% CI 0.71–1.08），P = 0.22，绝对差 2.9 个百分点。前列腺癌（或治疗）死亡：21/364（5.8%）vs 31/367（8.4%），HR 0.63（0.36–1.09），P = 0.09。PSA >10 ng/mL 的亚组全因死亡交互作用 P = 0.04；中高危肿瘤可能获益（P = 0.07）。术后 30 天内 21.4% 发生不良事件，含 1 例死亡。 — Europe PMC 摘要，PMID 22808955
  - 建议教学措辞：「十年后，手术组和观察组都有将近一半人去世——多数死于别的病；两组差别不显著。」
- [V] ProtecT 15 年结果：Hamdy, Donovan, Lane et al. 2023, "Fifteen-Year Outcomes after Monitoring, Surgery, or Radiotherapy for Prostate Cancer", *N Engl J Med* 388(17):1547–1558（PMID 36912538）。英国 1999–2009 年 82,429 名 50–69 岁男性做了 PSA 检测，2,664 人确诊局限性前列腺癌，1,643 人入组并被随机分配（随机对照试验；协调人 2026-12-07 补注：这是该试验的设计，NEJM 摘要写 randomly assigned）：主动监测 545、前列腺切除 553、放疗 545；中位随访 15 年（11–21），98% 完成随访；超过三分之一诊断时为中危或高危。
  | 结局 | 主动监测 545 | 手术 553 | 放疗 545 |
  |---|---|---|---|
  | 前列腺癌死亡 | 17（3.1%） | 12（2.2%） | 16（2.9%） |
  | 转移 | 51（9.4%） | 26（4.7%） | 27（5.0%） |
  | 开始长期雄激素剥夺治疗 | 69（12.7%） | 40（7.2%） | 42（7.7%） |
  | 临床进展 | 141（25.9%） | 58（10.5%） | 60（11.0%） |
  前列腺癌死亡三组比较 P = 0.53；全因死亡共 356 人（21.7%），三组相近；主动监测组有 133 人（24.4%）到随访结束时仍活着且从未接受任何前列腺癌治疗。 — Europe PMC 摘要，PMID 36912538, https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:36912538&resultType=core&format=json
  - 注意：15 年摘要不含尿失禁、勃起功能等功能结局的百分比（这些在 2016 年的配套 NEJM 论文中，未核）。课文**不得写**副作用百分比，只能说「手术和放疗各有对排尿、性功能的长期影响，监测则多了转移与进展」——前半句属一般性常识表述，若写课人要用具体数字须另行核对。
  - 建议教学措辞：「15 年，三种做法的前列腺癌死亡都在 2%–3%；差别在于：监测组转移多一倍，但有四分之一的人一辈子没挨过刀、没做过放疗。」
- [~] 共同决策：Stacey et al. Cochrane 综述「Decision aids for people facing health treatment or screening decisions」——本研究员未核到（额度与网站拒绝），见 COULD NOT VERIFY。
- [~] SPCG-4（Bill-Axelson 2014 NEJM）、乙醚麻醉 1846 年 10 月 16 日（Morton，麻省总医院）、国家生命表的 60/75/85 岁剩余预期寿命——均未核，见 COULD NOT VERIFY。课 14 的 Doll 2004 BMJ「70 岁活到 90 岁」数字（见 FACTS_prevention_chronic.md）不是生命表，不得替代。

## 课 17 · 一群人的账：一年健康的生命值多少钱

- [V] Claxton, Martin, Soares, Rice, Spackman, Hinde, Devlin, Smith & Sculpher 2015, "Methods for the estimation of the National Institute for Health and Care Excellence cost-effectiveness threshold", *Health Technology Assessment* 19(14):1–503（PMID 25692211）。用 2008 年 NHS 支出、2008–10 年死亡数据、23 个预算项目估计：NHS 的边际机会成本中心估计为**每 QALY 12,936 英镑**；阈值低于 2 万英镑/QALY 的概率 0.89，低于 3 万英镑/QALY 的概率 0.97。 — Europe PMC 摘要，PMID 25692211
  - 建议教学措辞：「一项估计：NHS 每多花约 1.3 万英镑，原本能在别处买到一个 QALY——所以批一种 3 万英镑一个 QALY 的新药，其实是在别处让出了两个多 QALY。」（「两个多」= 30,000/12,936 ≈ 2.3，研究员算术。）
- [~] **NICE 阈值的 2025–2026 调整**（只来自 WebSearch 摘要，nice.org.uk 页面拒绝抓取）：NICE 原标准阈值为每 QALY 2 万–3 万英镑（2022 年健康技术评估方法手册 PMG36 的口径，搜索结果中出现 pmg36 "Economic evaluation" 一章链接）；2025 年 12 月 1 日宣布将技术评估（Technology Appraisal）的标准阈值提高到**每 QALY 2.5 万–3.5 万英镑**，须待英国卫生部（DHSC）发出指令、法规修改后才生效；NICE 预期 DHSC 会指示自 2026 年 4 月起执行；2026 年 1 月 NICE 一份意向声明称若未及时收到指令，阈值维持 2 万–3 万英镑；一份 ISPOR 材料称新阈值已于 2026 年生效且委员会已全面采用。高度专科技术（HST）的阈值据称不变。**具体生效日期未核到。** — WebSearch 摘要（nice.org.uk/news/articles/changes-to-nice-s-cost-effectiveness-thresholds-confirmed、…-take-effect；ispor.org 文件），均未打开
  - 建议教学措辞：「NICE 长期用每 QALY 2 万–3 万英镑作门槛；2025 年底宣布提高到 2.5 万–3.5 万英镑（2026 年起执行）。」不写具体生效日。
- [V] Bertram, Lauer, De Joncheere, Edejer, Hutubessy, Kieny & Hill 2016, "Cost-effectiveness thresholds: pros and cons", *Bull World Health Organ* 94(12):925–930（PMID 27994285）。摘要提到 2001 年 WHO 宏观经济与卫生委员会提出以 GDP 为基础的阈值，并讨论其利弊（作者为 WHO 人员）。 — Europe PMC 摘要，PMID 27994285
  - [~] 「1–3 倍人均 GDP」的具体数值与「WHO 不再推荐」的表述，摘要概述中未出现；课文只写「2016 年几位 WHO 专家撰文，反对把以人均 GDP 为基础的固定阈值当作决策规则」——此措辞强度已接近摘要能支持的上限，写课人宜再弱化为「讨论了其利弊与局限」。

## 课 18 · 收官：三个问题，读懂任何一条健康新闻

- [V] Sumner, Vivian-Griffiths, Boivin, … Chambers 2014, "The association between exaggeration in health related science news and academic press releases: retrospective observational study", *BMJ* 349:g7015（PMID 25498121）。英国 20 所顶尖大学 2011 年发布的 462 份健康相关新闻稿及 668 篇相应新闻报道。新闻稿中含夸大的比例：**建议改变行为 40%**（95% CI 33–46%）、**把相关研究说成因果 33%**（26–40%）、**从动物研究推到人 36%**（28–46%）。新闻稿夸大时，新闻也夸大的比例分别为 58%、81%、86%；新闻稿不夸大时为 17%、18%、10%；对应 OR 6.5（3.5–12）、20（7.6–51）、56（15–211）。 — Europe PMC 摘要，PMID 25498121, https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:25498121&resultType=core&format=json
  - 注意：这是观察性研究，作者摘要说的是「关联」；课文不要说「新闻稿导致了新闻夸大」，可说「新闻的夸大，多半在新闻稿里就已经出现」。
  - 建议教学措辞：「三分之一以上的大学新闻稿，已经把相关说成因果、把老鼠说成人；新闻稿夸大了，新闻多半跟着夸大。」
- [~] Schwartz/Woloshin「Know your chances」、Haneef 2015 等「spin」研究——未核，见 COULD NOT VERIFY。

## COULD NOT VERIFY

以下预设项本研究员未能核到，**一律禁止写入课文**：

- 课 15：Archie Cochrane 1972《Effectiveness and Efficiency》的书名与年份（维基 Cochrane 组织页未写）；Cochrane 标志森林图的具体内容（Liggins & Howie 1972 首个试验、早产儿死亡减少的比例）。
- 课 15：Lau 1992「教科书晚了多少年才推荐链激酶」的具体年数。
- 课 15：ISIS-2 按星座分亚组的演示（双子座/天秤座阿司匹林无效）——摘要中没有，未核。
- 课 15：ICMJE 2004 年宣布、2005 年起要求预先登记；FDAAA 2007。
- 课 15：Egger, Davey Smith, Schneider & Minder 1997 BMJ 漏斗图不对称回归检验（Europe PMC 多次超时、BMJ 403）。
- 课 15：镁剂治疗心梗——LIMIT-2、ISIS-4 1995 与 Egger & Davey Smith 1995 BMJ。
- 课 15：Ioannidis 2005 JAMA 被高引研究被推翻/削弱的比例。
- 课 16：Stacey et al. Cochrane 决策辅助综述（任何版本的数字）。
- 课 16：ProtecT 的尿失禁、勃起功能障碍等功能结局百分比（2016 年 Donovan NEJM 配套论文）；ProtecT 2016 年 10 年结果。
- 课 16：SPCG-4（Bill-Axelson 2014 NEJM）及「获益集中在 65 岁以下」。
- 课 16：乙醚麻醉 1846 年 10 月 16 日（Morton，麻省总医院）。
- 课 16：任何国家生命表的 60/75/85 岁剩余预期寿命。
- 课 17：QALY 的定义与起源（Torrance、Zeckhauser & Shepard 1976）；EQ-5D。
- 课 17：NICE 1999 年成立；NICE 新阈值的确切生效日期与更新后的方法手册版本（nice.org.uk 拒绝抓取，只有检索摘要，见课 17 的 [~] 条）。
- 课 17：WHO-CHOICE「1–3 倍人均 GDP」的具体表述及「WHO 不推荐」的措辞。
- 课 17：OECD/WHO 各国卫生支出占 GDP 的数字；俄勒冈 1990 年代优先排序清单；Jonsen 1986「救援法则」。
- 课 18：Schwartz/Woloshin「Know your chances」及同类研究；Haneef 2015「spin」研究。

---

## 架构师补核（2026-12-07，主编本人打开页面）

- [V] QALY 定义：「One quality-adjusted life year (QALY) is equal to 1 year of life in perfect health.」取值从 1（完全健康）到 0（死亡）；可以有负值，表示被认为「比死亡更糟」的状态。最早出现于 Joseph S. Pliskin 1974 年的哈佛博士论文；这一术语首次见于印刷物是 Richard Zeckhauser 与 Donald Shepard 1976 年的文章。NICE 自 **1999 年**成立起就用「每 QALY 多少英镑」评估。批评：把病人如何权衡风险与结局过度简化；可能不利于残障者（俄勒冈 1989 年的医疗补助方案因使用 QALY，于 1992 年被认定违反《美国残疾人法》）；可能低估对老年人等预期寿命较短者的治疗；可能不利于罕见病研究。 — Wikipedia "Quality-adjusted life year", https://en.wikipedia.org/wiki/Quality-adjusted_life_year
  - 更正：本文件 COULD NOT VERIFY 中的「QALY 定义与起源」「NICE 1999 年成立」两条，经本条已核，**可写**（仅限本条措辞）。EQ-5D 仍未核。
  - 建议教学措辞：一个 QALY，就是一年完全健康的生命；在一个只值 0.5 的健康状态里活两年，也算一个 QALY。这种算法的批评者说，它天然地给预期寿命短的人、有残障的人打了折。
