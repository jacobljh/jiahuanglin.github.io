# FACTS_tests_drugs — 《医学的逻辑》课 05–09 事实表

研究日期：2026-12-07
**写课人只可使用本文件内容。**本文件没有的事实，不得写入课文。

标记：
- `[V]` = 研究员打开了页面，并在页面中看到了该数字或措辞。
- `[~]` = 只有检索摘要或二手来源、来源之间有分歧，或只核到一部分。条目里写明分歧，并给出建议措辞。
- 文末 `## COULD NOT VERIFY` 列出未核到的预设项，**一律禁止写入课文**。

本文件不是医疗建议。**不收集真实药物的给药剂量**：课里的药理部件用虚构药物与示意参数。

常用来源缩写：**PSPI 2008** = Gigerenzer G, Gaissmaier W, Kurz-Milcke E, Schwartz LM, Woloshin S. *Helping Doctors and Patients Make Sense of Health Statistics*. Psychological Science in the Public Interest 8(2):53–96（页脚 Copyright 2008；PubMed 列为 2007 年 11 月）。研究员打开并读了全文 PDF：https://www.stat.berkeley.edu/~aldous/157/Papers/health_stats.pdf

---

## 课 05 · 诊断：一次检验的意义，取决于你先猜了多少

### Gigerenzer 的乳腺 X 线问题
- [V] 2007 年一次继续教育课开始时，160 名妇科医生拿到如下信息：某地区女性乳腺癌患病率 1%；患癌者检测阳性的概率 90%（敏感度）；未患癌者仍检测阳性的概率 9%（假阳性率）。问一名阳性女性真正患癌的可能性。最佳答案是「10 个阳性者中约 1 人患癌」（引 Kerlikowske et al. 1996）。培训前多数人严重高估，答「90%」或「81%」，估计值从 1% 到 90% 不等；选对最佳答案的人仅 21%，「略低于瞎猜」（四选一）。学会把条件概率换成**自然频数**（每 1000 名女性中 10 人患癌，其中 9 人阳性；990 名未患癌者中约 89 人阳性）后，87% 的人理解了最佳答案是 1/10。Gigerenzer 在 2006–2007 年共培训约 1000 名妇科医生。 — PSPI 2008, pp. 54–55, https://www.stat.berkeley.edu/~aldous/157/Papers/health_stats.pdf
  - 建议教学措辞：把同一道题从「百分比」换成「1000 个女人里有几个」，答对的妇科医生从约五分之一涨到近九成。
  - 更正：预设写作「Gigerenzer et al. 2007」——卷期为 PSPI 第 8 卷第 2 期，页脚版权年 2008，PubMed 列为 2007 年；建议课文只写「2007 年的一次培训」与「Gigerenzer 等人的报告」，不写出版年，或写「2007/2008」。
- [V] 同文：收到假阳性乳腺 X 线结果数月后，每 2 名女性中有 1 人报告对乳腺 X 线和乳腺癌有相当焦虑，每 4 人中有 1 人说焦虑影响了日常情绪与功能（引 Lerman et al. 1991）。 — PSPI 2008, p. 56

### 敏感度、特异度、预测值
- [V] 「sensitivity（敏感度）」与「specificity（特异度）」两词由美国生物统计学家 Jacob Yerushalmy 于 1947 年提出；论文为 *Statistical problems in assessing methods of medical diagnosis with special reference to x-ray techniques*, Public Health Reports（1947）。敏感度 = 真有病者检测阳性的概率；特异度 = 真没病者检测阴性的概率。预测值受被检人群患病率影响，敏感度与特异度则是「不随患病率变化」的检验特性。 — Wikipedia "Sensitivity and specificity", https://en.wikipedia.org/wiki/Sensitivity_and_specificity
  - 建议教学措辞：1947 年，美国统计学家耶鲁沙米在研究 X 光片读片的可靠性时，给出了「敏感度」和「特异度」这两个词。
  - 注意：「X 光读片 / 结核筛查」这一背景只来自论文标题中的 x-ray techniques；结核一词未核到，不写。

### 似然比
- [V] LR+ = 敏感度 /（1 − 特异度）；LR− =（1 − 敏感度）/ 特异度。「验前比值 × 似然比 = 验后比值」；验后概率 = 验后比值 /（验后比值 + 1）。维基表格：LR 10 ≈ 概率「大幅上升」约 +45 个百分点，LR 0.1 ≈「大幅下降」约 −45 个百分点（近似规则，适用于中等验前概率）。 — Wikipedia "Likelihood ratios in diagnostic testing", https://en.wikipedia.org/wiki/Likelihood_ratios_in_diagnostic_testing
- [V] 同页示例（粪便潜血筛查，示意数字）：2030 人，患病率 1.48%，敏感度 67%，特异度 91%；真阳性 20、假阴性 10、假阳性 180、真阴性 1820；LR+ ≈ 7.4，LR− ≈ 0.37；阳性预测值 10%，阴性预测值约 99.45%。 — 同上
  - 建议教学措辞：一个「阳性」让可能性涨了好几倍，但因为起点只有约 1.5%，涨完也只有约 10%。
- Fagan 1975 NEJM 列线图：本次未核到（该维基页未提），见 COULD NOT VERIFY。

### 真实检验的准确度
- [V] 更正/更新：Cochrane 快速抗原检测综述的最新版为 **2025 年**（Issue 11；Dinnes J, Berhane S, Walsh J, Reidy P, Doherty A 等，Cochrane COVID-19 Diagnostic Test Accuracy Group），聚焦**无症状者**：146 个研究队列（130 份报告），144,250 份样本（7,104 份确诊）；用于敏感度/特异度的 147 项评估含 149,251 份样本、7,636 例。无症状者平均敏感度 55.0%（95% CI 50.9–59.0%），平均特异度 99.5%（99.5–99.6%）；页面称无症状者的敏感度低于有症状者，但未给有症状者的数字。按患病率 0.5%、无已知接触者换算：每 1000 人约 6.7 人阳性，其中约 4.0 人其实没病（约 60% 的阳性是假阳性）、约 2.7 人真有病；约 993.3 人阴性，其中约 2.4 人其实有病。 — Cochrane.org evidence 页, https://www.cochrane.org/evidence/CD013705_how-accurate-are-rapid-antigen-tests-diagnosing-covid-19
  - 建议教学措辞：一种特异度高达 99.5% 的快速检测，用在只有千分之五的人感染的人群里，阳性结果里竟有六成是假警报。
- [~] 预设「Dinnes et al. 2022：有症状者敏感度约 73%、特异度约 99.6%」：本研究员打开的是 2025 版页面，未见 2022 版的 73% 这一数字。可写「对有症状者，敏感度更高」，不写 73%。

### 验前概率决定验后概率
- [V] PSPI 2008 的乳腺 X 线例子（上文）与维基似然比页的「验前比值 × 似然比 = 验后比值」共同支撑这一表述；维基「Sensitivity and specificity」页明言预测值「受被检人群患病率影响」。（JAMA Rational Clinical Examination 的表述未核到。）
  - 建议教学措辞：同一个检验、同一个阳性，放在患病率 1% 的人群和患病率 50% 的人群里，意义完全不同。

---

## 课 06 · 筛查：早发现，为什么不一定活得更久

### 三种偏倚的定义
- [V] 领先时间偏倚（lead-time bias）：筛查让诊断提前，使测得的生存时间变长，即使病程没有改变；病程长度偏倚（length-time bias）：筛查更容易抓到长得慢、危害小的病例，使表面生存率变好；过度诊断：筛查可能查出一辈子都不会造成问题的异常，而它们会被算作「挽救的生命」，夸大筛查的好处。 — Wikipedia "Screening (medicine)", https://en.wikipedia.org/wiki/Screening_(medicine)
- [V] 过度诊断的定义：「diagnosis of disease that will never cause symptoms or death during a patient's ordinarily expected lifetime」；维基以 Welch & Black 2010 JNCI《Overdiagnosis in cancer》为定义出处（该文内容本身未打开）。维基另载：Malmö 乳腺 X 线试验结束 15 年后，筛查组仍多出 115 例乳腺癌，约 10% 的过度诊断率。 — Wikipedia "Overdiagnosis", https://en.wikipedia.org/wiki/Overdiagnosis
- [V] PSPI 2008 的领先时间示例（示意）：一群前列腺癌病人 67 岁确诊、70 岁全部死亡，5 年生存率 0%；改用 PSA 在 60 岁查出，仍全在 70 岁死亡，5 年生存率变为 100%——死亡时间一点没变。过度诊断示意：1000 名进展性癌症患者 5 年后 440 人存活（44%）；若筛查再查出 2000 名非进展性癌症，生存率被抬高到 81%，死亡人数不变。 — PSPI 2008, p. 56, https://www.stat.berkeley.edu/~aldous/157/Papers/health_stats.pdf
- [V] 同文：美国过去 50 年 20 种最常见实体瘤，5 年生存率的变化与死亡率的变化**完全不相关**（相关系数 0.0；引 Welch, Schwartz & Woloshin 2000）。 — 同上
- [V] 同文：前列腺癌 5 年生存率美国 98% vs 英国 71%（朱利安尼 2007 年用的旧数是 82% vs 44%），但死亡率约为每 10 万男性 26 vs 27（引 Shibata & Whittemore 2001）；美国 PSA 筛查从 1980 年代末迅速普及，英国较晚、未常规使用。 — 同上
  - 建议教学措辞：美国前列腺癌病人的五年生存率远高于英国，可两国男人死于前列腺癌的比例几乎一样——差别来自美国查出了更多本不会致命的癌。

### 韩国甲状腺癌
- [~] Ahn HS, Kim HJ, Welch HG. *Korea's Thyroid-Cancer "Epidemic"—Screening and Overdiagnosis*. N Engl J Med 2014;371(19):1765–1767（Perspective 文章，无摘要）：检索摘要转述 ASCO Post——廉价、普遍的甲状腺超声筛查使韩国甲状腺癌诊断率上升约 15 倍；死亡率基本持平。时间窗（1993–2011）与具体发病率/死亡率数字**未核到**（原文与 ASCO Post 页均未能打开）。另：Park 等后续研究（1999、2005、2008 年全国代表性病历样本）认为这一「流行」源于小肿瘤检出增多。 — WebSearch 摘要，指向 https://pubmed.ncbi.nlm.nih.gov/25372084/
  - 建议教学措辞：2014 年的一篇文章指出，韩国推广甲状腺超声筛查后，甲状腺癌的诊断数涨到原来的十几倍，而死于甲状腺癌的人数几乎没变。（写「十几倍」或「约 15 倍」；不写年份区间与具体率。）

### 英国乳腺癌筛查独立评审（2012）
- [~] Independent UK Panel on Breast Cancer Screening（主席 Michael Marmot），*The benefits and harms of breast cancer screening: an independent review*, Lancet 2012（10 月）：基于 11 项随机试验，受邀筛查者乳腺癌死亡相对风险 0.80（95% CI 0.73–0.89）；估计每 10,000 名从 50 岁起受邀筛查 20 年的英国女性，约查出 681 例癌症，其中 129 例为过度诊断，避免 43 例乳腺癌死亡；即每避免 1 例死亡，约 3 人被过度诊断。评审自己强调过度诊断数字是「best estimates from inadequate data」（11 项试验中只有 3 项可用于估计过度诊断）。UCL 新闻页 403，Lancet 原页未开，数字来自检索摘要（多个新闻稿一致）。 — WebSearch 摘要，指向 https://www.ucl.ac.uk/news/2012/oct/breast-cancer-screening-reduces-deaths-leads-overdiagnosis 与 https://pmc.ncbi.nlm.nih.gov/articles/PMC3693450/
  - 建议教学措辞：英国 2012 年的独立评审估计：1 万名女性从 50 岁起筛查 20 年，约避免 43 人死于乳腺癌，同时约 129 人被查出并治疗了一个本不会伤害她的癌——大约 1 比 3；评审自己也说，这些是「用不充分的数据做出的最佳估计」。

### 前列腺特异抗原（PSA）筛查：ERSPC
- [~] Schröder FH et al., Lancet 2014（ERSPC 13 年随访）：前列腺癌死亡率比 0.79（95% CI 0.69–0.91），即相对降低 21%；绝对收益：每邀请 781 人（95% CI 490–1929）筛查，避免 1 例前列腺癌死亡；每多诊断 27 例（17–66）前列腺癌，避免 1 例死亡；约每 1000 名随机分组男性避免 1.28 例死亡。按实际参与校正后率比 0.73（0.61–0.88）。法国中心因随访不全未纳入死亡分析。数字来自检索摘要（PubMed/PMC 页无法直接打开）。 — WebSearch 摘要，指向 https://pubmed.ncbi.nlm.nih.gov/25108889/ 、https://pmc.ncbi.nlm.nih.gov/articles/PMC4427906
  - 建议教学措辞：欧洲的大型试验发现，PSA 筛查让前列腺癌死亡相对减少约五分之一；换成绝对数，大约邀请近 800 人来筛查 13 年，才少 1 个人死于前列腺癌，而为此要多诊断出约 27 个前列腺癌病人。
- 2009 NEJM 首报的数字：未检索，见 COULD NOT VERIFY。

### 神经母细胞瘤筛查
- [~] 维基「Overdiagnosis」把神经母细胞瘤列为早筛导致过度诊断的癌症之一，引 Schilling 2002 与 Yamamoto 1998，未给数字。Woods 2002 NEJM（魁北克）与 Schilling 2002 NEJM（德国）的具体结果未核到。 — Wikipedia "Overdiagnosis", https://en.wikipedia.org/wiki/Overdiagnosis
  - 建议教学措辞：只可写「婴儿神经母细胞瘤筛查是公认的过度诊断例子之一」，不写数字。

### Wilson & Jungner 1968
- [V] WHO 1968 年出版 Wilson 与 Jungner 的 *Principles and practice of screening for disease*（Public Health Papers 第 34 号），十条原则：①该病应是重要的健康问题；②应有治疗方法；③应有诊断和治疗设施；④疾病应有潜伏期（latent stage）；⑤应有适用的检查；⑥检查应为人群所接受；⑦应充分了解疾病的自然史；⑧应有公认的「治疗谁」的政策；⑨发现一例的总成本应与整体医疗支出相平衡；⑩病例发现应是持续过程，而非「一劳永逸」的项目。 — Wikipedia "Screening (medicine)", https://en.wikipedia.org/wiki/Screening_(medicine)
  - 建议教学措辞：1968 年 WHO 的十条筛查原则里，有一条最常被忘记：先得了解这种病自己会怎么发展。

---

## 课 07 · 剂量：同一种东西，多了就是毒

### Paracelsus
- [V] 德文原文（1538）：「Alle Dinge sind Gift, und nichts ist ohne Gift; allein die Dosis macht, dass ein Ding kein Gift ist.」英译：「All things are poison, and nothing is without poison; the dosage alone makes it, so a thing is not a poison.」出处：*Septem Defensiones*（1538）中的「Die dritte Defension wegen des Schreibens der neuen Rezepte」（第三篇辩护：关于新处方的写法），见 *Werke* Bd. 2（Darmstadt, 1965）, p. 510。常被缩写为「The dose makes the poison」，拉丁写法「Sola dosis facit venenum」。 — Wikipedia "The dose makes the poison", https://en.wikipedia.org/wiki/The_dose_makes_the_poison
  - 建议教学措辞：帕拉塞尔苏斯 1538 年在为自己辩护的文章里写道：「万物皆有毒，无物不有毒；唯有剂量，使一物不成为毒。」常被简化为「剂量决定毒性」。
  - 注意：原句的重心是「剂量让一物**不**成为毒」——他在为自己使用有毒物质（如汞）入药辩护。最后这层背景（汞）本研究员**未核到**，不写。

### 治疗指数与治疗窗
- [V] 治疗指数（TI）：药物在过量风险方面相对安全性的定量指标；经典定义为 TD50/ED50（50% 受试者中毒的剂量 / 50% 受试者有效的剂量）；早期毒理学常用 LD50/ED50（50% 致死剂量 / 50% 有效剂量）。治疗窗：能有效治病而不产生毒性的剂量范围（也称安全窗）。保护指数 = TD50/ED50，用中毒剂量代替致死剂量，当毒性远在致死量以下出现时更有用。 — Wikipedia "Therapeutic index", https://en.wikipedia.org/wiki/Therapeutic_index
  - 建议教学措辞：治疗指数是「让一半人中毒的量」除以「让一半人见效的量」；这个比值越小，药越难用。
- [V] 同页列出的窄治疗指数药物（**只记录这一性质，不记剂量**）：地高辛（digoxin）、华法林（warfarin）、锂盐（lithium）、茶碱（theophylline）、二巯丙醇（dimercaprol）、庆大霉素（gentamicin）、万古霉素（vancomycin）、两性霉素 B、多黏菌素 B。 — 同上
  - 建议教学措辞：地高辛、华法林、锂盐这类药，有效量和中毒量靠得很近，所以常要抽血测浓度。（课内部件用虚构药物。）
- Trevan 1927 与 LD50 的起源：该页未提，见 COULD NOT VERIFY。

### 半衰期与稳态
- [V] 生物半衰期：某物质在血浆中的浓度降到峰值一半所需的时间。一级消除下：1 个半衰期剩 50%，2 个剩 25%，3 个剩 12.5%，4 个剩 6.25%，5 个剩 3.125%（即消除约 97%）。规律给药开始、停止或改变后，血药浓度需要约 4–5 个半衰期达到稳态（"it takes 4 to 5 times the half-life … to reach steady state"）。半衰期长的药常用负荷剂量以更快起效。 — Wikipedia "Biological half-life", https://en.wikipedia.org/wiki/Biological_half-life
  - 建议教学措辞：按时吃药，体内的量会一次次往上叠，大约过 4–5 个半衰期就不再涨了——进来的和排出去的打平。停药后也一样，约 4–5 个半衰期才基本清干净。
- 累积因子公式、Hill 方程/Emax 模型的标准表述：本次未检索到权威页面，见 COULD NOT VERIFY。（写课人如需曲线，可用「示意曲线」而不标来源公式。）

### 对乙酰氨基酚过量与急性肝衰竭（不记剂量）
- [V] 在美国和英国，对乙酰氨基酚（paracetamol / acetaminophen）是急性肝衰竭最常见的原因。美国 CDC 的研究（2000 年 11 月–2004 年 10 月）发现它占成人急性肝衰竭病例的 41%、儿童的 25%。维基给出的美国年度估计（未注年份）：超过 10 万次中毒咨询电话、5.6 万次急诊、2600 次住院、458 例死于急性肝衰竭。英格兰和威尔士 1989–1990 年估计 41,200 例对乙酰氨基酚中毒，死亡率 0.40%；每年约 150–200 人死亡、15–20 例肝移植。机制：肝损伤并非来自药物本身，而是其代谢物 NAPQI；NAPQI 耗竭肝内谷胱甘肽并直接损伤肝细胞；解毒剂为乙酰半胱氨酸（NAC），补充谷胱甘肽。 — Wikipedia "Paracetamol poisoning", https://en.wikipedia.org/wiki/Paracetamol_poisoning
  - 建议教学措辞：一种家家都有的退烧止痛药，在美国和英国却是急性肝衰竭的头号原因——伤肝的不是药本身，而是肝脏处理它时产生的一种副产物；平常剂量下身体来得及把它清掉，过量时清不过来。
  - 注意：预设写「全球常见」——本研究员只核到「美国和英国最常见」，课文不要写「全球」。

---

## 课 08 · 罕见的伤害：几千人的试验，为什么看不见万分之一

### 沙利度胺
- [V] 沙利度胺由 Ciba 于 1953 年开发、1954 年放弃；1957 年由西德 Chemie Grünenthal 以 Contergan 之名作为镇静剂上市；在 46 个国家开出；受影响儿童「more than 10,000」，可能多达 2 万；约 40% 在出生时或出生后不久死亡。西德约 2500 名儿童出生缺陷；英国 1958 年获批、1961 年撤市，约 2000 名婴儿出生缺陷，至 2010 年仍有 466 人在世。德国儿科医生 Widukind Lenz 1961 年 11 月提出与出生缺陷的关联，该药在年底前从欧洲市场撤下。美国 FDA 的 Frances Oldham Kelsey 拒绝批准、要求更多研究；但仍有超过 250 万片通过「临床试验」项目发给 1000 多名美国医生，美国至少 17 名儿童出生畸形。 — Wikipedia "Thalidomide scandal", https://en.wikipedia.org/wiki/Thalidomide_scandal
  - 建议教学措辞：1957 年在西德上市的安眠镇静药沙利度胺，到 1961 年底撤市时，全世界已有一万多名婴儿带着严重的肢体畸形出生。在美国，FDA 审评员凯尔西因为觉得安全数据不够，一直没批。
  - 注意：「约 1 万名」的口径是「受影响儿童（含死产与夭折）」，各来源 1 万–2 万不等；写「一万多名」。
- [~] 澳大利亚产科医生 William McBride 致 Lancet 的来信《Thalidomide and congenital abnormalities》，1961 年 12 月 16 日，Lancet 第 2 卷第 1358 页（检索摘要）。维基称最初是助产士 Pat Sparrow 起疑、McBride 随后提出担忧。 — WebSearch 摘要，指向 https://www.jameslindlibrary.org/?p=1136 、https://www.encyclopedia.com/science/medical-magazines/thalidomide-and-congenital-abnormalities
  - 建议教学措辞：1961 年底，德国的伦茨和澳大利亚的麦克布赖德几乎同时把畸形与这种药联系起来。
- [~] Kefauver–Harris 修正案：美国国会 1962 年 10 月 2 日通过（两院一致），肯尼迪总统 10 月 10 日签署，1963 年 2 月 7 日生效（检索摘要，ASU Embryo Project）。要求药物上市前证明有效性等内容本研究员未核到具体条文。 — WebSearch 摘要，指向 https://embryo.asu.edu/pages/us-regulatory-response-thalidomide-1950-2000
  - 建议教学措辞：1962 年，美国通过修正案，收紧了新药上市的审批。

### 「三的法则」
- [V] 若某事件在 n 名受试者中一次都没发生，则 0 到 3/n 是一个 95% 置信区间（上限约 3/n）；推导：令 Pr(X=0) = (1−p)^n = 0.05，取对数得 n·ln(1−p) = ln 0.05 ≈ −2.996 ≈ −3，再用 ln(1−p) ≈ −p 得 p ≈ 3/n。示例：一种药在 1500 人身上试验、未记录到某不良事件，则有 95% 把握说其发生率低于 1/500（3/1500）。文献：Hanley JA, Lippman-Hand A. *If nothing goes wrong, is everything alright?* JAMA 1983;249(13):1743–5。 — Wikipedia "Rule of three (statistics)", https://en.wikipedia.org/wiki/Rule_of_three_(statistics)
  - 建议教学措辞：3000 个人里一个都没出事，你最多只能说「这事的发生率大概低于千分之一」；要排除万分之一的风险，至少要 3 万人。

### 上市后监测
- [~] 英国黄卡制度（Yellow Card Scheme）于 1964 年在沙利度胺事件后建立，用于收集可疑药物不良反应、提供早期预警（MHRA 新闻稿与 2004 年英国议会书面答复的措辞，经检索摘要）；Bill Inman 回忆黄卡是一张简单的对折、封边的已付邮资回信卡；Sir Derrick Dunlop 同年写信给全英医生鼓励上报。 — WebSearch 摘要，指向 https://www.gov.uk/government/news/yellow-card-scheme-looks-to-the-future-at-50th-anniversary-forum 、https://api.parliament.uk/historic-hansard/written-answers/2004/apr/19/adverse-drug-reactions-yellow-card-scheme
  - 建议教学措辞：1964 年起，英国医生发现可疑的药物副作用，可以填一张黄色卡片寄回去。
- WHO 国际药物监测项目 1968（乌普萨拉）：未核到，见 COULD NOT VERIFY。
- 上市前试验总人数的典型量级：未核到，见 COULD NOT VERIFY。

### 罗非昔布（Vioxx）
- [V] VIGOR（NEJM 2000）比较罗非昔布与萘普生（仅作史实，课文不写剂量）：平均约 9 个月内，罗非昔布组急性心梗的相对风险为 4.25 倍。APPROVe：18 个月后，心血管事件罗非昔布组每 100 人年 1.50 例 vs 安慰剂组 0.78 例，相对风险 1.92；总死亡和心血管死亡两组相近。Merck 于 2004 年 9 月 30 日宣布在全球自愿撤市。全球曾有超过 8000 万人用过罗非昔布。 — Wikipedia "Rofecoxib", https://en.wikipedia.org/wiki/Rofecoxib
  - 注意：该页**未给 VIGOR 与 APPROVe 的各组人数与事件数**；写课人只能用「每 100 人年 1.50 vs 0.78」这一组率，可据此说「绝对差约每 100 人年 0.7 例」。
  - 建议教学措辞：一项为期 18 个月的试验里，吃这种止痛药的人，每 100 人每年约有 1.5 次心血管事件，吃安慰剂的约 0.8 次——绝对差不到 1%，但用药的人有几千万。
- [~] 美国超额事件估计：维基正文称 FDA 分析师（David Graham）的模型估计 Vioxx 在上市 5 年里「may have caused between 88,000 and 139,000 heart attacks」，来源为 Graham 2004 年在美国参议院财政委员会的证词；导语写「88,000–140,000 例严重心脏病」。更正：维基把该估计归于 2004 年参议院证词，而非预设的「Graham et al. 2005 Lancet」（Lancet 论文本身未核到）。 — Wikipedia "Rofecoxib"（同上）
  - 建议教学措辞：一位 FDA 分析师估计，它在美国可能造成了约 9 万到 14 万例心脏病发作（这是模型估计，有争议）。

---

## 课 09 · 细菌与抗生素：只打敌人的药，和敌人的演化

### Semmelweis 与洗手
- [V] 维也纳总医院两个产科：第一产科（医生与医学生负责）1841–1846 年产褥热平均产妇死亡率约 10%，第二产科（助产士负责）平均不到 4%；仅 1846 年，第一产科 11.4%（4010 例分娩中 459 人死亡），第二产科 2.8%。1847 年，同事 Jakob Kolletschka 在尸检中被手术刀割伤后死亡，启发了 Semmelweis；他于 1847 年 5 月中旬在第一产科推行用氯化石灰（次氯酸钙）溶液洗手。第一产科死亡率：1847 年 4 月（洗手前）18.3%，6 月 2.2%，7 月 1.2%，8 月 1.9%；维基导语称「从 18% 降到 2% 以下」。主要著作《产褥热的病因、概念与预防》1861 年出版。 — Wikipedia "Ignaz Semmelweis", https://en.wikipedia.org/wiki/Ignaz_Semmelweis
  - 建议教学措辞：1847 年 5 月，塞麦尔维斯要求医生进产房前先用漂白粉水洗手；一个月内，产妇的死亡率从 4 月的 18% 掉到了 2% 左右。
  - 注意：18.3% 是单月（1847 年 4 月）的数字，不要与 1841–1846 年的平均 10% 混成一条序列；两组数字分开写。

### 青霉素
- [V] Fleming 在伦敦圣玛丽医院工作，1928 年 9 月 3 日度假归来，发现一块葡萄球菌培养皿被青绿色霉菌污染，霉菌附近的细菌不生长。1929 年 3 月 7 日把「霉菌汤滤液」命名为 penicillin；1929 年 5 月 10 日向 *British Journal of Experimental Pathology* 投稿，次月刊出；文章有错误、当时几乎无人注意。 — Wikipedia "History of penicillin", https://en.wikipedia.org/wiki/History_of_penicillin
- [V] Florey 与 Chain 的牛津团队小鼠实验：1940 年 5 月 25 日，8 只小鼠注射强毒链球菌，4 只给青霉素、4 只不给；到周日凌晨 3:30，4 只未治疗的全部死亡，治疗组全部存活（其中 1 只两天后死亡）。7 月 1 日的 50 只小鼠实验：25 只对照在 16 小时内全部死亡，治疗组除 1 只外 10 天后都还活着。Florey 称首次结果「a miracle」。*Lancet* 报告于 1940 年 8 月 24 日发表。 — 同上
  - 建议教学措辞：1940 年 5 月，牛津的弗洛里团队给 8 只感染了链球菌的老鼠分组：4 只打青霉素，4 只不打。第二天凌晨，不打的 4 只全死了，打了的 4 只都活着。
- [V] 1941 年 1 月 17 日，一名垂死的牛津女病人 Elva Akers 接受静脉注射作为毒性测试，无不良反应（仅作史实，课文不写剂量）。第一位因感染接受青霉素治疗的病人是警察 Albert Alexander，1941 年 2 月 12 日开始用药，起初好转，因药物用尽而复发，于 1941 年 3 月 15 日去世。 — 同上
  - 建议教学措辞：第一位用青霉素治感染的病人，是牛津的一名警察。他一度好转，但药不够了——这个故事后来被反复用来说「抗生素一定要吃够」，见下文 Llewelyn 2017。
- [V] 1945 年诺贝尔生理学或医学奖由 Alexander Fleming、Howard Florey、Ernst Chain 共享，表彰青霉素的发现与开发。 — 同上
- Ehrlich「魔弹」与 1910 年 Salvarsan：该页未提，见 COULD NOT VERIFY。

### 「吃完整个疗程」
- [~] Llewelyn MJ, Fitzpatrick JM, Darwin E, et al. *The antibiotic course has had its day*. BMJ 2017;358:j3418（2017 年 7 月 26 日，Analysis 文章）。论点：「必须吃完疗程」的建议缺乏证据；「提前停药会促进耐药」这一想法没有证据支持，而服用抗生素超过必要时长反而增加耐药风险；担心「治疗不足导致耐药」可追溯到早期抗生素时代（包括 Florey 1941 年的青霉素治疗，但当时并无证据表明失败源于耐药）；呼吁用临床试验确定最佳疗程。只来自检索摘要与新闻稿（BMJ 原页 403）。 — WebSearch 摘要，指向 https://www.bmj.com/content/358/bmj.j3418 、https://www.ox.ac.uk/node/1415406
  - 建议教学措辞：2017 年，英国一组传染病专家在《英国医学杂志》撰文，质疑「一定要吃完疗程」这句老话：他们认为没有证据显示提前停药会造成耐药，吃得比需要的更久反而会。这是一篇观点分析文章，不是试验；问题仍在研究中。（不得写成「吃一半就可以停」之类的建议。）

### 耐药的死亡负担
- [V] WHO（AMR fact sheet）：细菌耐药 2021 年与全球超过 470 万例死亡相关（「associated with more than 4.7 million deaths globally in 2021」，引 GBD 2021）；「抗菌药物的误用与滥用正在推动耐药病原体的产生与传播」。 — WHO Fact sheet "Antimicrobial resistance", https://www.who.int/news-room/fact-sheets/detail/antimicrobial-resistance
- [~] GRAM 项目，Lancet 2024（9 月），*Global burden of bacterial antimicrobial resistance 1990–2021: a systematic analysis with forecasts to 2050*：2021 年归因（attributable）死亡 114 万、相关（associated）死亡 471 万；预测 2050 年归因 191 万、相关 822 万（约增 75%）；2025–2050 年累计归因死亡约 3900 万、相关约 1.69 亿；南亚负担最重（2025–2050 年归因 1180 万）。只来自检索摘要（IHME、牛津大学、Wellcome、CIDRAP 新闻稿一致）。 — WebSearch 摘要，指向 https://healthdata.org/node/12105 、https://www.ox.ac.uk/news/2024-09-17-antibiotic-resistance-has-claimed-least-one-million-lives-each-year-1990
  - 注意「归因」与「相关」两个口径的区别：归因 = 若感染是敏感菌就不会死；相关 = 死者身上有耐药感染。课文必须写明口径，不得混用。
  - 建议教学措辞：按 2024 年发表的一项全球估计，2021 年约有 110 多万人直接因细菌耐药而死；照目前趋势，2025–2050 年累计可能达到约 3900 万。
- 更正提示：预设中 Murray et al. 2022（2019 年 127 万归因、495 万相关）本研究员**未能打开来源核实**，见 COULD NOT VERIFY；可改用上面的 GRAM 2024 数字（2021 年口径）。

---

## COULD NOT VERIFY

以下预设项研究员未能在打开的页面上核实，**一律禁止写入课文**：

- 课 05：Fagan 1975 NEJM 列线图（作者、年份、期刊均未核到）。
- 课 05：Cochrane Dinnes et al. **2022** 版「有症状者敏感度约 73%、特异度约 99.6%」——只打开了 2025 版（无症状者 55.0% / 99.5%）。
- 课 05：D-二聚体、BCSC 乳腺 X 线数据的敏感度/特异度。
- 课 05：JAMA Rational Clinical Examination 关于验前概率的表述。
- 课 06：Ahn, Kim & Welch 2014 的时间窗（1993–2011）、发病率与死亡率的具体数字（「约 15 倍」只来自检索摘要，已标 [~]）。
- 课 06：ERSPC 2009 NEJM 首报数字（需邀请 1410 人、需治疗 48 人等）。
- 课 06：Woods 2002 NEJM（魁北克）与 Schilling 2002 NEJM（德国）神经母细胞瘤筛查的具体结果。
- 课 06：Welch & Black 2010 JNCI 原文内容（只核到维基把它作为过度诊断定义的出处）。
- 课 07：Trevan 1927 与 LD50 的起源。
- 课 07：Hill 方程 / Emax 模型的标准表述（写课人可画示意曲线，但不得引出处）；累积因子公式的权威来源。
- 课 07：Paracelsus 用汞等有毒物质入药、该句为其辩护的背景细节。
- 课 07：「对乙酰氨基酚是**全球**药物性急性肝衰竭常见原因」——只核到「美国和英国最常见」。
- 课 08：上市前试验的典型总人数（「几千人」量级）——未找到可引的权威来源。
- 课 08：WHO 国际药物监测项目 1968 年成立、乌普萨拉监测中心。
- 课 08：VIGOR 与 APPROVe 的各组人数与事件原始计数（只核到 RR 4.25 与每 100 人年 1.50 vs 0.78）。
- 课 08：Graham et al. 2005 Lancet 论文本身（维基把 8.8–14 万的估计归于 Graham 2004 年参议院证词）。
- 课 08：Kefauver–Harris 修正案的具体条文内容（日期仅检索摘要，已标 [~]）。
- 课 09：Koch 1882 发现结核杆菌（日期、发表处）与 Koch 法则的原始表述。
- 课 09：Lister 1867 Lancet 抗菌法及截肢死亡率前后数字。
- 课 09：Ehrlich「魔弹」（Zauberkugel）一词与 1910 年 Salvarsan。
- 课 09：选择性毒性原理（细菌 70S 核糖体 / 细胞壁 vs 人的 80S）的来源条目（未检索到可引页面）。
- 课 09：最小抑菌浓度（MIC）定义与「突变选择窗」（Drlica & Zhao 2007 Clin Infect Dis）。
- 课 09：Murray et al. 2022 Lancet（2019 年 127 万归因、495 万相关）——未能打开来源；请改用 GRAM 2024（2021 年口径，已标 [~]）与 WHO fact sheet 的「2021 年相关死亡超过 470 万」[V]。

---

## 架构师补核（2026-12-07，主编本人打开页面）

- [V] Paul Ehrlich 提出「magic bullet」（德文 *Zauberkugel*）概念：一种只杀死目标病原体的理想药物（页面未给提出年份）。1909 年 Ehrlich 与助手秦佐八郎（Sahachiro Hata）发现第 606 号化合物砷凡纳明（arsphenamine，后称 Salvarsan）能对付梅毒的病原螺旋体。Ehrlich 1908 年与梅契尼科夫分享诺贝尔生理学或医学奖，表彰的是**免疫学**工作（不是 Salvarsan）。 — Wikipedia "Paul Ehrlich", https://en.wikipedia.org/wiki/Paul_Ehrlich
  - 更正：预设「1910 年 Salvarsan」——页面写 1909 年发现有效（1910 年上市一说本次未核）；课文写「1909 年发现」。不写「魔弹」的提出年份。
  - 建议教学措辞：埃尔利希想要一颗「魔弹」：只打病原体、不碰人。他和秦佐八郎试到第 606 号化合物，才找到一种能对付梅毒的。
- [V] 突变选择窗：Drlica K, Zhao X. *Mutant selection window hypothesis updated*. Clin Infect Dis 2007;44(5):681–688（PMID 17278059）。摘要：对每一种抗菌药与病原体的组合，都存在一个浓度区间，在其中「单步耐药突变株被选择性扩增」；区间上界是**突变预防浓度（MPC）**，用琼脂平板测得的静态参数；据此提出「以选择窗上界为准」的抗突变给药思路；耐药逐步获得时，选择窗会变宽。摘要**未定义 MIC**（MIC 作为「抑制细菌生长的最低浓度」这一通用说法，课文可用作一般名词解释，但不得引出处）。 — Europe PMC 摘要, https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=TITLE:%22mutant%20selection%20window%20hypothesis%20updated%22&resultType=core&format=json
  - 建议教学措辞：药的浓度若刚好够压住普通细菌、又压不住少数耐药突变株，等于替耐药菌清了场——这个浓度区间被称为「突变选择窗」。
  - 注意：课里部件用虚构的「敏感菌 / 耐药菌」与示意浓度单位，**不得**给真实药物的浓度或剂量；不得写成「吃药要多吃一点」之类的建议。
