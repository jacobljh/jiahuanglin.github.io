# FACTS_inference — 《计算心智》课 01–03

- 课号范围：01 感知是推断 · 02 高效编码 · 03 预测编码
- 研究日期：2026-12-07（"截至"指 2026 年 12 月）
- **写课人只可使用本文件内容。** 没在本文件里的事实，不得写进课文；`COULD NOT VERIFY` 下的条目一律禁止写入。
- 标记：`[V]` = 研究员打开了页面并看到该内容（付费论文写「据摘要」；摘要多经 Europe PMC REST 记录读取，即 PubMed 同源摘要）。`[~]` = 只核到一部分 / 二手 / 来源分歧。`[def]` = 定义、数学或概念出处。
- 等级徽章：`{A|B|C|D} \`key\``，A 稳健 / B 成立但有限定 / C 有争议 / D 站不住。复用《心理学》key 的条目写「复用 psy key」。

## 课 01 《感知是推断：两条线索，一个后验》

### 历史与框架

- [V] Helmholtz 在《Handbuch der physiologischen Optik》（生理光学手册，1856–1867 分三卷出版）第 3 卷（1867）提出「无意识推断」（unbewusster Schluss / unconscious inference）。英译本 *Treatise on Physiological Optics*（Southall 译，美国光学学会 1924–25）。 — Wikipedia「Unconscious inference」条（指针），引 Helmholtz 1867, Leipzig: Voss
  - 建议教学措辞：「19 世纪的 Helmholtz 在《生理光学手册》第三卷（1867）里说，知觉是一种我们意识不到的推断。」旧课文「Helmholtz，19 世纪，无意识推断」——**对**，可加「1867」。
- [V] Gregory 沿 Helmholtz 把知觉比作「预测性的假设」（like predictive hypotheses of science），并用错觉作为视觉所用的知识与工作规则的证据。 — Gregory RL, 1997, Phil Trans R Soc Lond B 352:1121–1127, doi:10.1098/rstb.1997.0095（据摘要）
  - 建议教学措辞：「Gregory 把知觉说成大脑提出的假设，错觉就是假设押错了的时候。」
- [V] Knill & Pouget 2004 综述提出「贝叶斯编码假说」（Bayesian coding hypothesis：大脑以概率分布表征感觉信息），并在摘要里明说：支持该假说的**神经生理数据几乎不存在**（almost non-existent）。 — Knill DC, Pouget A, 2004, Trends Neurosci 27:712–719, doi:10.1016/j.tins.2004.10.007（据摘要）
  - 建议教学措辞：「行为层面的贝叶斯模型很成功；但『神经元用概率分布编码』在 2004 年还几乎没有直接证据——这一分界一直延续到今天。」

### 线索整合：Ernst & Banks 2002

- [V] {B} `ernst-banks-2002` Ernst & Banks 测量了视觉与触觉各自估计物体高度的方差，用它们构造最大似然（MLE）整合器；该模型的预测与人在视-触任务中的表现「非常相似」；视觉主导出现在视觉方差低于触觉方差时（即权重随可靠性变化）。 — Ernst MO, Banks MS, 2002, "Humans integrate visual and haptic information in a statistically optimal fashion", Nature 415:429–433, doi:10.1038/415429a（据摘要）
  - 等级理由：可靠性加权的方向在多种感觉对、多个团队中重复（Rohde, van Dam & Ernst 2016 教程综述称「many modality pairs and perceptual tasks」符合 MLE）；但也有系统性的不足：Arnold et al. 2019 Sci Rep 发现视听时间频率与空间位置的整合收益**达不到**精度加权求和的预测，并认为精度加权「不是人类跨通道知觉的普遍性质」；Rahnev & Denison 2018 BBS 把「cue combination 中的错误加权」列为八类次优之一。所以「按可靠性加权」稳，「统计最优」有边界。
  - 建议教学措辞：「在视-触判断高度这类任务里，人对两条线索的加权很接近『按可靠性加权』的最优公式；但在别的感觉组合里，整合收益常常比最优预测小。」
  - [V] 原文细节（全文 PDF 已打开，NYU 课程阅读材料副本 cns.nyu.edu/~david/courses/perceptionGrad/Readings/ErnstBanks-Nature2002.pdf）：**4 名**观察者（22–33 岁，不知实验目的，右利手）；刺激为平均高 55 mm 的横条；视觉噪声通过随机立体点深度位移加入，幅度为 3 cm 深度阶差的 **0、67、133、200%**（触觉不加噪声）；无反馈；视-触冲突 Δ 在 −6 到 +6 mm 之间（视、触高度差从不超过 11%），事后询问时无人察觉冲突。结果：视觉噪声 0% 时视觉辨别阈约为触觉阈的一半，200% 时超过触觉阈的两倍；MLE 预测的视-触阈**总是低于**同噪声水平下的视觉单独阈与触觉单独阈，**实测**视-触阈与预测「相似」；噪声低时视觉权重高、噪声高时低——无噪声时行为像「视觉捕获」，噪声大时像「触觉捕获」。作者在讨论中注明：冲突很大时神经系统可能采用稳健估计（discount 离群线索），本实验冲突从不超过 11%。
  - 建议教学措辞（补）：课文须写出 N = 4（心理物理实验常用少数被试；每人试次数本研究员未核，不要写）。
- [V] Rohde, van Dam & Ernst 2016：一篇教你设计/分析最优线索整合实验的教程；概述称多种感觉对与任务中，观察者按单通道可靠性加权、遵循 MLE 规则以最大化精度。 — Rohde M, van Dam LCJ, Ernst M, 2016, Multisensory Research 29:279–317, doi:10.1163/22134808-00002510（据摘要）
  - 建议教学措辞：只可作「这一结果被许多实验沿用」的出处，不是独立的元分析。
- [V] {B} `cue-combo-suboptimal` Arnold, Petrie, Murray & Johnston 2019：视听时间频率与空间位置线索的组合有跨通道优势，但优势**小于**精度加权求和的预测；作者认为精度加权组合不是人类跨通道知觉的普遍性质。 — Arnold DH et al., 2019, Sci Rep 9:5155, doi:10.1038/s41598-018-37888-7（据摘要）
  - 等级理由：作者称与其他已发表观察一致；Rahnev & Denison 2018 汇总了类似的 cue combination 错误加权文献。方向（并非处处最优）可靠，具体在哪些任务上偏离仍有分歧。
  - 建议教学措辞：「也有实验发现，两条线索合起来的好处没有公式预测的那么大。」
- [def] 两条独立高斯线索的 MLE（等价于平坦先验下的后验均值）：ŝ = w₁x₁ + w₂x₂，wᵢ = (1/σᵢ²)/(1/σ₁² + 1/σ₂²)；合并方差 σ² = σ₁²σ₂²/(σ₁²+σ₂²) ≤ min(σ₁², σ₂²)。写课人可在页上推导。

### 先验：光从上方、空心面具、慢速先验

- [V] Ramachandran 1988：明暗恢复形状（shape from shading）是一种全局运算，假设整幅图只有一个光源；只由明暗定义的三维形状也能作为似动的标记。 — Ramachandran VS, 1988, "Perception of shape from shading", Nature 331:163–166, doi:10.1038/331163a0（据摘要）
  - 建议教学措辞：1988 Nature 摘要里写的是「单一光源」假设；**「光从上方」**的明确表述在下一条 1992 年论文的摘要里。
  - 更正：预设把「光从上方先验」挂在 Ramachandran 1988 Nature 331:163 上——该文摘要只提「单一光源」；「光在上方（相对视网膜坐标）」见 Kleffner & Ramachandran 1992。课文引光从上方时请引 1992（或两篇并引）。
- [V] Kleffner & Ramachandran 1992：明暗恢复形状至少包含两条「假设」——场景只有一个光源、光从「上方」照来（相对**视网膜**坐标）；该「上方照明」假设主要依赖视网膜坐标，而不是重力坐标。 — Kleffner DA, Ramachandran VS, 1992, Percept Psychophys 52:18–36, doi:10.3758/bf03206757（据摘要）
  - 建议教学措辞：「把一张凸起的圆点图倒过来，它会变成凹坑——视觉系统默认光从（你的视网膜的）上方来。」
- [V] {B} `light-from-above-learned` Adams, Graf & Ernst 2004：「光从上方」先验会随主动经验（触摸反馈）而改变，且这种适应能泛化到另一项任务；作者结论是先验被与环境的互动经验不断调整。 — Adams WJ, Graf EW, Ernst MO, 2004, Nat Neurosci 7:1057–1058, doi:10.1038/nn1312（据摘要）
  - 等级理由：单篇短报告；方向与「先验可学」的广泛文献一致，但本研究员未核独立重复，故 B（不是 A）。
  - 建议教学措辞：「这条先验不是写死的：让人用手摸一阵『光从下方来』的世界，他的先验就会挪一点。」
- [V] 空心面具错觉（hollow-face illusion）：凹面面具在超过一定距离观看时看起来是凸的，即使双眼立体视也如此；单眼观看、针孔观看会加强错觉。 — Koessler T, Hill H, 2015, i-Perception 6(4), doi:10.1177/0301006615599304（据摘要，PMC4934646）
  - 建议教学措辞：「凹进去的面具，远一点看就『鼓』出来——『脸是凸的』这条先验强到能压过双眼深度线索。」现象可引此文；Gregory 常用此例的具体出处本研究员未核（见 COULD NOT VERIFY）。
- [V] {B} `weiss-slow-prior-2002` Weiss, Simoncelli & Adelson 2002：在「初始测量有噪声」与「慢速运动比快速更常见」两条假设下，用标准估计理论构造的速度估计器能解释多种运动「错觉」（如低对比度下运动显得更慢一类现象）。 — Weiss Y, Simoncelli EP, Adelson EH, 2002, "Motion illusions as optimal percepts", Nat Neurosci 5:598–604（据摘要；Europe PMC 记录 doi 10.1038/nn0602-858）
  - 等级理由：慢速先验后续被定量测量（如 Stocker & Simoncelli 2006 Nat Neurosci，本研究员未打开核对）；但先验形状因人而异，且某些条件下高对比度/外周运动反而显快，属有限定。未核独立重复页面，故 B 偏保守。
  - 建议教学措辞：「如果大脑默认『东西多半走得慢』，那么在信号模糊时把速度往慢里估，正是最优估计的结果。」括号里的具体错觉例子（低对比度显慢）摘要没有点名，写课人只说「多种运动错觉」。

### 批评与分级

- [V] 复用 psy key `perception-bayes`（A）：知觉把带噪输入与先验规律结合（定性论断）。
- [V] 复用 psy key `perception-bayes-optimal`（C）：大脑（近乎）最优贝叶斯 / 神经元字面上执行贝叶斯公式。本课依据：Bowers & Davis 2012、Rahnev & Denison 2018、Knill & Pouget 2004 的「神经证据几乎不存在」。
- [V] Bowers & Davis 2012「Bayesian just-so stories」：三点批评——(1) 心理学里的证据弱：先验、似然、效用函数可被任意调整以拟合数据，使模型不可证伪，且很少比更简单的非贝叶斯理论预测得更好；(2) 神经科学证据更弱：有神经群体「可以」做贝叶斯计算的数学分析，几乎没有「确实这样做」的证据；(3) 质疑以理性分析约束心理学理论的做法。 — Bowers JS, Davis CJ, 2012, Psychol Bull 138:389–414, doi:10.1037/a0026450（据摘要）
  - 建议教学措辞：「批评者说：只要先验和代价函数能随意调，几乎任何行为都能被讲成『最优』。」
- [V] Griffiths, Chater, Norris & Pouget 2012 回应：Bowers & Davis 没有准确刻画贝叶斯建模的动机与用法，也没有拿该框架与具体替代理论比较。 — Griffiths TL et al., 2012, Psychol Bull 138:415–422, doi:10.1037/a0026884（据摘要）
- [V] Rahnev & Denison 2018 BBS：综述八类次优知觉决策（判断标准的放置/维持/调整不当、速度-准确性权衡不当、信心评分不当、线索整合错误加权、多种错觉与偏差等），并主张该领域放下「是否最优」之争，转向建立并检验详细的观察者模型。 — Rahnev D, Denison RN, 2018, Behav Brain Sci 41:e223, doi:10.1017/S0140525X18000936（据摘要，PMC6110994）
  - 建议教学措辞：「与其问『人是不是最优』，不如问『人用的是什么模型、哪里偏离了最优、为什么』。」

### 数学与 ML 镜像

- [def] 贝叶斯定理：p(s|x) ∝ p(x|s)p(s)。后验 = 似然 × 先验（归一化）。
- [def] Kalman 滤波（Kalman 1960, "A New Approach to Linear Filtering and Prediction Problems", Trans. ASME J. Basic Eng. 82:35–45）：线性高斯系统中按「预测」与「测量」各自的方差加权合并，增益 K = P/(P+R)；形式上就是上面的两线索可靠性加权，只是一条「线索」来自上一时刻的预测。出处信息为常识性书目，研究员未打开原文页面。

### 补充：慢速先验的定量测量；Cox 定理

- [V] Stocker & Simoncelli 2006：人的视觉速度知觉在定性上符合一个把带噪测量与「偏好较低速度」的先验最优结合的贝叶斯观察者；他们用扩展的观察者模型从速度辨别的心理物理数据**直接推断**先验形状与内部噪声：对所有被试模型都在宽范围刺激参数下准确描述数据；推断出的先验尾部明显**重于高斯**；内部噪声幅度约与刺激速度成正比，并与对比度成反比。 — Stocker AA, Simoncelli EP, 2006, Nat Neurosci 9:578–585, doi:10.1038/nn1669（据摘要）
  - 对 `weiss-slow-prior-2002` 的影响：这是同一研究圈（Simoncelli 组）的定量扩展，不是独立团队重复，B 维持不变。
- [~] 「低对比度下运动显得更慢」的经典心理物理报告：Thompson P, 1982, "Perceived rate of movement depends on contrast", Vision Res 22:377–380, doi:10.1016/0042-6989(82)90153-5（书目已核；Europe PMC 无摘要，内容未核）。写课人若要举「低对比度显慢」，只能写「早在 1982 年就有报告（Thompson）」并配合 Weiss 2002 的解释，不能给出具体百分比。
- [V] Cox 定理：从三条要求——可比性（似然度用实数表示）、「常识」（随证据合理变化）、一致性（不同推导路径给出同一结果）——推出：存在一个把似然度映射到 [0,1] 的函数 w 和正数 m，使 wᵐ 满足概率的乘法规则与补规则（得到有限可加性，不是可数可加性）。原始表述：Cox RT, 1946, "Probability, frequency and reasonable expectation", Am J Phys 14(1):1–10；扩展：Cox 1961, *The Algebra of Probable Inference*, Johns Hopkins Univ. Press；Jaynes 2003, *Probability Theory: The Logic of Science*（Cambridge UP）第 1–2 章把它当基石。**限定**：Halpern 1999（J Artif Intell Res 10:67–85, "A counterexample to theorems of Cox and Fine"）指出原始公设在数学上不严谨，去掉一些不直观的隐含假设就有反例；需补充技术性假设（如 Arnborg & Sjödin 的额外公设）才能得到严格证明。 — Wikipedia「Cox's theorem」（指针，引上述原始文献；本研究员未打开原始论文）
  - 旧课文核对：「Cox 定理：任何一致的信念更新都必须服从概率」——**过强**。更正措辞：「Cox（1946）证明：如果你想用一个实数表示信念强度，并要求它满足几条看起来很合理的一致性要求，那么它必须（在重新标度后）遵守概率的加法和乘法规则。后来有人指出，这个证明还需要一些额外的技术假设。」不要写「任何」「必须」而不带前提。

## 课 02 《高效编码：神经元该把有限的脉冲花在哪》

### 源头：Attneave 1954 与 Barlow 1961

- [~] Attneave 1954，"Some informational aspects of visual perception"，Psychological Review 61(3):183–193，doi:10.1037/h0054663（书目已核，Europe PMC 记录无摘要）。「图像中的信息集中在轮廓与角点（曲率变化最大处）」这一内容核心本研究员**未打开原文**核对；Simoncelli & Olshausen 2001 摘要把 Attneave (1954) 与 Barlow (1961) 并列为「用信息论把环境统计与神经反应联系起来」（coding efficiency）的提出者。
  - 建议教学措辞：「1954 年 Attneave、1961 年 Barlow 先后提出：可以用信息论来问『感觉系统为什么长成这样』。」关于「轮廓与角点」与「Attneave 的猫」只能在写课人另有出处时使用（见 COULD NOT VERIFY）。
- [~] Barlow 1961，"Possible principles underlying the transformations of sensory messages"，收于 Rosenblith WA (ed.), *Sensory Communication*, MIT Press, pp. 217–234 —— 书目信息为广泛引用的标准书目，页码本研究员未打开书页核对；「冗余削减」（redundancy reduction）是其核心主张，见下条 Barlow 2001 摘要的自述。
  - 建议教学措辞：「Barlow（1961）：感觉系统的一项任务，是把输入里的冗余去掉。」
- [V] Barlow 2001「Redundancy reduction revisited」：原始假说**错在**过分强调压缩编码与节省神经元数量，**对在**指出冗余的重要性；它真正指向的方向是概率与统计在神经科学中的压倒性地位——神经表征应被看作对「当前环境中各假设为真的概率」的近似估计，供贝叶斯式决策使用。 — Barlow H, 2001, Network 12:241–253, doi:10.1080/net.12.3.241.253（据摘要）
  - 建议教学措辞：「四十年后 Barlow 本人修正：去冗余本身不是目的；重要的是利用冗余里的统计规律去推断。」这是课 02 → 课 03 的天然接口。
- [V] Simoncelli & Olshausen 2001 综述：长期假设是感觉神经元通过进化与发育适应了其输入信号的统计性质；新的统计模型与计算工具使人们能在单个神经元与神经群体层面开始**实验检验**高效编码假说。 — Simoncelli EP, Olshausen BA, 2001, Annu Rev Neurosci 24:1193–1216, doi:10.1146/annurev.neuro.24.1.1193（据摘要）

### Laughlin 1981：苍蝇的对比度曲线 = 自然对比度的累积分布

- [V] {B} `laughlin-1981` 苍蝇复眼中一类一级中间神经元（first order interneurons；即大单极细胞 LMC——这一名称见 Park & Pillow 摘要中的 "large monopolar cell"）的对比度–反应函数，近似于自然场景中对比度水平的**累积概率分布**；初等信息论表明这种匹配使神经元最有效地编码对比度起伏。 — Laughlin S, 1981, "A simple coding procedure enhances a neuron's information capacity", Z Naturforsch C 36(9–10):910–912, doi:10.1515/znc-1981-9-1040（据摘要）
  - 等级理由：数据本身（曲线与累积分布吻合）多年来被反复引用；「为什么吻合」的解释受到挑战：Park & Pillow（Bayesian efficient coding，NIPS 2017 初版；期刊版 PLoS Comput Biol 2026）重分析 Laughlin 的原始数据，发现测得的非线性用「最小化 Lp 重构误差、p = 1/2」比用「信息最大化」解释得更好，称其「推翻了一个四十年的解释」。曲线与累积分布吻合 = 稳；「这证明了信息最大化」= 有争议。所以给 B，不给 A。物种层面：摘要写 fly（Park & Pillow 写 blowfly，丽蝇）。
  - 建议教学措辞：「苍蝇这类神经元的反应曲线，几乎就是自然界对比度的累积分布——常见的对比度分到更多的反应级别。经典解释是『这样能传最多信息』；2026 年的一篇重分析认为，另一种目标（减小重构误差）拟合得更好。曲线吻合是事实，最优的是哪个目标仍在争论。」
- [V] {B} `bayes-efficient-coding` Park & Pillow「Bayesian efficient coding」：把高效编码写成四个要素——刺激先验、编码模型、容量约束、作用在后验上的损失泛函；经典高效编码是「损失 = 后验熵」（最大化互信息）的特例，换损失泛函得到的最优码可以截然不同；去相关（decorrelation）在低噪声下对经典目标最优，但对惩罚大误差的目标可能不利；重分析 Laughlin 丽蝇 LMC 数据（见上）。 — Park IM, Pillow JW, 2026, PLoS Comput Biol 22(11):e1014894, doi:10.1371/journal.pcbi.1014894（据摘要，PMC13747246；Europe PMC 记录年份 2026）
  - 等级理由：理论框架 + 对单一数据集的重分析；尚未见独立团队检验（期刊版 2026 年才发表），故 B 偏宽——若写课人把「推翻」当结论，降为 C。
  - 建议教学措辞：「『最优』要先说清楚：对什么目标最优。目标一换，最优的编码就变了。」
- [def] 对一个有界、无噪声、输出级数有限的信道，若输入分布为 p(x)，令 y = F(x)（F 为累积分布函数）可使 y 在输出区间上均匀分布，从而使输出熵最大——即图像处理中的「直方图均衡」。出处：Laughlin 1981 的论证（摘要中的 "elementary information theory"）；数学可在页上推导。
- [def] 熵 H = −Σ p log₂ p（Shannon 1948, "A Mathematical Theory of Communication", Bell System Technical Journal 27:379–423, 623–656）。书目为标准书目，本研究员未打开页面。
- [V] {B} `adaptive-rescaling-2000` Brenner, Bialek & de Ruyter van Steveninck 2000：在动态环境中，感觉系统的输入/输出关系随环境统计而变——输入动态范围变化时，输入/输出关系会重新缩放，使反应范围匹配输入范围；作者给出直接证据：这种缩放对每种信号分布都被设定在使信息传输最大的位置。 — Brenner N et al., 2000, Neuron 26:695–702, doi:10.1016/S0896-6273(00)81205-2（据摘要）
  - 等级理由：适应性重缩放在多种系统（视网膜对比度适应等）中有大量后续工作，但本研究员只核到此一篇摘要；「恰好最大化信息」的定量论断有限定。摘要只写 "a sensory system"——具体是苍蝇哪种神经元未在摘要中核到，课文不要写神经元名。
  - 建议教学措辞：「Laughlin 的曲线是为『平均的世界』调好的；后来发现，系统还会随当下环境的变化范围实时重调这条曲线。」

### 视网膜的「预测编码」：Srinivasan, Laughlin & Dubs 1982

- [V] {B} `srinivasan-1982` 中心–周边拮抗的感受野可理解为：周边对邻近感受器信号取加权平均，作为对中心信号的**统计预测**，再从中心实际信号中减去，从而压缩输出范围、让中间神经元的整个动态范围用于编码一小段强度，使细节在后级噪声中仍可检测；该方案也减少空间冗余。所需抑制场的形状由统计估计理论导出：强烈依赖信噪比，弱依赖空间相关的范围；理论预测的感受野像 X 型视网膜神经节细胞，并预测低光强下抑制周边应变弱、变弥散——这一点在苍蝇复眼一级中间神经元中被「明确证实」（unequivocally demonstrated）；理论还推广到时间域以解释苍蝇中间神经元的相位性反应。 — Srinivasan MV, Laughlin SB, Dubs A, 1982, "Predictive coding: a fresh view of inhibition in the retina", Proc R Soc Lond B 216:427–459, doi:10.1098/rspb.1982.0085（据摘要）
  - 等级理由：低光下周边变弱的预测在苍蝇中被证实，与脊椎动物视网膜在暗适应下周边减弱的经典观察方向一致（后者本研究员未单独核）；但「周边抑制就是为了预测编码」只是若干功能解释之一（也可由去相关/白化等价表述）。B。
  - 建议教学措辞：「1982 年就有人把视网膜的『中心减周边』读成：用邻居预测我，只把预测不了的那部分送出去——这正是『预测编码』一词最早的神经科学用法之一。」
  - 注：「最早用法之一」中的「之一」必须保留；本研究员没有核过这是否为该术语在神经科学中的首次使用。

### 稀疏编码：Olshausen & Field 1996；ICA：Bell & Sejnowski 1997

- [V] {A} `olshausen-field-1996` 一个寻找自然图像**稀疏**线性编码的学习算法，会自己长出一整套局部化、有朝向、带通的基函数，类似哺乳动物初级视皮层简单细胞的感受野；此前的无监督算法没有一个能产生覆盖图像空间且同时具备这三种性质的完整集合；稀疏码的输出之间统计独立性更高。 — Olshausen BA, Field DJ, 1996, Nature 381:607–609, doi:10.1038/381607a0（据摘要）
  - 等级理由：「稀疏/独立性目标 + 自然图像 → Gabor 样滤波器」这一计算结果被独立方法重现：Bell & Sejnowski 1997 用 infomax/ICA 得到类似的局部化、有朝向滤波器（下一条）。A 只给「算法会学出 V1 样感受野」这一计算结果；「V1 因此就是在做稀疏编码」是更强的、未被同等证实的论断（见 `efficient-coding-hypothesis`）。
  - 建议教学措辞：「只告诉算法『用尽量少的活跃单元重建自然图像』，它就自己学出了像 V1 简单细胞的边缘检测器。这说明稀疏是一个足够的原则——不说明它是大脑唯一的原则。」
- [V] Bell & Sejnowski 1997：非线性 infomax 网络（对稀疏、超高斯分量即执行 ICA）在自然场景上学到局部化、有朝向的滤波器，部分呈 Gabor 样，类似稀疏最大化网络的结果；与 PCA、ZCA 白化相比，ICA 滤波器在自然图像上的输出更稀疏（峰度更高），并类似视皮层简单细胞感受野。 — Bell AJ, Sejnowski TJ, 1997, "The 'independent components' of natural scenes are edge filters", Vision Res 37:3327–3338, doi:10.1016/S0042-6989(97)00121-1（据摘要，PMC2882863）
  - 建议教学措辞：「换一种目标（让输出彼此独立），得到的也是边缘检测器。」

### 能量预算（与《心理学》共享）

- [V] 脑 ≈ 体重的 2%，≈ 全身氧耗（因而热量）的 20%。 — Raichle & Gusnard 2002, PNAS 99:10237–10239, doi:10.1073/pnas.172399499。**心理学 §00 已有此条**（tools/psy_qa/facts/FACTS_T1.md 第 33 行），本研究员未重新打开，照搬其标记 [V]。
  - 建议教学措辞：「大脑约占体重 2%，却用掉约 20% 的能量。」「约 20 瓦」只能写成「大约 20 瓦（即静息全身约 100 瓦的 20%）」——心理学 FACTS 记为 [~]，未找到直接写「20 W」的原始文献。
- [V] Attwell & Laughlin 2001（大鼠灰质的**模型估算**）：动作电位与谷氨酸的突触后效应预计分别消耗约 47% 与 34% 的信号能量，静息电位 13%，谷氨酸回收 3%；每个皮层神经元每秒多 1 个动作电位，氧耗增加 145 mL/100 g 灰质/小时；信号能耗占脑总能耗的很大部分，因而有利于节能的神经编码；估算预测使用**同时活跃神经元 ≤ 15%** 的分布式编码。 — Attwell D, Laughlin SB, 2001, J Cereb Blood Flow Metab 21:1133–1145, doi:10.1097/00004647-200110000-00001（据摘要）
  - 更正/限定（来自心理学 FACTS_T1 第 35 行，[~]）：该分配被 Howarth, Gleeson & Attwell 2012（J Cereb Blood Flow Metab 32:1222–1232）修订为突触后谷氨酸受体 50%、动作电位 21%、静息电位 20%、递质释放 5%、回收 4%。**不要把 2001 年的比例当成人类事实**；若要引比例，引 2012 修订版并注明是皮层模型估算。
- [V] {C} `lennie-2003` Lennie 2003：估算人类皮层单个脉冲的能量代价，再由皮层已知能耗推算：脉冲代价高，严重限制能**同时被显著激活**的神经元数量——「可能少于 1%」；因此大脑既需要依赖极少活跃神经元的表征编码，也需要按任务需求在皮层区域间灵活分配能量（这解释了局部血流调控与选择性注意的必要性）。 — Lennie P, 2003, "The cost of cortical computation", Curr Biol 13:493–497, doi:10.1016/S0960-9822(03)00135-0（据摘要）
  - 等级理由：这是一个基于能耗参数的估算，不是测量；估算依赖每个脉冲的能量代价，而该代价已被后续工作（Howarth et al. 2012 等）修订；Attwell & Laughlin 2001 用相近方法得到的上限是 ≤ 15%——两个估算相差一个数量级以上。数量级「少数」稳，具体百分比有争议。
  - 建议教学措辞：「按能量账估算，人类皮层里能同时『全力放电』的神经元只占很小一部分——一种估算是不到 1%，另一种是不超过 15%。不管哪个，都逼着大脑用稀疏的编码。」两个数字必须一起出现，并标明是估算、口径不同。

### 给高效编码假说整体定级

- [V] {B} `efficient-coding-hypothesis` 高效编码假说（感觉神经元的编码被环境统计与资源约束塑造，以较少资源传递较多有用信息）。 — 依据：Laughlin 1981；Srinivasan et al. 1982；Olshausen & Field 1996；Bell & Sejnowski 1997；Brenner et al. 2000；Simoncelli & Olshausen 2001 综述
  - 等级理由：早期感觉系统中多条独立证据（苍蝇 LMC、视网膜中心–周边、适应性重缩放、自然图像训练出 V1 样滤波器）方向一致；但限定很多：(1) Barlow 2001 本人承认原版过分强调压缩与节省神经元；(2) Park & Pillow 2026 表明「最优」随所选目标而变，Laughlin 的经典数据可能更符合重构误差目标而非信息最大化；(3) 证据主要来自早期感觉阶段，越往上越难检验（Simoncelli & Olshausen 2001 称「开始」实验检验）。
  - 建议教学措辞：「在感觉系统的前几级，『按环境统计省着花脉冲』能解释不少结构；但『对什么最优』要说清楚，越往大脑深处，这条原则越难检验。」

### ML 镜像

- [def] 压缩 / 自编码器（autoencoder）：用较少的中间单元重建输入，等价于去冗余；加 L1 稀疏惩罚即稀疏自编码器，其目标与 Olshausen & Field 的「重建误差 + 稀疏代价」同构。
- [def] 白化（whitening）/ PCA / ZCA：去除二阶相关；Bell & Sejnowski 1997 摘要把 ICA 滤波器与 PCA、ZCA 白化滤波器对比。
- [def] 批归一化/层归一化与「按输入统计重缩放」的类比只可作比喻，不可说成同一机制。

## 课 03 《预测编码：只把「意外」往上传》

### Rao & Ballard 1999

- [V] {B} `rao-ballard-1999` Rao & Ballard 的视觉模型：从高级到低级视皮层区的**反馈**连接携带对低级神经活动的**预测**，**前馈**连接携带预测与实际低级活动之间的**残差**（误差）。在自然图像上训练的分层网络发展出类似简单细胞的感受野；负责传递残差的一部分神经元表现出**终止抑制（endstopping）**及其他经典外（extra-classical）感受野效应。作者认为，视皮层的非经典周边效应可能并非只是前馈现象，也可源自皮层间反馈——作为视觉系统对自然图像采用高效分层编码策略的结果。 — Rao RPN, Ballard DH, 1999, "Predictive coding in the visual cortex: a functional interpretation of some extra-classical receptive-field effects", Nat Neurosci 2:79–87, doi:10.1038/4580（据摘要）
  - 等级理由：作为**计算模型**它确实再现了终止抑制等效应（这是模型结果，不是对大脑的证明）；「终止抑制由反馈预测造成」这一机制性论断有竞争解释（摘要本身用 "may also result"——前馈/侧向抑制模型同样能解释周边效应）。模型再现 = 事实；「大脑就是这样实现的」= 见 `predictive-coding-cortex`（C）。
  - 建议教学措辞：「Rao 和 Ballard 搭了一个『上层猜、下层只回报猜错的部分』的网络，用自然图像训练后，它的误差单元会自己表现出终止抑制——一种『线条太长，反应反而变弱』的现象。」
  - 旧课文核对：「Rao & Ballard 1999 Nature Neuroscience 解释了终止抑制」——期刊、年份**对**；「解释了」要弱化为「在模型中再现了，并提出一种可能的解释」。

### 期望抑制 / 重复抑制

- [V] {B} `summerfield-2008` Summerfield 等 2008：通过操纵刺激重复的可能性，发现当重复不太可能（因而出乎意料）时，人脑中的重复抑制（repetition suppression）减弱；作者认为重复抑制反映了处理被期望刺激时、自上而下的知觉「预测误差」相对减少。 — Summerfield C, Trittschuh EH, Monti JM, Mesulam MM, Egner T, 2008, "Neural repetition suppression reflects fulfilled perceptual expectations", Nat Neurosci 11:1004–1006, doi:10.1038/nn.2163（据摘要，PMC2747248；fMRI，面孔刺激——「面孔」与 fMRI 是常识性背景，摘要只写 "in the human brain"，本研究员未核 N）
  - 等级理由：效应在人类 fMRI 中被若干团队复现，但在猴子单细胞记录中常不出现，且 Feuerriegel, Vogels & Kovács 2021 指出这类设计普遍存在惊讶、注意、重复/适应、新颖性四种混杂；故 B（方向在人类 fMRI 中有，机制解释有限定）。
  - 建议教学措辞：「同一张脸看第二遍，脑反应会变小；但如果你本来就不指望它重复出现，变小的幅度就小一些——这像是『猜中了就少报』。」
- [V] {B} `kok-2012` Kok, Jehee & de Lange 2012：fMRI + 多体素模式分析（MVPA）显示，知觉期望**降低**了人类初级视皮层（V1）的反应幅度，却**改善**了 V1 中的刺激表征（MVPA 解码更好）；这种信息改善独立于任务相关性造成的注意调制，并与被试在期望特征相关时的行为改善相关。作者结论：期望通过**锐化**感觉表征来促进知觉（"less is more"）。 — Kok P, Jehee JFM, de Lange FP, 2012, Neuron 75:265–270, doi:10.1016/j.neuron.2012.04.034（据摘要）
  - 等级理由：同一实验室后续多次得到相近结果，但 Feuerriegel et al. 2021 认为在「一两个测试时段内学到的概率」这类设计中，真正的期望抑制证据不一致；本研究员未找到独立团队对「锐化」的直接重复。B 偏宽，写课人措辞须保留「这一研究发现」。
  - 建议教学措辞：「反应变小，信息反而更清楚——期望可能是把无关的部分压下去了。」
- [V] {C} `expectation-suppression` 期望抑制（expected stimuli evoke smaller sensory responses）作为一般现象：Feuerriegel, Vogels & Kovács 2021 综述指出四种普遍混杂（惊讶、注意、刺激重复与适应、刺激新颖性），据此审视概率提示、统计学习、oddball、动作–结果学习、似动等设计后发现：只有在**测量前经过数周序列学习**的一部分统计学习设计里有期望抑制的证据；刺激概率在一两个测试时段内学到的其他情境中，真正期望抑制的证据**不一致**。 — Feuerriegel D, Vogels R, Kovács G, 2021, "Evaluating the evidence for expectation suppression in the visual system", Neurosci Biobehav Rev 126:368–381, doi:10.1016/j.neubiorev.2021.04.002（据摘要）
  - 更正：预设写的是「Feuerriegel et al. 2021 Cortex」——实际期刊是 **Neuroscience & Biobehavioral Reviews** 126:368–381。
  - 等级理由：上述综述 + Solomon et al. 2021（下条，猴 V1/V4 与人 EEG 几乎无差异）。
  - 建议教学措辞：「『预期中的东西引起的反应更小』这件事，比十年前以为的更不确定：控制住惊讶、注意和重复之后，很多效应变小或消失，只在长期学习过的序列中比较稳。」
- [V] Solomon, Tang, Sussman & Kohn 2021：在猕猴 V1 与 V4 的放电和局部场电位、以及人的头皮 EEG 中检验预测误差反应：大多数试次呈现固定的刺激序列，少数试次打乱顺序；预测编码理论预期违反模式的刺激应引发强烈预测误差，但期望与违反刺激的放电、LFP 和 EEG 反应**几乎相同**。作者称结果挑战了「感觉皮层的基本计算主题是发送预测误差」的论断，至少对基于视觉刺激时间模式的预测而言。 — Solomon SS et al., 2021, Cereb Cortex 31:3136–3152, doi:10.1093/cercor/bhab014（据摘要，PMC8599921）
  - 建议教学措辞：「也有研究在猴子视皮层里专门找『顺序被打乱时的误差信号』，结果几乎找不到。」

### 失匹配负波（MMN）

- [~] {B} `mmn-prediction-error` 失匹配负波（MMN）：对由一串感觉刺激（通常为听觉）建立的规则被违反时的脑反应；反映自动比较并作为感觉学习的电生理指标。其产生机制有两大假说——「适应假说」与「模型调整假说」；Garrido 等 2009 综述提出用预测编码统一二者。May & Tiitinen 2010 则提出 MMN 本质上是听觉 N1 反应在潜伏期和幅度上的调制，由处于不均匀适应水平的皮层神经元的「新鲜传入」活动产生（即可由适应解释，不必是记忆/预测比较）。 — Garrido MI, Kilner JM, Stephan KE, Friston KJ, 2009, Clin Neurophysiol 120:453–463, doi:10.1016/j.clinph.2008.11.029（据摘要，PMC2671031）；May PJC, Tiitinen H, 2010, Psychophysiology 47:66–122, doi:10.1111/j.1469-8986.2009.00856.x（据摘要）
  - 原始文献：Näätänen R, Gaillard AWK, Mäntysalo S, 1978, "Early selective-attention effect on evoked potential reinterpreted", Acta Psychol 42:313–329, doi:10.1016/0001-6918(78)90006-9（书目已核；Europe PMC 无摘要，故内容未核 → [~]）。
  - 等级理由：MMN 作为现象（对偏差刺激的负向偏转）非常稳健；「MMN = 预测误差」是解释之一，适应解释（May & Tiitinen 2010）是强替代解释。现象 A、解释 B/C 之间——此 key 只用于「MMN 可被读作预测误差信号」，给 B，且必须同时提适应解释。
  - 建议教学措辞：「一串『嘀嘀嘀』里突然来一声『嗒』，脑电在约零点一几秒处出现一个负波。它常被读作『预测落空』的信号；但也有人认为，它只是没被适应的神经元反应更大。」（「零点一几秒」潜伏期本研究员未核到具体数字，写课人如需数字请删去或标模糊。）

### 给预测编码作为皮层算法定级

- [V] {C} `predictive-coding-cortex` 「皮层每一级都有分开的『预测单元』与『误差单元』，前馈只传误差」作为皮层的一般算法。 — 依据：Walsh, McGovern, Clark & O'Connell 2020, Ann NY Acad Sci 1464:242–268, doi:10.1111/nyas.14321（全文结论部分经 Europe PMC 全文读取，PMC7187369）；Feuerriegel et al. 2021；Solomon et al. 2021
  - 等级理由：Walsh et al. 2020 的总体结论：有「良好证据」表明感觉脑是分层组织的、并利用下行的预测活动；但「专门的预测加工（PP）推断层级」的证据**更稀少**（scarcer）——这既可能说明理论本身的问题，也可能只是检验太难；仅证明下行连接带来情境调制并不够，因为传统模型也能容纳这一点；需要多脑区同时记录来验证预测与误差的层级互动。加上期望抑制的混杂（Feuerriegel 2021）与猴子中几乎找不到误差反应（Solomon 2021），定为 C。
  - 支持方的观点（供平衡）：Keller & Mrsic-Flogel 2018 Neuron 100:424–435（doi:10.1016/j.neuron.2018.10.003，据摘要）把预测加工作为一种「标准皮层计算」的观点文章，讨论皮层回路如何实现以及如何在实验上**证伪**它。Walsh 2020 讨论部分指出：传统前馈理论难以解释大量下行连接（文中称 V2→V1 的反向投射是 LGN→V1 前馈投射的 10 倍——这是 Walsh 转引的数字，本研究员未追原始出处，课文如用须写「一篇综述称」）。
  - 建议教学措辞：「『期望会改变感觉反应』证据很多；『皮层就是一台只上传误差的预测编码机』仍是假说——有吸引力，但直接证据混杂。」
- [V] 复用 psy key `perception-bayes`（A）用于更弱的论断：「先验/期望影响感觉加工」本身。Walsh 2020 结论：期望影响感觉加工的证据是强的（strong evidence that the resultant expectations influence sensory processing）。

### Friston：自由能原理

- [V] Friston 2005「A theory of cortical responses」：从「感觉脑演化来推断其感觉输入的原因」出发，把 Helmholtz 的想法用现代统计理论表述；知觉推断（推断输入的原因）与知觉学习（学习输入与原因之间的关系）可用**同一原则**解决——最小化脑的自由能（as defined in statistical physics）；方案基于经验贝叶斯与分层生成模型；该理论预测感觉皮层应分层组织。 — Friston K, 2005, Phil Trans R Soc B 360:815–836, doi:10.1098/rstb.2005.1622（据摘要，PMC1569488）
  - 建议教学措辞：「Friston 把 Rao–Ballard 式的预测编码改写成一个更一般的统计原则：推断和学习都在最小化同一个量——变分自由能。」
  - 旧课文核对：「Friston 把预测编码推广成一般原理」——**大致对**：2005 文把推断与学习统一到自由能最小化；2010 综述再把行动、知觉与学习都纳入「自由能原理」，并称多种全脑理论可能在此框架下统一（下条）。
- [V] Friston 2010「The free-energy principle: a unified brain theory?」（标题带问号）：自由能原理被提出来解释行动、知觉与学习；综述从自由能角度审视神经达尔文主义、信息论、最优控制等理论，认为它们的共同主题是优化，而被优化的量反复是价值（期望奖赏、期望效用）或其补——惊异（surprise；prediction error, expected cost）。 — Friston K, 2010, Nat Rev Neurosci 11:127–138, doi:10.1038/nrn2787（据摘要）
  - 建议教学措辞：标题本身带问号——课文引用时保留问号。
- [def] 变分自由能 F = E_q[log q(z) − log p(x, z)] = KL(q(z) ‖ p(z|x)) − log p(x) ≥ −log p(x)。因此 F = −ELBO；最小化 F 同时 (a) 让近似后验 q 逼近真后验，(b) 收紧对「惊异」−log p(x) 的上界。写课人可在页上推导。概念出处：变分贝叶斯/统计物理中的自由能；在脑理论中由 Friston（2005 起）推广。
- [V] 暗室问题（Dark-Room Problem）：批评者反复提出——若生物系统最小化惊异，为什么我们不找一间黑暗不变的屋子待着？Friston, Thornton & Clark 2012 以信息论者、物理学家、哲学家三人对话的形式讨论这一问题。 — Friston K, Thornton C, Clark A, 2012, "Free-energy minimization and the dark-room problem", Front Psychol 3:130, doi:10.3389/fpsyg.2012.00130（据摘要，PMC3347222）
  - 建议教学措辞：「如果大脑只想少吃惊，最好的策略岂不是躲进黑屋？支持者的回答（概括）是：对一个预期自己会觅食、探索的生物来说，黑屋本身就是最大的意外。」括号里的回答是该文常被概括的论点，本研究员只读了摘要——写课人应标为「支持者的回答」，不要写成定论。
- [~] Colombo & Wright（Synthese 198:3463–3488；2018 年在线，doi:10.1007/s11229-018-01932-w；PhilSci-Archive 14844 有预印本）：认为 FEP 的**认识论地位不清楚**，讨论其与生命科学中有机论、机制论两种进路的关系，指出 FEP 作为「第一原理」的局限与前景；结论是 FEP 偏爱的公理化、理想化、第一原理进路应与有机论的综合进路、机制论的分析进路**并行**推进。 — 据检索摘要（未打开原文）
  - 更正：预设写「Colombo & Wright 2021」——期刊卷年为 2021（Synthese 198），但 2018 年已在线发表；引用写「Colombo & Wright（2018 在线 / 2021 刊出）」。此文的立场是「地位不清、需与其他进路并行」，**不是**简单宣称「不可证伪」；课文不要把「不可证伪」的帽子安在这篇文章上。

- [~] {C} `fep-empirical` 自由能原理作为关于大脑的**经验理论**（可被数据检验、预测具体神经现象的科学理论）。 — 依据：Friston 2010（自述为统一框架）；Colombo & Wright 2018/2021（认识论地位不清）；Bowers & Davis 2012（贝叶斯框架可随意调参的一般批评）；Walsh et al. 2020（其中具体可检验的预测编码分支证据稀少）
  - 等级理由：FEP 的倡导者本人常把它表述为一种原理/框架而非可直接证伪的假说（Friston 2010 的问号标题；Colombo & Wright 指出其地位不清）；作为经验理论，它的可检验内容主要通过「过程理论」（如预测编码）落地，而后者自身证据为 C。没有找到能把 FEP 本身与替代理论区分开的决定性实验。
  - 建议教学措辞：「自由能原理是一个雄心很大的数学框架：它把知觉、学习、行动都写成在压低同一个量。它是否是一个能被实验推翻的科学理论，本身就有争论——它真正可检验的部分，是像预测编码这样的具体算法。」
- 注：预测编码（`predictive-coding-cortex`, C）与 FEP（`fep-empirical`, C）分开定级：前者是具体的、原则上可检验的电路假说，证据混杂；后者是更一般的框架，争议在于它是否可检验。两者都是 C，但理由不同，课文的徽章应分开挂。

### ML 镜像

- [def] 变分自编码器（VAE）：Kingma DP, Welling M, "Auto-Encoding Variational Bayes", arXiv:1312.6114（2013 年 12 月提交），ICLR 2014。编码器给出 q(z|x)，解码器给出 p(x|z)，训练目标为最大化 ELBO = E_q[log p(x|z)] − KL(q(z|x) ‖ p(z))；重参数化技巧使其可用梯度下降训练。（书目为标准书目，本研究员未打开 arXiv 页面。）
  - 建议教学措辞：「VAE 的训练目标 ELBO，正好是 Friston 自由能的相反数——同一个公式，一边叫『证据下界』，一边叫『自由能』。」这是数学同一，**不**意味着大脑就是 VAE。
- [def] 预测编码网络（predictive coding networks）作为一类学习算法：误差单元局部计算、可逼近反向传播——本研究员未核具体文献（如 Whittington & Bogacz 2017），课文如用须另找出处。

## COULD NOT VERIFY（一律禁止写入课文）

- Attneave 1954 的具体内容：「图像信息集中在轮廓与角点/曲率最大处」以及著名的「Attneave 的猫」（只核到书目与 Simoncelli & Olshausen 2001 对其的概括）。
- Barlow 1961 的页码（217–234 为标准书目，未打开书页）。
- Gregory 关于空心面具错觉的具体出处（如某本书的章节/年份）；现象本身用 Koessler & Hill 2015。
- 「光从上方」先验出自 Ramachandran 1988 Nature（预设）——**该文摘要只说「单一光源」**；「光从上方」见 Kleffner & Ramachandran 1992（已在条目中更正）。
- 「脑耗能约 20 瓦」作为原始文献数字（只核到「约 20% 能量」；20 W 为推算，见心理学 FACTS_T1 第 33 行）。
- Howarth, Gleeson & Attwell 2012 的能量分配比例：本研究员未重新打开，转引自心理学 FACTS_T1 第 35 行（该处标 [~]）。
- Brenner, Bialek & de Ruyter van Steveninck 2000 记录的具体神经元名称（摘要只写 "a sensory system"）。
- MMN 的潜伏期数字（如「100–250 ms」）；Näätänen et al. 1978 的内容（只有书目）。
- Walsh et al. 2020 转引的「V2→V1 反向投射是 LGN→V1 前馈投射的 10 倍」与「上行感觉信号处理只占脑能耗的 1–2%」的原始出处（只能写「一篇综述称」）。
- Summerfield et al. 2008 的被试数与刺激（面孔）细节；Kok et al. 2012 的被试数。
- Colombo & Wright 的论证细节（只核到检索摘要）；「FEP 不可证伪」作为对某篇具体文献的引述。
- 「暗室问题」的标准回答（只读了 Friston, Thornton & Clark 2012 摘要，回答部分是概括）。
- 预测编码网络可逼近反向传播（如 Whittington & Bogacz 2017）——未检索。
- Kalman 1960、Shannon 1948、Kingma & Welling 2013 只有标准书目，未打开页面（作为 [def] 出处可用，但不要引具体页内容）。
- Ernst & Banks 2002 每名被试的试次数。
