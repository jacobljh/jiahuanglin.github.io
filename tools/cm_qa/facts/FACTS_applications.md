# FACTS_applications — 《计算心智》课 10–12

课号范围：10 计算精神病学：从行为里拟合推断的参数 · 11 神经解码与脑机接口 · 12 收官：意识，与这台推断机的边界
研究日期：2026-12-07（"截至"指 2026 年 12 月）。

**写课人只可使用本文件内容。** 本文件没有的事实不得写进课文；`## COULD NOT VERIFY` 里的条目一律禁止写入。

标记说明：
- `[V]` = 研究员打开了页面并在页面里看到了该数字/措辞/结论（付费论文多为摘要页，写明「据摘要」）。本批多数书目信息与摘要取自 Europe PMC 的 REST 记录（与 PubMed 同源），记为「Europe PMC 记录」。
- `[~]` = 只有检索摘要/二手来源、来源有分歧或只核到一部分。
- `[def]` = 定义、数学或概念出处。
- 等级 `{A|B|C|D} \`key\``：A 稳健 · B 成立但有限定 · C 有争议 · D 站不住。见 `tools/cm_qa/briefs/RESEARCH.md` §3。

---

## 课 10 《计算精神病学：从行为里拟合推断的参数》

> 本课不是医疗建议。下列条目只写研究框架与方法学事实；不写诊断标准、患病率、药物或治疗建议。心理障碍的维持回路已在《心理学》第 25 课讲过。

### 这个领域是什么

- [V] [def] Montague, Dolan, Friston & Dayan 2012「Computational psychiatry」：计算思想在神经科学与认知科学中起整合解释作用，但对评估精神疾病的方式影响「出人意料地小」，因为心智疾病尚未被系统地用计算术语来刻画；新领域「计算精神病学」试图用跨多个尺度的「异常计算」(aberrant computations) 来刻画精神功能障碍；早期工作使用强化学习与博弈论框架研究健康与疾病中的决策；作者强调需要理论发展与大规模的人类「计算表型」(computational phenotyping)。 — Montague, Dolan, Friston & Dayan, 2012, Trends Cogn Sci 16(1):72–80, doi:10.1016/j.tics.2011.11.018（Europe PMC 记录，据摘要）
  - 建议教学措辞：计算精神病学想把「哪里不对劲」翻译成「哪个计算的哪个参数不一样」。
- [V] [def] Huys, Maia & Frank 2016：计算精神病学广义上包含两条互补路线：**数据驱动**（对高维数据用机器学习改进疾病分类、预测治疗结果或改进治疗选择，通常对机制不作假设）与**理论驱动**（用体现先验知识或明确机制假设的模型，可在多个分析层次上）；作者主张把两者结合。 — Huys, Maia & Frank, 2016, Nat Neurosci 19(3):404–413, doi:10.1038/nn.4238（Europe PMC 记录，据摘要）
  - 建议教学措辞：本课走的是「理论驱动」那条路：先写下一个推断模型，再从行为里把它的参数拟合出来。

### 方法：怎样从行为里拟合参数才不自欺

- [V] [def] Wilson & Collins 2019「Ten simple rules for the computational modeling of behavioral data」：通过把模型拟合到实验数据，可以探查行为背后的算法、寻找计算变量的神经相关、理解药物/疾病/干预的影响。正文十条规则依次为（据该文章节标题）：(1) 设计好的实验；(2) 设计好的模型（尽量简单但不能过简、尽量可解释、覆盖所有要检验的假设）；(3) 模拟、模拟、再模拟；(4) 拟合参数（注意局部极小等）；(5) 检查能否**恢复参数**（parameter recovery：用已知参数模拟数据，再拟合，看能否找回；文中提醒「即使恢复成功也只是最好情形」，并要检查恢复过程是否在参数之间制造相关）；(6) 能否在模型之间做出裁决（**模型恢复**，用混淆矩阵检查）；(7) 运行实验、分析真实数据；(8) 至少验证胜出的模型（用它模拟，看能否重现数据的关键特征）；(9) 分析胜出的模型；(10) 报告结果（含参数分布、参数相关、参数恢复，并共享数据与代码）。 — Wilson & Collins, 2019, eLife 8:e49547, doi:10.7554/eLife.49547（Europe PMC 记录摘要 + PMC6879303 全文章节标题）
  - 建议教学措辞：先用假数据检验自己的模型：给定参数→模拟行为→再拟合，能不能把参数找回来？找不回来，拟合真人数据就没有意义。

### 一个经典案例：快感缺失是「对奖赏不敏感」还是「学得慢」？

- [V] {B} `huys-2013-anhedonia` Huys, Pizzagalli, Bogdan & Dayan 2013 对 6 套行为数据（共 392 个实验场次）做基于模型的贝叶斯元分析；所有研究都用概率奖赏任务（不对称强化程序）评估奖赏学习；强化学习模型把「奖赏敏感度」与「学习率」两个参数分开。结果：重度抑郁（MDD）与快感缺失主要降低**奖赏敏感度**，对学习率影响较小；低剂量多巴胺 D2 激动剂普拉克索呈相反模式（主要影响学习率）；应激对两者都有影响。作者结论：与奖赏相关的学习至少有两个部分可分离的成分——一个与相位性预测误差信号有关，一个直接与奖赏敏感度有关。 — Huys, Pizzagalli, Bogdan & Dayan, 2013, Biol Mood Anxiety Disord 3:12, doi:10.1186/2045-5380-3-12（Europe PMC 记录，据摘要；题目 "Mapping anhedonia onto reinforcement learning: a behavioural meta-analysis"）
  - 等级理由：数据合并了 6 套数据、392 场次，但都来自同一种任务、主要来自同一研究网络（Pizzagalli 实验室的概率奖赏任务）；「敏感度 vs 学习率」在这类模型中可能部分不可辨识（见下方信度条目与 Wilson & Collins 2019 的参数恢复要求）；研究员未找到用不同任务的独立重复。B（有限定）。
  - 建议教学措辞：同一个「对奖赏反应迟钝」的行为，可以来自两个不同的参数；把模型拟合到数据上，就能问是哪一个变了——一项 2013 年的元分析认为主要是「敏感度」，而不是「学习率」。
  - 注意（医疗边界）：只用于说明「参数拟合能区分两种机制」，不要引申为诊断或用药建议。

### 复用《心理学》的两条

- [V] {C} `conditioned-hallucinations-overweighting-of-perceptual-p` **复用 psy key**。Powers, Mathys & Corlett 2017：用巴甫洛夫学习任务在四组人（是否听到声音 × 是否寻求治疗，正交设计）中诱发「条件性幻觉」；听到声音的人明显更易受此效应影响；用功能神经影像与知觉计算模型识别出区分听声者与非听声者、寻求治疗者与不寻求者的过程，并刻画了介导条件性幻觉的脑回路。题目结论：条件性幻觉源于**知觉先验的过度加权**。 — Powers, Mathys & Corlett, 2017, Science 357(6351):596–600, doi:10.1126/science.aan3458（Europe PMC 记录，据摘要；书目信息与预设一致）
  - 等级理由：沿用《心理学》等级 C。
  - 建议教学措辞：一项 2017 年的研究用学习任务诱发「听到其实没有的声音」，并用模型把它解释为「先验压过了感官证据」——这是一个有争议、有待重复的结果。
- [V] {C} `learned-helplessness-helplessness-is-learned-vs-passivit` **复用 psy key**。Maier & Seligman 2016「Learned helplessness at fifty」：原理论（Seligman & Maier 1967）认为动物学会了「结果与反应无关」；作者现在认为 "the original theory got it backward"：对电击的被动**不是学来的**，而是对长时间厌恶事件的默认反应，由背侧中缝核的 5-羟色胺活动介导；能学会的是「控制」，内侧前额叶检测到可控性后会抑制背侧中缝核。 — Maier & Seligman, 2016, Psychological Review 123(4):349–367, doi:10.1037/rev0000033（Europe PMC 记录，据摘要；书目信息与预设一致）
  - 等级理由：沿用《心理学》等级 C。
  - 建议教学措辞：连原作者都把这个经典理论倒了过来：被动是默认，学会的是「我能控制」——同一组行为数据，换一个模型就换一种解释。

### 精度（precision）的框架

- [V] [def] Adams, Stephan, Brown, Frith & Friston 2013「The computational anatomy of psychosis」：把精神病性症状看作错误推断；基于「大脑是推断机器」的观念，强调信念的置信度/精度；提出幻觉、异常眼动、感觉衰减缺陷、紧张症与妄想都是同一核心病理——**精度编码异常**——的不同表现；在预测编码中，精度被认为由报告预测误差的神经元的突触后增益编码，因而可与 NMDA 受体功能、多巴胺能神经调制等联系。 — Adams, Stephan, Brown, Frith & Friston, 2013, Front Psychiatry 4:47, doi:10.3389/fpsyt.2013.00047（Europe PMC 记录，据摘要）
  - 建议教学措辞：这是一个理论提议（不是已确证的病因）：同一个参数——给预测误差多大权重——调错了方向，可以产生很不同的症状。

### 拟合出的参数可靠吗？

- [V] Mkrtchian, Valton & Roiser 2023：50 名健康人相隔两周做两次「不稳定四臂老虎机」和一个校准赌博任务；强化学习模型的奖赏/惩罚学习率重测信度为 "good"，奖赏/惩罚敏感度为 "fair"；前景理论模型的风险厌恶为 "good"、损失厌恶为 "excellent"；两种模型都能在个体内高于机会地预测未来行为。 — Mkrtchian, Valton & Roiser, 2023, Computational Psychiatry 7(1):30–46, doi:10.5334/cpsy.86（Europe PMC 记录，据摘要）
- [V] Kalender et al. 2025：179 名成人（含多种精神病谱系障碍患者与未诊断对照）做概率奖赏与反转学习的双臂老虎机任务，用组内相关系数（ICC）评估重测信度：外显行为指标 0.24 ≤ ICC ≤ 0.54，计算参数 0.30 ≤ ICC ≤ 0.61，作者归为「差到中等」(poor to moderate)，且计算参数没有优于外显行为指标。 — Kalender, Olsen, Patzelt, Barch, Carter, Gold, Ragland, Silverstein, MacDonald & Widge, 2025, Psychological Assessment 37(6–7):273–287, doi:10.1037/pas0001383（Europe PMC 记录，据摘要）
- [V] Karvelis, Paulus & Diaconescu 2023 综述：近年方法学进展和横断面患者研究很多，但对计算测量的基本心理测量学性质（信度、构念效度）关注少得多；综述现有证据后发现 "many computational measures suffer from poor psychometric properties"，这可能使既往发现失效、并削弱用计算测验研究个体（甚至组间）差异的工作。 — Karvelis, Paulus & Diaconescu, 2023, Neurosci Biobehav Rev 148:105137, doi:10.1016/j.neubiorev.2023.105137（Europe PMC 记录，据摘要）
  - 更正：预设猜「Karvelis, Paulus & Diaconescu 2023 eLife?」——实际发表于 Neuroscience & Biobehavioral Reviews 148:105137，题为 "Individual differences in computational psychiatry: A review of current challenges"。
- [V] {B} `cpsy-param-reliability` 「许多拟合出的计算参数重测信度只有中等或更差」：Karvelis et al. 2023 综述结论为许多计算测量心理测量性质差；Kalender et al. 2025（N=179）ICC 0.30–0.61；但 Mkrtchian et al. 2023（N=50）显示某些任务/模型的参数信度可达 good 到 excellent。信度依任务、模型和参数而异。B（方向——「常常不够好」——可靠；大小因任务而变）。
  - 建议教学措辞：同一个人隔两周再测，拟合出的参数常常对不上——有的任务和参数稳定，有的不稳。在拿一个参数去比较不同的人之前，先要问它测得准不准。

---

## 课 11 《神经解码与脑机接口》

### 编码与解码：两个方向

- [V] [def] Naselaris, Kay, Nishimoto & Gallant 2011「Encoding and decoding in fMRI」：编码与解码是互补操作——**编码**用刺激预测脑活动，**解码**用脑活动预测关于刺激的信息；作者用「线性化特征空间」的概念澄清二者关系，主张侧重编码模型有两个优点：编码模型原则上能给出一个脑区的完整功能描述，而解码模型只能给出部分描述；并且从编码模型可以直接推导出最优解码器（摘要在此处截断，第二点按摘要开头转述）。 — Naselaris, Kay, Nishimoto & Gallant, 2011, NeuroImage 56(2):400–410, doi:10.1016/j.neuroimage.2010.07.073（Europe PMC 记录，据摘要）
  - 建议教学措辞：先学会「从图片预测大脑」（编码模型 = 生成模型），再用贝叶斯定理把它倒过来「从大脑猜图片」（解码）——这正是本系列课 01 的推断结构。

### fMRI 图像识别与重建

- [V] {B} `kay-2008` Kay, Naselaris, Prenger & Gallant 2008：为早期视觉区（V1、V2、V3）每个体素估计空间、朝向、空间频率的感受野模型（受试训练阶段看了 1750 张自然图像）；用这些模型从一组**全新**的自然图像中识别被试看的是哪一张：120 张候选时，被试 S1 正确识别 92%（110/120），S2 为 72%（86/120），机会水平 0.8%（1/120）；以上用 13 次重复试次平均的体素模式；单试次识别率为 51%（834/1620，S1）与 32%（516/1620，S2）；候选集从 100 张扩到 1000 张，S1 的表现只从 92% 降到 82%。只描述空间调谐的简化模型识别表现差得多。 — Kay, Naselaris, Prenger & Gallant, 2008, Nature 452(7185):352–355, doi:10.1038/nature06713（Europe PMC 摘要 + 论文 PDF 正文，brown.edu 课程网站存档）
  - 等级理由：后来的多个团队用类似的「编码模型 + 识别/重建」框架在更大数据集上得到一致的结果（Naselaris 2009、Nishimoto 2011、Takagi & Nishimoto 2023、Scotti 2024 均在本节）；但原研究只有 2 名被试，且依赖每人大量扫描数据。B。
  - 建议教学措辞：2008 年，研究者用一个人看过的 1750 张图训练出「图片→脑活动」的模型，再让他看 120 张新图：只凭脑活动，九成以上能认出是哪一张（另一位被试约七成）。这是「从候选里挑」，不是「凭空画出来」。
- [V] Naselaris, Prenger, Kay, Oliver & Gallant 2009：新的贝叶斯解码器结合三个要素——早期视觉区的结构编码模型、前部视觉区的语义编码模型、以及关于自然图像结构与语义内容的**先验**；重建图像能同时反映空间结构和物体的语义类别；作者报告「先验信息对自然图像重建质量有实质影响」。 — Naselaris et al., 2009, Neuron 63(6):902–915, doi:10.1016/j.neuron.2009.09.006（Europe PMC 记录，据摘要）
  - 建议教学措辞：重建的好坏很大程度取决于先验——解码器「知道自然图像通常长什么样」。
- [V] Nishimoto, Vu, Naselaris, Benjamini, Yu & Gallant 2011：提出运动能量编码模型，用分开的成分描述快速视觉信息与缓慢的血流动力学；被试看自然电影时记录枕颞视觉皮层 BOLD 信号；把估计出的编码模型与一个**采样的自然电影先验**结合成贝叶斯解码器，重建所看的电影。 — Nishimoto et al., 2011, Curr Biol 21(19):1641–1646, doi:10.1016/j.cub.2011.08.031（Europe PMC 记录，据摘要）
- [V] Takagi & Nishimoto 2023 (CVPR)：用潜在扩散模型 Stable Diffusion 从 fMRI 重建图像，作者称无需额外训练或微调复杂的深度模型即可重建高分辨率、高保真的图像，并从神经科学角度解释 LDM 各组成部分（潜向量 z、条件输入 c、去噪 U-Net 各部分）与不同脑功能的对应。 — Takagi & Nishimoto, 2023, Proceedings of the IEEE/CVF CVPR 2023, pp. 14453–14463（CVF Open Access 页面摘要）
- [V] MindEye2（Scotti et al. 2024，ICML 2024，PMLR 235）：以往重建模型按被试单独训练，每人需要数十小时昂贵的 fMRI 数据；MindEye2 先在 7 名被试上预训练，把所有脑数据线性映射到一个共享被试潜空间，再映射到 CLIP 图像空间，并微调 Stable Diffusion XL 以 CLIP 潜向量为输入；对新被试只用 **1 小时** fMRI 数据微调。正文：用被试 1 的 1 小时数据，对比其在 Natural Scenes Dataset 中「full 40 hours」的训练数据，即约 2.5%；NSD 被试各扫描 30–40 小时。 — Scotti, Tripathy, Torrico Villanueva, Kneeland, Chen, Narang, Santhirasegaran, Xu, Naselaris, Norman & Abraham, 2024, "MindEye2: Shared-Subject Models Enable fMRI-To-Image With 1 Hour of Data", ICML 2024, PMLR vol. 235（arXiv:2403.11207 摘要与正文；PMLR 页面 v235/scotti24a 已核）
  - 核对旧课文「40×」：**基本成立但需限定**。来源原话是 1 小时 vs 被试的「full 40 hours」（2.5%）；但 NSD 被试实际各扫 30–40 小时，且 1 小时之外还依赖其他 7 人的预训练数据。建议写「只用新被试约 1 小时的数据（单被试方法通常要几十小时），代价是先用其他人的大量数据预训练」，不要单独写「40 倍」。
  - 建议教学措辞：先从很多人身上学一个「共享的大脑坐标系」，再用新人 1 小时的数据对齐——这正是「先验」在省数据。

### 皮层内脑机接口（BCI）

- [V] Hochberg et al. 2006 (BrainGate)：一名四肢瘫痪者（MN）在初级运动皮层植入 96 电极微电极阵列；脊髓损伤 3 年后，**意图的**手部运动仍调制皮层放电模式；解码器提供「神经光标」，他用它打开模拟电子邮件、操作电视等设备，甚至能边说话边操作；还用神经控制开合假手、用多关节机械臂完成简单动作。 — Hochberg, Serruya, Friehs, Mukand, Saleh, Caplan, Branner, Chen, Penn & Donoghue, 2006, Nature 442(7099):164–171, doi:10.1038/nature04970（Europe PMC 记录，据摘要）
- [V] Hochberg et al. 2012：两名长期四肢瘫痪者用神经接口控制机械臂完成三维伸手与抓握，信号来自 96 通道微电极阵列记录的运动皮层（MI）一小群神经元；其中一位植入 5 年后用机械臂从瓶中喝到咖啡；作者承认机械臂的伸手抓握不如健全人快或准。 — Hochberg, Bacher, Jarosiewicz, Masse, Simeral, Vogel, Haddadin, Liu, Cash, van der Smagt & Donoghue, 2012, Nature 485(7398):372–375, doi:10.1038/nature11076（Europe PMC 记录，据摘要）
- [V] Willett et al. 2021（手写 BCI）：皮层内 BCI 用循环神经网络从运动皮层神经活动解码**尝试书写**的动作并实时转成文字；参与者手因脊髓损伤瘫痪，在线打字速度 **90 字符/分钟**，原始准确率 94.1%，离线配合通用自动纠错准确率 > 99%；作者称这与参与者年龄组的典型智能手机打字速度（115 字符/分钟）相当；并从理论上解释为什么手写这类时间上复杂的动作可能比点到点的动作更容易解码。 — Willett, Avansino, Hochberg, Henderson & Shenoy, 2021, Nature 593(7858):249–254, doi:10.1038/s41586-021-03506-2（Europe PMC 记录，据摘要）
  - 核对旧课文「~90 字符/分钟」：正确（摘要：90 characters per minute）。

### 言语 BCI（2023–2024）

- [V] Willett et al. 2023（皮层内，ALS 参与者）：参与者因肌萎缩侧索硬化（ALS）已无法清晰说话；50 词词表上词错误率 9.1%（比此前最好的言语 BCI 少 2.7 倍错误），12.5 万词词表上 23.8%（作者称首次成功的大词表解码）；尝试说话的解码速度 **62 词/分钟**，是此前纪录的 3.4 倍，并 "begins to approach the speed of natural conversation (160 words per minute)"。 — Willett, Kunz, Fan, Avansino, Wilson, Choi, Kamdar, Glasser, Hochberg, Druckmann, Shenoy & Henderson, 2023, Nature 620(7976):1031–1036, doi:10.1038/s41586-023-06377-x（Europe PMC 记录，据摘要）
  - 核对旧课文「正常对话 ≈ 160 词/分钟」：**出处找到**——就是 Willett et al. 2023 的摘要（该文引其参考文献 9）。课文应写「Willett 等（2023）引用的自然对话速度约每分钟 160 词」，不要当成独立测量。
- [V] Metzger et al. 2023（皮层表面高密度电极，严重肢体与发声瘫痪的临床试验参与者）：参与者**无声地尝试**说句子时采集神经数据训练深度学习模型；文字解码：大词表、中位速度 **78 词/分钟**、中位词错误率 25%；语音合成：可懂、并个性化为参与者受伤前的声音；面部虚拟形象（avatar）动画：控制言语与非言语的口面部动作；解码器训练不到两周即达高性能。 — Metzger, Littlejohn, Silva, Moses, Seaton, Wang, Dougherty, Liu, Wu, Berger, Zhuravleva, Tu-Chan, Ganguly, Anumanchipalli & Chang, 2023, Nature 620(7976):1037–1046, doi:10.1038/s41586-023-06443-4（Europe PMC 记录，据摘要；2024 年有 Author Correction，Nature 631:E13，研究员未查更正内容）
  - 注意：Metzger 的 78 词/分钟与 Willett 2023 的 62 词/分钟来自不同参与者、不同记录方式、不同评估口径，**不得拼成一条「进步曲线」**，也不要说谁「更快」而不加限定。
- [V] Card et al. 2024 (NEJM)：45 岁男性 ALS 患者，四肢轻瘫、严重构音障碍，发病 5 年后在左侧腹侧中央前回植入 4 个微电极阵列（256 个皮层内电极）；使用第一天（术后 25 天），50 词词表准确率 **99.6%**，校准只需 30 分钟的尝试说话记录及后续处理；第二天再加 1.4 小时训练后，12.5 万词词表准确率 90.2%；随着训练数据增加，在术后 8.4 个月期间维持 **97.5%** 准确率；他在自定节奏的对话中以约 **32 词/分钟**交流，累计超过 248 小时；解码出的词以模仿其患病前声音的文本转语音读出。 — Card, Wairagkar, Iacobacci, Hou, Singer-Clark, Willett, Kunz, Fan, Vahdati Nia, Deo, Srinivasan, Choi, Glasser, Hochberg, Henderson, Shahlaie, Stavisky & Brandman, 2024, N Engl J Med 391(7):609–618, doi:10.1056/NEJMoa2314132（Europe PMC 记录，据摘要；BrainGate2，NCT00912041）
  - 核对旧课文：99.6%（第 1 天、50 词）、~97.5%（持续）、~32 词/分钟（对话）三个数字均与摘要一致；补充：97.5% 的口径是「8.4 个月期间」，第二天大词表为 90.2%。
- [def] 单一参与者：Willett 2021、Willett 2023、Card 2024 各报告 1 名参与者；Metzger 2023 为 1 名临床试验参与者（据各摘要的单数措辞）。课文须说明这些是个案级的可行性研究，不分级（工程/临床可行性事实）。

### 从 fMRI 解码语言，以及隐私

- [V] {B} `tang-2023-semantic-decoder` Tang, LeBel, Jain & Huth 2023：非侵入式解码器从 fMRI 记录的皮层**语义**表征重建连续语言；对新的脑记录生成可理解的词序列，能恢复所听语音、**想象的**言语、甚至无声视频的**意思**（不是逐字）；多个脑区可分别解码；作者测试了成功解码是否需要被试配合，发现**训练与使用解码器都需要被试配合**。 — Tang, LeBel, Jain & Huth, 2023, Nat Neurosci 26(5):858–866, doi:10.1038/s41593-023-01304-9（Europe PMC 记录，据摘要）
  - [~] 每名被试的训练数据约为 16 小时自然叙事故事的 fMRI；编码模型按被试单独估计（仅据检索摘要转述，研究员未打开全文）。
  - 等级理由：单一团队、少量被试；「能解码出大意」已被同组和其他组后续工作延伸（研究员未逐一核对），「需要配合」只是本研究的测试条件下的结果，随技术进步可能改变。B 只适用于「在充分配合、按人训练的条件下，fMRI 能解码出所听/所想语句的大意」。
  - 建议教学措辞：2023 年的语义解码器能从一个人的 fMRI 里猜出他在听或想的句子的**大意**；但它要用这个人自己的十几小时数据训练，而且这个人不配合时就解码不出来——至少在 2023 年的技术下是这样。
- [V] 美国科罗拉多州 HB24-1058（"Protect Privacy of Biological Data"）：把《科罗拉多隐私法》(Colorado Privacy Act，2021 年 SB21-190 设立) 中的「敏感数据」扩大到包括「生物数据」，生物数据包括**神经数据**，定义为「测量个人中枢或外周神经系统活动所产生、可由设备处理或借助设备处理的信息」；州长 2024-04-17 签署，2024-08-07 生效。 — Colorado General Assembly, HB24-1058 bill page, https://leg.colorado.gov/bills/hb24-1058（法案摘要与 Bill history）
  - 建议教学措辞：2024 年，美国科罗拉多州把「神经数据」写进了州隐私法的敏感数据定义。

---

## 课 12 《收官：意识，与这台推断机的边界》

> 范围收缩：「困难问题」的哲学讨论归《哲学》系列，意识的实验证据归《心理学》第 04、23 课。本课只需最小事实。

### 容易的问题与困难的问题

- [V] [def] Chalmers 1995「Facing Up to the Problem of Consciousness」：意识不是一个问题；有些现象（信息处理的各种功能）较容易解释——即「容易的问题」，作者认为认知科学与神经科学的方法有充分理由会成功（"a century or two of difficult empirical work"）；"The really hard problem of consciousness is the problem of experience"——信息处理之外还有主观的一面，借 Nagel (1974) 的话说，作为一个有意识的生物 "there is something it is like"。 — Chalmers, 1995, Journal of Consciousness Studies 2(3):200–219（作者网站 consc.net/papers/facing.html 的出版注："Published in the Journal of Consciousness Studies 2(3):200-19, 1995"）
  - 建议教学措辞：本系列讲的推断机解释的是「容易的问题」：大脑如何辨别、整合、报告信息；为什么这一切还伴随着「感觉起来像什么」，是 Chalmers 1995 所说的「困难问题」，本课不试图回答。

### 意识的神经相关物（NCC）纲领

- [V] [def] Crick & Koch 1990「Towards a neurobiological theory of consciousness」：视觉觉知是适合做神经生物学研究的意识形式；提出它有两种形式——与图像记忆相关的极快形式，以及涉及视觉注意与短时记忆的较慢形式；在较慢形式中，注意机制把与同一视觉物体相关特征的神经元暂时「绑定」在一起，作者**建议**这是通过产生相干的半同步振荡（"probably in the 40-70 Hz range"）实现，这些振荡再激活短暂的工作记忆。 — Crick & Koch, 1990, Seminars in the Neurosciences 2:263–275（Caltech Authors 记录与摘要，https://authors.library.caltech.edu/records/7fap3-5v118）
  - 建议教学措辞：1990 年 Crick 与 Koch 主张把意识当作一个可以用神经科学研究的问题，从视觉觉知入手，寻找它的神经相关物。他们当年提出的 40–70 Hz 振荡是一个具体假说，不要当成结论讲。（研究员未核该振荡假说后来的证据状况，不作评级。）

### 全局（神经）工作空间

- [~] [def] 全局工作空间理论（Global Workspace Theory）由 Bernard Baars 于 1988 年在《A Cognitive Theory of Consciousness》（Cambridge University Press）中提出：许多专门化过程并行、大多无意识地运行，「全局工作空间」是把信息广播给各模块的功能枢纽。 — 仅据 Wikipedia "Global workspace theory" 条目（二手；引 Baars 1988, ISBN 0-521-42743-6）；研究员未打开出版社页面。
  - 建议教学措辞：可写「Baars（1988）提出全局工作空间理论」；不要引书中原文或页码。
- [V] {C} `gnw-ignition` Dehaene & Changeux 2011 综述：在有意识与无意识加工的最小对照实验中，汇聚的神经影像与神经生理数据指向「意识通达」的客观神经指标：相关感觉活动的晚期放大、β/γ 频段的长距离皮层间同步、以及大尺度前额-顶叶网络的「点燃」(ignition)；按全局神经工作空间（GNW）模型，当输入信息通过前额、顶颞、扣带皮层中密集分布的长轴突神经元网络被多个脑系统**全局可用**时，就发生意识通达。 — Dehaene & Changeux, 2011, Neuron 70(2):200–227, doi:10.1016/j.neuron.2011.03.018（Europe PMC 记录，据摘要）
  - 等级理由：GNW 的「点燃」指标在许多最小对照实验中被报告；但 COGITATE 2025 的预注册对抗性检验发现刺激消失时普遍缺乏 ignition、前额叶对某些意识维度的表征有限，对 GNW 的关键主张构成实质挑战（GNW 方 Naccache et al. 2025 发表了回应）。作为意识的理论，C。
  - 建议教学措辞：GNW 的想法是：信息「进入意识」= 被广播到全脑、变得到处可用；它有一批实验支持，也在 2025 年的对抗性检验里受到挑战。
- [V] [def] Dehaene, Changeux, Naccache, Sackur & Sergent 2006：以全局神经工作空间假说为基础，提出一个可检验的分类：区分警觉（vigilance）与通达意识报告，并区分**阈下**（subliminal）、**前意识**（preconscious）和**有意识**加工；作者认为这些区分对应不同的神经机制，有意识知觉系统地伴随顶-额活动的激增并引起自上而下的放大。 — Dehaene et al., 2006, Trends Cogn Sci 10(5):204–211, doi:10.1016/j.tics.2006.03.007（Europe PMC 记录，据摘要）

### 整合信息理论（IIT）

- [V] [def] Tononi 2004「An information integration theory of consciousness」：意识对应于系统**整合信息的能力**；动机来自意识的两个现象学性质——分化（可能的意识经验数量极多）与整合（每个经验是统一的）；系统可得的意识「量」可用元素复合体的 Φ 值度量，Φ 是跨一组元素「信息上最薄弱环节」能被整合的因果有效信息量。 — Tononi, 2004, BMC Neurosci 5:42, doi:10.1186/1471-2202-5-42（Europe PMC 记录，据摘要）
- [V] [def] Tononi, Boly, Massimini & Koch 2016：IIT 从现象经验的本质性质出发，推出意识物理基质的要求；主张意识的物理基质必须是「内在因果效力」(intrinsic cause–effect power) 的极大值，并原则上给出确定经验质与量的方法；作者承认该理论导出一些反直觉的预测，并可用于开发评估无法交流病人意识的新工具。 — Tononi, Boly, Massimini & Koch, 2016, Nat Rev Neurosci 17(7):450–461, doi:10.1038/nrn.2016.44（Europe PMC 记录，据摘要；文章类型为 Opinion）

### COGITATE：两大理论的对抗性检验（2025）

- [V] {B} `cogitate-2025` COGITATE Consortium 2025（Nature）：开放科学的「对抗性合作」，由理论中立的联盟直接对照 IIT 与全局神经工作空间理论（GNWT）；**理论提出者与联盟一起预注册**实验设计、相互冲突的预测、预期结果及其解释；**256 名**人类被试观看阈上刺激（呈现时长可变），同时用 fMRI、MEG 和颅内脑电（iEEG）测量。发现：视觉区、腹侧颞叶和下额叶皮层中含有意识内容的信息；枕叶与外侧颞叶皮层的持续反应反映刺激时长；额叶与早期视觉区之间有内容特异的同步。结论：结果与 IIT 和 GNWT 的部分预测一致，但对两者的关键主张都构成**实质挑战**——对 IIT，后部皮层内缺乏持续同步，与「网络连接决定意识」的主张相矛盾；对 GNWT，刺激消失时普遍缺乏「点燃」，且前额叶对某些意识维度的表征有限。 — Cogitate Consortium, Ferrante, Gorska-Klimowska et al., 2025, "Adversarial testing of global neuronal workspace and integrated information theories of consciousness", Nature 642(8066):133–142, doi:10.1038/s41586-025-08888-1（nature.com 开放获取页面摘要；投稿 2023-06-23，接受 2025-03-11，在线发表 2025-04-30，刊期 2025-06-05）
  - 等级理由：大样本、多模态、预注册、多实验室，方法上强；但目前只此一项，且双方对结果的解释仍有争议（GNW 方回应：Naccache, Sergent, Dehaene, Wang, Farisco & Changeux 2025, Neuroscience of Consciousness niaf037；2026 年另有一则更正）。B 只适用于「这些预注册预测中有若干没有得到支持」，不适用于「某理论被证伪」。
  - 建议教学措辞：2025 年，两大意识理论的支持者事先写下各自的预测，再由中立团队用 256 名被试检验——结果两边都有预测落空。这不是谁赢了，而是这个领域第一次这样较真地互相检验。
- [V] 2023 年预印本：Klincewicz et al. 2025 的参考文献列出 "Cogitate Consortium et al. Preprint at bioRxiv https://doi.org/10.1101/2023.06.23.546249 (2023)"。公开信（见下条）称，媒体报道源自一次公开活动，研究者在预印本发布**之前**、也即同行评审之前，就向记者和公众传达了结果，被报道为「经验检验并部分支持 IIT」。 — Klincewicz et al., 2025, Nat Neurosci 28(4):689–693 参考文献（nature.com 页面）；IIT-Concerned et al., 2023, PsyArXiv（PDF 正文）
  - 建议教学措辞：2023 年，初步结果先在一次公开活动上宣布、被媒体大幅报道，随后引发了一场公开争论。

### 「伪科学」之争

- [V] 2023 年公开信：题为 "The Integrated Information Theory of Consciousness as Pseudoscience"，2023-09-16 发布于 PsyArXiv（doi:10.31234/osf.io/zsr78），署名为 "IIT-Concerned" 及个人作者；研究员对 PDF 作者行自动计数，个人署名为 **124** 人（前 10 位起草人 Fleming、Frith、Goodale、Lau、LeDoux、Lee、Michel、Owen、Peters、Slagter，其余按字母序）。信中要点：(1) 对抗性合作 "by design" 只检验了某些理论家提出的特异预测，这些预测与 IIT 的核心思想没有真正的逻辑联系，因此结果不支持「理论本身被有意义地检验过」或「处于主导/领先地位」；(2) 按 IIT，一个不做任何有用计算的、不活动的逻辑门网格可以有意识，类器官、极早期胎儿可能有意识，某些解读下植物也可能有意识——这些主张被广泛认为 "untestable, unscientific"；(3) 鉴于其泛心论承诺，"until the theory as a whole … is empirically testable"，他们认为伪科学的标签应当适用；(4) 他们说共识并非认定 IIT 毫无学术价值。 — IIT-Concerned, Fleming, Frith, Goodale, Lau, LeDoux, Lee, Michel, Owen, Peters, Slagter 等, 2023, PsyArXiv（OSF 元数据：发布 2023-09-16；PDF 正文与作者行）
  - 注：124 是研究员对作者行的自动计数，可能有 ±1 误差；课文可写「一百多位研究者」或「124 位（据研究员计数）」。
- [V] Klincewicz et al. 2025 (Nat Neurosci)："What makes a theory of consciousness unscientific?"——摘要：IIT 最近被贴上「伪科学」标签，引发激烈公开辩论；作者论证该理论**确实不科学**，因为其核心主张 "untestable even in principle"（即使在原则上也无法检验）。署名为 IIT-Concerned 联盟与个人作者（Crossref 记录作者 104 人）。 — Klincewicz, Cheng, Schmitz, Sebastián, Snyder 等, 2025, Nat Neurosci 28(4):689–693, doi:10.1038/s41593-025-01881-x（nature.com 摘要；在线 2025-03-10）
  - 更正：若旧课文写批评者说 IIT 是「未经检验的」——不准确。2025 年论文的措辞是「核心主张**原则上不可检验**」(untestable even in principle)；2023 年公开信的论点是「作为整体尚不可经验检验，且 COGITATE 并未检验其核心」。应写「原则上不可检验」，不要写「未经检验」。
- [V] IIT 方的正式回应：Tononi 等（22 位作者）2025 年在同一期 Nat Neurosci 发表 "Consciousness or pseudo-consciousness? A clash of two paradigms"（28:694–702，在线 2025-03-10）；摘要称 IIT 从主观的意识出发，以客观、**可检验**的方式说明意识的存在与性质；试图把一个有数十年概念、数学与实证发展的理论贴上「伪科学」标签，暴露了主流「计算功能主义」范式的危机，而 IIT 代表「意识优先」范式。 — Tononi et al., 2025, Nat Neurosci 28:694–702, doi:10.1038/s41593-025-01880-y（nature.com 摘要；Crossref 记录）
- [V] {C} `iit-theory` 「IIT 是正确的意识理论 / 是可检验的科学理论」：支持者称其可检验（Tononi et al. 2025），批评者称其核心原则上不可检验（Klincewicz et al. 2025；124 人公开信 2023）；COGITATE 2025 中 IIT 的一项关键预测（后部皮层持续同步）未得到支持。C。
  - 建议教学措辞：IIT 是一个大胆的理论：意识 = 整合信息；它在学界争议极大，连「它是否算科学理论」都有公开争论。

### 高阶理论

- [V] {C} `higher-order-theories` Lau & Rosenthal 2011：高阶理论认为意识觉知关键取决于「把自己表征为处于某种心理状态」的高阶心理表征；综述能把高阶观点与一阶理论、全局工作空间、循环视觉加工理论区分开的证据，并为其辩护，回应「前额叶活动反映的是注意而非觉知」「前额叶损伤并不消除觉知」等主要批评；作者称该路线可检验、并已获得 "substantial empirical support"。 — Lau & Rosenthal, 2011, Trends Cogn Sci 15(8):365–373, doi:10.1016/j.tics.2011.05.009（Europe PMC 记录，据摘要）
  - 等级理由：这是该理论支持者的综述，所述「实质支持」是作者的判断；前额叶在意识中的作用本身有争议（COGITATE 2025 发现前额叶对某些意识维度表征有限）。C。
  - 建议教学措辞：高阶理论说：你意识到一个红色，是因为大脑里还有一个「我正在看到红色」的表征——这与本系列「大脑给自己的状态建模」的思路相近，但同样有争议。

### AI 有意识吗？（2023 年的一份评估）

- [V] {C} `butlin-2023-ai-consciousness` Butlin, Long 等（19 位作者，含 Bengio、Birch、Fleming 等）2023 年 8 月报告：主张用严谨、基于经验的方法评估 AI 意识——依据得到最好支持的神经科学意识理论（循环加工理论、全局工作空间理论、高阶理论、预测加工、注意图式理论）推出意识的「指标属性」(indicator properties)，用计算术语表述，再据此评估若干近期 AI 系统。结论："no current AI systems are conscious"，但也 "no obvious technical barriers" 去构建满足这些指标的 AI 系统。 — Butlin, Long, Elmoznino, Bengio, Birch, Constant, Deane, Fleming 等, 2023, arXiv:2308.08708 "Consciousness in Artificial Intelligence: Insights from the Science of Consciousness"（arXiv 摘要；v1 2023-08-17，v3 2023-08-22；预印本）
  - 等级理由：结论依赖所选意识理论本身是对的（而这些理论都有争议，见本课 COGITATE 与 IIT 条目），且「当前」指 2023 年 8 月的系统。作为「AI 是否有意识」的判断，C；必须注明日期。
  - 建议教学措辞：2023 年 8 月，一组神经科学家与哲学家按几种主流意识理论列出「指标」，逐一检查当时的 AI 系统，结论是：当时没有一个是有意识的，但也看不出造出满足这些指标的系统有什么明显的技术障碍。这个判断有多可靠，取决于那些理论本身有多可靠。

---

## COULD NOT VERIFY（一律禁止写入课文）

- 课 10：Huys et al. 2013 结论（快感缺失主要影响奖赏敏感度）用不同任务的独立重复——未找到。
- 课 10：Wilson & Collins 2019 每条规则的正文细节超出章节标题者（只核到章节标题与摘要）。
- 课 11：Kay et al. 2008 的数字取自 brown.edu 课程网站存档的论文 PDF（与 Nature 版一致性未逐字比对；PMC 与出版社页面无法抓取）。数字可用，若写课人有疑虑可只写「九成以上 / 约七成」。
- 课 11：Tang et al. 2023 的细节——每名被试约 16 小时训练数据（[~]，仅检索摘要）；被试数；「抵抗」实验中被试做了什么（如心算、想动物名、想另一个故事）及具体效果；跨被试解码的结果。课文只能写摘要里的「训练与使用都需要被试配合」。
- 课 11：智利 2021 年宪法修正案（「神经权利」）——未在官方页面核到，禁止写入。
- 课 11：Metzger et al. 2023 的 Author Correction（Nature 631:E13, 2024）更正内容。
- 课 11：旧课文若有「正常对话 160 词/分钟」以外的对话/打字速度对比数字（例如其他来源的 150 wpm），均未核。
- 课 12：Baars 1988 出版社页面（只有 Wikipedia 二手，[~]）。
- 课 12：2023 年 COGITATE 公开活动的具体日期、地点与 Nature/Science 新闻报道的措辞（只经公开信转述）。
- 课 12：Crick & Koch 1990 的 40–70 Hz 振荡假说后来的证据状况。
- 课 12：Naccache et al. 2025（GNW 回应）的具体论点——只核到其存在与题目，未读摘要。
