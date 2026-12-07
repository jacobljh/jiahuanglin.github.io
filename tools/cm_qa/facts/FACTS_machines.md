# FACTS_machines — 《计算心智》课 07–09

课号范围：07 表征：概念住在空间里 · 08 大脑与人工网络：相似的表征，不同的学习 · 09 语言与大模型：预测下一个词，够不够
研究日期：2026-12-07（"截至"指 2026 年 12 月）。

**写课人只可使用本文件内容。** 本文件没有的事实不得写进课文；`## COULD NOT VERIFY` 里的条目一律禁止写入。

标记说明：
- `[V]` = 研究员打开了页面并在页面里看到了该数字/措辞/结论（付费论文多为摘要页，写明「据摘要」）。本批多数书目信息与摘要取自 Europe PMC 的 REST 记录（与 PubMed 同源），记为「Europe PMC 记录」。
- `[~]` = 只有检索摘要/二手来源、来源有分歧或只核到一部分。
- `[def]` = 定义、数学或概念出处。
- 等级 `{A|B|C|D} \`key\``：A 稳健 · B 成立但有限定 · C 有争议 · D 站不住。见 `tools/cm_qa/briefs/RESEARCH.md` §3。

---

## 课 07 《表征：概念住在空间里》

### 运动皮层的群体向量

- [V] {B} `georgopoulos-1982` 猴子在二维平面上向 8 个方向（间隔 45°）伸臂；记录 606 个与近端手臂运动相关的运动皮层细胞，323 个在任务中活跃，其中 241 个（74.6%）的放电随运动方向有序变化：在「偏好方向」最强、离偏好方向越远越弱（钟形调谐曲线）；约 75% 的方向调谐细胞符合余弦形式 D = b0 + c1·cos(θ − θ0)。 — Georgopoulos, Kalaska, Caminiti & Massey, 1982, J Neurosci 2(11):1527–1537, doi:10.1523/JNEUROSCI.02-11-01527.1982（Europe PMC 记录，据摘要）
  - 等级理由：宽调谐/余弦样方向调谐在运动皮层被许多实验室反复观察到（并成为后来 BrainGate 等皮层内脑机接口解码器的基础，见 FACTS_applications 课 11），方向可靠；但「余弦」只是近似，许多细胞同时编码速度、力、姿态等，单纯「方向编码」的解释有争议，故给 B。依据：本条与下条原始数据 + 课 11 的解码应用；未逐一核对专门的重复研究。
  - 建议教学措辞：单个运动皮层细胞对方向的调谐很宽，大致像一条余弦曲线；一个细胞说不清手往哪去。
- [V] {B} `georgopoulos-1986` 群体向量（population vector）：把每个细胞表示为指向其偏好方向的向量、按其在该次运动中的活动变化加权，所有向量之和的方向与运动方向一致；作者原话的要点是单细胞 "only broadly tuned"，群体却能精确预测方向。 — Georgopoulos, Schwartz & Kettner, 1986, Science 233(4771):1416–1419, doi:10.1126/science.3749885（Europe PMC 记录，据摘要）
  - 等级理由：群体向量作为读出方法反复可用（早期皮层内 BCI 用过它的变体），方向可靠；但它不是最优解码器（存在偏差，后来被最优线性估计 / 卡尔曼滤波等取代），也不证明大脑自身就「做向量求和」，故 B。依据：Pouget, Dayan & Zemel 2000（下条）把群体向量列为标准解码方法之一而非最优方法。
  - 建议教学措辞：把许多宽调谐细胞的「投票」加起来，方向就准了——这是读出信息的一种办法，不等于大脑自己在做这道加法。

### 群体编码：神经元越多越准，但被相关噪声封顶

- [V] [def] Pouget, Dayan & Zemel 2000 综述：信息由细胞群体而非单个细胞编码（population coding），综述了编码与解码的标准做法，以及群体编码如何支持去噪、非线性映射，并讨论群体编码直接表示刺激不确定性的设想。 — Pouget, Dayan & Zemel, 2000, Nat Rev Neurosci 1(2):125–132, doi:10.1038/35039062（Europe PMC 记录，据摘要）
  - 建议教学措辞：神经科学里常把「一群细胞一起编码一个量」叫群体编码。
- [V] {B} `moreno-bote-2014` 理论+数值结果：去相关并不必然增加信息；真正限制信息的只有「差分相关」（differential correlations，正比于调谐曲线导数之积的相关）；这类相关很小、埋在不限制信息的相关之下，难以直接检测，但可用较简单的解码器检测其效应。 — Moreno-Bote, Beck, Kanitscheider, Pitkow, Latham & Pouget, 2014, Nat Neurosci 17(10):1410–1417, doi:10.1038/nn.3807（Europe PMC 记录，据摘要）
  - 等级理由：数学结论本身成立；「真实大脑里信息被这种相关封顶」的实验证据有限但在累积：Kafashan et al. 2021（小鼠 V1，数百个同时记录的神经元）发现信息随神经元数次线性增长，并推断数万个神经元即可编码约 95% 的运动方向信息。只有少数研究直接测量，故 B。
  - 建议教学措辞：独立噪声时，神经元越多、平均后误差越小；但若噪声恰好「和信号长得一样」，加再多神经元也平均不掉——信息会饱和。
- [V] Kafashan et al. 2021：小鼠初级视觉皮层数百个同时记录的神经元中，关于运动方向的信息随神经元数**次线性**增长，原因是相关噪声；外推预测「数万个神经元编码约 95% 的方向信息」，远少于 V1 神经元总数。 — Kafashan, Jaffe, Chettih, Nogueira, Arandia-Romero, Harvey, Moreno-Bote & Drugowitsch, 2021, Nat Commun 12:473, doi:10.1038/s41467-020-20722-y（Europe PMC 记录，据摘要）
  - 建议教学措辞：一项小鼠视觉皮层研究（2021）看到信息随神经元数增长得越来越慢——符合「被相关噪声封顶」的预言。
- [def] 数学：若 N 个神经元各自带独立、方差为 σ² 的噪声，平均后的标准误按 σ/√N 下降；若噪声间有共同成分（相关系数 ρ>0），方差趋近 ρσ² 而不再随 N 下降。写课人可在页上推导。

### 概念细胞

- [V] {B} `concept-cells` **复用 psy key**。Quian Quiroga 等 2005：人类内侧颞叶（MTL）中有一小部分神经元，会被同一个人、地标或物体的截然不同的照片选择性激活，有时连写着其名字的字符串也能激活；作者认为这提示一种不变、稀疏、显式（invariant, sparse and explicit）的编码。 — Quian Quiroga, Reddy, Kreiman, Koch & Fried, 2005, Nature 435(7045):1102–1107, doi:10.1038/nature03687（Europe PMC 记录，据摘要）
  - 等级理由：沿用《心理学》等级 B。
  - 建议教学措辞：在接受癫痫术前监测的病人脑中，有些神经元只对某个特定人物的各种图片（甚至名字）放电；这类细胞稀疏，研究者测到的只是极少数，并不意味着「一个细胞存一个概念」。
  - 注：被试人数摘要页未给出，见 COULD NOT VERIFY。

### 位置细胞、网格细胞与 2014 年诺贝尔奖

- [V] {A} `okeefe-1971` O'Keefe & Dostrovsky 1971 在自由活动的大鼠海马记录单细胞活动，题为「海马作为空间地图：初步证据」，即后来所称的位置细胞（place cells）。 — O'Keefe & Dostrovsky, 1971, Brain Res 34(1):171–175, doi:10.1016/0006-8993(71)90358-1（Europe PMC 记录：题目 "The hippocampus as a spatial map. Preliminary evidence from unit activity in the freely-moving rat."；该记录无摘要）
  - 等级理由：位置细胞此后五十年在大鼠、小鼠、蝙蝠、猴与人类（颅内记录）中被大量独立实验室重复，并获 2014 年诺贝尔生理学或医学奖（诺奖新闻稿见本节下条）。A。
  - 建议教学措辞：大鼠海马里有些细胞只在动物到达环境中某个位置时放电——位置细胞。
- [V] {A} `hafting-2005` 网格细胞：大鼠背尾侧内侧内嗅皮层（dMEC）中的「网格细胞」在动物位置落在铺满环境的等边三角形网格的任一顶点时放电；相邻细胞共享网格朝向与间距、相位不同；间距与场大小由背侧向腹侧增大；网格锚定外部地标，但地标去除后仍持续，提示它可能是基于路径积分的空间地图的一部分。 — Hafting, Fyhn, Molden, Moser & Moser, 2005, Nature 436(7052):801–806, doi:10.1038/nature03721（Europe PMC 记录，据摘要）
  - 等级理由：网格细胞此后在小鼠、蝙蝠、猴和人类颅内记录中被多个团队重复；A。
  - 建议教学措辞：内嗅皮层的网格细胞在空间里画出一张六边形（三角形格点）的网。

### 同一张「地图」也编码抽象概念？

- [V] {C} `constantinescu-2016` 人在一个二维「概念空间」（任务里鸟的颈长与腿长两个连续维度）里「导航」时，fMRI 信号出现与空间导航时相同的六重对称（hexagonal）信号，出现区域与空间导航激活区域相似；该网格样信号在一小时内与相隔一周以上的扫描间一致。作者结论措辞为「提示」全局关系编码**可能**被用于组织非空间概念表征。 — Constantinescu, O'Reilly & Behrens, 2016, Science 352(6292):1464–1468, doi:10.1126/science.aaf0941（Europe PMC 记录，据摘要；题目为 "Organizing conceptual knowledge in humans with a gridlike code"）
  - 更正：预设写的是 "grid-like code for abstract 'bird' space"——摘要未提「鸟」，"鸟的颈长/腿长"来自正文任务设计，研究员未在摘要中看到，写课人如用「鸟」的例子，只能说「一个由两个连续特征构成的抽象空间」，或标为 [~]。题目以 "Organizing conceptual knowledge…" 为准。
  - 等级理由：fMRI 六重对称是网格细胞的间接指标（不能直接看到网格细胞）；单一研究、样本小，后续有支持性研究（见 Behrens et al. 2018 综述），但「同一套网格机制编码一切抽象概念」仍是假说，未找到大规模独立重复，故 C。
  - 建议教学措辞：有 fMRI 研究看到，人在一个抽象的二维特征空间里「走动」时，大脑出现与空间导航相似的六重对称信号——这提示、但还不能证明，空间地图的机制被借来组织概念。
- [V] [def] Behrens et al. 2018 综述「What Is a Cognitive Map?」：认知地图编码世界中实体之间的关系、支持灵活行为；但多数神经证据来自空间导航；综述提出空间情境中观察到的地图样表征**可能**是能组织各类知识的通用编码机制的一个实例，并以带有这些原则的人工智能体为例，结尾明确标为「推测」(speculate)。 — Behrens, Muller, Whittington, Mark, Baram, Stachenfeld & Kurth-Nelson, 2018, Neuron 100(2):490–509, doi:10.1016/j.neuron.2018.10.002（Europe PMC 记录，据摘要）
  - 建议教学措辞：这是一种有影响的理论框架，作者自己把最远的推论称为推测。
- [V] 2014 年诺贝尔生理学或医学奖（2014-10-06 公布）：一半授予 John O'Keefe，另一半由 May-Britt Moser 与 Edvard I. Moser 共享，理由 "for their discoveries of cells that constitute a positioning system in the brain"。新闻稿：1971 年 O'Keefe 发现海马中「当大鼠处在房间某处时总被激活」的细胞，推断这些 "place cells" 构成房间的地图；2005 年 Moser 夫妇发现 "grid cells"，生成坐标系、支持精确定位与寻路。新闻稿称之为大脑里的 "inner GPS"。 — Nobel Assembly at Karolinska Institutet, 2014, Press release, https://www.nobelprize.org/prizes/medicine/2014/press-release/
  - 建议教学措辞：2014 年诺贝尔生理学或医学奖授予位置细胞与网格细胞的发现者，颁奖理由是发现了「构成大脑定位系统的细胞」。「内置 GPS」是新闻稿用的比喻。

### 词向量：「国王 − 男人 + 女人 ≈ 王后」

- [V] [def] word2vec：Mikolov, Chen, Corrado & Dean 2013 提出两种计算词连续向量表示的新架构（即 CBOW 与 skip-gram），摘要称从 16 亿词（1.6 billion words）的数据集学出高质量词向量用时不到一天。论文的语义/句法类比测试集共 8869 道语义题和 10675 道句法题。 — Mikolov, Chen, Corrado & Dean, 2013, arXiv:1301.3781 "Efficient Estimation of Word Representations in Vector Space"（arXiv 摘要与正文 v3）
- [V] 类比算法（原文）：要回答「哪个词与 small 的关系，如同 biggest 与 big」，计算 X = vector("biggest") − vector("big") + vector("small")，再找与 X 余弦距离最近的词；原文括注 "we discard the input question words during this search"（搜索时排除题目里的输入词）。正文另写道 vector("King") − vector("Man") + vector("Woman") 得到的向量最接近 Queen 的向量（引其文献 [20]）。 — Mikolov et al., 2013, arXiv:1301.3781 v3 正文第 2–4 节
- [V] {B} `mikolov-analogy-2013` Mikolov, Yih & Zweig 2013 (NAACL)：从（循环神经网络语言模型）诱导出的词向量中，「King − Man + Woman」得到的向量 "very close to" Queen；词向量之间的偏移量捕捉到句法与语义规律。 — Mikolov, Yih & Zweig, 2013, Proceedings of NAACL-HLT 2013, pp. 746–751, Atlanta（ACL Anthology N13-1090，PDF 摘要）
  - 等级理由：在原测试集上类比准确率确实高（Nissim et al. 2020 表 1：3COSADD 在 Google Analogy 测试集上 micro 准确率 0.74），但这依赖「排除输入词」的约束：允许返回输入词时降到 0.21（多半返回的是第二项，如 man:king::woman:king）。Linzen 2016 也报告过类似的大幅下降（Nissim et al. 引）。现象真实、但被普遍夸大，故 B。
  - 建议教学措辞：在词向量空间里，「国王 − 男人 + 女人」最接近的词（排除这三个输入词之后）往往是「王后」；这说明某些关系近似为一个固定方向，但这道题的好成绩有一部分来自「不许答原词」的规则。
- [V] Nissim, van Noord & van der Goot 2020：在 word2vec、gensim 和 Bolukbasi et al. 2016 代码的默认实现中，类比查询的输入词不允许被返回（A:B::C:D 中 D 不能等于 A、B、C）；改为允许后，在 Google Analogy 测试集上 3COSADD 准确率由 0.74 降至 0.21（micro），3COSMUL 由 0.75 降至 0.47；性别偏见示例 "man : doctor :: woman : X" 在约束下返回 gynecologist，不加约束时返回 doctor。作者仍承认词向量中确实存在人类偏见，批评的是用类比来诊断偏见的做法。 — Nissim, van Noord & van der Goot, 2020, Computational Linguistics 46(2):487–497, doi:10.1162/coli_a_00379（ACL Anthology 2020.cl-2.7 摘要；arXiv:1905.09866v2 正文表 1–2）
  - 更正：题目全称为 "Fair Is Better than Sensational: Man Is to Doctor as Woman Is to Doctor"。
  - 建议教学措辞：一个「排除原词」的小规则，会让类比看起来比实际更神奇——也会让偏见看起来更夸张。向量空间里确有结构，但别把一道类比题当作证明。

---

## 课 08 《大脑与人工网络：相似的表征，不同的学习》

### 反向传播与「权重运输」难题

- [V] [def] 反向传播（back-propagation）：Rumelhart, Hinton & Williams 1986 描述的学习程序反复调整网络连接权重，以最小化网络实际输出向量与期望输出向量之差；结果是不属于输入或输出的内部「隐藏」单元会表征任务领域的重要特征；摘要称「创造有用的新特征」是它区别于感知机收敛程序等早期方法之处。 — Rumelhart, Hinton & Williams, 1986, Nature 323(6088):533–536, doi:10.1038/323533a0（nature.com 摘要；Crossref 记录 1986 年 10 月）
  - 建议教学措辞：1986 年的反向传播把「输出错了多少」一层层往回分摊，让隐藏层自己学出有用的特征。（算法本身是数学，不分级。）
- [V] Crick 1989 Nature 评论「The recent excitement about neural networks」：摘要说，近来的神经网络算法似乎为理解大脑的计算提供了新途径，但 "most of these neural nets are unrealistic in important respects"（大多数在重要方面不现实）。 — Crick, 1989, Nature 337(6203):129–132, doi:10.1038/337129a0（Europe PMC 记录，据摘要）
- [V] 「权重运输问题」(weight transport problem) 的出处：据 Lillicrap et al. 2016 正文，反向传播要求把下游误差经由下游突触权重矩阵的精确对称拷贝（前向权重 W 的转置 Wᵀ）送回上游；这一问题由 Grossberg 详细描述并命名为 weight transport problem（引 Grossberg 1987）；Zipser & Rumelhart 也将其视为主要问题，Crick 1989 附和，指出照字面理解反向传播似乎需要沿轴突从每个输出突触快速反向传递信息。Lillicrap et al. 还写道，逆行轴突运输比前向神经活动慢几个数量级，无法支撑类似反传的学习。 — Lillicrap, Cownden, Tweed & Akerman, 2016, Nat Commun 7:13276 正文引言（nature.com PDF）；Grossberg, 1987, "Competitive Learning: From Interactive Activation to Adaptive Resonance", Cognitive Science 11(1):23–63, doi:10.1111/j.1551-6708.1987.tb00862.x（Crossref 记录）
  - 更正/补充：预设「Grossberg 1987 也提出过」——是的，而且按 Lillicrap 2016 的说法，**命名者是 Grossberg（1987）**，Crick（1989）是附和。研究员未打开 Grossberg 原文，只核到书目信息和 Lillicrap 的转述。
  - 建议教学措辞：反传要求「回传通路」精确知道「前向通路」的每个权重；大脑里没有已知的办法把这些数抄回去——这叫权重运输问题（Grossberg 1987 命名，Crick 1989 也提出了这一反对意见）。

### 「大脑在近似反传吗？」

- [V] {B} `feedback-alignment-2016` 反馈对齐（feedback alignment）：用**随机**固定的反馈权重代替前向权重的转置来乘误差信号，仍能把教学信号传过多层，并在作者测试的多种任务上 "performs as effectively as backpropagation"（据摘要）；摘要称精确对称的回传连接 "thought to be impossible in the brain"。 — Lillicrap, Cownden, Tweed & Akerman, 2016, Nat Commun 7:13276, doi:10.1038/ncomms13276（Europe PMC 记录，据摘要）
  - 等级理由：这是一项机器学习结果（数学 + 仿真），在作者的任务上成立，后续被广泛复现为基线；但它是「生物学上更可行的近似」而非大脑证据，且 Bartunov et al. 2018（见本节末「补」）发现在 CIFAR-10 与 ImageNet 上反馈对齐类算法明显不如反传。B 只适用于「它在作者测试的（较小）任务上能学」这一 ML 论断。
  - 建议教学措辞：一个意外的发现：回传的权重不必精确，随机的也能让网络学会——前向权重会自己「对齐」过去。这去掉了一条反对理由，但不说明大脑真这么做。
- [V] Whittington & Bogacz 2017：预测编码框架下的网络只用简单的局部 Hebbian 可塑性即可完全自主地做监督学习；"for certain parameters"（在某些参数下）其权重变化收敛到反向传播的权重变化。 — Whittington & Bogacz, 2017, Neural Computation 29(5):1229–1262, doi:10.1162/NECO_a_00949（Europe PMC 记录，据摘要）
  - 建议教学措辞：理论上可以证明：一个只用局部规则的预测编码网络，在特定条件下算出的更新和反传几乎一样——这把本系列的预测编码（课 03）和反传连了起来。
- [V] {C} `brain-approx-backprop` Lillicrap, Santoro, Marris, Akerman & Hinton 2020 综述「Backpropagation and the brain」：反传在历史上被视为生物学上有问题；皮层里反馈连接无处不在，但很难看出它们如何传递严格反传所需的误差信号；作者**论证**反馈连接可能诱发神经活动，其差值可在局部近似这些误差信号，从而驱动大脑深层网络中的有效学习。 — Lillicrap, Santoro, Marris, Akerman & Hinton, 2020, Nat Rev Neurosci 21(6):335–346, doi:10.1038/s41583-020-0277-3（Europe PMC 记录，据摘要）
  - 等级理由：支持来自理论与仿真（Lillicrap 2016、Whittington & Bogacz 2017、本综述）；直接的神经生理证据（皮层里确有逐神经元的误差信号并按反传方式使用）尚未确立；本综述作者自己用的是 "argue"。「大脑近似反传」是一个活跃假说，C。
  - 建议教学措辞：有一派研究者认为大脑可能在用局部机制近似反传；目前的证据主要是数学和仿真，不是在大脑里直接看到的。
- [V] [def] 三因子学习规则：经典 Hebbian 学习强调突触前后同时活动；Frémaux & Gerstner 的综述发展了「新 Hebbian 三因子规则」框架，突触变化取决于突触前活动、突触后变量，以及神经调质（如传递新奇或奖赏信息的信号）——第三个因子决定「何时」把资格痕迹固化。 — Frémaux & Gerstner, Front Neural Circuits 9:85, doi:10.3389/fncir.2015.00085（Europe PMC 记录，据摘要）
  - 更正：预设写 2016。Europe PMC 记录为卷 9（2015），文章号 85；DOI 中也是 2015。课文引用写「Frémaux & Gerstner, 2015（Front Neural Circuits 第 9 卷）」；若写课人要写 2016（在线日期），须标 [~]。
  - 建议教学措辞：三因子规则 = 「一起放电就连起来」再乘上一个全局的「好/坏」信号（例如多巴胺的预测误差，课 04）。
- [def] Hebb 1949《The Organization of Behavior》提出：反复同时活动的两个细胞之间的连接会增强（常被概括为 "cells that fire together wire together"，这句口号并非 Hebb 原话，属后人概括）。研究员未打开该书页面，出处信息按通识写法使用，不要引原文措辞。

### 相似的表征：任务训练出的 CNN 预测猴子视觉皮层

- [V] {B} `yamins-2014` 在一类生物学上合理的层级网络中，模型的分类表现与其预测单个 IT 神经元位点响应的能力强相关；他们找到一个在一系列识别任务上达到人类表现的网络，**虽未用神经数据约束**，其顶层输出对 IT 在复杂自然图像上的放电（单位点和群体水平）高度可预测，中间层对 V4 响应高度可预测。 — Yamins, Hong, Cadieu, Solomon, Seibert & DiCarlo, 2014, PNAS 111(23):8619–8624, doi:10.1073/pnas.1403112111（Europe PMC 记录，据摘要）
  - 等级理由：「任务优化的深度网络比以往模型更能预测腹侧视觉通路响应」被多个团队、多个数据集重复，并被做成整合基准 Brain-Score（Schrimpf et al. 2020）；但 Bowers et al. 2023 指出，这些预测性基准不检验「哪些特征导致预测好」，预测好的 DNN 可能与生物视觉少有重叠，且 DNN 几乎解释不了心理学实验结果。现象（预测力）稳健，解释（"同一种计算"）有争议，故 B。
  - 建议教学措辞：只训练网络「认物体」，它的中间层和顶层竟能预测猴子 V4 和 IT 神经元对图片的反应——相似的表征可以从相似的任务里长出来。
- [V] [def] Brain-Score：Schrimpf, Kubilius, Lee, Ratan Murty, Ajemian & DiCarlo 2020 主张把多个实验室的实验结果整合成成套基准，推动神经机制模型解释整个智能领域；以视觉领域的整合基准平台 Brain-Score 为案例。 — Schrimpf et al., 2020, Neuron 108(3):413–423, doi:10.1016/j.neuron.2020.07.040（Europe PMC 记录，据摘要）
- [V] {C} `dnn-best-vision-model` 「DNN 是人类视觉最好的模型」：Bowers et al. 指出这一结论主要基于三类发现（图像分类最准、最能预测人类分类错误模式、最能预测脑信号），但这些行为与脑数据集不检验关于特征的假设，预测可能由与生物视觉几乎不重叠的 DNN 实现；更成问题的是 "DNNs account for almost no results from psychological research"。 — Bowers, Malhotra, Dujmović, Llera Montero, Tsvetkov, Biscione, Puebla, Adolfi, Hummel, Heaton, Evans, Mitchell & Blything, Behav Brain Sci 46:e385, doi:10.1017/S0140525X22002813（Europe PMC 摘要；Crossref：在线 2022-12-01，卷 46 为 2023 年）
  - 等级理由：BBS 目标文章附有大量同行评论，学界分歧明显；作为总论断，C。
  - 建议教学措辞：「相似的表征」不等于「同一种机器」：预测得好，可能只是因为两边都抓住了图像里同样的统计规律。
  - 年份：写「Bowers 等，2023（在线 2022）」。

### 不同的学习之一：灾难性遗忘

- [V] {A} `catastrophic-forgetting` McCloskey & Cohen 1989 报告连接主义网络在顺序学习时的「灾难性干扰」（catastrophic interference）：学新任务会严重破坏旧任务。 — McCloskey & Cohen, 1989, "Catastrophic Interference in Connectionist Networks: The Sequential Learning Problem", Psychology of Learning and Motivation 24:109–165, doi:10.1016/S0079-7421(08)60536-8（Crossref 记录：页 109–165；卷号 Crossref 未列，24 来自预设，见注）
  - 等级理由：这是机器学习里被反复复现的现象：Kirkpatrick et al. 2017 摘要写道，此前「人们普遍认为灾难性遗忘是连接主义模型不可避免的特征」。A 只适用于「标准网络顺序训练会遗忘旧任务」。
  - 注：卷号 24 研究员未在页面上看到（Crossref 记录卷号为空），写课人可只写「1989，Psychology of Learning and Motivation」。
  - 建议教学措辞：普通神经网络按顺序学两件事，学了第二件常常就把第一件忘得差不多——这叫灾难性遗忘。
- [V] 弹性权重巩固（EWC）：Kirkpatrick et al. 2017 的办法是对旧任务重要的权重**选择性放慢学习**，作者在手写数字分类任务序列和顺序学习多款 Atari 2600 游戏上演示。 — Kirkpatrick, Pascanu, Rabinowitz, Veness, Desjardins, Rusu, Milan, Quan, Ramalho, Grabska-Barwinska, Hassabis, Clopath, Kumaran & Hadsell, 2017, PNAS 114(13):3521–3526, doi:10.1073/pnas.1611835114（Europe PMC 记录，据摘要）
  - 建议教学措辞：一种补救是给「对旧任务重要」的权重上一根弹簧——作者受突触巩固的启发。（工程事实，作者报告，不分级。）

### 不同的学习之二：数据效率

- [V] Frank 2023：大语言模型接收的语言数据比人类儿童多 "around four or five orders of magnitude"（约 4–5 个数量级）；候选解释包括儿童已有的概念知识、多模态接地、以及输入的互动与社会性。 — Frank, 2023, Trends Cogn Sci 27(11):990–992, doi:10.1016/j.tics.2023.08.007（Europe PMC 记录，据摘要）
- [V] BabyLM 挑战（2023）：摘要写儿童能从 "less than 100 million words of input"（少于 1 亿词）习得语言；大语言模型 "typically require 3 or 4 orders of magnitude more data"（通常多 3–4 个数量级）且在许多评测上仍不如人类；挑战设 Strict（1 亿词）与 Strict-Small（1000 万词）等赛道。 — Warstadt, Mueller, Choshen, Wilcox, Zhuang, Ciro, Mosquera, Paranjabe, Williams, Linzen & Cotterell, 2023, "Findings of the BabyLM Challenge: Sample-Efficient Pretraining on Developmentally Plausible Corpora", Proceedings of the BabyLM Challenge at CoNLL 2023, pp. 1–34, Singapore, doi:10.18653/v1/2023.conll-babylm.1（ACL Anthology PDF 摘要与第 1 节）
  - 注意：两个来源的倍数口径不同（Frank 2023「4–5 个数量级」；BabyLM 2023「3–4 个数量级」）——**不得拼成一个数字**。写课人应分别引用，或写「多出数千到数十万倍（不同估计）」并点名两个来源。
  - 建议教学措辞：据 BabyLM 组织者的估计，儿童习得语言时接触的词不到一亿个（来源未给年龄口径，课文不要加年龄）；大模型训练时读的文本要多出几千到几十万倍（看谁估算）。

（补：课 08 反馈对齐的规模化）
- [V] Bartunov, Santoro, Richards, Marris, Hinton & Lillicrap 2018（NeurIPS 2018，arXiv:1807.04587）：在 MNIST、CIFAR-10、ImageNet 上测试目标传播（TP）与反馈对齐（FA）的多种变体；许多算法在 MNIST 上表现良好，但在 CIFAR 与 ImageNet 上 TP 和 FA 变体 "perform significantly worse than BP"。摘要开头写 "BP is impossible to implement in a real brain"（作者的立场陈述）。 — arXiv:1807.04587 摘要与 comment（"NIPS 2018"）
  - 用途：这是 `feedback-alignment-2016` 等级 B 的限定：在小任务上能学，规模上去后明显落后于反传。
  - 建议教学措辞：随机反馈在简单任务上几乎和反传一样好，但在 ImageNet 这类难任务上明显更差（2018 年的评估）。

---

## 课 09 《语言与大模型：预测下一个词，够不够》

### 「预测下一个」的老传统

- [V] [def] Shannon 1951「Prediction and Entropy of Printed English」：用懂这门语言的人在「已知前文时预测下一个字母」的实验来估计英语的熵与冗余度；先前的统计分析（只考虑不超过 8 个字母的影响）给出熵约 2.3 比特/字母、冗余约 50%；新方法结合实验与理论给出熵的上下界，结论是在普通文学英语中，长程统计效应（最多 100 个字母）把熵降到 "of the order of one bit per letter"（约 1 比特/字母），冗余约 75%。正文表格中前文为 100 个字母的一列，上界约 1.3、下界约 0.6 比特/字母；作者提醒这些数字仍有可观的抽样误差，下界只对理想预测者证明过。 — Shannon, 1951, Bell System Technical Journal 30(1):50–64, doi:10.1002/j.1538-7305.1951.tb01366.x（Crossref 记录；PDF 扫描件摘要与第 6 节，扫描 OCR 中 100 字母列读作 "13" / ".6"，按上下文即 1.3 / 0.6）
  - 建议教学措辞：1951 年香农让人猜下一个字母，估计英语每个字母只携带约 1 比特信息（前文 100 个字母时上下界约 0.6–1.3 比特）——人类本身就是很好的「下一个字母预测器」。
- [~] [def] Firth 1957：「You shall know a word by the company it keeps」，出自 J. R. Firth, "A synopsis of linguistic theory, 1930–1955", Studies in Linguistic Analysis（Special volume of the Philological Society），Oxford: Blackwell, 1957，第 1–32 页；引句常标为 1957:11。 — 仅核到 Wikipedia "John Rupert Firth" 条目的引文与书目（二手）；研究员未打开原书页。
  - 建议教学措辞：语言学家 Firth（1957）有句名言：「看一个词跟谁做伴，就知道它是什么意思。」这是分布语义——也是词向量与大模型——的思想源头之一。（引文本身可用；页码不要写。）

### N400：大脑对「意外的词」的反应

- [V] {A} `kutas-hillyard-1980` 句子阅读任务中，物理上异常（字号变大）的词引出晚期正波，而**语义上不恰当**的词引出一个晚期负波（N400）；作者当时把 N400 解读为对语义异常信息的「再加工」。 — Kutas & Hillyard, 1980, Science 207(4427):203–205, doi:10.1126/science.7350657（Europe PMC 记录，据摘要；题目 "Reading senseless sentences: brain potentials reflect semantic incongruity"）
  - 等级理由：N400 对语义不一致/低预期词更大，是认知神经科学中最被反复重复的 ERP 效应之一（Kutas & Federmeier 2011 三十年综述）；Nieuwland et al. 2018 的 9 实验室预注册重复（N=334）也成功重复了名词上的 N400 效应。A。
  - 建议教学措辞：读到「他在咖啡里加了袜子」里的「袜子」这种词时，约 400 毫秒处会出现一个负向脑电波——N400。（例句为教学自拟。）
- [V] [def] Kutas & Federmeier 2011 综述：N400 可由书面、口语、手语的词与假词，人脸/物体/动作的图画、照片和视频，声音，数学符号等多种刺激引出；N400 的潜伏期非常稳定，变化的是幅度；综述最后比较了 N400 功能意义的不同理论。 — Kutas & Federmeier, 2011, Annu Rev Psychol 62:621–647, doi:10.1146/annurev.psych.093008.131123（Europe PMC 记录，据摘要）
- [V] {A} `n400-graded-expectancy` N400 幅度随一个词在语境中的可预期程度（cloze 概率）连续变化：Nieuwland et al. 2018 的直接重复（9 个实验室，N=334，预注册）成功重复了 DeLong et al. 2005 中「名词的 N400 随 cloze 概率分级变化」这一结果。 — Nieuwland et al., 2018, eLife 7:e33468, doi:10.7554/eLife.33468（Europe PMC 记录，据摘要）
  - 等级理由：大型预注册多实验室重复成功（名词部分），且与数十年文献一致。A 仅适用于「越不可预期，N400 越大」这一分级关系。
  - 建议教学措辞：N400 不是「对 / 错」的开关，而是随「这个词有多出乎意料」连续变化。
- [V] {B} `frank-2015-n400-surprisal` 用三类语言模型给英语句子中每个词估计四种信息量，与被试阅读同样句子时的六种 ERP 成分比较：N400 幅度与词的**惊奇度**（surprisal，−log P(词|前文)）可靠相关；不用句法结构的语言模型比短语结构文法拟合得更好，后者不能解释 N400 的独特方差。 — Frank, Otten, Galli & Vigliocco, 2015, Brain and Language 140:1–11, doi:10.1016/j.bandl.2014.10.006（Europe PMC 记录，据摘要）
  - 等级理由：与 N400 分级预期文献方向一致；但「哪种模型的 surprisal 最好」「读者不用层级结构」这类结论依赖当年的模型与刺激，研究员未核到对这一具体结论的独立重复。B 只给「N400 随 surprisal 增大」。
  - 建议教学措辞：用语言模型算出的「惊奇度」能预测 N400 有多大——大脑的反应像一个按概率打分的预测误差。
- [V] {D} `delong-2005-article` DeLong, Urbach & Kutas 2005 (Nat Neurosci) 报告冠词（a/an）上的 N400 也随后续名词的可预期程度分级变化，被视为「读者预先激活了下一个词的语音形式」的最有名证据。Nieuwland et al. 2018 的 9 实验室直接重复（N=334）预注册分析**没有**重复出冠词效应；探索性贝叶斯单试次分析显示冠词效应可能非零，但 "likely far smaller than originally reported"，不靠很大样本观察不到。作者结论：结果不支持「读者常规地预激活可预测词的语音形式」。 — Nieuwland et al., 2018, eLife 7:e33468（Europe PMC 记录，据摘要；DeLong 2005 的内容按 Nieuwland 摘要转述，研究员未打开 DeLong 原文）
  - 等级理由：大型预注册多实验室重复失败（冠词部分）。D。
  - 建议教学措辞：一个曾经很有名的「大脑提前想好了下一个词的发音」的证据，在 9 个实验室、334 人的重复中没站住；大脑在预测，但预测到多具体，还是开放问题。
- [V] {C} `word-form-preactivation` 更一般的强论断「大脑常规地预先激活具体的词形」：Nieuwland 2018 是迄今最直接的大型检验，结论为不支持「常规」预激活语音形式；但效应「可能非零」。C（不要当结论）。 — 同上
- [V] {B} `smith-levy-2013` 结合语言模型、两套大型阅读数据与非参数统计，阅读时间与词的预测概率的关系在估计概率跨六个数量级的范围内为**对数**关系（即与 surprisal 成线性）。 — Smith & Levy, 2013, Cognition 128(3):302–319, doi:10.1016/j.cognition.2013.02.013（Europe PMC 记录，据摘要）
  - 等级理由：Shain, Meister, Pimentel, Cotterell & Levy 2024（PNAS 121(10):e2307876121）在六套阅读数据、多种语言模型上再检验，结果支持对数效应；但其摘要也说此前 "The empirical record is currently mixed"（有研究报告超对数），且该大规模检验与原作者有重叠（Levy）。B。
  - 建议教学措辞：一个词越难预测，读它越慢；而且慢的程度大致与「惊奇度」（概率的负对数）成正比。

### 大模型的激活能预测语言皮层的反应

- [V] Schrimpf et al. 2021：最强的 transformer 模型能预测神经对句子反应中 "nearly 100% of explainable variance"（近 100% 的可解释方差），并在不同数据集与成像方式（fMRI、ECoG）间泛化；模型的「脑分数」与行为拟合都与模型的下一个词预测准确率强相关（与其他语言任务无此关系）；模型架构对神经拟合有实质贡献。作者结论措辞：为「预测加工从根本上塑造了人脑语言理解机制」提供了计算上明确的证据。 — Schrimpf, Blank, Tuckute, Kauf, Hosseini, Kanwisher, Tenenbaum & Fedorenko, 2021, PNAS 118(45):e2105646118, doi:10.1073/pnas.2105646118（Europe PMC 记录，据摘要）
- [V] Goldstein et al. 2022：9 名被试听 30 分钟播客，同时用皮层电图（ECoG）记录；作者报告人脑与自回归深度语言模型共享三条计算原则：(1) 在词出现前持续预测下一个词；(2) 用出现前的预测与实际到来的词比较，计算出现后的惊奇；(3) 依靠语境化嵌入表示词。 — Goldstein et al.（Hasson 实验室，共 32 位作者）, 2022, Nat Neurosci 25(3):369–380, doi:10.1038/s41593-022-01026-4（Europe PMC 记录，据摘要）
- [V] Caucheteux & King 2022：102 名被试，每人用 fMRI 与 MEG 各记录两小时，看 400 个孤立句子；比较多种深度语言模型后发现，算法与大脑的相似性主要取决于它们**从语境预测词**的能力；结论是现代语言算法 "partially converge"（部分趋同）于类脑解。 — Caucheteux & King, 2022, Commun Biol 5:134, doi:10.1038/s42003-022-03036-1（Europe PMC 记录，据摘要；2023 年有一则 Author Correction，Commun Biol 6:396，研究员未查更正内容）
- [V] Caucheteux, Gramfort & King 2023：304 名被试听短故事的 fMRI；(1) 确认现代语言模型的激活能线性映射到大脑对语音的反应；(2) 给模型加上跨多个时间尺度的预测，映射变好；(3) 这些预测分层组织：额顶叶皮层预测更高层、更长程、更依赖语境的表征，颞叶皮层预测较近的。 — Caucheteux, Gramfort & King, 2023, Nat Hum Behav 7(3):430–441, doi:10.1038/s41562-022-01516-2（Europe PMC 记录，据摘要）
- [V] {B} `llm-brain-encoding` 「语言模型的内部激活能（线性地）预测人脑语言区对同一段语言的反应」：MIT（Schrimpf 2021）、Princeton/Hasson 实验室（Goldstein 2022）、Meta/King 团队（Caucheteux 2022/2023）、UT Austin（Antonello & Huth 2024 也以此为前提）等多个独立团队、fMRI/MEG/ECoG 多种方法一致。 — 上列四篇 + Antonello & Huth 2024
  - 等级理由：预测力本身被多个独立团队重复，方向可靠；但其大小（如「近 100% 可解释方差」）依赖数据集的噪声上限与评估方式，且 Hosseini et al. 2024 发现只用约 1 亿词训练的 GPT-2 就已接近最大拟合——拟合好不需要海量数据。B。
  - 建议教学措辞：几个独立实验室发现，大模型内部的激活可以用来预测人听故事时语言区的活动——这是一个稳定的经验事实。
- [V] {C} `llm-brain-same-computation` 「所以大脑在像 LLM 那样计算 / 大脑的目标就是预测下一个词」：Antonello & Huth 2024 的分析对此提出质疑：(1) 预测未来词的能力并不唯一地（甚至不是最好地）解释哪些表征更像大脑；(2) 在同一个语言模型内部，最擅长预测下一个词的表征反而 "strictly worse brain models"；(3) 他们主张替代解释：这些模型之所以好用，是因为它们广泛捕捉了各种语言现象（feature discovery）。 — Antonello & Huth, 2024, Neurobiology of Language 5(1):64–79, doi:10.1162/nol_a_00087（Europe PMC 记录，据摘要）
  - 等级理由：支持方（Schrimpf 2021、Goldstein 2022、Caucheteux 2023 的预测编码解读）与反对方（Antonello & Huth 2024）各有分析；相关不等于同一机制。C。
  - 建议教学措辞：「能预测」不等于「同一种机器」：大模型可能只是恰好学到了语言里大脑也在用的那些特征。
- [V] Hosseini et al. 2024：用 100 万、1000 万、1 亿、10 亿词训练的 GPT-2 对照 fMRI 基准；作者把 1 亿词模型视为「发育上合理」，理由是这与儿童在**生命头 10 年**估计接触到的量相近；结果：发育合理数据量训练的模型已在拟合 fMRI 句子反应上接近最大表现；困惑度越低（下一个词预测越好），与人类数据越一致。 — Hosseini, Schrimpf, Zhang, Bowman, Zaslavsky & Fedorenko, 2024, Neurobiology of Language 5(1):43–63, doi:10.1162/nol_a_00137（Europe PMC 记录，据摘要）
  - 注：「1 亿词 ≈ 头 10 年」是 Hosseini 等的口径；BabyLM（课 08）只写「少于 1 亿词」不带年龄。两者不得混写成一个来源。

### 从「预测下一个词」到助手：RLHF 与可验证奖励

- [V] InstructGPT（Ouyang et al. 2022）流程：(1) 用标注员写的提示和通过 OpenAI API 提交的提示，收集标注员示范的期望行为数据，用监督学习微调 GPT-3；(2) 收集对模型输出的**排序**数据；(3) 用基于人类反馈的强化学习（RLHF）进一步微调这个监督模型，得到 InstructGPT。在作者的提示分布上的人类评测中，13 亿参数的 InstructGPT 输出比 1750 亿参数 GPT-3 的输出更受偏好（参数少 100 倍）。 — Ouyang, Wu, Jiang, Almeida, Wainwright, Mishkin, Zhang, Agarwal 等（20 位作者）, 2022, arXiv:2203.02155（2022-03-04），发表于 Advances in Neural Information Processing Systems 35 (NeurIPS 2022)（NeurIPS 论文集页面已核）
  - 建议教学措辞：2022 年的 InstructGPT 先让模型模仿人写的示范，再让人给多个回答排序、训练一个「打分器」，最后用强化学习让模型去讨好这个打分器。（「训练奖励模型」一步在摘要中表述为用排序数据做 RLHF，奖励模型细节在正文，研究员未逐字核对。）
- [V] DeepSeek-R1：DeepSeek-AI 2025 年 1 月 22 日在 arXiv 发布（arXiv:2501.12948）；摘要称 LLM 的推理能力可以通过**纯强化学习**激发，不需要人工标注的推理轨迹；自我反思、验证、动态调整策略等推理模式在训练中涌现；模型在数学、编程竞赛、STEM 等**可验证**任务上表现优于用人类示范做常规监督学习的对照。正式论文以 "DeepSeek-R1 incentivizes reasoning in LLMs through reinforcement learning" 为题发表于 Nature 645(8081):633–638（在线 2025-09-17，刊期 2025-09-18），doi:10.1038/s41586-025-09422-z。 — arXiv:2501.12948（v2 2026-01-04，journal-ref "Nature volume 645, pages 633-638 (2025)"）；Crossref 记录
  - 更正：Nature 版的题目与 arXiv 版不同（arXiv 版 "DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning"）。
  - 建议教学措辞：2025 年的 DeepSeek-R1 在答案能被自动核对（数学、代码）的任务上，用强化学习直接奖励「答对」，模型自己长出了反复检查之类的推理习惯——奖励信号就是一种预测误差的老朋友（课 04）。不写任何基准分数。

### 大模型有「世界模型」吗？

- [V] {B} `othello-probe` Othello-GPT：用 GPT 变体只学习预测黑白棋（Othello）的合法走子序列，模型对游戏和规则没有先验知识；研究者发现了**非线性**的棋盘状态内部表征；干预实验表明修改这一表征能控制网络输出。 — Li, Hopkins, Bau, Viégas, Pfister & Wattenberg, 2023, ICLR 2023（oral），arXiv:2210.13382（arXiv comment："ICLR 2023 oral (notable-top-5%)"）
  - 补充：Nanda, Lee & Wattenberg 2023 发现与之密切相关的**线性**表征：按「我方颜色 / 对方颜色」（而非黑/白）去探测即可，并能用简单的向量算术控制模型行为。 — Nanda, Lee & Wattenberg, 2023, "Emergent Linear Representations in World Models of Self-Supervised Sequence Models", Proceedings of the 6th BlackboxNLP Workshop, pp. 16–30, doi:10.18653/v1/2023.blackboxnlp-1.2（arXiv:2309.00941 摘要 + Crossref 记录）
  - 等级理由：两组（部分重叠作者：Wattenberg）用探针 + 因果干预得到一致结果，后者把非线性改进为线性；但这是一个规则完全已知的玩具棋盘世界，只用合成数据训练。B 只适用于「在 Othello 这种玩具域里，序列模型内部可解码出、且因果上被使用的棋盘状态」。
  - 建议教学措辞：只学「下一步走哪」的模型，内部竟能读出整张棋盘，改动这个内部棋盘它就改着法——在这个小世界里，预测逼出了一个模型。
- [V] {C} `llm-world-model-general` 「生成式模型/LLM 普遍学到了连贯的世界模型」：Vafa, Chen, Rambachan, Kleinberg & Mullainathan 2024 把问题形式化为底层现实是确定性有限自动机的情形，提出受 Myhill–Nerode 定理启发的新评估指标，在游戏、逻辑谜题、导航三个领域发现：被测生成模型在已有世界模型诊断上表现良好，但按新指标其世界模型 "far less coherent than they appear"，这种不连贯带来脆弱性——换个相关但略有不同的任务就会失败。 — Vafa et al., 2024, Advances in Neural Information Processing Systems 37 (NeurIPS 2024), doi:10.52202/079017-0846（Crossref 记录）；arXiv:2406.03689 摘要
  - 等级理由：支持证据多来自玩具域（Othello），反面证据（Vafa 2024）显示即便在受控域里世界模型也不连贯；总论断 C。注明时间：证据截至 2024 年的模型。
  - 建议教学措辞：在小而规则清楚的世界里，模型内部确实能长出可用的「地图」；但到了更大的领域，测出的地图往往东拼西凑——「预测下一个词」够不够造出世界模型，答案目前是：不一定。

### 心智理论（ToM）：大模型会「读心」吗？

- [V] Kosinski 2024 (PNAS)：11 个大语言模型做 40 个定制的错误信念任务；每个任务含一个错误信念情境、三个紧密匹配的真信念对照情境，以及这四个的反转版本，模型须 8 个情境全对才算解出一个任务。较老模型一个也没解出；GPT-3-davinci-003（2022 年 11 月版）和 ChatGPT-3.5-turbo（2023 年 3 月版）解出 20%；ChatGPT-4（2023 年 6 月版）解出 75%，作者称与以往研究中 6 岁儿童的表现相当；作者提出 ToM 样能力「可能」作为语言能力提升的副产品涌现。 — Kosinski, 2024, PNAS 121(45):e2405460121, doi:10.1073/pnas.2405460121（Europe PMC 记录，据摘要；题目 "Evaluating large language models in theory of mind tasks"，与预设一致）
- [V] Ullman 2023：针对一个此前声称的成功案例，表明保持 ToM 原则不变的小改动就能让结果翻转；主张评估直觉心理学时零假设应持怀疑，离群的失败案例应比平均成功率更有分量。 — Ullman, 2023, arXiv:2302.08399 "Large Language Models Fail on Trivial Alterations to Theory-of-Mind Tasks"（arXiv 摘要；预印本）
- [V] Strachan et al. 2024：用一整套 ToM 测验（错误信念、间接请求、反讽、失言 faux pas 等）比较两类 LLM（GPT 与 LLaMA2，多次重复测试）与 1907 名人类被试：GPT-4 在识别间接请求、错误信念与误导上达到甚至有时超过人类水平，但在识别失言上吃力；LLaMA2 只在失言上超过人类，后续操纵显示这一优势是假象（可能源于倾向归因为「不知道」）；GPT 在失言上的差表现源于 "hyperconservative"（过度保守、不肯下结论），而非推理失败。 — Strachan, Albergo, Borghini, Pansardi, Scaliti, Gupta, Gupta, Saxena, Rufo, Panzeri, Manzi, Graziano & Becchio, 2024, Nat Hum Behav 8(7):1285–1295, doi:10.1038/s41562-024-01882-z（Europe PMC 记录，据摘要）
- [V] {C} `llm-theory-of-mind` 「LLM 具有心智理论」：Kosinski 2024（ChatGPT-4，2023 年 6 月版，75%）与 Strachan 2024（GPT-4 多项接近或超过人类）报告成功；Ullman 2023 显示保持原则的微小改动可使成功翻转。行为上通过测验 ≠ 具备同样的心理机制；结果依赖题目是否可能出现在训练数据中、以及模型版本。C，并须写明模型版本与年份（2022–2023 年的模型）。
  - 建议教学措辞：2023 年前后的大模型在不少经典「读心」测验上答得像人，但题目稍一改写就可能翻车；它们是否真的在推断别人的信念，目前没有定论。

---

## COULD NOT VERIFY（一律禁止写入课文）

- 课 07：Quian Quiroga et al. 2005 的被试（病人）人数——摘要页未给，研究员未打开正文。课文只写「接受癫痫术前监测的病人」，不写人数。
- 课 07：Constantinescu et al. 2016 的抽象空间是「鸟的颈长与腿长」——摘要未提，研究员未在页面上看到；课文只写「一个由两个连续特征构成的抽象空间」。
- 课 07：Georgopoulos 1986 记录的细胞数与猴子数——摘要未给。
- 课 08：McCloskey & Cohen 1989 的卷号 24（Crossref 记录卷号为空）；该章原文内容（只核到题目）。
- 课 08：Hebb 1949 原书措辞与页码；"cells that fire together wire together" 不是 Hebb 原话，不得作为 Hebb 引文。
- 课 08：Frank 2023 正文里的具体词数估算（只核到摘要「约 4–5 个数量级」）。
- 课 08：InstructGPT 奖励模型训练与 PPO 细节（只核到摘要的三步：示范→监督微调；排序→RLHF）。
- 课 08：大脑功耗 ≈ 20 W（按任务说明在别处研究，本文件未核）。
- 课 09：DeLong, Urbach & Kutas 2005 原文细节（只经 Nieuwland 2018 摘要转述）。
- 课 09：Firth 引句的原书页码（只核到 Wikipedia 引用 "1957:11"）。
- 课 09：Caucheteux & King 2022 的 Author Correction（Commun Biol 6:396, 2023）具体更正了什么。
- 课 09：Othello-GPT 探针准确率等具体数字（未核，课文不写数字）。
- 课 09：Kosinski 2024 的预印本历史与此前版本的不同结论（未核）。
