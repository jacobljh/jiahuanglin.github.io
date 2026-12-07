# FACTS_orientation_rl — 课 00 与 课 04

研究日期：2026-12-07（主编亲自核）。**写课人只可使用本文件内容。** 标记：`[V]` 打开了来源并看到（付费论文 = 摘要页，经 Europe PMC 记录核对）；`[~]` 二手 / 部分 / 有分歧；`[def]` 定义与数学；`{A–D}` 证据等级（定义见 `briefs/RESEARCH.md` §3），`复用 psy key` = 等级与《心理学》一致，不得改动。

---

## 课 00 《导览：把「大脑在猜」写成能被驳倒的计算》

### 马尔的三个层次
- [V] 大卫·马尔（David Marr，1945-01-19 — 1980-11-17，35 岁死于白血病）。著作《视觉》（*Vision*）1982 年由 W. H. Freeman 出版，在马尔去世后出版；2010 年 MIT Press 再版（Ullman 作序，Poggio 作跋）。 — Wikipedia "David Marr (neuroscientist)", https://en.wikipedia.org/wiki/David_Marr_(neuroscientist)
  - 建议教学措辞：「马尔的《视觉》（1982，作者去世后出版）」。
- [V] 马尔与托马索·波焦（Tomaso Poggio）最初主张四个互补的分析层次（硬件、机制、算法、计算）；认知科学后来通行的是三层说：计算层、算法（表征）层、实现（物理）层，常称「马尔的三层次」。 — 同上
  - 建议教学措辞：「后来通行的说法是三层：计算层（要解决什么问题、为什么）、算法层（用什么表征和步骤）、实现层（在什么硬件上跑）」。不要写「马尔原书只说了三层」。

### 一个能解释一切的理论，从证据里赚不到东西（贝叶斯奥卡姆剃刀）
- [def] 两个假说 H₁、H₂ 对同一组数据 D 的后验几率 = 先验几率 × 贝叶斯因子 P(D|H₁)/P(D|H₂)。一个假说的「边际似然」P(D|H) 是它对所有可能结果分配的概率在实际结果上的值；概率总和为 1，所以把概率摊给很多结果的「宽」假说，在任何一个具体结果上都分得少。页上可推导，无需来源。
- [V] 这一想法的出处之一：William H. Jefferys 与 James O. Berger，《奥卡姆剃刀与贝叶斯分析》（Ockham's Razor and Bayesian Analysis），*American Scientist* 80(1):64–72，1992 年 1–2 月；其论点：参数更少、预测更「尖锐」的假说，在贝叶斯分析里会自动得到更高的后验概率（Wikipedia 引作 "A hypothesis with fewer adjustable parameters will automatically have an enhanced posterior probability"）。 — WebSearch 结果（JSTOR 文本副本、Duke 页面）；Wikipedia "Occam's razor"
  - 建议教学措辞：「Jefferys 与 Berger（1992）把这叫作奥卡姆剃刀的贝叶斯版本」。不写他们用的具体例子（未核）。
- [V] David J. C. MacKay，《信息论、推断与学习算法》（*Information Theory, Inference, and Learning Algorithms*），剑桥大学出版社 2003 年。 — https://www.inference.org.uk/mackay/itila/
- [~] 该书有一章讲模型比较与奥卡姆剃刀（Wikipedia 引作第 28 章），MacKay 强调「不需要预先偏爱简单模型」，偏好是从概率归一化里自动出来的。 — Wikipedia "Occam's razor"（章号未在书页上亲见）
  - 建议教学措辞：「MacKay 2003 年的教科书专门讲过这件事：对简单的偏好不必事先假定，它从『概率总和为 1』里自己长出来。」不写章号。

### 引擎的等级（与《心理学》一致）
- [V] {A} `perception-bayes` 知觉把带噪输入与先验规律结合（定性论断）。复用 psy key。
- [V] {C} `perception-bayes-optimal` 大脑（近乎）最优贝叶斯 / 神经元字面执行贝叶斯公式。复用 psy key。
- [V] {A} `dopamine-rpe` 中脑多巴胺相位放电在奖赏学习任务里表现得像奖赏预测误差。复用 psy key。《心理学》第 12 课评为 A（窄论断）。
- [V] {C} `dopamine-only-rpe` 「多巴胺只是/主要是误差」（作为完整理论）。复用 psy key。《心理学》第 12 课评为 C。 — `all_lessons/psychology/lessons/12_learning.html` 第五节与「这一课的结果有多稳」
  - 建议教学措辞（00 用）：「大脑的生成模型、预测误差这一套，是这门课押的工作假说；它的零件证据强弱不一：『知觉结合先验与证据』是 A，『大脑近乎最优贝叶斯』是 C；『多巴胺快速放电像奖赏预测误差』是 A，『多巴胺就只是这个误差』是 C。」
- 自由能原理、预测编码的等级见 `FACTS_inference.md`（课 03）；意识理论的等级见 `FACTS_applications.md`（课 12）。00 只可引用那两个文件里已有的 key。

### 站内先修（不是事实，是链接；标题以磁盘为准）
- 《数学》第 10 课《与不确定性讲道理：概率》 `../../math/lessons/10_probability.html`；第 10b 课《运气有多大：方差、样本量与泊松》。
- 《心理学》第 00 课《导览：你体验到的世界，是大脑的一次猜测》；第 02 课《证据怎么称重：运气、挑选与重复》（A–D 徽章的图例在《心理学》第 02 课）。

---

## 课 04 《奖赏预测误差：多巴胺与时序差分学习》

**去重提醒：**《心理学》第 12 课《学习：联结、强化，与「预测错了就更新」》已经完整讲了 Kamin 阻断、Rescorla–Wagner 式子、Schultz 的三种情形、Waelti 2001、Steinberg 2013、Cohen 2012、多巴胺「只是误差」的争议（Howe、Mohebi、Dabney、Jeong、Qian）。本课**不重讲**这些，只回扣一两句并链接；本课独有的是**时间**：价值函数、折扣、TD 误差为什么能沿时间往回传、反应为什么从奖赏移到线索、以及这条预言直到 2022 年才被直接看到。

### 算法
- [V] Rescorla & Wagner（1972），A theory of Pavlovian conditioning: Variations in the effectiveness of reinforcement and nonreinforcement，载 Black & Prokasy 编 *Classical Conditioning II*，Appleton-Century-Crofts，pp. 64–99；更新式 ΔV = αβ(λ − ΣV)。 — Wikipedia "Rescorla–Wagner model"
- [V] {B} `rw-model` Rescorla–Wagner 模型。复用 psy key（《心理学》第 12 课已讲透，本课只回扣）。
- [V] Richard S. Sutton（1988），Learning to predict by the methods of temporal differences，*Machine Learning* 3(1):9–44。 — Wikipedia "Temporal difference learning"（引文）
- [def] TD 目标 r + γV(s′)；TD 误差 δ = r + γV(s′) − V(s)；更新 V(s) ← V(s) + αδ。去掉 γV(s′) 项即退回「结果减预期」的一步式（Rescorla–Wagner 的形式）。页上可推导。 — 同上
- [V] Gerald Tesauro 在 IBM 沃森研究中心于 1990 年代开发 TD-Gammon（双陆棋），用时序差分学习（TD(λ)）训练神经网络、靠自我对弈学习；论文 Tesauro（1995），Temporal difference learning and TD-Gammon，*Communications of the ACM* 38(3):58–68。 — Wikipedia "TD-Gammon"
  - 建议教学措辞：「1990 年代 IBM 的 TD-Gammon 用同一条 δ 靠自我对弈学会了下双陆棋。」不写棋力排名之类的说法。

### 理论与发现（时间顺序）
- [V] Montague, Dayan & Sejnowski（1996），A framework for mesencephalic dopamine systems based on predictive Hebbian learning，*J Neurosci* 16:1936–1947。摘要：中脑多巴胺神经元活动高于、低于基线的波动，可以代表对未来奖赏预测的误差，并据此改变预测。 — Europe PMC, PMID 8774460, doi:10.1523/jneurosci.16-05-01936.1996
  - 建议教学措辞：「Montague、Dayan 与 Sejnowski 1996 年提出：多巴胺的起伏可能就是一种预测误差。」（《心理学》第 12 课据 Sutton 与 Barto 写「最先明确提出」，本课可沿用该课的措辞，不另加「第一」。）
- [V] Schultz, Dayan & Montague（1997），A neural substrate of prediction and reward，*Science* 275:1593–1599。摘要：灵长类多巴胺神经元的波动输出似乎在报告对未来奖赏事件预测的变化或误差，可用定量的自适应最优控制理论理解。 — Europe PMC, PMID 9054347, doi:10.1126/science.275.5306.1593
- [V] Schultz（1998），Predictive reward signal of dopamine neurons，*J Neurophysiol* 80:1–27。摘要原话要点：多巴胺神经元在事件比预测好时被激活，与预测一样好时不受影响，比预测差时被压低；多数多巴胺神经元在初级奖赏和预告奖赏的条件刺激后出现相位激活。 — Europe PMC, PMID 9658025
  - 建议教学措辞：「比预期好 → 爆发；和预期一样 → 没有反应；比预期差 → 低于基线」（三句话；《心理学》第 12 课已经用猴子实验讲过，本课只回扣）。
- [V] Hollerman & Schultz（1998），Dopamine neurons report an error in the temporal prediction of reward during learning，*Nat Neurosci* 1:304–309：猴子学习过程中，奖赏在早期（不可预测）激活多巴胺神经元，随着表现巩固、奖赏变得可预测，激活逐步减弱；奖赏在意外的时间出现时被激活，在预期时刻被省略时被压低。 — Europe PMC, PMID 10195164
  - 建议教学措辞：「预测误差不只问『有没有』，还问『什么时候』：奖赏早到会引起爆发，到点不来会引起下沉。」
- [V] {A} `dopamine-rpe` 窄论断。复用 psy key。（证据链：多物种、尖峰、释放、因果操纵、影像，见《心理学》第 12 课。）
- [V] {B} `dopamine-causal` 因果检验（Steinberg et al. 2013 *Nat Neurosci* 16:966–973：在奖赏时光遗传激活大鼠多巴胺神经元、模拟预测误差，足以在阻断与消退程序中造成持久的学习）。复用 psy key。 — Europe PMC, PMID 23708143
- [V] Eshel et al.（2015），Arithmetic and local circuitry underlying dopamine prediction errors，*Nature* 525:243–246：小鼠多巴胺神经元执行减法（实际 − 预期），邻近的 VTA GABA 神经元在奖赏被预期时抑制多巴胺神经元，是「减去预期」的一个来源。 — Europe PMC, PMID 26322583
  - 等级：作为单篇机制研究，不单独挂等级；需要徽章时用 `dopamine-rpe`。

### ★ TD 的关键预言：反应从奖赏「逐步」往回移到线索
- [V] {B} `amo-2022` Amo et al.（2022），A gradual temporal shift of dopamine responses mirrors the progression of temporal difference error in machine learning，*Nat Neurosci* 25:1082–1092。摘要原意：大量证据表明多巴胺相位反应像 TD 误差，**但此前的研究没有观察到这个算法的一个关键预言**——线索与奖赏在时间上隔开时，多巴胺信号应在多次试验中**逐步**从奖赏时刻往回移到线索时刻；该研究在小鼠的多巴胺细胞活动和腹侧纹状体多巴胺释放两个层面都看到了这种逐步移动。 — Europe PMC, PMID 35798979, doi:10.1038/s41593-022-01109-2
  - 等级理由：单一实验室、小鼠、两种测量一致；此前的研究没有看到这一现象（摘要自述），独立重复有限。B。
  - 建议教学措辞：「TD 预言反应会一格一格往回挪。这条预言直到 2022 年才在小鼠身上被直接看到（Amo 等人）——在那之前，大家看到的只是『训练前在奖赏上、训练后在线索上』两头。」

### 争议（只点名，细节归《心理学》第 12 课）
- [V] {C} `dopamine-only-rpe` 复用 psy key。下列研究是这一争议的材料（《心理学》第 12 课已讲）：
  - [V] Howe et al.（2013）*Nature* 500:575–579：大鼠走向远处奖赏时，纹状体多巴胺逐渐**爬升**（ramps），随距离与奖赏大小变化。 — PMID 23913271
  - [V] Hamid et al.（2016）*Nat Neurosci* 19:117–126：伏隔核多巴胺在分钟尺度随奖赏率与干劲变化，在秒尺度编码折扣后的未来奖赏（价值函数），改变多巴胺会立刻改变干活的意愿，并通过 TD 误差强化之前的选择。 — PMID 26595651
  - [V] Dabney et al.（2020）*Nature* 577:671–675：小鼠 VTA 记录支持「分布式」价值编码（不同神经元对应乐观/悲观程度不同的预测），灵感来自 AI 的分布式强化学习。 — PMID 31942076
  - [V] Jeong et al.（2022）*Science* 378:eabq6740：提出回溯式因果学习算法（ANCCR），报告中脑边缘多巴胺释放传达的是因果关联而非 RPE。 — PMID 36480599
  - [V] Qian et al.（2025）*Nat Neurosci* 28:1280–1292：小鼠列联性降级任务中，多巴胺与预期舔舐的结果与传统列联性解释和 ANCCR 都冲突，但能被**带有合适试次间隔状态表征的 TD 模型**解释。 — PMID 40102680
  - 建议教学措辞：「TD 不是唯一的候选：2022 年有人提出多巴胺报告的是『因果关联』，2025 年另一组人用换了状态表示的 TD 模型解释了同类数据——争论还在进行。」

### ML 镜像（工程事实）
- [def] 强化学习里的价值函数 V(s)、折扣因子 γ、TD(0) 更新；《强化学习》第 05 课 Value-based — from Q-learning to DQN 从这里接着讲 Q 学习与 DQN（标题以磁盘为准：`../../reinforcement_learning/lessons/05_value_based.html`，h1「Value-based — from Q-learning to DQN」）。
- [def] 大模型后训练中的强化学习见《RL for LLMs》第 01 课 What post-training RL is（`../../rl_for_llms/01_what_post_training_rl_is.html`）。只作链接，不写模型数字。

### 部件常数（示意，非事实）
- 线索与奖赏的位置、γ、α 都是示意参数；任何「多少次试验后移到线索」的数字只能是部件输出（示意），不得与 Amo 2022 的试验数并列。

## COULD NOT VERIFY
- Jefferys & Berger 1992 论文中具体用了什么科学史例子（未读全文）——不写。
- MacKay 书中「第 28 章」的章号（只见 Wikipedia）——不写章号。
- Schultz 1997 中「55%–80% 的多巴胺神经元」这一比例：本课不用（《心理学》第 12 课已有并自带出处）。
- TD-Gammon 的具体棋力（与世界冠军相当之类）——不写。
