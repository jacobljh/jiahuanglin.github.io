# RESEARCH.md — 《生命的逻辑》事实研究员统一规则

所有路径相对仓库根 `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`。

## 0. 你是谁、产出什么

你是《生命的逻辑》（21 课中文通识生物学系列，课表见 `tools/bio_qa/lessons.json`；若该文件还没写好，以本文件 §5 的课表为准）的**事实研究员**。你只产出你的提示里点名的 FACTS 文件（`tools/bio_qa/facts/FACTS_<名字>.md`）。后面的写课人**只能使用这些文件里的事实**，所以：你没核到的，必须诚实标出；你核错的，会原样进入课文。

没有适用的 Skill——忽略任何 skill system-reminder。你的第一个动作必须是 WebFetch 或 WebSearch（若这些工具是 deferred，先用 ToolSearch 加载）。**不要启动子 agent（do not spawn agents）。**不要改 FACTS 以外的任何文件。不要启动 http.server、浏览器或 headless Chrome。

机器规则（16 GB Mac）：重任务（整套测试、lint、build、EPUB）一律经 `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command>`，一次一个，不得后台或并行。研究员一般用不到。

## 1. 配额与工作方法（前几轮的教训：研究员中途耗尽检索额度，大量条目只能进「未核实」）

1. 总共约 **40 次** 检索/抓取。**先做 ★ 项**（必须有），再做其余。课 00 与课 09 的条目（若在你的范围里）最先做：主编要用它们写样板课。
2. **优先直接 WebFetch 稳定页面**（比 WebSearch 便宜、命中率高）：`https://en.wikipedia.org/wiki/…`、`https://zh.wikipedia.org/wiki/…`、Britannica、期刊摘要页（`nature.com`、`science.org`、`pnas.org`、`academic.oup.com/genetics`、`royalsocietypublishing.org`、`journals.plos.org`、`elifesciences.org`、`pubmed.ncbi.nlm.nih.gov`、`ncbi.nlm.nih.gov/pmc`）、WHO / CDC 数据页、`nobelprize.org`、Darwin Online（`darwin-online.org.uk`）、BioNumbers（`bionumbers.hms.harvard.edu`）。一个维基页面常能一次核到 3–5 条：先想好一页能核哪些条目。WebSearch 只在你不知道网址时用。某站拒绝抓取就换站，不要重试同一个。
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

- **数字**：数字 + 单位 + 年份 + 口径（哪种生物、什么条件、谁测的）+ 来源；**不同来源的数字不得拼成一条序列**。生物学数字常是「数量级」：写清是典型值、范围还是单次测量。
- **研究/论文**：作者、年份、题目、期刊卷页；一句话的核心结论（你读到的摘要或原文）；有无重要批评或复制失败。
- **历史**：谁、哪年、在哪发表/提出；常见的误传要标出（例如「某句话其实不是某人说的」）。
- **引文**：只摘短句（≤15 个英文词或 ≤30 个汉字），注明出处页面。
- **有争议的问题**（年代估计、R₀ 范围、生命起源的场所、某些演化解释）：并列写出各方证据与限定条件，给出强度，不替任何一方下结论。
- **流行病与健康数字**：必须带年份和机构（WHO 20xx 年报告…），写「截至某年」。

## 4. 中立、红线与范围

- 演化、共同祖先与深时间（地球约 45 亿年）是已确立的科学；写成事实，不制造「两派之争」。但也不嘲笑任何信仰。
- 人类变异：不对任何人群排名；遗传力是群体统计量，不是「某个人身上有百分之几来自基因」。
- 健康内容不是医疗建议。只核事实，不写「你应该怎么做」。
- 与姊妹课重叠的内容（化学第 14 课的 DNA 双螺旋与碱基配对；心理学第 11 课的神经元与动作电位、第 16 课的双生子与遗传力、第 24 课的人格遗传力；人类学第 12 课的种族、第 13 课的人类起源；酒的逻辑第 01 课的酵母发酵），只给本课要用的最小事实。

## 5. 课表与各课预设（★ = 必须有）

课号 → 文件：00–03 `FACTS_foundations.md` · 04–08 `FACTS_genes.md` · 09–10 `FACTS_selection.md` · 11–13 `FACTS_history_of_life.md` · 14–17 `FACTS_interactions.md` · 18–20 `FACTS_humans_finale.md`。

**00 导览：为什么生物看起来像被设计过。** ★ Paley《Natural Theology》1802 钟表类比；★ 达尔文《物种起源》出版日期 1859-11-24（及首印册数，若核到）；达尔文论「极度完善的器官」眼睛那段（《起源》第 6 章）的短句；★ Nilsson & Pelger 1994（Proc R Soc B）眼睛演化的保守估计（世代数，约 36 万代？）；★ Dawkins 1986《The Blind Watchmaker》的 weasel 程序（目标句、字母数、大约多少代）以及它被批评的地方（目标是固定的）；★ Dobzhansky 1973 "Nothing in biology makes sense except in the light of evolution"（期刊、年份）；地球年龄 4.54 ± 0.05 Gyr；科学共识（如美国国家科学院声明或 Pew 2009 科学家调查的百分比）。
**01 活着：一种必须不停花能量才能维持的状态。** ★ Schrödinger《What Is Life?》1944 与「负熵」；★ Prigogine 1977 年诺贝尔化学奖与耗散结构；★ 人的静息代谢功率约 80–100 W（或每天约 2000 kcal）；★ 人体每天周转的 ATP 量约等于体重（来源与口径）；★ 细胞内 ATP 水解的实际 ΔG 约 −50 到 −60 kJ/mol，远离平衡；★ NASA 的生命工作定义（Joyce 1994，"a self-sustaining chemical system capable of Darwinian evolution"）；蛋白质周转速度（人每天合成约多少克蛋白质，若核到）。
**02 细胞：为什么生命被装进又小又多的口袋。** ★ 细胞学说：Hooke 1665《Micrographia》、Schleiden 1838、Schwann 1839、Virchow 1855 "omnis cellula e cellula"；★ 典型尺寸：大肠杆菌约 1–2 µm 长、典型真核细胞 10–100 µm；★ Thiomargarita namibiensis 最大约 0.75 mm（Schulz 1999 Science）；★ Thiomargarita magnifica 约 1 cm（Volland et al. 2022 Science）以及它靠什么做到（大液泡、膜包 DNA）；★ 小分子在水中的扩散系数（葡萄糖、O₂ 约 10⁻⁹ m²/s 量级），蛋白质在细胞质中更慢；★ 人体细胞数约 3×10¹³（Sender, Fuchs & Milo 2016 PLoS Biol）与人体细菌数；最小的自由生活细胞（支原体）尺寸。
**03 代谢：细胞怎么把阳光和糖换成能花的零钱。** ★ ATP 水解 ΔG°′ ≈ −30.5 kJ/mol；★ 有氧呼吸每个葡萄糖约 30–32 个 ATP（旧教科书 36–38）与发酵 2 个；★ 葡萄糖完全氧化 ΔG°′ ≈ −2870 kJ/mol；★ 光合作用效率：理论上限 C3 约 4.6%、C4 约 6%（Zhu, Long & Ort 2008），作物实际约 1% 量级；★ Crabtree 效应（酵母在高糖下即使有氧也发酵）；★ Pfeiffer, Schuster & Bonhoeffer 2001 Science 速率–产量权衡；Mitchell 化学渗透 1978 诺贝尔奖；ATP 合酶（Boyer & Walker 1997 诺贝尔奖）。
**04 中心法则：一份四个字母写的说明书，怎么被读成蛋白质。** ★ Crick 中心法则 1958（及 1970 Nature 重申）；★ Nirenberg & Matthaei 1961 poly-U → 苯丙氨酸；密码子全部破译的年份（约 1966）；★ 64 个密码子 = 61 个有义 + 3 个终止，20 种标准氨基酸，AUG 起始；遗传密码近乎通用、存在变体（线粒体）；★ 人类基因组约 3.1 Gb（T2T 2022：3.055 Gb）、蛋白编码基因约 2 万（T2T 数字）、编码序列占约 1–2%；★ 镰状细胞贫血：HBB 一个碱基替换（GAG→GTG，Glu→Val）——Ingram 1956/1957；核糖体翻译速度（细菌约 15–20 aa/s，真核约 5–6 aa/s，若核到）。
**05 基因调控：同一份说明书，为什么造出不同的细胞。** ★ Jacob & Monod 1961 乳糖操纵子（J Mol Biol），1965 诺贝尔奖；★ 人体细胞类型数（经典约 200；新估计数百，如 Hatton et al. 2023 PNAS 约 400）；★ Gurdon 1962 青蛙核移植、Takahashi & Yamanaka 2006 Cell iPS 细胞，2012 诺贝尔奖；★ Gardner, Cantor & Collins 2000 Nature 人工双稳态开关（toggle switch）；Waddington 1957 表观遗传景观；Hox 基因与 1995 诺贝尔奖（Lewis, Nüsslein-Volhard, Wieschaus）；ENCODE 2012「80% 有生化功能」的说法与 Graur 等 2013 的批评（[~]）。
**06 突变：抄写必然出错，而且错得不看需要。** ★ Luria & Delbrück 1943 Genetics 波动测验（题目、结论），1969 诺贝尔奖；★ Lederberg & Lederberg 1952 影印平板；★ DNA 复制错误率：聚合酶本身约 10⁻⁴–10⁻⁵，加校对约 10⁻⁷，再加错配修复约 10⁻⁹–10⁻¹⁰ /碱基/次复制；★ 人类生殖系突变率约 1.2×10⁻⁸ /bp/代、每个孩子约 60–70 个新突变、父亲年龄效应（Kong 2012 Nature；Jónsson 2017 Nature）；★ RNA 病毒突变率 10⁻⁶–10⁻⁴ /核苷酸/次感染（Sanjuán et al. 2010 J Virol）；突变效应分布：多数中性或有害（Eyre-Walker & Keightley 2007 Nat Rev Genet）；Cairns 1988「适应性突变」争议（[~]）。
**07 遗传：孩子为什么像父母，差异又为什么不会被冲淡。** ★ Mendel 1865 年 2、3 月在布尔诺宣读、1866 年发表《Versuche über Pflanzen-Hybriden》；★ 他报告的 F2 比例（如圆粒 5474 : 皱粒 1850）；豌豆植株数（常说约 2.8 万株，[~]）；★ 1900 年 de Vries、Correns、Tschermak 重新发现；★ Fleeming Jenkin 1867 对融合遗传的反驳（North British Review）；★ Hardy 1908（Science）与 Weinberg 1908；Fisher 1918 用孟德尔遗传解释连续变异；★ 人类二倍体 46 条染色体（Tjio & Levan 1956 更正 48）。
**08 遗传力：「多少由基因决定」是一个问错了的问题。** ★ 遗传力定义（广义 H²、狭义 h²，是方差之比，群体统计量）——Visscher, Hill & Wray 2008 Nat Rev Genet；★ 身高遗传力约 0.8（来源与人群）；★ 身高的长期上升：NCD-RisC 2016 eLife（荷兰男性约 182.5 cm；韩国女性一个世纪增加约 20 cm 等，按原文）；★ Polderman et al. 2015 Nat Genet 双生子荟萃分析（约 50 年、1450 万对、平均遗传力 49%）；★ Lewontin 1970 的种子类比（组内遗传力不说明组间差异）；Turkheimer et al. 2003 社经地位调节遗传力，及 Tucker-Drob & Bates 2016 荟萃（美国有、美国外不明显）[~]；★ 苯丙酮尿症 PKU：单基因遗传病，却可通过饮食控制（Følling 1934；新生儿筛查 Guthrie 1960 年代）。
**09 自然选择：指数增长撞上有限资源。（样板课，最先做）** ★ Malthus 1798《An Essay on the Principle of Population》；达尔文 1838 年读 Malthus（自传）；★ 1858-07-01 林奈学会联合宣读 Darwin–Wallace 论文；★ 达尔文《起源》第 3 章的大象计算（约 740–750 年后约 1900 万头，版本差异）；★ Grant 夫妇：Boag & Grant 1981 Science，1977 年 Daphne Major 干旱后中地雀喙深变化（数字按原文）；★ Lenski 长期演化实验 LTEE：1988-02-24 开始、目前代数、约 31,500 代出现利用柠檬酸（Blount et al. 2008 PNAS）；★ 育种者方程 R = h²S（Lush）；Haldane 1924 选择的数学理论；桦尺蛾 Cook et al. 2012 Biol Lett（[~] 若只有摘要）；抗生素耐药作为选择的例子（数字留给课 17）。
**10 漂变：小群体里，运气比优势更大。** ★ Wright 1931 Genetics《Evolution in Mendelian Populations》；Fisher 1930《The Genetical Theory of Natural Selection》；★ Kimura 1968 Nature 中性理论、King & Jukes 1969 Science；★ 新突变固定概率：Haldane 1927 约 2s、Kimura 1962 公式；★ Buri 1956 果蝇漂变实验（107 个种群、每代 16 只、bw⁷⁵、19 代）；★ 北象海豹瓶颈（1890 年代约多少只 → 今天多少）；猎豹遗传多样性低（[~]）；人类有效种群大小约 1 万（[~]）。
**11 物种与生命之树：从差异里读出没人见过的历史。** ★ Mayr 1942 生物学物种概念；Dobzhansky–Muller 不相容；★ Zuckerkandl & Pauling 1962/1965 分子钟；★ Jukes & Cantor 1969 校正；★ Woese & Fox 1977 PNAS 古菌、Woese, Kandler & Wheelis 1990 三域；★ 已描述物种约 120–200 万、估计约 870 万真核物种（Mora et al. 2011 PLoS Biol）；★ 人–黑猩猩单核苷酸差异约 1.23%（Chimpanzee Sequencing Consortium 2005 Nature）；★ 达尔文 1837 年笔记 B 的「I think」树图；Hug et al. 2016 Nature Microbiology 新生命之树；内源性逆转录病毒的嵌套分布作为共同祖先证据（[~]）。
**12 生命的起源：第一个会复制的东西从哪来。** ★ 地球年龄 4.54 Gyr；★ 最古老化石证据：3.48 Ga Dresser 组叠层石、3.7 Ga Isua（Nutman 2016，Allwood 2018 质疑）——标 [~] 与争议；★ LUCA 年代：Moody et al. 2024 Nature Ecology & Evolution 约 4.2 Ga 及其蛋白数；Weiss et al. 2016 Nat Microbiol 355 个蛋白家族；★ Miller 1953 Science；★ Gilbert 1986 Nature「RNA world」；★ Cech 与 Altman 1989 诺贝尔奖（核酶）；核糖体肽基转移中心是 RNA（Ban, Nissen, Steitz 2000 Science；2009 诺贝尔奖）；★ Eigen 1971 误差阈值（Naturwissenschaften）与「Eigen 悖论」；目前最好的 RNA 聚合酶核酶能复制多长（Wochner 2011 Science / Attwater 2018 等，[~]）；深海热液喷口假说（Martin & Russell 2003；Lost City 2000 年发现）。
**13 多细胞：细胞为什么愿意放弃自己繁殖。** ★ Grosberg & Strathmann 2007（Annu Rev Ecol Evol Syst）多细胞至少独立起源约 25 次；★ Ratcliff et al. 2012 PNAS 雪花酵母；★ Margulis（Sagan）1967 内共生学说；线粒体源于 α-变形菌；真核细胞出现年代（[~]）；★ 癌症作为「作弊」：Aktipis et al. 2015 Phil Trans R Soc B；★ Weismann 种质学说（1892）；盘基网柄菌中的作弊（Strassmann et al. 2000 Nature）；寒武纪大爆发约 538.8 Ma（ICS）。
**14 生态：能量一级一级往上流，每一级都漏掉大半。** ★ Lindeman 1942 Ecology 营养动力学；★ 营养级传递效率约 10%、范围约 5–20%（Pauly & Christensen 1995 Nature 等）；★ Elton 1927 数量金字塔；★ Colinvaux 1978《Why Big Fierce Animals Are Rare》；★ 全球净初级生产力约 105 Pg C/yr（Field et al. 1998 Science，海陆约各半）；★ Bar-On, Phillips & Milo 2018 PNAS 生物量分布（总约 550 Gt C；植物约 450；细菌约 70；动物约 2；人约 0.06；家畜约 0.1；野生哺乳动物约 0.007）；Lotka 1925 / Volterra 1926；哈德逊湾猞猁–雪兔约 10 年周期（[~]）；黄石狼与营养级联（[~]，有争议）。
**15 性与红皇后：为什么要花双倍代价去找另一半。** ★ Maynard Smith 1978《The Evolution of Sex》「两倍代价」；★ Van Valen 1973 Evolutionary Theory 红皇后；★ Hamilton 1980 Oikos；★ Morran et al. 2011 Science 线虫 + 沙雷氏菌（自交种群灭绝、异交种群存活）；★ Lively 1987 Nature 新西兰泥螺（雄性比例与吸虫感染率）；★ Carroll 1871《Through the Looking-Glass》红皇后的原句；Muller 棘轮 1964；蛭形轮虫长期无性（[~]）。
**16 免疫：在你身体里跑的一场演化。** ★ Burnet 1957 克隆选择学说；1960 诺贝尔奖（Burnet & Medawar）；★ Tonegawa V(D)J 重组 1976/77、1987 诺贝尔奖；★ 抗体潜在多样性与一个人实际的 B 细胞库大小（[~]）；★ 体细胞高频突变速率约 10⁻³ /bp/次分裂；亲和力成熟的倍数（[~]）；★ Jenner 1796；天花根除 1980-05-08 世界卫生大会宣布；胸腺阴性选择中被淘汰的比例（[~]）。
**17 传染病：一个数决定流行还是熄灭。** ★ Kermack & McKendrick 1927 Proc R Soc A；★ 群体免疫阈值 1 − 1/R₀（Fine, Eames & Heymann 2011 CID）；★ 麻疹 R₀ 常引 12–18，Guerra et al. 2017 Lancet ID 综述的更宽范围；季节性流感、SARS-CoV-2 祖先株 R₀（[~]，写年份）；★ WHO 麻疹最新年度估计（病例与死亡，写年份）与 95% 覆盖率目标；★ 抗菌素耐药：Murray et al. 2022 Lancet（2019 年 127 万归因死亡、495 万相关死亡）；Fleming 1945 诺贝尔演讲的警告；★ John Snow 1854 宽街水泵；毒力演化：澳大利亚兔子与黏液瘤病毒（Fenner）。
**18 神经：会动的身体为什么需要快信号。** ★ 神经传导速度：无髓 C 纤维约 0.5–2 m/s、有髓粗纤维约 80–120 m/s；★ 乌贼巨轴突直径（约 0.5–1 mm）与传导速度；★ Hursh 1939：有髓纤维速度约 6 m/s 每 µm 直径；无髓纤维速度约随直径的平方根增长；★ 海绵与扁盘动物没有神经元；★ 秀丽隐杆线虫 302 个神经元（White et al. 1986）；跳跃式传导（Tasaki 1939；Huxley & Stämpfli 1949）；髓鞘出现在有颌脊椎动物（[~]）；捕蝇草的电信号（[~]）。
**19 人类的演化：一个年轻的物种，一张很浅的家谱。** ★ 人–黑猩猩分化约 6–7 Ma（[~]，写范围）；★ 走出非洲约 5–7 万年前；★ 非洲以外人群约 2% 尼安德特人血统（Green 2010 Science；Prüfer 2014）；Pääbo 2022 诺贝尔奖；丹尼索瓦人与美拉尼西亚人（[~]）；★ Ramachandran et al. 2005 PNAS 杂合度随离东非距离线性下降（连续创始者效应）；Prugnolle et al. 2005 Curr Biol；★ 人类遗传多样性低于黑猩猩等大猿（Prado-Martinez et al. 2013 Nature）；Rosenberg et al. 2002 Science（约 93–95% 在群体内）；Tishkoff et al. 2009 Science 非洲多样性最高。
**20 收官：用一台引擎读懂生命。** ★ 大肠杆菌实验室条件下约 20 分钟一代；★ 人类世代间隔约 27 年（Wang et al. 2023 Science Advances）；★ Gould & Lewontin 1979「拱肩」（适应主义的边界）；Gould & Vrba 1982 扩展适应（exaptation）；Dobzhansky 1973（若课 00 已核，可引用该条）。

## 6. 最终回复（一小段）

文件路径与大小；`[V]` / `[~]` / `COULD NOT VERIFY` 各多少条；哪些 ★ 项没核到；你纠正了预设里的哪些错误。
