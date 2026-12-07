# FACTS_prevention_chronic.md — 《医学的逻辑》课 10–14 事实底稿

研究日期：2026-12-07
**写课人只可使用本文件内容。**本文件之外的数字、人名、年份一律不得写入课文。

标记说明：
- `[V]` = 研究员打开了页面，并在页面里看到了该数字/措辞。
- `[~]` = 只有检索摘要/二手来源、来源之间有分歧、或只核到一部分；条目里写明分歧与建议措辞。
- 文末 `## COULD NOT VERIFY`：没核到的预设项，**一律禁止写入课文**。
- 「更正：…」= 主编预设与来源不符之处。

不是医疗建议；不收录真实药物给药剂量。

## 课 10 · 疫苗：一个人的账，一群人的账

- [V] 1954 年 Salk 灭活脊髓灰质炎疫苗现场试验（Francis Field Trial，由 Thomas Francis Jr. 主持）最终涉及美国 44 个州约 180 万儿童；约 44 万名儿童接种了一针或多针疫苗，约 21 万名接受安慰剂（无害培养液），约 120 万名未接种、作为「观察对照」。结果于 1955 年 4 月 12 日公布（罗斯福逝世十周年）。当时被称为史上最大的医学实验。 — Wikipedia "Polio vaccine", https://en.wikipedia.org/wiki/Polio_vaccine
  - 建议教学措辞：「1954 年，美国约 180 万名儿童参加了 Salk 疫苗试验，其中一部分地区用了安慰剂对照。」
- [V] 同页给出的效力：对 1 型脊灰病毒约 60–70%，对 2、3 型超过 90%，对延髓型（bulbar）脊灰 94%。 — Wikipedia "Polio vaccine", https://en.wikipedia.org/wiki/Polio_vaccine
  - 建议教学措辞：效力按病毒型别不同，1 型最低（约 60–70%）。
- [~] 检索摘要称：安慰剂对照在 11 个州使用、观察对照在 34 个州（州数之和与 44 州有出入，可能有州两种设计都有）；Francis 报告的有效率在安慰剂对照区为 80–90%，观察对照区为 60–70%。各摘要给出的接种/安慰剂人数互相矛盾。 — WebSearch 摘要（sciencehistory.org / PBS 等页面的片段），未打开原页
  - 建议教学措辞：只说「安慰剂对照区与观察对照区得出的效力不同」，不写具体州数。

- [V] **Salk 试验各组原始数字**（Francis et al. 1955 报告的表，经 R 包 HistData 的 `PolioTrials` 数据集转录；数据集注明出处为 Francis, Korn et al. 1955, "An Evaluation of the 1954 Poliomyelitis Vaccine Trials", *Am J Public Health* 45 增刊，及 Brownlee 1955 *JASA* 50:1005–1013）。
  随机安慰剂对照区（RandomizedControl）：
  | 组 | 人数 | 麻痹型病例 | 非麻痹型 | 误报 |
  |---|---|---|---|---|
  | 接种疫苗 Vaccinated | 200,745 | 33 | 24 | 25 |
  | 安慰剂 Placebo | 201,229 | 115 | 27 | 20 |
  | 未接种（家长未同意）NotInoculated | 338,778 | 121 | 36 | 25 |
  | 未完成接种 Incomplete | 8,484 | 1 | 1 | 0 |
  观察对照区（ObservedControl，二年级接种、一三年级作对照）：
  | 组 | 人数 | 麻痹型病例 | 非麻痹型 | 误报 |
  |---|---|---|---|---|
  | 接种疫苗 | 221,998 | 38 | 18 | 20 |
  | 对照（一、三年级）Controls | 725,173 | 330 | 61 | 48 |
  | 二年级未接种 Grade2NotInoculated | 123,605 | 43 | 11 | 12 |
  | 未完成接种 | 9,904 | 4 | 0 | 0 |
  — Rdatasets CSV of HistData::PolioTrials, https://vincentarelbundock.github.io/Rdatasets/csv/HistData/PolioTrials.csv ；数据集说明页 https://search.r-project.org/CRAN/refmans/HistData/html/PolioTrials.html
  - 研究员算术（写课人可复核）：安慰剂区麻痹型发病率 疫苗组 33/200,745 ≈ 16.4/10 万，安慰剂组 115/201,229 ≈ 57.1/10 万；RR ≈ 0.29，VE = 1 − RR ≈ 71%；绝对风险差 ≈ 40.7/10 万，即约每 2,460 名儿童接种避免 1 例麻痹型脊灰（一个流行季内）。观察对照区：38/221,998 ≈ 17.1/10 万 vs 330/725,173 ≈ 45.5/10 万，VE ≈ 62%。
  - 注意：未经家长同意而未接种的儿童发病率（121/338,778 ≈ 35.7/10 万）低于安慰剂组——这是「自选组不可比」的经典示例（Meier、Freedman 等教科书常用；本研究员只核到数字，未打开 Meier 原文）。
  - 建议教学措辞：「安慰剂区：疫苗组约 20 万人中 33 例麻痹型，安慰剂组约 20 万人中 115 例。」
- [~] 疫苗效力定义 VE = 1 − RR =（未接种组发病率 − 接种组发病率）/ 未接种组发病率。这是流行病学标准定义（CDC 教材等），本研究员未专门打开定义页面；上面的算术就是它的直接应用。
  - 建议教学措辞：「效力 70% 的意思是：接种者的发病风险只有未接种者的三成。」
- [V] Edward Jenner 1796 年 5 月 14 日用挤奶女工 Sarah Nelmes 手上牛痘疱的脓给其园丁 8 岁的儿子 James Phipps 接种；同年 7 月 1 日再给他接种天花物质（variolous material），未发病。1798 年发表 *An Inquiry Into the Causes and Effects of the Variolæ Vaccinæ*（页面导语亦写作 *Inquiry into the Variolae vaccinae known as the Cow Pox*）。 — Wikipedia "Edward Jenner", https://en.wikipedia.org/wiki/Edward_Jenner
  - 建议教学措辞：照上述写；注意 Phipps 是被故意「挑战」的——按今天的伦理不可接受，可一句点出。
- [V] 天花：最后一例自然病例于 1977 年 10 月确诊（索马里，Ali Maow Maalin——名字只在链接中出现，见下）；1978 年英国伯明翰一实验室发生最后一例已知致死病例；WHO 于 1980 年 5 月认证全球根除。估计 20 世纪天花造成 2.5 亿–5 亿人死亡（同页导语另写「多达 3 亿」——两数不一致，课文若用请写「数亿」）。 — Wikipedia "Smallpox", https://en.wikipedia.org/wiki/Smallpox
  - [~] 「1979 年 12 月全球根除认证委员会签字、1980 年 5 月 8 日第 33 届世界卫生大会正式宣布」的细分日期，本研究员未在页面看到；课文只写「1980 年 5 月，WHO 宣布天花根除」。
  - 建议教学措辞：「1980 年，世界卫生组织宣布天花已被根除——人类唯一根除的人类传染病。」（「唯一」一句本研究员未在页面专门核对，写课人可省略或写「第一种」。）
- [V] WHO 麻疹实况报道（fact sheet，页面日期 2026 年 11 月 27 日）：2025 年全球约 7.2 万人死于麻疹，多为 5 岁以下儿童；2025 年 MCV1（第一剂）覆盖率 84%（2019 年为 86%），两剂（MCV2）覆盖率 77%；2000–2025 年麻疹疫苗接种避免了超过 6,000 万例死亡。页面摘要中未给出 2025 年病例数。 — WHO Measles fact sheet, https://www.who.int/news-room/fact-sheets/detail/measles
  - 建议教学措辞：「WHO 估计，2025 年全球仍约有 7 万多人死于麻疹；第一剂覆盖率 84%，低于疫情前。」
- [V] Wakefield 等 1998 年 2 月 28 日在 *Lancet* 发表关于 12 名儿童的论文；*Lancet* 于 2010 年 2 月 2 日完全撤稿（称「连续转诊」与「经伦理委员会批准」的说法「已被证明是假的」）；英国医学总会（GMC）于 2010 年 5 月 24 日将其从医学注册中除名；2011 年 1 月 5 日 *BMJ* 发表 Brian Deer 的调查文章，配发社论称该论文为「elaborate fraud」（精心的造假）——此语出自 BMJ 社论，而非 Deer 本人。 — Wikipedia "Andrew Wakefield", https://en.wikipedia.org/wiki/Andrew_Wakefield
  - 建议教学措辞：「一篇只有 12 名儿童的论文，12 年后被撤稿，作者被吊销行医资格。」
- [V] Hviid, Hansen, Frisch & Melbye 2019, "Measles, Mumps, Rubella Vaccination and Autism: A Nationwide Cohort Study", *Ann Intern Med* 170(8):513–520（PMID 30831578）。丹麦 1999–2010 年出生的 657,461 名儿童，随访至 2013 年 8 月，共 5,025,754 人年；6,517 人确诊自闭症（129.7/10 万人年）。接种 MMR 对未接种的完全校正风险比 HR 0.93（95% CI 0.85–1.02）；各亚组、各时间窗均未见风险升高。局限：未逐一查阅病历。 — Europe PMC 摘要, https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:30831578&resultType=core&format=json
  - 建议教学措辞：「65 万多名丹麦儿童：接种与未接种者的自闭症风险没有差别（HR 0.93）。」
- [V] McNeil et al. 2016, "Risk of anaphylaxis after vaccination in children and adults", *J Allergy Clin Immunol* 137(3):868–878（PMID 26452420）。美国 Vaccine Safety Datalink：25,173,965 剂疫苗中确认 33 例疫苗引起的过敏性休克（anaphylaxis），总发生率 1.31/百万剂（95% CI 0.90–1.84）；三价灭活流感疫苗 1.35/百万剂。发生率不随年龄显著变化，多在接种后数小时内起病。 — Europe PMC 摘要（同上查询，EXT_ID:26452420）
  - 建议教学措辞：「约每百万剂 1 例多一点，且通常在接种后几小时内、可以在接种点处理。」（最后半句只是对「多在数小时内起病」的转述，不得夸大为「全部可救治」。）
- [V] Barlow et al. 2001, "The risk of seizures after receipt of whole-cell pertussis or measles, mumps, and rubella vaccine", *N Engl J Med* 345(9):656–661（PMID 11547719）。4 家大型 HMO，679,942 名儿童；MMR 接种 137,457 次，接种后第 8–14 天热性惊厥 RR 2.83（95% CI 1.44–5.55）；归因热性惊厥：MMR 每 10 万名儿童 25–34 例，全细胞百日咳 DTP 每 10 万 6–9 例（接种当天 RR 5.70）。 — Europe PMC 摘要, https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=TITLE:%22Contribution%20of%20vaccination%20to%20improved%20survival%22%20OR%20(AUTH:%22Barlow%20WE%22%20AND%20PUB_YEAR:2001%20AND%20TITLE:seizures)&resultType=core&format=json
  - 建议教学措辞：「MMR 后约每 3,000–4,000 名儿童多出 1 次热性惊厥，多在第 8–14 天。」（1/25–34 per 10 万 ≈ 1/2,900–1/4,000，研究员算术。）摘要里没有长期后遗症的数字，课文不要自行补「无后遗症」。
- [V] Whitney et al. 2003, "Decline in invasive pneumococcal disease after the introduction of protein-polysaccharide conjugate vaccine", *N Engl J Med* 348(18):1737–1746（PMID 12724479）。CDC 主动细菌核心监测（7 个地区、1,600 万人口），1998/1999 → 2001：侵袭性肺炎球菌病总发病率从平均 24.3 降至 17.3/10 万；2 岁以下儿童下降 69%（188.0 → 59.0/10 万），疫苗血清型下降 78%；**成人（未接种该疫苗）各年龄组下降 8%–32%**；青霉素不敏感菌株致病 2001 年比 1999 年低 35%。 — Europe PMC 摘要（EXT_ID:12724479 查询）
  - 建议教学措辞：「给婴儿打的疫苗，让没打的成年人发病也少了 8%–32%——这就是间接保护。」（摘要未逐项列出哪个年龄组降多少，课文不要说「老人降 32%」。）
- [V] Shattock et al. 2024, "Contribution of vaccination to improved survival and health: modelling 50 years of the Expanded Programme on Immunization", *Lancet* 403(10441):2307–2316（PMID 38705159）。WHO 扩大免疫规划（EPI，1974 年启动），对 14 种病原体建模：1974 年以来避免约 1.54 亿例死亡，其中 1.46 亿为 5 岁以下儿童、1.01 亿为 1 岁以下婴儿；平均每避免一例死亡获得 66 年完全健康寿命，共 102 亿年；疫苗贡献了全球婴儿死亡率下降的 40%（非洲区 52%）；2024 年 10 岁以下儿童活到下一个生日的可能性比「无疫苗」情景高 40%。这是**模型估计**。 — Europe PMC 摘要（同上 Shattock 查询）
  - 建议教学措辞：「一项模型研究估计，50 年免疫规划约避免了 1.5 亿例死亡（模型估计，而非逐个数出来的）。」

## 课 11 · 寿命：人类多活的几十年，有多少是医学给的

- [V] **全球出生时预期寿命**（Our World in Data，"Life expectancy" 序列；1950 年前用 Riley 2005 的估计，1950 年起用 UN World Population Prospects 2024）：1770 年 28.5 岁、1800 年 28.5 岁、1850 年 29.3 岁、1900 年 32 岁、1913 年 34.1 岁、1950 年 46.4 岁、2000 年 66.4 岁、2019 年 72.6 岁、2020 年 71.9 岁、2021 年 70.9 岁（新冠下探）、2023 年 73.2 岁（最新年份）。 — OWID grapher CSV, https://ourworldindata.org/grapher/life-expectancy.csv?csvType=filtered&country=OWID_WRL~GBR~SWE ；口径说明 https://ourworldindata.org/life-expectancy
  - 更正：预设「约 1800 年约 30 岁」——OWID 序列给 28.5 岁（1770 与 1800 相同，Riley 的粗估），课文写「不到 30 岁」。OWID 正文另写「1800 年没有任何地区超过 40 岁」。
  - 注意：1950 年前与 1950 年后来源不同（Riley vs UN WPP），属同一 OWID 拼接序列，课文可作一条曲线，但要说明早期为粗略估计。
  - 建议教学措辞：「两百年前，全世界平均出生时预期寿命不到 30 岁；2023 年约 73 岁。」
- [V] 同一 OWID 序列中的国家：瑞典 1751 年 38.4、1800 年 32.2、1850 年 44.7、1900 年 52.2、1950 年 71.1、2023 年 83.3 岁；英国 1850 年 42.8、1900 年 45.6、1950 年 68.6、2023 年 81.3 岁（英国 1800 年无值，1803 年 40.0）。 — 同上 CSV
  - 建议教学措辞：用瑞典一国的长序列最干净（同一来源）。
- [V] **15 岁时的剩余预期寿命**（法国，OWID 正文）：15 岁时预期可活到的总年龄，1816 年为 58 岁、2021 年为 83 岁；65 岁时，1816 年为 76 岁、2021 年为 86 岁。OWID 正文：儿童死亡的大幅下降在提高预期寿命中起了重要作用，但近几十年贡献小得多。 — OWID "Life expectancy", https://ourworldindata.org/life-expectancy
  - 注意：这里是「预期活到的年龄」（15 + 剩余年数），不是剩余年数本身——写课人请照此表述。
  - 建议教学措辞：「1816 年的法国，熬过 15 岁的人平均能活到 58 岁——出生时预期寿命低，主要是因为很多孩子没活过童年。」
- [V] McKeown 的著作：*The Modern Rise of Population*（1976）；*The Role of Medicine: Dream, Mirage, or Nemesis?*（1976 年 Rock Carling 讲座，Princeton 版 1980）。论点：18 世纪末以来的人口增长主要归因于经济条件改善，即更好的营养，而非卫生、公共卫生措施与医学进步。例证：英格兰与威尔士结核病死亡率在链霉素（1947）和 BCG 之前早已大幅下降。维基称 McKeown 后来承认了 20 世纪公共卫生的作用。 — Wikipedia "McKeown thesis", https://en.wikipedia.org/wiki/McKeown_thesis
  - [~] 维基页面列出 Szreter 1988 年发表于 *Social History of Medicine* 的论文 "The importance of social intervention in Britain's mortality decline c. 1850–1914: a reinterpretation of the role of public health"，用以说明批评者认为 McKeown 忽视了公共卫生（下水道、供水等社会干预）；但页面没有概述该文的具体论证。课文只写「Szreter 1988 认为 McKeown 低估了公共卫生干预（如供水与排污）的作用」，不展开细节。
  - 建议教学措辞：「McKeown 说：主要靠吃得好，不是靠医生。批评者说：还有干净的水和下水道——那也是有人刻意做的事。」
- [V] Cutler & Miller 2005, "The role of public health improvements in health advances: the twentieth-century United States", *Demography* 42(1):1–22（PMID 15782893）。美国大城市（1900–1936）：清洁水技术（过滤与加氯）约占总死亡率下降的近一半、婴儿死亡率下降的约四分之三、儿童死亡率下降的近三分之二；社会回报率超过 23:1；每挽救一人年约 500 美元（2003 年美元）。 — Europe PMC 摘要, https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:15782893&resultType=core&format=json
  - 注意：1900–1936 的年代范围出自预设，摘要概述中未出现具体年份——课文写「20 世纪初的美国大城市」。
  - 建议教学措辞：「过滤和加氯，大约贡献了美国大城市死亡率下降的一半。」
- [V] Bunker, Frazier & Mosteller 1994, "Improving health: measuring effects of medical care", *Milbank Q* 72(2):225–258（PMID 8007898）：估计本世纪（20 世纪）医疗的总效应约为预期寿命增加 5 年，另有约 2 年潜力。Bunker 1995, "Medicine matters after all", *J R Coll Physicians Lond* 29(2):105–112（PMID 7595883）：1950 年以来预期寿命增加的 7 年中，约 3 年归因于医疗；医疗还平均提供约 5 年慢性病不良生活质量的部分或完全缓解。 — Europe PMC 摘要（PMID 8007898, 7595883）
  - 建议教学措辞：「一项粗略估算：20 世纪多出的约 30 年寿命里，大约 5 年来自医疗本身。」（「约 30 年」不是 Bunker 摘要里的数字，写课人若要用，须用课 11 OWID 的同国数字自行说明，或删去。保守写法：「医疗大约贡献了 5 年。」）
- [V] Gompertz 1825, "On the Nature of the Function Expressive of the Law of Human Mortality, and on a New Mode of Determining the Value of Life Contingencies", *Phil Trans R Soc* 115:513–585。现代表述：成年早期以后，一年内的死亡概率大约每 8 年翻一番。Makeham 1860 加入一个与年龄无关的项（外因死亡）。 — Wikipedia "Gompertz–Makeham law of mortality", https://en.wikipedia.org/wiki/Gompertz%E2%80%93Makeham_law_of_mortality
  - 建议教学措辞：「成年以后，每过大约 8 年，一年内死亡的概率翻一倍。」
- [~] Omran 1971, "The epidemiologic transition. A theory of the epidemiology of population change", *Milbank Mem Fund Q* 49(4):509–538（PMID 5155251，题录已核；无摘要，三阶段内容——「瘟疫与饥荒时代」「大流行退潮时代」「退行性与人为疾病时代」——本研究员未在页面核到）。 — Europe PMC 题录
  - 建议教学措辞：只写「1971 年 Omran 提出『流行病学转变』：死因从传染病为主转向慢性病为主」，不写各阶段名称。
- [V] WHO 全球前十位死因（2023 年估计；fact sheet 页面日期 2026 年 10 月 2 日）：1 缺血性心脏病 950 万；2 卒中 680 万；3 慢性阻塞性肺病 360 万；4 下呼吸道感染 270 万；5 阿尔茨海默病及其他痴呆 210 万；6 糖尿病 200 万；7 气管、支气管和肺癌 180 万；肾脏疾病也在前十（页面摘要未给出第 8、10 位及肾病死亡数）。前十中 8 项为非传染性疾病。 — WHO "The top 10 causes of death", https://www.who.int/news-room/fact-sheets/detail/the-top-10-causes-of-death
  - [~] 抓取摘要称「非传染性疾病占全部死亡的 47%」「前十中非传染病占前十死亡的 88%」——47% 很可能是「前十位死因合计占全部死亡的比例」被误读（WHO 以往口径非传染病约占全部死亡七成以上）。此数字不得写入课文；非传染病总占比以《FACTS_body_counting.md》课 01 为准。
  - 建议教学措辞：「2023 年全球前七位死因：心脏病、卒中、慢阻肺、下呼吸道感染、痴呆、糖尿病、肺癌。」

## 课 12 · 风险因素：治疗一个数字，是为了避开一件事

- [V] 美国退伍军人管理局（VA）合作研究组：①1967 年 *JAMA* 202:1028–1034（PMID 4862069），题为 "Effects of treatment on morbidity in hypertension. Results in patients with diastolic blood pressures averaging 115 through 129 mm Hg"；②1970 年 *JAMA* 213:1143–1152（PMID 4914579），续报「舒张压平均 90–114 mmHg」的病人；③1972 年 *Circulation* 45:991–1004 第 3 报（年龄、舒张压、既往心血管病的影响）。 — Europe PMC 题录, https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=TITLE:%22Effects%20of%20treatment%20on%20morbidity%20in%20hypertension%22&resultType=core&format=json
- [~] 1967 年报告的各组数字（只来自 WebSearch 摘要中引述的 NLM 数字档案 OCR 片段与 Milbank 1969 文章，未打开原文）：143 名男性退伍军人，随机前舒张压平均 115–129 mmHg；活性药物组（氢氯噻嗪 + 利血平 + 肼屈嗪的联合方案——仅作史实，课文不写剂量）73 人，安慰剂组 70 人；安慰剂组 70 人中 27 人出现严重并发症（morbid events）；试验于 1967 年 5 月提前终止。治疗组的事件数（常被引为 2 例）**未核到**。 — WebSearch 摘要（digirepo.nlm.nih.gov, milbank.org 片段）
  - 建议教学措辞：「143 人，安慰剂组 70 人里有 27 人出了严重事件，试验因此提前叫停。」治疗组事件数在核到之前不要写，也不要算 NNT。
- [V] NCD-RisC 2021, "Worldwide trends in hypertension prevalence and progress in treatment and control from 1990 to 2019", *Lancet* 398(10304):957–980（PMID 34450083）。2019 年 30–79 岁高血压患者：女性 6.26 亿（5.84–6.68 亿）、男性 6.52 亿（6.04–6.98 亿）——合计约 12.8 亿（研究员加总）。2019 年患者中曾被诊断过的：女 59%、男 49%；接受治疗：女 47%、男 38%；血压得到控制：女 23%、男 18%。 — Europe PMC 摘要, https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=TITLE:%22Worldwide%20trends%20in%20hypertension%20prevalence%20and%20progress%20in%20treatment%22&resultType=core&format=json
  - 建议教学措辞：「2019 年，全球 30–79 岁约 12.8 亿人有高血压，其中只有大约五分之一血压控制住了。」
- [V] CAST 研究者 1989, "Preliminary report: effect of encainide and flecainide on mortality in a randomized trial of arrhythmia suppression after myocardial infarction", *N Engl J Med* 321(6):406–412（PMID 2473403）。心梗后每小时室性早搏 ≥6 次者；截至 1989 年 3 月 30 日，2,309 人进入药物滴定期，1,727 人（75%）早搏被初步压住后随机分组；平均随访 10 个月。恩卡尼/氟卡尼组 vs 安慰剂组：心律失常死亡或非致死性心脏骤停 33/730（4.5%）vs 9/725（1.2%），RR 3.6（95% CI 1.7–8.5）；**全因死亡 56/730（7.7%）vs 22/725（3.0%），RR 2.5（95% CI 1.6–4.5）**。（730/725 是恩卡尼与氟卡尼两药合并的比较组；第三种药莫雷西嗪未在此比较内。） — Europe PMC 摘要（同上 5 题查询，offset 100000）, https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=TITLE:%22Preliminary%20report:%20effect%20of%20encainide%20and%20flecainide%22&resultType=core&format=json
  - 研究员算术：绝对风险差 4.7 个百分点，约每 21 人用药多 1 人死亡（10 个月内）。
  - 建议教学措辞：「药把早搏压下去了，死亡却从 3.0% 升到 7.7%。」
- [~] Fleming & DeMets 1996, "Surrogate end points in clinical trials: are we being misled?", *Ann Intern Med* 125(7):605–613（PMID 8815760）。题录已核；Europe PMC 无摘要，文中具体论点未核。 — Europe PMC 题录
  - 建议教学措辞：只引题目（一个问句），不转述文中内容。
- [V] ILLUMINATE：Barter et al. 2007, "Effects of torcetrapib in patients at high risk for coronary events", *N Engl J Med* 357(21):2109–2122（PMID 17984165）。15,067 人随机（torcetrapib + 阿托伐他汀 vs 单用阿托伐他汀）；12 个月时 HDL-C 比基线升高 72.1%、LDL-C 降低 24.9%、收缩压升高 5.4 mmHg；心血管事件 HR 1.25（95% CI 1.09–1.44）；**全因死亡 HR 1.58（95% CI 1.14–2.19）**。摘要未给各组事件数。 — Europe PMC 摘要（同上查询）
  - 建议教学措辞：「『好胆固醇』升了七成，死亡风险却高了约六成（HR 1.58）。」
- [V] ACCORD 研究组 2008, "Effects of intensive glucose lowering in type 2 diabetes", *N Engl J Med* 358(24):2545–2559（PMID 18539917）。10,251 名 2 型糖尿病患者（平均 62.2 岁，基线中位 HbA1c 8.1%）；强化组目标 HbA1c <6.0%，标准组 7.0–7.9%；1 年时中位 HbA1c 6.4% vs 7.5%；平均随访 3.5 年（因死亡增加提前终止强化治疗）。主要终点（非致死心梗、非致死卒中或心血管死亡）352 vs 371，HR 0.90（95% CI 0.78–1.04）；**死亡 257 vs 203，HR 1.22（95% CI 1.01–1.46）**；需他人协助的低血糖与体重增加 >10 kg 均在强化组更多。摘要未给各组人数（约各半）。 — Europe PMC 摘要（同上查询）
  - 建议教学措辞：「把血糖压得更低，主要终点没显著改善，死亡反而多了（257 vs 203）。」
- [V] 4S：Scandinavian Simvastatin Survival Study Group 1994, "Randomised trial of cholesterol lowering in 4444 patients with coronary heart disease: the Scandinavian Simvastatin Survival Study (4S)", *Lancet* 344(8934):1383–1389（PMID 7968073）。血清胆固醇 5.5–8.0 mmol/L 的冠心病患者；中位随访 5.4 年；辛伐他汀使总胆固醇降 25%、LDL-C 降 35%、HDL-C 升 8%。**死亡：安慰剂 256（12%）vs 辛伐他汀 182（8%），RR 0.70（95% CI 0.58–0.85）**；6 年生存 87.6% vs 91.3%；冠心病死亡 189 vs 111（RR 0.58）；非心血管死亡 49 vs 46；主要冠脉事件 622（28%）vs 431（19%），RR 0.66；血运重建减少 37%。 — Europe PMC 摘要（同上查询）
  - [~] 各组人数：摘要未写；常引为辛伐他汀 2,223、安慰剂 2,221（未核）。课文用百分比（12% vs 8%）即可。
  - 研究员算术：绝对差约 4 个百分点（5.4 年），NNT ≈ 25–27。
  - 建议教学措辞：「4,444 人，5 年多：安慰剂组死了 12%，药物组 8%。」

## 课 13 · 癌症：身体里的一场演化

- [V] Nowell 1976, "The clonal evolution of tumor cell populations", *Science* 194:23–28（PMID 959840）。摘要提出：多数肿瘤起源于单个细胞，肿瘤进展由该原始克隆内部的遗传变异（及其后的选择）推动。这是一个理论性提议，摘要中没有数据。 — Europe PMC 摘要, https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:959840&resultType=core&format=json
  - 建议教学措辞：「1976 年 Nowell 提出：一个肿瘤是一个细胞的后代，在身体里不断变异、被筛选——一场演化。」
- [V] Knudson 1971, "Mutation and cancer: statistical study of retinoblastoma", *Proc Natl Acad Sci USA* 68(4):820–823。遗传型视网膜母细胞瘤比散发型发病更早、常双眼受累；Knudson 提出需要两次 DNA「打击」（two hits）：遗传型病人第一次突变（后来确定在 RB1 基因）是遗传来的、第二次后天获得；散发型两次都要后天获得。 — Wikipedia "Knudson hypothesis", https://en.wikipedia.org/wiki/Knudson_hypothesis
  - 建议教学措辞：「天生已经挨了一击的孩子，只差一击——所以更早发病，而且常常两只眼睛都长。」
- [V] 费城染色体：1960 年由宾夕法尼亚大学医学院的 David Hungerford 与 Peter Nowell 共同发现（慢性髓系白血病）；Janet Rowley 1972 年发现其机制是 9 号与 22 号染色体易位 t(9;22)，论文 1973 年发表；融合基因 BCR::ABL1 编码持续激活（"always on"）的酪氨酸激酶；第一个酪氨酸激酶抑制剂伊马替尼 2001 年在美国获批。 — Wikipedia "Philadelphia chromosome", https://en.wikipedia.org/wiki/Philadelphia_chromosome
  - [~] 预设「2001 年 5 月」获批的月份页面未写；课文只写「2001 年」。
  - 建议教学措辞：「从在显微镜下看见一条异常的染色体（1960），到专门打这个融合蛋白的药（2001），用了 41 年。」
- [V] GLOBOCAN 2022：Bray, Laversanne, Sung, Ferlay, Siegel, Soerjomataram & Jemal 2024, "Global cancer statistics 2022: GLOBOCAN estimates of incidence and mortality worldwide for 36 cancers in 185 countries", *CA Cancer J Clin* 74:229–263（PMID 38572751）。2022 年全球近 2,000 万新发癌症病例、970 万癌症死亡（均含非黑色素瘤皮肤癌）；约五分之一的人一生中会患癌，约九分之一的男性、十二分之一的女性死于癌症。新发：肺癌近 250 万（12.4%）、女性乳腺癌 11.6%、结直肠 9.6%、前列腺 7.3%、胃 4.9%。死亡：肺癌 180 万（18.7%）、结直肠 9.3%、肝 7.8%、女性乳腺 6.9%、胃 6.8%。预测 2050 年新发病例 3,500 万。 — Europe PMC 摘要, https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:38572751&resultType=core&format=json
  - 中文解读（Zhang et al. 2024 中华肿瘤杂志 46:710–721，PMID 39034807）给出更精确的数字：新发 1,996 万、死亡 974 万；肺癌新发 2,480,301 例、死亡 1,817,172 例。 — 同一 Europe PMC 查询
  - 建议教学措辞：「2022 年，全世界约 2,000 万人新确诊癌症，约 970 万人死于癌症。」
- [~] Hanahan & Weinberg 2000/2011 *Cell*「癌症的标志」——本研究员未打开页面（额度所限）。课文若提，只写「2000 年 Hanahan 与 Weinberg 把癌细胞的共同本领归纳为几条『标志』」，不写条数与年份细节以外的内容；最好不提。

## 课 14 · 观察性证据：不能随机分组时，怎么知道吸烟致癌

- [V] 英国医生研究（British Doctors Study）：1951 年 10 月，研究者写信给全英注册医生，约三分之二（40,701 人）回复入组，此后不再招募；研究持续到 2001 年；1954 年 Doll & Hill 发表 "preliminary report"；1956 年给出了吸烟增加肺癌风险的「令人信服的统计证据」。 — Wikipedia "British Doctors Study", https://en.wikipedia.org/wiki/British_Doctors_Study
- [V] Doll, Peto, Boreham & Sutherland 2004, "Mortality in relation to smoking: 50 years' observations on male British doctors", *BMJ* 328(7455):1519（PMID 15213107）。34,439 名男性英国医生，1951–2001 年随访 50 年。1900–1930 年出生、持续吸烟的男性平均比终身不吸烟者**早死约 10 年**；60、50、40、30 岁戒烟分别挽回约 **3、6、9、10 年**预期寿命。35–69 岁死亡概率（吸烟 vs 不吸烟）：1900–1909 年出生者 42% vs 24%；1920 年代出生者 43% vs 15%。从 70 岁活到 90 岁：按 1990 年代死亡率，吸烟者 7% vs 不吸烟者 33%。对约 1920 年出生者，持续吸烟约使各年龄死亡率增至三倍；50 岁戒烟使风险减半，30 岁戒烟几乎完全避免。 — Europe PMC 摘要, https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:15213107&resultType=core&format=json
  - 注意：维基页面另给「吸烟到 30/40/50/60 岁分别损失 0/1/4/7 年」——口径不同（损失 vs 戒烟挽回），不得与上面的「挽回 10/9/6/3 年」拼成一条序列；课文优先用 BMJ 摘要的数字。
  - 建议教学措辞：「一直吸烟的医生，平均早死约 10 年；30 岁戒烟几乎能把这 10 年全拿回来，60 岁戒也还能拿回约 3 年。」
- [V] Bradford Hill 1965, "The Environment and Disease: Association or Causation?", *Proc R Soc Med* 58(5):295–300。九条观点（按原文顺序）：强度 Strength、一致性 Consistency、特异性 Specificity、时间顺序 Temporality、生物学梯度 Biological gradient、合理性 Plausibility、连贯性 Coherence、实验 Experiment、类比 Analogy。Hill 称之为 "viewpoints"，常被误称为「Bradford Hill 准则（criteria）」。Hill 写道九条观点中没有一条能成为证明或否定因果的「indisputable evidence」，也没有一条是必要条件（"sine qua non"）。 — Wikipedia "Bradford Hill criteria", https://en.wikipedia.org/wiki/Bradford_Hill_criteria
  - 建议教学措辞：「Hill 自己说的是『九个看问题的角度』，不是一张打勾就能证明因果的清单。」
- [V] WHI 雌激素 + 孕激素试验：Writing Group for the WHI Investigators（Rossouw et al.）2002, "Risks and benefits of estrogen plus progestin in healthy postmenopausal women: principal results from the Women's Health Initiative randomized controlled trial", *JAMA* 288(3):321–333（PMID 12117397）。1993–1998 年在美国 40 个中心招募 16,608 名 50–79 岁、子宫完整的绝经后女性；激素组 8,506 人、安慰剂组 8,102 人（具体药物方案仅作史实，课文不写剂量）；计划 8.5 年，平均随访 5.2 年后提前终止。HR（名义 95% CI）与两组合计病例数：冠心病 1.29（1.02–1.63），286 例；浸润性乳腺癌 1.26（1.00–1.59），290 例；卒中 1.41（1.07–1.85），212 例；肺栓塞 2.13（1.39–3.25），101 例；结直肠癌 0.63（0.43–0.92），112 例；髋部骨折 0.66（0.45–0.98），106 例；总死亡 0.98（0.82–1.18）。**绝对风险**：每 1 万人年多 7 例冠心病、8 例卒中、8 例肺栓塞、8 例浸润性乳腺癌；少 6 例结直肠癌、5 例髋部骨折。 — Europe PMC 摘要, https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:12117397&resultType=core&format=json
  - 注意：摘要只给两组**合计**病例数，未给分组事件数；写课人用「每 1 万人年多 7 例」这一绝对数即可。
  - 建议教学措辞：「随机试验里，HR 1.29——每 1 万名女性每年多出约 7 例冠心病，而不是观察研究所暗示的减少。」
- [~] 护士健康研究（Stampfer 1991 NEJM / Grodstein）显示激素使用者冠心病风险较低、「健康使用者效应」——本研究员未打开页面。课文只能说「此前的观察性研究普遍显示用激素的女性心脏病更少」，不得写具体 RR。
- [V] 辛普森悖论的肾结石例子：Charig, Webb, Payne & Wickham 1986, "Comparison of treatment of renal calculi by open surgery, percutaneous nephrolithotomy, and extracorporeal shockwave lithotripsy", *BMJ (Clin Res Ed)* 292(6524):879–882（1986 年 3 月 29 日；PMID 3083922）。维基给出的 2×2×2 表：
  | 结石大小 | 治疗 A（成功/总数） | 治疗 B（成功/总数） |
  |---|---|---|
  | 小结石 | 81/87（93%） | 234/270（87%） |
  | 大结石 | 192/263（73%） | 55/80（69%） |
  | 合计 | 273/350（78%） | 289/350（83%） |
  — Wikipedia "Simpson's paradox", https://en.wikipedia.org/wiki/Simpson%27s_paradox
  - [~] 标签：维基写治疗 A「包括开放手术」、治疗 B「包括闭合（微创）手术」，未直接写「经皮肾镜」。Charig 原文的比较对象是开放手术、经皮肾镜（PCNL）和体外冲击波碎石；一般将 A = 开放手术、B = 经皮肾镜，但本研究员未打开原文核对。建议课文写「开放手术 vs 一种微创（经皮）手术」。
  - 建议教学措辞：「分开看，大结石、小结石都是开放手术成功率高；合起来看，却是微创手术高——因为难治的大结石多数被分去做了开放手术。」（263/350 的 A 组病人是大结石，B 组只有 80/350。）

## COULD NOT VERIFY

以下预设项本研究员未能核到，**一律禁止写入课文**：

- 课 10：天花根除认证的细分日期（1979 年 12 月委员会、1980 年 5 月 8 日世界卫生大会）——只核到「1980 年 5 月」。2025 年麻疹病例数（WHO 页面摘要未给）。Salk 试验的州数（11/34）只有检索摘要。
- 课 10：「天花是唯一被根除的人类传染病」——未在页面专门核对。
- 课 11：Szreter 1988 论文的具体论证内容（只核到题目与期刊）；Omran 1971 三阶段的名称；英格兰与威尔士的历史婴儿死亡率（同源成对数字）；WHO 2023 年前十死因中第 8、10 位及肾病死亡数；WHO 非传染病占全部死亡的比例（见课 11 的 [~] 条）。
- 课 12：弗明汉心脏研究 1948 年开始、Kannel 1961 年「risk factor」一词；VA 1967 治疗组事件数（常引为 2 例）与 1970 年续报的各组数字；Fleming & DeMets 1996 的具体论点；4S 各组人数（2,223/2,221）；Geoffrey Rose 1981/1985「预防悖论」（Sick individuals and sick populations, Int J Epidemiol 1985）——全部未核（Europe PMC 超时）。
- 课 13：Armitage & Doll 1954 Br J Cancer 多阶段模型（年龄的 5–6 次方、6–7 个阶段）；Hanahan & Weinberg 2000/2011「癌症的标志」；英国 CRUK 75 岁以上病例比例；伊马替尼获批的月份（2001 年 5 月）；Tomasetti & Vogelstein 2015「坏运气」；适应性治疗（Gatenby 2009；Zhang et al. 2017）。
- 课 14：Doll & Hill 1950 BMJ 病例对照研究的原始数字（如 649 名男性肺癌病人中不吸烟者人数 vs 对照）；Wynder & Graham 1950 JAMA；Fisher 1958 的体质/遗传混杂假说；Cornfield et al. 1959；1964 年美国卫生总监报告；护士健康研究（Stampfer 1991 / Grodstein）的 RR；Charig 1986 表中治疗 A/B 与具体术式的对应（见课 14 的 [~] 条）。

---

## 架构师补核（2026-12-07，主编本人打开页面）

- [V] Armitage P, Doll R. 1954, *British Journal of Cancer* 8(1):1–12。模型：一个肿瘤的起始需要一连串 r 次突变；原文中 r 通常在 5 到 7 之间；推出的发病率 ∝ 年龄的 (r−1) 次方——「一个人患癌的风险随年龄的某次幂上升」，适用于「多种常见癌症」（页面未逐一列出）。视网膜母细胞瘤只需 1–2 次突变。 — Wikipedia "Armitage–Doll multistage model of carcinogenesis", https://en.wikipedia.org/wiki/Armitage%E2%80%93Doll_multistage_model_of_carcinogenesis
  - 建议教学措辞：1954 年，阿米蒂奇和多尔注意到，许多常见癌症的发病率随年龄的五六次方往上涨；他们的解释是：一个细胞要攒够五到七次突变，才会变成癌。
  - 注意：课 13 部件里的「k 个阶段」是示意参数；可说「与阿米蒂奇和多尔的思路相同」，不得说部件曲线就是他们的数据。
- [V] Doll 与 Hill 1950 年的病例对照研究：在**伦敦 20 家医院**研究肺癌病人；起初怀疑柏油路面或汽车尾气，结果发现吸烟是病人唯一的共同点。原文结论（维基引）：「The risk of developing the disease increases in proportion to the amount smoked. It may be 50 times as great among those who smoke 25 or more cigarettes a day as among non-smokers.」页面**未给病人与对照的人数**。 — Wikipedia "Richard Doll", https://en.wikipedia.org/wiki/Richard_Doll
  - 建议教学措辞：1950 年，多尔和希尔在伦敦 20 家医院比较了肺癌病人和其他病人的吸烟习惯，结论是：风险随吸烟量上升，每天 25 支以上的人可能是不吸烟者的 50 倍。
  - 「649 名男性肺癌病人中只有 2 人不吸烟」等原始计数仍未核，**禁止写**。
- [V] E 值：VanderWeele TJ, Ding P. *Sensitivity Analysis in Observational Research: Introducing the E-Value*. Ann Intern Med 2017;167(4):268–274。定义（摘要）：E 值是一个未测量的混杂因素，在已测协变量条件下，需要与暴露**和**结局**同时**具有的、在风险比尺度上的最小关联强度，才能把观察到的关联完全解释掉；E 值大，说明需要很强的未测混杂才能抹掉这个效应。摘要**没有给公式**。 — Europe PMC 摘要, PMID 28693043
  - 写课须知：部件里的公式「E = RR + √(RR × (RR − 1))」可作为部件内的计算（BIBLE §5 已用 spec_check3.js 核过算术），但课文**不得**说「这是 VanderWeele 与 Ding 给出的公式」——可写「按 2017 年提出的『E 值』思路，部件算出……」。
- [~] Cornfield J, Haenszel W, Hammond EC, Lilienfeld AM, Shimkin MB, Wynder EL. *Smoking and lung cancer: recent evidence and a discussion of some questions*. J Natl Cancer Inst 1959;22(1):173–203（PMID 13621204，题录已核；无摘要）。文中关于「假想混杂因素必须在吸烟者中多出至少 9 倍」的论证**未核**。 — Europe PMC 题录
  - 建议教学措辞：只可写「1959 年，康菲尔德等六位研究者撰文回应了『也许是别的什么同时导致吸烟和肺癌』的质疑」，不写倍数。
- [~] Rose G. *Sick individuals and sick populations*. Int J Epidemiol 1985;14(1):32–38（PMID 3872850）。摘要：病因学面对两个不同问题——个体病例的决定因素，与人群发病率的决定因素；「首要的关切应当始终是发现并控制发病率的原因」。「大量低风险者产生的病例多于少数高风险者」（预防悖论）的原句**未在摘要中核到**。
  - 建议教学措辞：「1985 年，罗斯区分了两个问题：为什么是这个人得病，和为什么这个人群得病多。」可以用部件演示「低风险的大多数贡献了多数病例」，但不得把这句话当作罗斯原话引用。
