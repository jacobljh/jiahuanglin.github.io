# FACTS_00_01_engine — 课 00 导览、课 01 罕见事件的检验、课 19 收官

研究日期：2026-12-07（架构师本人整理）。**写课人只可使用本文件内容**（以及按课号分配给你的其他 FACTS 文件）。

标记：`[V]` = 打开了页面并看到该内容；`[~]` = 二手/部分/有分歧，按「建议教学措辞」的强度用；`## COULD NOT VERIFY` 下的一切禁止写入课文。
「(copied from law_qa / psy_qa FACTS)」= 该条由姊妹系列的研究员在 2026-10/11 打开原页核实（`[V]`），本文件照抄其来源与措辞建议，未再次抓取。
GRADE 行格式见 `tools/crim_qa/briefs/RESEARCH.md` §3；徽章 `<span class="ev ev-x" data-k="KEY">X</span>` 的 KEY 与字母只能来自 GRADE 行（由 `tools/crim_qa/build_grades.py` 汇总成 `facts/GRADES.json`）。

**这两课大部分内容是页上推导的数学**（贝叶斯、似然比、d′、ROC、阈值 = 代价比、串联检验），按 BIBLE §0.3 不需要 FACTS 条目。下面只收经验事实与引语。

---

## 课 00 · 导览：把「恶」翻译成「行为」

- 课 00 不需要新的经验数字。漏斗部件的所有数字都是**示意**（模型输出），不要配真实统计。若要在正文里放一个真实的「漏斗」数字，用下面两条中的一条，并写清口径与年份：
  - 报案率（美国 NCVS）与英格兰和威尔士 CSEW 的诈骗占比：见 `FACTS_02_08_crime_causes_scene.md` 课 03 节（以那里的 `[V]` 条为准）。
  - 冤案的成因（Innocence Project 375 起 DNA 平反案）：见 `FACTS_09_11_confession_memory.md`。
- 课 00 的「案子的生命周期」各站与本系列的课号对应（这是课表，不是事实）：报案（03）→ 定义（02）→ 原因与机会（04–05）→ 嫌疑人从哪来（06–08）→ 口供、指认、测谎、侦查员（09–13）→ 责任与审判（14–15）→ 危险性与矫正（16–17）→ 线上（18）。

## 课 01 · 罕见事件的检验：基率、区分度与那条线

### 01-A 基率被忽略：Casscells 1978（法庭外的经典演示）
- [V] 书目：Casscells W, Schoenberger A, Graboys TB. "Interpretation by physicians of clinical laboratory results." *New England Journal of Medicine* 299(18):999–1001 (1978)（PMID 692627）。 — (copied from law_qa FACTS_procedure_evidence.md §10.10)
- [V] 结果（由 2014 年重复研究转述）：60 名受试者（哈佛医学院附属医院的医生、住院医师、医学生）里 11 人（18%）答对，27 人（45%）答「95%」，是最常见的答案；题目：患病率 1/1000、假阳性率 5%，一人检测阳性，真有病的概率多大（正确答案约 2%）。2013 年一项类似的小样本重复研究：61 人中 14 人答对。 — (copied from law_qa FACTS_procedure_evidence.md §10.10)
  - 建议教学措辞：「1978 年，Casscells 等人问了 60 位医生、住院医师和医学生……只有 11 人答对（正确答案约为 2%），最常见的答案是 95%。这是便利样本，只用来说明基率容易被忽略。」
- GRADE B key=`casscells-1978` psy=`base-rates` — 基率被忽略/低用在有生动描述时可靠地出现，但「完全忽略」说过头；此例样本小、非随机（与心理学账 `base-rates` B 一致）。
- **不要写**：Casscells 原研究的「平均答案 56%」——law_qa 列为未核。

### 01-B 「十个放过一个」：阈值来自代价比（法律系列已讲透，本课只引一句并链接）
- [V] Blackstone，*Commentaries on the Laws of England*，Book IV（1769）：「It is better that ten guilty persons escape than that one innocent suffer.」章号未核，不写章号。 — (copied from law_qa FACTS_procedure_evidence.md §10.1)
  - 建议教学措辞：「布莱克斯通在 1769 年的《英国法释义》第四卷中写道：宁可放走十个有罪的人，也不让一个无辜者受苦。」
- [V] 其他 n 值：Fortescue 约 1470 年（二十个）、Hale（五个）、Maimonides（一千个）、Franklin 1785 年（一百个）。数字不同，说明它是价值判断而不是统计结论。 — (copied from law_qa FACTS_procedure_evidence.md §10.1)
- 引用方式：门槛 t* = C<sub>FC</sub>/(C<sub>FC</sub>+C<sub>FA</sub>) 的推导、法庭上的证明标准档次 → 链接《法律的逻辑》第 10 课《证据与证明标准：不确定里，多确定才够判》，本课不重讲法庭标准，只讲「一次检验」的通用结构。

### 01-C 区分度 d′ 与 AUC 的换算（数学，页上推导，不需要来源）
- 等方差高斯模型下：AUC = Φ(d′/√2)；d′ = √2·Φ⁻¹(AUC)。示例（node 核算，见 `tools/crim_qa/proto/spec_check.js`）：AUC 0.86 → d′ ≈ 1.53；AUC 0.70 → d′ ≈ 0.74；AUC 0.54 → d′ ≈ 0.14。
- 「准确率 54%」不能直接当 AUC：Bond & DePaulo 2006 的 54% 是**真谎各半**材料上的正确率；在等方差模型、阈值居中时，正确率 = Φ(d′/2)，54% → d′ ≈ 0.20。写课人若要用这个换算，标「在一个简化模型里」。（Bond & DePaulo 的出处见 `FACTS_12_18_court_risk_online.md` 课 12。）
- 最优阈值（似然比准则）：判「是」当且仅当 LR(x) ≥ β = [(1−π)/π]·[C<sub>FP</sub>/C<sub>FN</sub>]。代价比与基率**都**进入阈值——这是页上推导。

### 01-D 与姊妹课的分工（不是事实，是引用规则）
- 信号检测、两条重叠分布、阈值跷跷板的通用讲法：《侦查与反侦察的逻辑》第 02 课《信噪之间：一切探测都是一场赌博》；先验与基率：第 03 课《先验与基率：你只能看见你预期的东西》。
- 基率忽略作为认知偏误：《心理学》第 06 课《思维与判断：捷径是缺陷，还是算力有限下的最优解》。
- 法庭证明标准：《法律的逻辑》第 10 课。

## 课 19 · 收官：理解与追责之间

- 收官不引入新的经验事实。徽章盘点（每课 A/B/C/D 的数量）由 `tools/crim_qa/ledger.py` 从页面上数出来，写课人不要手写数字。
- 「理解改变的是 d′ 与基率，追责选的是阈值」是本系列的读法（引擎），不是任何文献的结论；写成「这门课的读法」。

## COULD NOT VERIFY
- Casscells 1978 原研究的「平均答案 56%」。
- Blackstone 原书章号。
