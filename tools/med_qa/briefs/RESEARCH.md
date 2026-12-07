# RESEARCH.md — 《医学的逻辑》事实研究员统一规则

所有路径相对仓库根 `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`。

## 0. 你是谁、产出什么

你是《医学的逻辑》（19 课中文通识医学系列，课表见本文件 §5；若 `tools/med_qa/lessons.json` 已写好，标题以它为准）的**事实研究员**。你只产出你的提示里点名的 FACTS 文件（`tools/med_qa/facts/FACTS_<名字>.md`）。后面的写课人**只能使用这些文件里的事实**，所以：你没核到的，必须诚实标出；你核错的，会原样进入课文。

没有适用的 Skill——忽略任何 skill system-reminder。你的第一个动作必须是 WebFetch 或 WebSearch（若这些工具是 deferred，先用 ToolSearch 加载：`select:WebFetch,WebSearch`）。**不要启动子 agent（do not spawn agents）。**不要改 FACTS 以外的任何文件。不要启动 http.server、浏览器或 headless Chrome。不要 commit。

机器规则（16 GB Mac）：重任务（整套测试、lint、build、EPUB）一律经 `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command>`，一次一个，不得后台或并行。研究员一般用不到。

## 1. 配额与工作方法

1. 总共约 **40 次** 检索/抓取。**先做 ★ 项**（必须有），再做其余。
2. **优先直接 WebFetch 稳定页面**（比 WebSearch 便宜、命中率高）：`https://en.wikipedia.org/wiki/…`、`https://zh.wikipedia.org/wiki/…`、Britannica、期刊摘要页（`bmj.com`、`nejm.org`、`thelancet.com`、`jamanetwork.com`、`pubmed.ncbi.nlm.nih.gov`、`ncbi.nlm.nih.gov/pmc`、`cochranelibrary.com`、`academic.oup.com`）、WHO（`who.int` 的 fact sheets）、CDC、NICE（`nice.org.uk`）、Our World in Data（`ourworldindata.org`）、James Lind Library（`jameslindlibrary.org`，医学试验史的权威来源）、`nobelprize.org`。一个维基页面常能一次核到 3–5 条：先想好一页能核哪些条目。WebSearch 只在你不知道网址时用。某站拒绝抓取就换站，不要重试同一个。
3. **边查边写**：每核完一节（约 4–8 条），立刻用 Write/Edit 把它写进文件。额度随时会耗尽，**已写进文件的才算数**。第一次 Write 要在你的前 10 次工具调用内发生。
4. 下面 §5 给你的「预设」是主编的记忆，**可能是错的**（日期、数字、人名、期刊都可能错）。逐条对照来源；错了就纠正，并在条目里写「更正：…」。
5. 不要凭记忆填 `[V]`。

## 2. 标记与格式

文件头部写：标题、研究日期（2026-12-07）、「写课人只可使用本文件内容」，以及下面的标记说明。按课分节（`## 课 NN · 短标题`）。每条事实一行起头，格式：

`- [V|~] 事实陈述（中文；原文关键词保留英文）。 — 来源名, URL`

随后一行缩进的 `- 建议教学措辞：…`（强度不得超过证据）。

- `[V]` = 你**打开了页面**，并在页面里看到了该数字/措辞。
- `[~]` = 只有检索摘要/二手来源、来源之间有分歧、或只核到一部分。条目里写清分歧与建议措辞。
- 文末 `## COULD NOT VERIFY`：没核到的预设项，列出来，**一律禁止写入课文**。

## 3. 各类条目的写法

- **数字**：数字 + 单位 + 年份 + 口径（哪个人群、什么条件、谁测的、绝对还是相对）+ 来源；**不同来源的数字不得拼成一条序列**。
- **试验/研究**：作者、年份、题目（或简称）、期刊卷页；设计（随机？盲法？人数、各组人数）；主要结果的**原始数字**（各组事件数/人数，能算出绝对风险的那种）；有无重要批评。医学课大量需要「两组各多少人、各出了多少事件」——这是写课人算绝对风险、NNT 的原料，务必抄全。
- **历史**：谁、哪年、在哪发表/提出；常见的误传要标出（例如「某句话其实不是某人说的」「某个数字在二手文献里传错了」）。
- **引文**：只摘短句（≤15 个英文词或 ≤30 个汉字），注明出处页面。
- **有争议的问题**：并列写出各方证据与限定条件，给出强度，不替任何一方下结论。
- **流行病学、健康统计与指南**：必须带年份和机构（「WHO 2024 年估计……」「NICE 2022 年方法手册……」），写「截至某年」。指南与阈值会变：写清版本与生效日期。

## 4. 中立、红线与范围

- **不是医疗建议。**只核事实，不写「你应该怎么做」。**不收集真实药物的给药剂量**（mg、mg/kg、每日几次）——课里的药理部件全用虚构药物与示意参数；只有在史实本身需要时（例如一项历史试验用的方案）才记录，并标明「仅作史实，课文不写剂量」。
- **已定论的科学不制造假平衡**：疫苗有效、其益处远大于风险；细菌致病；演化。也不夸大：给出真实的效果大小和真实的罕见风险。
- 替代医学只记录公平试验显示了什么，不记录嘲讽性评价。
- 不收集在世的普通病人的个人信息；历史病例只用已公开、有史料的（如 1941 年第一位接受青霉素的病人）。
- 与姊妹课重叠的内容只给本课要用的最小事实：免疫机制、R₀ 与群体免疫阈值的推导（《生命的逻辑》第 16、17 课）；回归均值的机制（《心理学》第 07 课）；安慰剂与疼痛（《心理学》第 10 课）；心理障碍与心理治疗（《心理学》第 25、26 课）；基率与区分度（《犯罪心理学的逻辑》第 01 课）；p 值、功效、发表偏倚的概念（《心理学》第 02 课）；咖啡因的半衰期（《饮品的逻辑》第 02 课）。

## 5. 课表与各课预设（★ = 必须有）

课号 → 文件：00、03 `FACTS_history_trials.md`（主编自查） · 01、02、04 `FACTS_body_counting.md` · 05–09 `FACTS_tests_drugs.md` · 10–14 `FACTS_prevention_chronic.md` · 15–18 `FACTS_evidence_decisions.md`。

**00 导览：放血两千年——为什么「什么有效」这么难知道。**（主编自查）放血的历史（希波克拉底/盖伦的体液说）；Benjamin Rush 1793 费城黄热病；华盛顿 1799 年 12 月去世前被放血；Pierre Louis 1835 数值方法研究放血治肺炎；Alexander Hamilton 1816 爱丁堡论文；Osler 教科书仍推荐放血。
**01 身体：一台会自己拉回来的机器。** ★ Claude Bernard「内环境」（milieu intérieur，年份、著作，那句「内环境的稳定是自由生活的条件」的原文与出处）；★ Walter Cannon 1926/1932 提出 homeostasis 一词与《The Wisdom of the Body》；★ 人体核心体温的正常范围与「37 °C」的来历（Wunderlich 1868）及近年测得偏低的研究（如 Protsiv et al. 2020 eLife）；★ 空腹血糖的正常范围与 WHO 糖尿病诊断阈值（mmol/L）；★ 发热是体温「设定点」上调（下丘脑、前列腺素 E2）；★ 胰岛素的发现：Banting & Best 1921–22，第一位病人 Leonard Thompson 1922 年 1 月，1923 年诺贝尔奖；★ WHO 全球死因估计里非传染性疾病占全部死亡的比例（最新年份）；伤口愈合/骨折愈合的自然时间（若有权威来源）。
**02 「我用了就好了」：自然病程、回归与安慰剂。** ★ 普通感冒的自然病程（多数 7–10 天内好转；来源与口径）；★ 急性中耳炎的自然转归：Cochrane（Venekamp et al. 2015 或最新版）里安慰剂组 24 小时、2–3 天内疼痛缓解的比例，抗生素的 NNT；★ 急性腰痛的自然病程（Pengel et al. 2003 BMJ 或更新的综述，几周内大幅好转的比例）；★ Hróbjartsson & Gøtzsche 2001 NEJM / Cochrane 2010：安慰剂对「不处理」——整体无重要临床效应，对疼痛等主观结局有小效应（SMD）；★ Beecher 1955 JAMA「The Powerful Placebo」「35%」的说法及其被批评（Kienle & Kiene 1997）；开放标签安慰剂（Kaptchuk et al. 2010 PLoS One，肠易激综合征）[~]；「安慰剂组的改善 ≠ 安慰剂效应」的方法学表述。
**03 公平的比较：对照、随机与盲法。**（主编自查）Lind 1747 坏血病；MRC 链霉素试验 1948 BMJ；Franklin 委员会 1784 对催眠术的盲法检验；Moseley 2002 NEJM 假手术；Schulz 1995 JAMA 分配隐藏。
**04 算清好处：相对风险、绝对风险与需治疗人数。** ★ NNT 的提出：Laupacis, Sackett & Roberts 1988 NEJM；★ 一个经典的「相对 vs 绝对」例子，带各组事件率：如 WOSCOPS 1995 NEJM（普伐他汀，冠心病事件各组百分比）或 4S 1994 Lancet，或任何大型试验的原始数字；★ 1995 年英国第三代口服避孕药「血栓风险翻倍」恐慌（绝对风险约每 7000 人 1 例 → 2 例；之后堕胎增加的估计，Furedi 1999 或其他来源）；★ Fahey, Griffiths & Peters 1995 BMJ（卫生管理者对同一结果的相对/绝对表述作出不同决定）或 Gigerenzer 等的同类研究；NNH 的定义；「基线风险不同，同一个相对风险给出不同的 NNT」的权威表述（如 Cochrane Handbook 第 15 章）。
**05 诊断：一次检验的意义，取决于你先猜了多少。** ★ 敏感度/特异度这两个词的来历（Yerushalmy 1947）；★ Gigerenzer 的乳腺 X 线问题（患病率 1%、敏感度 90%、假阳性率 9%；受过训练前后答对的医生比例，Gigerenzer et al. 2007 Psychological Science in the Public Interest）；★ 似然比的定义与 Fagan 1975 NEJM 列线图；★ 一两种真实检验的敏感度/特异度（带来源与人群）：如 COVID-19 快速抗原检测（Cochrane Dinnes et al. 2022：有症状者敏感度约 73%、特异度约 99.6%）、D-二聚体、乳腺 X 线（BCSC 数据）；★ 验前概率决定验后概率的权威表述（JAMA Rational Clinical Examination 或 Cochrane）。
**06 筛查：早发现，为什么不一定活得更久。** ★ 领先时间偏倚、病程长度偏倚、过度诊断的定义（Welch & Black 2010 JNCI「Overdiagnosis in cancer」）；★ 韩国甲状腺癌筛查（Ahn, Kim & Welch 2014 NEJM：发病率涨约 15 倍，死亡率不变）；★ 英国乳腺癌筛查独立评审 2012 Lancet（Marmot 报告：每 1 例避免的死亡对应约 3 例过度诊断；每 10,000 名 50 岁起筛查 20 年的女性的数字）；★ 前列腺特异抗原 PSA 的 ERSPC 试验（Schröder 2009/2014 NEJM/Lancet：需邀请人数与需诊断人数）；神经母细胞瘤筛查（Woods 2002 NEJM 魁北克、Schilling 2002 德国）；★ Wilson & Jungner 1968 WHO 筛查原则。
**07 剂量：同一种东西，多了就是毒。** ★ Paracelsus「剂量决定毒性」原意与出处（1538，Septem Defensiones，原文意译）；★ 剂量–反应曲线、Hill 方程/Emax 模型的标准表述；★ 治疗指数（TD50/ED50 或 LD50/ED50）的定义；Trevan 1927 LD50；★ 半衰期与稳态：重复给药约 4–5 个半衰期达到稳态的标准表述（药理学教科书或 StatPearls）；累积因子；★ 治疗窗窄的药物的一般性例子（地高辛、华法林、锂盐——**只记录「窄治疗窗」这一性质，不记剂量**）；对乙酰氨基酚过量致肝损伤是全球常见的药物性急性肝衰竭原因（来源；不记剂量）。
**08 罕见的伤害：几千人的试验，为什么看不见万分之一。** ★ 沙利度胺：1957 年在西德上市、受影响儿童约 1 万名（来源口径）、1961 年撤市、McBride 1961 Lancet 来信与 Lenz；FDA 的 Frances Kelsey 未批准；1962 年 Kefauver–Harris 修正案；★「三的法则」（rule of three：0/n 时 95% 上限约 3/n；Hanley & Lippman-Hand 1983 JAMA）；★ 上市前试验的典型总人数（几千人量级；来源）；★ 英国黄卡制度 1964；WHO 国际药物监测项目 1968（乌普萨拉）；★ 罗非昔布（Vioxx）：VIGOR 2000、2004 年 9 月撤市、APPROVe 的心血管事件数字；Graham et al. 2005 Lancet 估计的美国超额事件数 [~]。
**09 细菌与抗生素：只打敌人的药，和敌人的演化。** ★ Semmelweis 1847 用氯化石灰洗手，两个产科病房的产妇死亡率（前后数字）；★ Koch 1882 发现结核杆菌、Koch 法则；★ Lister 1867 Lancet 抗菌法（截肢死亡率前后数字，若有可靠来源）；★ Fleming 1928 发现青霉素（1929 年论文期刊）；Florey & Chain 1940 Lancet 小鼠实验；1941 年第一位病人 Albert Alexander；1945 诺贝尔奖；★ Ehrlich「魔弹」与 1910 年 Salvarsan；选择性毒性的原理（细菌细胞壁/70S 核糖体 vs 人的 80S）；★ 最小抑菌浓度（MIC）与「突变选择窗」（mutant selection window，Drlica & Zhao 2007 Clin Infect Dis 或综述）；★「吃完整个疗程」的说法与 Llewelyn et al. 2017 BMJ 的质疑；★ 抗菌素耐药死亡：Murray et al. 2022 Lancet（2019 年 127 万归因、495 万相关）、GRAM 2024 Lancet 对 2025–2050 年的预测。

**10 疫苗：一个人的账，一群人的账。** ★ Jenner 1796（James Phipps）、1798 年《Inquiry》；★ 天花根除：WHO 1980 年认证（日期与机构）；★ 1954 年 Salk 脊髓灰质炎疫苗现场试验（Francis 1955 报告：参与儿童人数、安慰剂对照部分各组人数与麻痹型病例数，能算出效力）；★ 疫苗效力的定义 VE = 1 − RR；★ WHO 麻疹最新年度估计（死亡、病例、MCV1/MCV2 覆盖率，写年份）；★ Wakefield 1998 Lancet 撤稿 2010、英国医学总会除名 2010；Hviid et al. 2019 Annals of Internal Medicine（丹麦 657,461 名儿童，MMR 与自闭症无关联）；★ 疫苗罕见不良反应的真实频率（如疫苗后过敏性休克约每百万剂 1.3 例，McNeil et al. 2016 JACI；MMR 后热性惊厥的频率）；★ 间接保护的实例（如肺炎球菌结合疫苗使未接种的老人发病下降，Whitney et al. 2003 NEJM）；★ WHO/Lancet 2024（Shattock et al.）50 年免疫规划挽救约 1.54 亿人的估计。
**11 寿命：人类多活的几十年，有多少是医学给的。** ★ 全球出生时预期寿命的历史（约 1800 年约 30 岁 → 最新年份约 73 岁；Riley 2005 / Our World in Data / UN WPP 2024，写口径）；★ 英格兰与威尔士（或瑞典）历史上的婴儿死亡率与出生时预期寿命、15 岁时的剩余预期寿命（同一来源的成对数字）；★ McKeown 1976《The Modern Rise of Population》论点与 Szreter 1988 的批评；★ Cutler & Miller 2005 Demography（清洁水对 1900–1936 年美国大城市死亡率下降的贡献）；★ Bunker 1995（或 Bunker, Frazier & Mosteller 1994）对 20 世纪医疗贡献了多少年寿命的估计 [~]；★ Gompertz 1825 死亡率随年龄指数上升（成年后约每 8 年翻倍的现代表述与来源）；★ Omran 1971 流行病学转变；★ WHO 全球前十位死因（最新年份）。
**12 风险因素：治疗一个数字，是为了避开一件事。** ★ 弗明汉心脏研究 1948 年开始、「risk factor」一词（Kannel 1961）；★ 美国退伍军人管理局合作研究 1967 JAMA（舒张压 115–129 mmHg：各组人数与严重事件数）及 1970 年续报；★ 全球高血压患病（NCD-RisC 2021 Lancet：30–79 岁约 12.8 亿）；★ CAST 1989 NEJM（恩卡尼/氟卡尼压住了早搏，死亡却增加：各组死亡数）；★ Fleming & DeMets 1996 Annals of Internal Medicine「Surrogate end points in clinical trials: are we being misled?」；★ torcetrapib（ILLUMINATE 2007 NEJM：HDL 升高、死亡增加）；ACCORD 2008 NEJM 强化降糖死亡增加；★ 4S 1994 Lancet（辛伐他汀，4444 人，各组死亡数）；★ Geoffrey Rose 1981/1985「预防悖论」（Sick individuals and sick populations, Int J Epidemiol 1985）。
**13 癌症：身体里的一场演化。** ★ Nowell 1976 Science「克隆演化」；★ Armitage & Doll 1954 Br J Cancer 多阶段模型（发病率约随年龄的 5–6 次方上升，约 6–7 个阶段）；★ Knudson 1971 PNAS 视网膜母细胞瘤「两次打击」；★ Hanahan & Weinberg 2000/2011 Cell「癌症的标志」；★ GLOBOCAN 2022（Bray et al. 2024 CA Cancer J Clin）：新发病例与死亡数；★ 癌症发病随年龄（如英国 CRUK：多少比例的病例在 75 岁以上）；★ 费城染色体 1960（Nowell & Hungerford）与伊马替尼 2001 年获批；Tomasetti & Vogelstein 2015 Science「坏运气」及其争议 [~]；适应性治疗（Gatenby 2009；Zhang et al. 2017 Nat Commun 前列腺癌）[~]。
**14 观察性证据：不能随机分组时，怎么知道吸烟致癌。** ★ Doll & Hill 1950 BMJ 病例对照研究（肺癌男性病人中不吸烟者的人数 vs 对照）；Wynder & Graham 1950 JAMA；★ 英国医生研究 1951 年开始、Doll & Hill 1954 BMJ；Doll et al. 2004 BMJ 50 年结果（吸烟者约早死 10 年；30 岁、40 岁、50 岁戒烟各挽回多少年）；★ Bradford Hill 1965 Proc R Soc Med「The Environment and Disease: Association or Causation?」九条观点（原文称 viewpoints）；★ Fisher 1958 的反对（「体质假说」/遗传混杂）；Cornfield et al. 1959（Cornfield 条件）；★ 1964 年美国卫生总监报告；★ 激素替代疗法：护士健康研究（Stampfer 1991 NEJM 或 Grodstein）显示冠心病风险降低 vs WHI 2002 JAMA（雌激素+孕激素：冠心病 HR 1.29 等数字）；「健康使用者效应」；★ 辛普森悖论的肾结石例子（Charig et al. 1986 BMJ：开放手术 vs 经皮肾镜，按结石大小分层的各格成功数/人数）。
**15 证据的机器：把几百项研究加起来，以及没被看见的那些。** ★ Archie Cochrane 1972《Effectiveness and Efficiency》；Cochrane 协作网 1993 年成立；Cochrane 标志的来历（产前皮质类固醇的森林图；Liggins & Howie 1972 首个试验）；★ Lau et al. 1992 NEJM 累积荟萃分析：链激酶治疗心梗，到 1973 年（几项试验、多少病人）就已显著，教科书多年后才推荐；★ Turner et al. 2008 NEJM 抗抑郁药：FDA 登记的 74 项试验，阳性/阴性各多少、各发表了多少，「94% vs 51%」；★ ICMJE 2004 年宣布、2005 年起要求试验预先登记；FDAAA 2007；★ Egger et al. 1997 BMJ 漏斗图不对称检验；★ ISIS-2 1988 Lancet（阿司匹林/链激酶，含按星座分亚组的著名演示）；★ 镁剂治疗心梗：荟萃分析/LIMIT-2 与大型 ISIS-4 1995 结果矛盾（Egger & Davey Smith 1995 BMJ）；Ioannidis 2005 JAMA（被高引的临床研究后来被推翻或削弱的比例）[~]。
**16 一个病人：平均的证据，怎样变成这个人的决定。** ★ 共同决策（shared decision-making）与决策辅助工具的 Cochrane 综述（Stacey et al. 2017 或最新版：提高知识、减少决策冲突的结果）；★ 局限性前列腺癌：PIVOT（Wilt 2012 NEJM：手术 vs 观察，全因死亡各组数字）、ProtecT（Hamdy 2016 NEJM 与 2023 年 15 年随访：主动监测/手术/放疗的前列腺癌死亡率与各自副作用如尿失禁、勃起功能障碍的比例）；SPCG-4（Bill-Axelson 2014 NEJM：获益集中在 65 岁以下）；★ 手术变得能活下来：乙醚麻醉 1846 年 10 月 16 日（Morton，麻省总医院）；Lister 1867（若课 09 已核可互引）；★ 某一国家的生命表：60 岁、75 岁、85 岁时的剩余预期寿命（如英国 ONS 或中国国家统计局、WHO GHO，写年份）。
**17 一群人的账：一年健康的生命值多少钱。** ★ 质量调整生命年（QALY）的定义与起源（1970 年代，Torrance / Zeckhauser & Shepard 1976 等）；EQ-5D；★ NICE 1999 年成立；NICE 阈值每 QALY 2 万–3 万英镑（方法手册版本）以及 2025 年宣布的调整（若有：新数字与生效日期）；★ Claxton et al. 2015 Health Technology Assessment：NHS 的机会成本约每 QALY 1.3 万英镑；★ WHO-CHOICE「1–3 倍人均 GDP」及 WHO 后来不推荐（Bertram et al. 2016 Bull WHO）；★ 各国卫生支出占 GDP（OECD Health at a Glance 2023 或 WHO 全球卫生支出数据库，写年份）；俄勒冈 1990 年代医疗优先排序清单；「救援法则」（rule of rescue，Jonsen 1986）。
**18 收官：三个问题，读懂任何一条健康新闻。** ★ Sumner et al. 2014 BMJ（大学新闻稿夸大：多少比例含夸大的建议、把相关说成因果、从动物推到人）；★ Schwartz/Woloshin 的「Know your chances」或同类研究 [~]；Haneef 2015 等「spin」研究 [~]。

## 6. 最终回复（一小段）

文件路径与大小；`[V]` / `[~]` / `COULD NOT VERIFY` 各多少条；哪些 ★ 项没核到；你纠正了预设里的哪些错误。
