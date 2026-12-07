# FACTS 12–18 · 测谎、侦查偏误、责任能力、法庭、危险性评估、矫正、网络犯罪

研究日期：2026-12-07。**写课人只可使用本文件内容。**

标记：
- `[V]` = 研究员打开了页面，并在页面里看到了该数字/措辞/条文。
- `[~]` = 只有检索摘要/二手来源、来源之间有分歧、或只核到一部分；条目里写清分歧与建议措辞。
- 文末 `## COULD NOT VERIFY`：没核到的预设项，一律禁止写入课文。
- `GRADE <A|B|C|D> key=… [psy=…]`：被点名研究的证据徽章；字母只能来自本文件。psy= 指向《心理学》账 `tools/psy_qa/facts/GRADES.md` 的 key，字母与之一致。

研究员：课 12–18 事实研究员（单人，未启动子 agent）。检索途径：Europe PMC / OpenAlex / Crossref 的摘要 API、Internet Archive 存档的 NAP 页面、法条原文网页、官方 PDF。来源标「OpenAlex 摘要」「Crossref 摘要」者，研究员读到的是出版方提供给该数据库的摘要原文。

## 课 12 · 测谎：人看不穿的谎，机器能看穿多少

### 12-A 人识谎（Bond & DePaulo 2006）
- [V] ★ Bond, C. F. & DePaulo, B. M. (2006). Accuracy of deception judgments. *Personality and Social Psychology Review* 10(3):214–234, doi:10.1207/s15327957pspr1003_2, PMID 16859438。摘要：综合「206 documents and 24,483 judges」；在实时、无辅助、无训练的条件下，「people achieve an average of 54% correct lie-truth judgments, correctly classifying 47% of lies as deceptive and 61% of truths as nondeceptive」；平均 d ≈ .40；各研究间识谎率「vary little from study to study」；听得到的谎比只看得到的谎更易判；人们倾向于把对方判为诚实（truth bias）。 — Europe PMC 摘要（PMID 16859438）, https://europepmc.org/article/MED/16859438
  - 建议教学措辞：「把 206 份文献、两万四千多名判断者合起来，普通人当场判断真话假话的平均正确率是 54%——掷硬币是 50%。而且人们更容易把假话当真（谎话只认出 47%，真话认出 61%）。」
  - GRADE A key=`deception-judgment-54pct` — 「普通人当场识谎约 54%，只略高于随机」：超大样本元分析，研究间差异小。（《心理学》账里未找到对应 key。）
- [~] 「专家并不更准」：Bond & DePaulo 2006 的**摘要里没有**专家与常人比较的语句；预设里「experts no better」本轮未在本研究员打开的页面中核到（相关的 Bond & DePaulo 2008 Psych Bull「Individual differences in judging deception」检索请求失败）。 — 未核
  - 建议教学措辞：课文若要说专家，只能写「元分析里很少见到专业人员明显更准的证据」而不点名研究、不配数字；更稳妥是不写。旧课「专家只是更自信」本轮未核，**不要写**。
- 旧课说法：「Bond 与 DePaulo（2006）汇总两百多项研究……约 54%」→ 核实结果：正确（206 份文献，24,483 名判断者，54%）。「后来被反复验证」→ 摘要只说研究间差异小，「反复验证」是修辞，建议改为「研究之间几乎一致」。旧课「专家同样≈五成、更自信」→ 本轮未核，进入 COULD NOT VERIFY。

### 12-B 说谎的线索（DePaulo et al. 2003）
- [V] DePaulo, B. M., Lindsay, J. J., Malone, B. E., Muhlenbruck, L., Charlton, K. & Cooper, H. (2003). Cues to deception. *Psychological Bulletin* 129(1):74–118, doi:10.1037/0033-2909.129.1.74, PMID 12555795。摘要：合并「1,338 estimates of 158 cues to deception」；说谎者某些方面更少透露、故事不那么令人信服、给人更负面的印象、更紧张，故事里「fewer ordinary imperfections and unusual contents」；但「many behaviors showed no discernible links, or only weak links, to deceit」；动机强（尤其与身份相关）、谎言涉及过错时线索更明显。 — Europe PMC 摘要, https://europepmc.org/article/MED/12555795
  - 建议教学措辞：「158 种被研究过的『说谎线索』里，大多数与说谎没有可辨的关系，或者关系很弱。」不要写「说谎者手部动作减少」之类具体线索方向（旧课有此说法，本轮未核到具体线索的效应量）。
  - GRADE A key=`deception-cues-mostly-weak` — 「多数行为线索与说谎无关或很弱」：千余个估计的元分析。若课文点出某一条具体线索有效，那条未评级，不得写。

### 12-C 测谎仪（NRC 2003）
- [V] ★ National Research Council (2003). *The Polygraph and Lie Detection*. Washington, DC: National Academies Press, doi:10.17226/10420。执行摘要结论原句：「we conclude that in populations of examinees such as those represented in the polygraph research literature, untrained in countermeasures, specific-incident polygraph tests can discriminate lying from truth telling at rates well above chance, though well below perfection.」 — NAP 执行摘要（Internet Archive 存档 2016）, https://web.archive.org/web/2016/http://www.nap.edu/read/10420/chapter/2
  - 建议教学措辞：「美国国家研究委员会 2003 年的结论：针对具体事件的测谎，对研究里那类没受过反制训练的被测者，区分真假的能力『远高于随机，但远低于完美』。」注意三个限定都要保留：具体事件、研究文献中的人群、未受反制训练。
- [V] ★ 同报告第 5 章：52 个实验室数据集的准确性指数 A 的「interquartile range … from 0.81 to 0.91. The median accuracy index in these data sets is 0.86.」7 个现场（field）数据集的 A 从 0.711 到 0.999，中位数 0.89，与实验室的 0.86「statistically indistinguishable」。A 是 ROC 曲线类指标（报告在图 5-1 用 A=0.81 与 0.91 的 ROC 曲线作参照；「A = ROC 曲线下面积」这句定义本研究员没有在打开的段落里逐字看到，报告附录 H 讲 ROC 方法）。另：13 个 concealed information test 的中位 A 为 0.88，37 个 comparison question test 为 0.85，差别「did not attain conventional statistical significance」。 — NAP 第 5 章（存档）, https://web.archive.org/web/2016/http://www.nap.edu/read/10420/chapter/7
  - 建议教学措辞：「把 52 项实验室研究摆在一起，一个综合准确性指数（0.5 = 瞎猜，1 = 完美）的中位数是 0.86。」「0.5=瞎猜、1=完美」是 ROC 下面积的一般性质，可作为讲解；不要把 0.86 说成「86% 的人被判对」——它不是正确率。
  - [V] 同章及摘要的限定：报告说这些研究的估计「are almost certainly higher than actual polygraph accuracy of specific-incident testing in the field」（摘要原句，指 57 项研究）；实验室条件变异少，倾向高估。 — 执行摘要（存档）
  - GRADE B key=`polygraph-above-chance-below-perfect` — 「具体事件测谎远高于随机、远低于完美」：权威综述，但原始研究质量低、多为实验室，报告自己说估计偏高。
- [V] ★ 筛查：执行摘要原句：「Because the studies of acceptable quality all focus on specific incidents, generalization from them to uses for screening is not justified.」「polygraph accuracy for screening purposes is almost certainly lower than what can be achieved by specific-incident polygraph tests in the field.」对低基率人群（如「less than 1 in 1,000」）的筛查需要「extremely high accuracy, well beyond what can be expected from polygraph testing」。表 S-1：假设准确性指数 0.90、10,000 名雇员中有 10 名间谍——若阈值设为抓住 80% 的间谍：「Fail」8 名间谍 + 1,598 名非间谍（共 1,606），「Pass」2 名间谍 + 8,392 名非间谍；若阈值设为大幅减少误报：「Fail」2 名间谍 + 39 名非间谍（共 41），8 名间谍通过。 — 执行摘要（存档）
  - 建议教学措辞：「NRC 自己举的例子：一万名员工里藏着 10 个间谍，就算测谎比现实更准，要抓住其中 8 个，就得同时冤枉约 1,600 名无辜者；想少冤枉人，就只能抓住 2 个。」这是本课基率机器的权威原型，数字可直接用。
- [V] ★ 反制：执行摘要原句：「Countermeasures pose a potentially serious threat to the performance of polygraph testing because all the physiological indicators measured by the polygraph can be altered by conscious efforts …」「Certain countermeasures apparently can, under some laboratory conditions, enable a deceptive individual to appear nondeceptive …」能否骗过受过识别训练的考官「is unknown」。 — 执行摘要（存档）
  - 建议教学措辞：「NRC 指出，测谎仪测的生理指标都能被有意改变，某些反制手段在实验室里能让说谎者显得诚实。」**红线：不写任何反制手段。**
- 旧课说法：「NRC 2003：针对具体事件的测试远高于随机、远低于完美」→ 核实结果：正确，原句见上，但旧课漏了「未受反制训练」「研究文献中那类人群」两项限定，应补上。旧课「测谎结果在美国多数法院不被采信」→ 本轮未核，进入 COULD NOT VERIFY。

### 12-D 隐蔽信息测试（CIT / GKT）
- [V] ★ Ben-Shakhar, G. & Elaad, E. (2003). The validity of psychophysiological detection of information with the Guilty Knowledge Test: a meta-analytic review. *Journal of Applied Psychology* 88(1):131–151, doi:10.1037/0021-9010.88.1.131, PMID 12675401。摘要：「169 conditions, gathered from 80 laboratory studies」，皮电指标；「The overall average effect size was 1.55, but there were considerable variations among studies」；模拟犯罪研究最高（2.09）；最接近理想应用条件的 10 项研究平均 3.12；作者提醒结果能否推广到现实情境需要更多研究。 — Europe PMC 摘要, https://europepmc.org/article/MED/12675401
- [V] ★ Meijer, E. H., klein Selle, N., Elber, L. & Ben-Shakhar, G. (2014). Memory detection with the Concealed Information Test: a meta analysis of skin conductance, respiration, heart rate, and P300 data. *Psychophysiology* 51(9):879–904, doi:10.1111/psyp.12239, PMID 24916920。摘要：实验室研究（模拟犯罪或个人物品范式）；平均效应量 d*：皮电 SCR 1.55、呼吸 RLL 1.11、心率 HR 0.89、P300 1.89；「P300 outperformed SCR only in the personal-item paradigm, but not in the mock-crime paradigm」。 — Europe PMC 摘要, https://europepmc.org/article/MED/24916920
  - 建议教学措辞：「CIT 不问『你有没有做』，而是看被测者对只有知情者才认得的细节有没有特殊反应。实验室元分析里它的区分度很高（皮电 d≈1.55，脑电 P300 d≈1.9），但都是实验室数据，现实中的效果未必如此。」
  - GRADE B key=`cit-lab-validity` — 「CIT 在实验室里区分度高」：两份元分析一致，但全部是实验室研究，作者自己提醒推广性。
- [V] NRC 2003 第 5 章：13 个 CIT 数据集中位 A=0.88 vs 37 个 CQT 0.85，差别不显著（见 12-C）。
- 旧课说法：「Ben-Shakhar 与 Elaad（2003）汇总 80 项实验室研究，皮电平均效应量约 1.55；Meijer 等（2014）P300 约 1.9」→ 核实结果：正确（1.55；P300 为 1.89），可补「P300 只在个人物品范式里胜过皮电」。日本警方常规使用 CIT：本轮未核。

### 12-E 美国雇员测谎保护法
- 本轮未核（预算），见 COULD NOT VERIFY；课文不写。

## 课 13 · 侦查员的思维陷阱：隧道视野与确认偏误

### 13-A 指纹专家与情境（Dror 等）
- [V] ★ Dror, I. E., Charlton, D. & Péron, A. E. (2006). Contextual information renders experts vulnerable to making erroneous identifications. *Forensic Science International* 156(1):74–78, doi:10.1016/j.forsciint.2005.10.017, PMID 16325362。摘要：把潜在指纹专家**以前已做出认定（positive identification）**的指纹，重新交给**同一批专家**，但给出暗示「不匹配」的情境；「Within this new context, most of the fingerprint experts made different judgements, thus contradicting their own previous identification decisions.」 — Europe PMC 摘要, https://europepmc.org/article/MED/16325362
  - 建议教学措辞：「研究者把指纹专家自己以前认定过的指纹换个案情背景再给他们看，大多数专家推翻了自己原来的结论。」**人数（预设 5 人中 4 人改判）摘要里没有**；《心理学》FACTS 也只有「一份检索摘要说 5 人、1 人未变」[~]。课文只写「大多数」，或写「一项只有几位专家的小研究」。
- [~] Dror & Charlton 2006（*Journal of Forensic Identification*，卷号来源不一：51 或 56；pp.600–616）：每位专家看 8 份自己过去的判断，加偏向性情境（含无情境对照）；摘要说「two-thirds of the experts made inconsistent decisions」；专家人数（预设 6 人、48 份指纹）摘要中没有。 — 转引自《心理学》FACTS_T7a（该研究员读了仓储摘要）；本研究员未另开，故 [~]。
- [V] Ulery, B. T., Hicklin, R. A., Buscaglia, J. & Roberts, M. A. (2011). Accuracy and reliability of forensic latent fingerprint decisions. *PNAS* 108(19):7733–7738, doi:10.1073/pnas.1018707108, PMID 21518906。摘要：169 名潜在指纹鉴定员，每人比对约 100 对（池 744 对）；「Five examiners made false positive errors for an overall false positive rate of 0.1%」；「Eighty-five percent of examiners made at least one false negative error for an overall false negative rate of 7.5%」；由另一名鉴定员独立复核（类似盲复核）能发现全部假阳性和多数假阴性；鉴定员常对指纹是否「足以得出结论」有分歧。 — Europe PMC 摘要, https://europepmc.org/article/MED/21518906
- [V] Ulery et al. (2012). Repeatability and reproducibility of decisions by latent fingerprint examiners. *PLoS ONE* 7(3):e32800, doi:10.1371/journal.pone.0032800。72 名鉴定员约 7 个月后重测 25 对：认定决定重复 89.1%，排除决定重复 90.1%，改变的多数变成「不确定」；4 个假阳性无一重复，假阴性 30% 重复；难的比对重复性明显更低。 — Europe PMC 摘要, https://europepmc.org/article/MED/22427888
  - 建议教学措辞：「在不知道背景的黑箱测试里，鉴定员很少把不同人的指纹判成同一人（0.1%），但漏认较常见（7.5%）；独立复核能抓住全部假阳性。问题不在于他们平时不准，而在于案情背景能推动他们。」
  - GRADE B key=`fingerprint-accurate-but-context-moves` psy=`fingerprint-examiners-accurate-on-average-mostly-repeata` — 「鉴定员平均准确、大体可重复，但情境会推动判断」：与心理学账同为 B（Dror 的情境研究样本极小；Ulery 是实验条件，非真实案件）。
- [V] Kukucka, J. & Kassin, S. M. (2014). Do confessions taint perceptions of handwriting evidence? An empirical test of the forensic confirmation bias. *Law and Human Behavior* 38(3):256–270, doi:10.1037/lhb0000066, PMID 24341837。研究 1：读到被告「此前已认罪」的参与者，更可能错误地认定被告与作案人的笔迹出自同一人，也更倾向判有罪；研究 2 用被试内设计（读案情前后各评一次）重复并扩展了结果。**更正/限定：参与者是普通人（participants），不是笔迹鉴定专家**——摘要未说明是专家。 — Europe PMC 摘要, https://europepmc.org/article/MED/24341837
  - 建议教学措辞：「知道被告『已经认罪』的人，更容易把两份其实不同的笔迹看成同一个人写的——参与者是普通人，不是鉴定专家。」
  - GRADE C key=`confession-taints-handwriting` — 「认罪信息污染笔迹判断」：一组作者、两项研究、非专家样本；方向与 Dror 等一致，但单独看证据有限。
- [V] Dror, I. E., Thompson, W. C., Meissner, C. A., Kornfield, I., Krane, D., Saks, M. & Risinger, M. (2015). Letter to the Editor — Context Management Toolbox: A Linear Sequential Unmasking (LSU) Approach for Minimizing Cognitive Bias in Forensic Decision Making. *Journal of Forensic Sciences* 60(4):1111–1112, doi:10.1111/1556-4029.12805, PMID 26088016。（题目与出处 [V]；摘要为空，具体做法见下条。） — Europe PMC 记录
  - 建议教学措辞：「线性顺序揭示（LSU）：鉴定员先只看现场痕迹、记下判断，再看嫌疑人的样本，案情信息按需逐步揭开。」这一描述是 LSU 的通行含义，**内文未开**，写课时作为程序描述、不加引号。程序性，无 GRADE。

### 13-B NAS 2009 法证科学报告
- [V] ★ National Research Council (2009). *Strengthening Forensic Science in the United States: A Path Forward*. National Academies Press（NAP 书号 12589；13 条建议，第 13 条为最后一条）。摘要（Summary）原句：「With the exception of nuclear DNA analysis, however, no forensic method has been rigorously shown to have the capacity to consistently, and with a high degree of certainty, demonstrate a connection between evidence and a specific individual or source.」 — NAP Summary（Internet Archive 存档）, https://web.archive.org/web/2016/http://www.nap.edu/read/12589/chapter/2
  - 建议教学措辞：「2009 年美国国家科学院的报告说：除了核 DNA 分析，没有一种法证方法被严格证明能稳定、高度确定地把证据连到某一个特定的人。」
- [V] ★ Recommendation 4：为提高科学基础并「maximize independence from or autonomy within the law enforcement community」，国会应拨激励资金，用于「removing all public forensic laboratories and facilities from the administrative control of law enforcement agencies or prosecutors' offices」（把公立法证实验室移出执法机关或检察官办公室的行政控制）。 — 同上
- [V] ★ Recommendation 5：NIFS「should encourage research programs on human observer bias and sources of human error in forensic examinations」，例如研究「the effects of contextual bias in forensic practice (e.g., studies to determine whether and to what extent the results of forensic analyses are influenced by knowledge regarding the background of the suspect and the investigator's theory of the case)」；据研究结果制定标准操作程序，「to minimize, to the greatest extent reasonably possible, potential bias and sources of human error in forensic practice」。 — 同上
  - 建议教学措辞：「报告的第 5 条建议专门要求研究『情境偏误』——鉴定结果是否会被嫌疑人背景和侦查员的办案假设左右——并据此制定把偏误降到最低的操作程序；第 4 条建议让法证实验室脱离警察和检察机关的行政控制。」程序性报告，无 GRADE。
- 旧课说法：「2009 年美国国家科学院的报告把『减少认知偏误、隔离无关案情信息』列为改革方向」→ 核实结果：大体正确；准确说法是第 5 条建议（研究观察者偏误与情境偏误并制定 SOP）+ 第 4 条建议（独立于执法机关）。「隔离无关案情信息」是合理概括，但原文措辞是「minimize … potential bias」，没有逐字说「隔离」。

### 13-C Mayfield 指纹误认（程序性事实）
- [V] ★ 2004 年马德里列车爆炸案后，FBI 鉴定员错误地把一枚现场潜在指纹（爆炸物袋上）认定为美国俄勒冈州波特兰律师 Brandon Mayfield 所留。美国司法部监察长办公室（DOJ OIG）对此出具报告 *A Review of the FBI's Handling of the Brandon Mayfield Case*（2006 年 3 月，非机密删节版）。OIG 半年报（2005-10-01 至 2006-03-31）概括的误认原因：「The unusual similarity between Mayfield's fingerprint and the fingerprint found on the bag」迷惑了鉴定员和一位法院指定的专家；鉴定员「placed excessive reliance on extremely tiny details in the latent fingerprint」；「overlooked or rationalized several important differences」；西班牙国家警察（Spanish National Police）通知 FBI 时，「the FBI missed an opportunity to catch its error」；若更严格地应用若干原则，误认本可避免。 — DOJ OIG Semiannual Report to Congress (Oct 2005–Mar 2006), https://oig.justice.gov/archives/semiannual/0605/fbi.htm
- [V] 同一半年报：OIG 认为「religion played no role in the FBI examiners' initial conclusions」，但到西班牙方面给出「negative」结论时，鉴定员已知道 Mayfield 是穆斯林及其他背景信息，OIG 认为这些因素可能促成了鉴定员没有充分重新审视原认定。 — 同上
  - 建议教学措辞：「监察长的结论是：最初的认定不是因为宗教；但等到西班牙警方说『不匹配』时，鉴定员已经知道了他的背景，这些信息很可能让他们没有好好重新审视——这正是情境信息推动判断的真实案例。」
  - **更正**：预设里的「circular reasoning（循环推理）」一词本研究员没有在打开的页面里看到（半年报的措辞是「overlooked or rationalized … differences」），课文不要用「循环推理」并归于 OIG；可写「把差异解释掉（rationalized）」。「confirmation bias」一词同样未在半年报里看到。
- [V] 时间线（Wikipedia）：FBI 于 2004-03-20 得出结论；**2004-05-19** 西班牙当局宣布指纹属于另一名阿尔及利亚籍男子；Mayfield 2004-05-20 获释；2006-11-29 美国政府就其诉讼部分和解，报道金额 200 万美元；FBI 后来承认错误并道歉。逮捕日期 Wikipedia 自相矛盾（导语 5 月 4 日，正文 5 月 6 日），**不要写逮捕的具体日期**，写「2004 年 5 月」。 — Wikipedia, https://en.wikipedia.org/wiki/Brandon_Mayfield
  - 建议教学措辞：只写「2004 年 5 月被作为重要证人羁押约两周，西班牙警方认定另有其人后获释；2006 年 OIG 报告分析误认原因；同年政府与其和解。」不写另一名男子的姓名（无必要）。

## 课 14 · 疯癫与罪责：精神病辩护与刑事责任能力

### 14-A 中国法条
- [V] ★ 《中华人民共和国刑法》第十八条（现行文本；本研究员读的是国家税务总局法规库转载的现行全文，据《法律》系列 FACTS 该文本含修正案（十二））全文四款：
  - 第一款：「精神病人在不能辨认或者不能控制自己行为的时候造成危害结果，经法定程序鉴定确认的，不负刑事责任，但是应当责令他的家属或者监护人严加看管和医疗；在必要的时候，由政府强制医疗。」
  - 第二款：「间歇性的精神病人在精神正常的时候犯罪，应当负刑事责任。」
  - 第三款：「尚未完全丧失辨认或者控制自己行为能力的精神病人犯罪的，应当负刑事责任，但是可以从轻或者减轻处罚。」
  - 第四款：「醉酒的人犯罪，应当负刑事责任。」
  — 国家税务总局法规库, https://fgk.chinatax.gov.cn/zcfgk/c100009/c5212248/content.html
  - 建议教学措辞：直接引用条文。要点：两个能力（辨认 / 控制）、「经法定程序鉴定确认」、部分丧失者「可以」从轻或减轻（不是「应当」）、醉酒不免责。
- [V] ★ 《中华人民共和国刑事诉讼法》（中国人大网 2018-11-05 发布的 2018 年修正文本）第五编「特别程序」第五章「依法不负刑事责任的精神病人的强制医疗程序」，**第三百零二条至第三百零七条**（预设条号正确）：
  - 第三百零二条：「实施暴力行为，危害公共安全或者严重危害公民人身安全，经法定程序鉴定依法不负刑事责任的精神病人，有继续危害社会可能的，可以予以强制医疗。」
  - 第三百零三条：强制医疗「由人民法院决定」；公安机关写强制医疗意见书移送检察院，检察院向法院申请；法院审理中发现的可直接决定；决定前公安机关可采取「临时的保护性约束措施」。
  - 第三百零四条：法院「应当组成合议庭进行审理」，应通知法定代理人到场；没有诉讼代理人的，应通知法律援助机构指派律师。
  - 第三百零五条：符合条件的「应当在一个月以内作出强制医疗的决定」；被决定人、被害人及其法定代理人、近亲属不服的，可向上一级法院申请复议。
  - 第三百零六条：「强制医疗机构应当定期对被强制医疗的人进行诊断评估。对于已不具有人身危险性，不需要继续强制医疗的，应当及时提出解除意见，报决定强制医疗的人民法院批准。」被强制医疗的人及其近亲属有权申请解除。
  - 第三百零七条：「人民检察院对强制医疗的决定和执行实行监督。」
  — 中国人大网, http://www.npc.gov.cn/zgrdw/npc/xinwen/2018-11/05/content_2065631.htm
  - 建议教学措辞：「不负刑事责任不等于回家：刑诉法第 302 条起规定，对实施暴力、有继续危害社会可能的，由法院决定强制医疗；解除要由医疗机构定期评估『已不具有人身危险性』后报法院批准（第 306 条）。」注意：法条**没有规定强制医疗的期限**——出院取决于评估，这与旧课「出院门槛是证明自己不再危险」在逻辑上一致，但旧课那句讲的是美国 NGRI，不要混用。
- 旧课说法：「《刑法》第十八条：不能辨认或者不能控制……经法定程序鉴定确认的，不负刑事责任，但应责令家属或监护人严加看管和医疗，必要时由政府强制医疗」→ 核实结果：正确（旧课是转述，原文见上）。

### 14-B 英美的线
- [V] ★ M'Naghten 规则（1843）：上议院（House of Lords）在一次引起公众哗然的精神错乱无罪判决后，向以首席法官 Tindal 为首的一组法官提出问题，法官们的答复形成该规则。核心措辞：被告必须「labouring under such a defect of reason, from disease of the mind, as not to know the nature and quality of the act he was doing; or, if he did know it, that he did not know he was doing what was wrong」。程序事实：Daniel M'Naghten 误以为 Edward Drummond 是首相 Robert Peel 而枪击了他，后以精神错乱为由被判无罪。 — Wikipedia, https://en.wikipedia.org/wiki/M%27Naghten_rules
  - 建议教学措辞：「1843 年的 M'Naghten 规则只问认知：他是否知道自己在做什么；如果知道，是否知道这是错的。」Wikipedia 还说 Hinckley 枪击里根之后，许多此前采用 ALI 标准的州回到某种 M'Naghten 版本（[~]：该页的概括，未核具体州数，**不要写州数**）。
- [V] ★ 美国联邦法 18 U.S.C. § 17（Insanity defense）：(a)「It is an affirmative defense to a prosecution under any Federal statute that, at the time of the commission of the acts constituting the offense, the defendant, as a result of a severe mental disease or defect, was unable to appreciate the nature and quality or the wrongfulness of his acts. Mental disease or defect does not otherwise constitute a defense.」(b)「The defendant has the burden of proving the defense of insanity by clear and convincing evidence.」由 Pub. L. 98–473, title II, § 402(a)（1984-10-12）加入（原为 § 20，1986 年改号为 § 17）。 — Cornell LII, https://www.law.cornell.edu/uscode/text/18/17
  - 建议教学措辞：「1984 年美国联邦立法（即 Insanity Defense Reform Act，属于 1984 年那部综合犯罪控制法的一部分）把标准收窄为只问『能否认识行为的性质或错误』（去掉了『控制』），并要求被告以『清楚且令人信服的证据』自证。」
  - [~] 「Insanity Defense Reform Act」这一名称与「起因是 1982 年 Hinckley 无罪判决」：LII 页面只给出公法编号与日期，没有写法案名称和起因；Wikipedia M'Naghten 页提到 Hinckley 后的回潮但未提 IDRA。课文可写「1982 年 Hinckley 因精神错乱被判无罪后，1984 年联邦立法收窄了标准」——时间先后已核，**因果关系**是通行说法、本轮未在一手页面核到，写成「之后」而不是「因为」。

### 14-C 德国：辨认 / 控制两项
- [V] ★ 德国《刑法典》（StGB）§ 20「Schuldunfähigkeit wegen seelischer Störungen」：「Ohne Schuld handelt, wer bei Begehung der Tat wegen einer krankhaften seelischen Störung, wegen einer tiefgreifenden Bewußtseinsstörung oder wegen einer Intelligenzminderung oder einer schweren anderen seelischen Störung unfähig ist, das Unrecht der Tat einzusehen oder nach dieser Einsicht zu handeln.」（行为时因病理性精神障碍、深度意识障碍、智力减低或其他严重精神障碍，**不能认识行为的不法，或不能依此认识而行动**者，无罪责。） — gesetze-im-internet.de（现行文本，读取日 2026-12-07）, https://www.gesetze-im-internet.de/stgb/__20.html
- [V] ★ StGB § 21「Verminderte Schuldfähigkeit」：「Ist die Fähigkeit des Täters, das Unrecht der Tat einzusehen oder nach dieser Einsicht zu handeln, aus einem der in § 20 bezeichneten Gründe bei Begehung der Tat erheblich vermindert, so kann die Strafe nach § 49 Abs. 1 gemildert werden.」（上述能力**显著减弱**的，**可以**依 § 49 第 1 款减轻刑罚。） — https://www.gesetze-im-internet.de/stgb/__21.html
  - 建议教学措辞：「德国和中国的结构几乎一样：一看能不能认识（Einsicht / 辨认），二看能不能控制（nach dieser Einsicht zu handeln / 控制）；完全丧失则无责，显著减弱则『可以』减轻。美国联邦法 1984 年后只留下第一项。」三国对照是本课的核心，各条文均已 [V]。

### 14-D 精神错乱辩护有多常见、多成功
- [V] ★ Callahan, L. A., Steadman, H. J., McGreevy, M. A. & Robbins, P. C. (1991). The volume and characteristics of insanity defense pleas: an eight-state study. *Bulletin of the American Academy of Psychiatry and the Law* 19(4):331–338, PMID 1786413。摘要：八个州，多数靠人工翻查县法院案卷识别精神错乱抗辩；「Overall, the insanity defense was raised in one percent of all felony cases. Further, only 26 percent of those raising the insanity defense were actually acquitted NGRI.」 — Europe PMC 摘要, https://europepmc.org/article/MED/1786413
  - **更正**：预设「0.9%」——摘要写的是「one percent」（约 1%）；0.9% 可能是正文表格里的数，本轮未见，课文写「约 1%」。
  - 建议教学措辞：「美国八个州的研究：精神错乱抗辩只在约 1% 的重罪案件中被提出，提出者中只有约四分之一（26%）被判无罪。」注意是 1980 年代的八个州，不代表全美或今天。
  - GRADE B key=`insanity-plea-1pct-26pct` — 「抗辩罕见（约 1%）、成功约四分之一」：多州人工普查、数据扎实，但只是八个州、一个时代。
- [V] McGreevy, Steadman & Callahan (1991), *American Journal of Psychiatry* 148(6):744–750, PMID 2035715：加州 1982 年修改精神错乱标准前后各 3 年、7 个县（1,300 人提出抗辩，665 人被判 NGRI）：改革「did not affect the rate of insanity pleas or acquittals, the characteristics of those using the defense, or their length of confinement」。 — Europe PMC 摘要, https://europepmc.org/article/MED/2035715
  - 建议教学措辞：「改了法律上的措辞，实际被提出和成功的比例并没有变。」
  - GRADE C key=`insanity-test-wording-no-effect` — 「标准措辞的改动不改变实际结果」：一州、七县的前后对比，只此一项。
- [V] ★ Gowensmith, W. N., Murrie, D. C. & Boccaccini, M. T. (2013). How reliable are forensic evaluations of legal sanity? *Law and Human Behavior* 37(2):98–106, doi:10.1037/lhb0000001, PMID 22775304（预设年份 2012 是网络先行发表，PMID 记录为 2013 卷期）。夏威夷法律要求多名独立评估者：483 份评估报告、165 名被告，最多三名司法精神科医生/心理学家独立给出意见；「Evaluators reached unanimous agreement regarding legal sanity in only 55.1% of cases」；行为时受药物/酒精影响时更易分歧；对精神病性障碍诊断一致、或案发前不久住过院时更易一致；法官在 91% 的案件中采纳多数意见，不采纳时多数是改判为「有责任能力」。 — Europe PMC 摘要, https://europepmc.org/article/MED/22775304
  - 建议教学措辞：「在夏威夷，同一名被告由三位专家各自评估，三人意见完全一致的只有约 55%。」
  - GRADE B key=`sanity-evaluator-agreement-55pct` — 「独立评估者对责任能力的一致率约 55%」：真实案件、多评估者设计，但只是一个州的系统。
- [V] Gowensmith, Murrie, Boccaccini & McNichols (2017), *Psychological Assessment* 29(6):786–794, PMID 28594220：夏威夷 NGRI 者附条件释放评估，62 案 175 份报告，评估者一致率仅 53.2%（κ = .35）。 — Europe PMC 摘要, https://europepmc.org/article/MED/28594220（同一系统里「能否释放」的判断也同样不一致，可作佐证，不必单列徽章；若课文点名，用下一行的 key。）
  - GRADE B key=`release-evaluator-agreement-53pct` — 「释放评估的评估者一致率约 53%」：真实案件、多评估者，但只是一个州的一个系统。
- [V] Silver, E. (1995). Punishment or treatment? Comparing the lengths of confinement of successful and unsuccessful insanity defendants. *Law and Human Behavior* 19(4):375–388, doi:10.1007/BF01499138。摘要：基于大型多州精神错乱抗辩研究；先前关于 NGRI 者关押时长的研究「have yielded inconsistent results」；结果：「offense seriousness is a more important factor than mental disorder in determining the lengths of confinement of persons found Not Guilty by Reason of Insanity」，且「persons found guilty are more likely to be released without ever having been confined than persons acquited by reason of insanity」。 — OpenAlex 摘要（API）, https://api.openalex.org/works/https://doi.org/10.1007/BF01499138
  - 建议教学措辞：「一项多州研究发现：决定 NGRI 者关多久的，主要是罪行轻重而不是病情；而且被判有罪的人反倒更可能一天没关就被放出去（例如缓刑）。」**摘要没有给出「NGRI 关得比坐牢更久」的平均数比较**，所以旧课「关押时间往往不比坐牢短，有时更长」只能弱化为：「被判无罪不等于回家：多数被收治，关多久主要看罪行轻重；以往研究对时长比较的结论并不一致。」
  - GRADE C key=`ngri-confinement-not-shorter` — 「NGRI 者的关押不比定罪者短」：早期研究结论不一，Silver 1995 只支持「罪行轻重主导时长」和「定罪者更常免于关押」两点。
- 旧课说法：「精神错乱辩护在重罪案件里约 1% 量级被提出」→ 核实：正确（Callahan et al. 1991，八州，1%）。「成功率更低，多数被驳回」→ 核实：26% 被判 NGRI（Callahan 1991）。「成功者绝大多数被送进戒护精神病院……关押时间往往不比坐牢短，有时更长」→ 部分核实：见上，时长比较只能弱化表述；「绝大多数被收治」本轮没有核到数字，写「通常被收治」。

## 课 15 · 陪审团与法庭里的心理学

### 15-A 故事模型
- [V] ★ Pennington, N. & Hastie, R. (1992). Explaining the evidence: Tests of the Story Model for juror decision making. *Journal of Personality and Social Psychology* 62(2):189–206, doi:10.1037/0022-3514.62.2.189。摘要（OpenAlex 所存文本，开头被截断）：实验 1，改变「故事好不好编」会影响裁决和可信度证据的作用，而各条件对证据的记忆相同，提示「the story structure was a mediator of decisions」；实验 2、3：在案件结束时做整体判断，判断过程符合故事模型，「not of Bayesian or linear updating models」；若每段证据后逐项判断，则更符合线性的锚定—调整模型；越可能使用编故事策略的条件下，故事完整性对裁决影响越大。 — OpenAlex 摘要, https://api.openalex.org/works/https://doi.org/10.1037/0022-3514.62.2.189
  - 建议教学措辞：「Pennington 与 Hastie 的实验发现：陪审员不是逐条给证据加权，而是把证据编成一个最说得通的故事；证据按故事顺序呈现、故事更容易编时，裁决就跟着偏过去——而他们对证据本身的记忆并没有差别。」不要写具体百分比（摘要无）。
  - GRADE B key=`story-model-juror` — 「陪审员按故事整合证据、故事好编程度影响裁决」：一组作者的多项模拟陪审实验，影响深远，但多为模拟陪审员（非真实审判）。
- 旧课说法：「Pennington 与 Hastie 通过对陪审员的大量研究提出了迄今解释陪审团决策最有力的模型」→ 核实：模型与实验属实；「最有力」是评价，建议改为「最有影响的模型之一」。

### 15-B 审前报道
- [V] ★ Steblay, N. M., Besirevic, J., Fulero, S. M. & Jimenez-Lorente, B. (1999). The effects of pretrial publicity on juror verdicts: A meta-analytic review. *Law and Human Behavior* 23(2):219–235, doi:10.1023/A:1022325019080。摘要：「44 empirical tests representing 5,755 subjects」；接触负面审前报道的被试「were significantly more likely to judge the defendant guilty」；效应在以下情况更大：有审前裁决测量、以潜在陪审员库为被试、负面信息多点、真实报道、谋杀/性侵/毒品案、报道与判断间隔更长；学生被试、一般性（非具体）信息等情况下效应减弱。 — OpenAlex 摘要, https://api.openalex.org/works/https://doi.org/10.1023/A:1022325019080
  - **更正/未核**：预设「r ≈ .16」不在摘要里，本轮未核，课文不写效应量。
  - 建议教学措辞：「44 项研究、五千七百多名被试：看过负面审前报道的人更容易判被告有罪；用真实报道、真正的候选陪审员做被试时，效应更大。」
  - GRADE B key=`pretrial-publicity-guilt` — 「负面审前报道提高有罪判断」：元分析方向一致，但多为模拟研究，大小随条件变化。

### 15-C 群体与多数（孔多塞）
- [V] 孔多塞陪审团定理（Condorcet 1785）：若每位投票者独立地、以大于一半的概率判对（p > ½），则多数判对的概率随人数增加而趋近 1；若 p < ½ 则趋近 0。关键限定：要求投票**独立**；Ladha 1992（*Am J Polit Sci* 36(3):617–634）推广到相关投票：「for large groups, Condorcet's result would hold under fairly general conditions. For small groups, the conditions are severe.」 (copied from psy_qa FACTS_T7d §20-C，该研究员读了 Ladha 摘要) — tools/psy_qa/facts/FACTS_T7d.md
  - 建议教学措辞：「只要每个陪审员比瞎猜强一点、而且各自独立，人越多，多数判对的可能越大——但 12 个人一起听同一个律师讲同一个故事，错误往往是相关的，独立性这一条在陪审团里最难满足。」数学在页面上推导。
  - GRADE B key=`condorcet-jury-theorem` psy=`majority-accuracy-grows-with-group-size` — 定理本身是数学，但对真实陪审团的适用取决于独立与胜任两个假设；与心理学账同为 B。


### 15-D 中国：人民陪审员与法官的混合合议庭
- [V] ★ 《中华人民共和国人民陪审员法》（2018 年 4 月 27 日第十三届全国人大常委会第二次会议通过；第三十二条：「本法自公布之日起施行」，同时废止 2004 年《关于完善人民陪审员制度的决定》）：
  - 第五条：担任人民陪审员的条件包括「年满二十八周岁」等；「一般应当具有高中以上文化程度」。
  - 第十四条：「人民陪审员和法官组成合议庭审判案件，由法官担任审判长，可以组成三人合议庭，也可以由法官三人与人民陪审员四人组成七人合议庭。」
  - 第十六条：七人合议庭审理的第一审案件包括「可能判处十年以上有期徒刑、无期徒刑、死刑，社会影响重大的刑事案件」、公益诉讼案件等。
  - 第二十一条：「人民陪审员参加三人合议庭审判案件，对事实认定、法律适用，独立发表意见，行使表决权。」
  - 第二十二条：「人民陪审员参加七人合议庭审判案件，对事实认定，独立发表意见，并与法官共同表决；对法律适用，可以发表意见，但不参加表决。」
  - 第二十条：审判长应当履行指引、提示义务，「但不得妨碍人民陪审员对案件的独立判断」；第二十三条：合议庭评议「实行少数服从多数的原则」。
  — 维基文库（法律文本）, https://zh.wikisource.org/wiki/中华人民共和国人民陪审员法
  - **更正**：预设「法官 4？」——七人合议庭是**法官三人 + 人民陪审员四人**（第十四条）。条号「第十四、二十一、二十二条」正确。
  - 来源说明：维基文库转载的法律文本，非人大官网页面（人大网旧链接已失效）；条文与检索到的新闻转述一致，标 [V]（看到了条文）。若主编要求官方页面，可在 flk.npc.gov.cn 复核。
  - 建议教学措辞：「中国没有陪审团，但有人民陪审员：三人合议庭里陪审员对事实和法律都投票；七人合议庭（3 名法官 + 4 名陪审员）里，陪审员对事实投票，对法律只发表意见、不投票。」
- 旧课说法：「按 2018 年《人民陪审员法》，三人合议庭里人民陪审员和法官一样，对事实认定和法律适用都独立发表意见、行使表决权」「（2018 年 4 月 27 日通过并施行）第二十一、二十二条」→ 核实结果：正确。

### 15-E 外国的混合法庭：德国、日本
- [~] ★ 德国 Schöffen（参审员）：Wikipedia「Lay judge」条：除多数由一名职业法官独任审理的案件和严重政治犯罪（由职业法官合议庭审理）外，刑事案件由职业法官与 lay judges 组成的「mixed tribunals」审理；《刑事诉讼法》（StPO）第 263 条对多数不利于被告的决定要求**三分之二多数**（拒绝缓刑以简单多数是例外）；大刑事庭的陪审法庭后继形式「consists of three professional and two lay judges」。该页**没有**给出普通参审法庭的人数配比，也没有说明参审员对定罪与量刑是否有同等投票权。 — Wikipedia, https://en.wikipedia.org/wiki/Lay_judge
  - 建议教学措辞：「德国没有陪审团，而是让普通公民作为参审员和职业法官坐在一起审判；对被告不利的多数决定需要三分之二多数。」人数配比（如「1 名法官 + 2 名参审员」）与「同等投票权」本轮未核，不写，或由主编到 gesetze-im-internet.de 的 GVG § 29、§ 76 复核。
- [V] ★ 日本裁判员制度（saiban-in）：Wikipedia「Judicial system of Japan」条：该制度「was passed into law in May 2004 and was implemented in 2009」，依据「Act on Criminal Trials with the Participation of Saiban-in」；「Typically, there are six lay judges and three professional judges for one case」；以多数决定，且多数中必须包括至少一名职业法官；只用于严重案件，如可判死刑或无期的犯罪、致被害人死亡的案件。 — Wikipedia, https://en.wikipedia.org/wiki/Judicial_system_of_Japan
  - 建议教学措辞：「日本 2009 年起对重罪实行裁判员制度：通常 6 名普通公民和 3 名职业法官一起审，多数意见里必须至少有一名职业法官。」「裁判员同时决定定罪与量刑」本轮未在该页看到，不写或写「一起审理」。施行的具体月份（通行说法 2009 年 5 月）未核，只写 2009 年。程序性事实，无 GRADE。

### 15-F 「CSI 效应」
- [V] ★ Shelton, D. E.（密歇根州法官）"The 'CSI Effect': Does It Really Exist?", *NIJ Journal* Issue 259（网页发布 2008-03-16）：2006 年 6–8 月在密歇根州 Ann Arbor 对随机传召的陪审员调查（文中一处写 1,027 人，另一处写「1,000 jurors」）；46% 期望每个刑事案件都有某种科学证据（每案期望指纹 36%、弹道/枪械 32%、DNA 22%）；看 CSI 的人期望更高，但在 13 个情境中只有 4 个出现「even somewhat significant」差异，且方向不一致；作者结论：「differences in expectations about evidence did not translate into important differences in the willingness to convict」；作者提出更宽泛的「tech effect」（科技普及使陪审员对科学证据的期望普遍升高）解释。 — NIJ, https://nij.ojp.gov/topics/articles/csi-effect-does-it-really-exist
- [~] 原始论文：Shelton, Kim & Barak, "A Study of Juror Expectations and Demands Concerning Scientific Evidence: Does the 'CSI Effect' Exist?", *Vanderbilt Journal of Entertainment and Technology Law* 9:331–368（年份各处记为 2006 或 2007）；检索摘要提到同组作者 2009 年在 *Journal of Criminal Justice* 的后续分析报告 CSI 观看通过提高期望有间接效应，另有 Wayne County 1,219 名陪审员的后续研究部分支持「tech effect」。 — 检索摘要（未打开原文）
  - 建议教学措辞：「看刑侦剧的陪审员确实更期待科学证据，但在一项千人调查里，这种期待几乎没有变成『没有科学证据就不定罪』——研究者认为更像是整个社会的『科技效应』，不是某部剧的效应。」
  - GRADE C key=`csi-effect` — 「刑侦剧让陪审员更难定罪」：直接检验多为调查相关研究，结果不一（Shelton 2006/2008 基本否定；后续分析报告间接效应）。与旧课「证据尚不一致」相符。
- 旧课说法：「许多严谨的对照研究发现，看不看刑侦剧的陪审员，判决倾向并无可靠差异」→ 核实结果：方向与 Shelton 调查一致，但「许多严谨的对照研究」过强——核到的是调查研究而非对照实验，后续也有不同结果；改为「几项大规模陪审员调查没有发现可靠差异，但证据并不一致」。

### 15 · 未核的预设
- Kalven & Zeisel 1966《The American Jury》法官—陪审团一致率约 75–78%：本轮未核（预算），见 COULD NOT VERIFY。

## 课 16 · 危险性评估：预测暴力的科学与限度

### 16-A 临床 vs 机械预测
- [V] ★ Grove, W. M., Zald, D. H., Lebow, B. S., Snitz, B. E. & Nelson, C. (2000). Clinical versus mechanical prediction: a meta-analysis. *Psychological Assessment* 12(1):19–30, doi:10.1037/1040-3590.12.1.19, PMID 10752360。摘要：「On average, mechanical-prediction techniques were about 10% more accurate than clinical predictions」；视分析而定，机械预测在「33%-47% of studies」中明显更好，临床预测明显更好的「only a few studies (6%-16%)」；机械优势不因任务、判断者类型、经验多少、数据类型而变；当预测因素包括临床访谈资料时，临床预测相对更差；结论：「mechanical predictions of human behaviors are equal or superior to clinical prediction methods for a wide range of circumstances」。 — Europe PMC 摘要, https://europepmc.org/article/MED/10752360
  - **更正**：预设「136 studies」与「~94%」都不在摘要里。《心理学》FACTS_T6a 也注明：94% 只是由「6–16% 临床明显更好」推出的区间上端（临床不明显更好的占 84–94%），136 未核。课文写「在多数研究里公式至少和专家一样好，专家明显更好的只占 6%–16%」。
  - 建议教学措辞：「Meehl 1954 年提出这个问题；2000 年 Grove 等人的元分析发现，平均而言公式比临床判断准约 10%，专家明显胜出的研究只占 6%–16%。」
  - GRADE A key=`clinical-vs-mechanical` psy=`clinical-vs-mechanical-prediction` — 与心理学账同为 A：多个独立元分析一致。
- [~] Meehl, P. E. (1954). *Clinical versus Statistical Prediction: A Theoretical Analysis and a Review of the Evidence*（University of Minnesota Press）——书名与年份是通行引用，本轮未打开出版社页面；Oskamp 1965 原文引用了 Meehl 1957（另一篇）。课文可写「Meehl 1954 年的书」，不引书中数字。
- [V] Oskamp, S. (1965). Overconfidence in case-study judgments. *Journal of Consulting Psychology* 29(3):261–265, doi:10.1037/h0022125。可见文本（OpenAlex 存的是正文开头而非摘要）：研究问题是「whether that increase in confidence is justified by a corresponding increase in accuracy of conclusions」——心理学家随着个案资料增加越来越自信。**结果数字（信心上升、准确率不升）本轮没有在打开的文本里看到**。 — OpenAlex, https://api.openalex.org/works/https://doi.org/10.1037/h0022125
  - 建议教学措辞：只能写「Oskamp（1965）研究了资料越多、信心越高，准确率是否也跟着提高」；结论「信心上涨、准确率没有显著提高」属于通行引用，本轮未核——**写课时要么不写结论，要么由主编另核**。
  - GRADE C key=`oskamp-confidence-information` — 一项小型实验（结果本轮未核），只能作为例子，不作定论。

### 16-B 风险评估工具的实际准确度
- [V] ★ Fazel, S., Singh, J. P., Doll, H. & Grann, M. (2012). Use of risk assessment instruments to predict violence and antisocial behaviour in 73 samples involving 24 827 people: systematic review and meta-analysis. *BMJ* 345:e4692, doi:10.1136/bmj.e4692, PMID 22833604。摘要：纳入 1995-01-01 至 2011-01-01 的重复验证研究；73 个样本、13 个国家，其中 5,879 人（23.7%）在平均 49.6 个月内再犯；预测暴力时，「low to moderate positive predictive values (median 41%, interquartile range 27-60%) and higher negative predictive values (91%, 81-95%)」，相应的中位「number needed to detain」为 2（2–4），「number safely discharged」为 10（4–18）；专为暴力设计的工具好于预测性犯罪或一般犯罪的工具；结论：「They seem to identify low risk individuals with high levels of accuracy, but their use as sole determinants of detention, sentencing, and release is not supported by the current evidence.」 — Europe PMC 摘要, https://europepmc.org/article/MED/22833604
  - 注意：标题写 24 827 人，摘要正文写「24,847 participants」——两处不一致，课文写「约两万五千人」。
  - 建议教学措辞：「73 个样本、约两万五千人的元分析：工具判为『高危』的人，中位只有 41% 真的施暴；判为『低危』的人，91% 确实没有施暴。所以它更擅长认出低风险的人，作者明确说它不应单独用来决定关押、量刑和释放。」
  - GRADE A key=`risk-tools-ppv41-npv91` — 「暴力风险工具 PPV 低到中等（中位 41%）、NPV 高（91%）」：大样本系统综述；数字随基率而变，教学时要讲明这是依赖基率的。
- [~] Singh, J. P., Grann, M. & Fazel, S. (2011). A comparative study of violence risk assessment tools: A systematic review and metaregression analysis of 68 studies involving 25,980 participants. *Clinical Psychology Review* 31(3):499–513, doi:10.1016/j.cpr.2010.11.009。**只核到题目、卷页**（68 项研究、25,980 人在题目里）；摘要未取到，各工具 AUC 未核，不写。 — Crossref 记录

### 16-C COMPAS 与「公平」
- [V] ★ Dressel, J. & Farid, H. (2018). The accuracy, fairness, and limits of predicting recidivism. *Science Advances* 4(1):eaao5580, doi:10.1126/sciadv.aao5580, PMID 29376122。摘要：「the widely used commercial risk assessment software COMPAS is no more accurate or fair than predictions made by people with little or no criminal justice expertise」；「a simple linear predictor provided with only two features is nearly equivalent to COMPAS with its 137 features」。 — Europe PMC 摘要, https://europepmc.org/article/MED/29376122
  - 准确率百分数（预设：普通人 ~67%，COMPAS ~65%）摘要里没有，见下方补核。
  - GRADE B key=`compas-no-better-than-lay` — 「COMPAS 不比外行人准、两特征模型几乎等效」：一项研究、一个县的数据（Broward 县数据集来自 ProPublica），但结论清晰且被广泛引用。
- [V] Kleinberg, J., Mullainathan, S. & Raghavan, M. (2016/2017). Inherent Trade-Offs in the Fair Determination of Risk Scores（ITCS 2017, LIPIcs, doi:10.4230/LIPIcs.ITCS.2017.43；arXiv 2016）。摘要：形式化三个公平条件，「we prove that except in highly constrained special cases, there is no method that can satisfy these three conditions simultaneously」。 — OpenAlex 摘要
  - 建议教学措辞：「数学上可以证明：除了极特殊的情况（例如两个群体的基率相同，或预测完美），『同分同风险』（校准）和『两组误判率相同』不能同时满足。」括号里的两个特殊情况是该定理的通行表述，摘要只说「highly constrained special cases」——写课时可在页面上用基率机器演示，不必归于原文措辞。
  - 定理，无需 GRADE；若点名，用 GRADE A key=`fairness-impossibility` — 数学证明。


- [V] ★ ProPublica, "How We Analyzed the COMPAS Recidivism Algorithm"（Jeff Larson, Surya Mattu, Lauren Kirchner, Julia Angwin，2016-05-23）：佛罗里达州 Broward 县，「more than 10,000 criminal defendants」，列联表分析用 7,214 人。未再犯却被标为较高风险：黑人被告 44.9% vs 白人 23.5%（文中四舍五入为 45% vs 23%）；再犯却被标为低风险：白人 47.7% vs 黑人 28.0%。总体：分数「correctly predicted an offender's recidivism 61 percent of the time」，对暴力再犯「only correct … 20 percent of the time」。同文也报告预测准确度（concordance）在两族之间相近：白人 62.5%、黑人 62.3%。 — ProPublica, https://www.propublica.org/article/how-we-analyzed-the-compas-recidivism-algorithm
  - **更正**：预设「45% vs 23%」是四舍五入值，精确为 44.9% vs 23.5%。
  - 建议教学措辞：「ProPublica 2016 年分析 Broward 县七千多名被告：没再犯的人里，黑人被标成高风险的比例（约 45%）几乎是白人（约 23%）的两倍；而整体准确度在两族之间差不多（约 62%）。两边说的都是真的——这正是 Kleinberg 等人证明的『几种公平不能同时满足』。」
  - 新闻机构的数据分析，非同行评审；若点名，用 GRADE B key=`propublica-compas-fpr-gap` — 「误报率存在族裔差距」：数字可复算（数据公开），但只是一县一工具，且对「公平」的定义本身有争议。
- [~] Dressel & Farid 2018 的百分数（预设：普通人约 67%、COMPAS 约 65%）：摘要里没有，本轮未打开正文；课文只用摘要结论（见上），不写百分数。
- 旧课说法（旧课 13）：「1954 年 Meehl 出版了一本薄薄的书，系统比较了两条路」→ 书名年份为通行引用（[~]），「薄薄的」不必写。「Oskamp（1965）读到的资料越多，信心一路上涨，准确率却没有显著提高」→ 本轮只核到研究问题，结论未核（见 16-A）。「COMPAS：调查指出误报结构不同，开发方与学者争辩它是校准的，两种公平数学上不能同时满足」→ 核实：ProPublica 数字与 Kleinberg 定理均已核；「开发方的反驳」本轮未核，写「另一些分析指出它在『同分同风险』意义上大致校准」时只能引 ProPublica 自己报告的 concordance 相近，不要点名开发方。旧课里 5% 基率、80% 准确率的算例是自造示意，可保留为页面推导。

## 课 17 · 矫正与再犯：惩罚、治疗，还是绝望

### 17-A 什么有效：RNR
- [V] ★ Andrews, D. A., Zinger, I., Hoge, R. D., Bonta, J., Gendreau, P. & Cullen, F. T. (1990). Does correctional treatment work? A clinically relevant and psychologically informed meta-analysis. *Criminology* 28(3):369–404, doi:10.1111/j.1745-9125.1990.tb01330.x。摘要：「appropriate service」反映三条心理学原则——(1) 服务给更高风险的个案（risk），(2) 针对致罪需要（criminogenic needs），(3) 与对象需要和学习风格相匹配的治疗方式（如认知与行为疗法）（responsivity）；154 个 phi 系数；「The effect of appropriate correctional service (mean phi = .30) was significantly (p <.05) greater than that of unspecified correctional service (.13), and both were more effective than inappropriate service (−.06) and non‐service criminal sanctioning (−.07).」在青少年与成人、1980 年前后、随机与非随机设计中均有效，住宿式（residential）环境中效果减弱。 — Crossref 摘要, https://api.crossref.org/works/10.1111/j.1745-9125.1990.tb01330.x
  - **更正**：预设「criminal sanctions −0.07」正确；还应补上「不恰当服务 −.06」「未指明的服务 .13」。
  - 建议教学措辞：「1990 年 Andrews 等人汇总 154 个效应：符合风险—需要—反应性原则的矫正服务，平均与再犯的相关 phi≈.30（再犯更少）；单纯的刑事制裁不提供服务，phi≈−.07（略多）。」phi 是相关系数，不要说成「降低 30%」。
  - GRADE B key=`rnr-andrews-1990` — 「符合 RNR 原则的服务效果明显好于单纯惩罚」：方向在后续元分析中反复出现，但 1990 年这份的编码由理论提出者本人完成（「appropriate」的判定存在研究者忠诚度批评——此批评为通行讨论，本轮未在一手页面核到），大小不宜照搬。

- [~] ★ Landenberger, N. A. & Lipsey, M. W. (2005). The positive effects of cognitive–behavioral programs for offenders: A meta-analysis of factors associated with effective treatment. *Journal of Experimental Criminology* 1(4):451–476, doi:10.1007/s11292-005-3541-7（题目、卷期页经 Crossref 核实 [V]）。检索摘要：58 项实验与准实验研究，对象为成人与青少年犯罪人；CBT 显著降低再犯，对高风险者也有效。**预设「再犯约降 25%」「OR 1.53」本轮未在打开的页面看到**；摘要未取到。 — Crossref 记录 + 检索摘要
  - 建议教学措辞：「一项汇总 58 项研究的元分析发现，认知行为项目能降低犯罪人的再犯。」不写百分比。
  - GRADE B key=`cbt-offenders-reduce-recidivism` — 「CBT 项目降低再犯」：方向在多份元分析中一致（Andrews 1990 的「行为/认知」类服务亦同向），但大小与实施质量强相关，本轮未核到数字。
- 旧课说法（旧课 14）：「RNR 由 Andrews 与 Bonta 等人提出，是『什么有效』文献里最稳健的支柱」→ 核实：Andrews et al. 1990 的三原则与 phi 值已核；「最稳健」是评价，改为「最有影响的框架之一」。「遵循 RNR、以 CBT 为核心的项目……相对下降约一到三成」→ 本轮未核到百分比，不写具体幅度。「Scared Straight 与纯监禁常常零效果甚至反效果」→ Scared Straight 已核（A/B）；监禁见 17-C（零或略增，C）。
- 风险原则（Lowenkamp & Latessa 2004 / Lowenkamp, Latessa & Holsinger 2006：住宿式项目对高风险者降低再犯、对低风险者反而提高）：本轮未核，见 COULD NOT VERIFY。可用 Andrews 1990 摘要里的「(1) delivery of service to higher risk cases」作为已核的风险原则表述。

### 17-B 吓唬无效
- [V] ★ Scared Straight：Petrosino et al. 2013（Campbell Systematic Reviews 2013:5，doi:10.4073/csr.2013.5；同年 Cochrane CD002796.pub2）：9 项美国随机试验、946 名 14–20 岁青少年/青年；「The nine studies provided no evidence for the effectiveness of scared straight or similar programs on subsequent delinquency」；对报告再犯率的 7 项研究分析，干预「significantly increased the odds of offending」。 — OpenAlex 所存 Campbell 摘要, https://api.openalex.org/works/https://doi.org/10.4073/csr.2013.5
  - (copied from psy_qa FACTS_T5) Cochrane 版数字：7 项研究随机效应 OR 1.72（95% CI 1.13–2.62），固定效应 OR 1.68（1.20–2.36）；各项敏感性分析方向一致。 — *Cochrane Database Syst Rev* 2013(4):CD002796, https://doi.org/10.1002/14651858.CD002796.pub2
  - **更正**：预设「OR ~1.68」是固定效应值；《心理学》账采用随机效应 1.72。课文与心理学一致，写 1.72。
  - 建议教学措辞：「9 项随机试验：带青少年参观监狱、让犯人吓唬他们，没有减少日后犯罪；7 项能合并的研究里，参加者再犯的几率反而更高（OR≈1.7）。」
  - GRADE A key=`scared-straight-no-benefit` psy=`well-meant-programmes-that-backfire` — 「没有降低再犯」。
  - GRADE B key=`scared-straight-increases` psy=`well-meant-programmes-that-backfire~2` — 「反而提高再犯」：7 项老而小的试验，区间宽。

### 17-C 威慑与监禁（从 law_qa 复制）

- [V] 美国司法部国家司法研究所（NIJ）"Five Things About Deterrence"，2016 年 5 月，NCJ 247350：「The certainty of being caught is a vastly more powerful deterrent than the punishment.」「Increasing the severity of punishment does little to deter crime.」小册子自称内容「drawn from Nagin's essay with additional context provided by NIJ」，即 Daniel S. Nagin, "Deterrence in the Twenty-First Century", *Crime and Justice* vol. 42 (2013)。(copied from law_qa FACTS) — NIJ PDF, https://www.ojp.gov/pdffiles1/nij/247350.pdf
  - 建议教学措辞：「美国 NIJ 2016 年以 Nagin（2013）的综述为来源总结：被抓住的确定性比刑罚的轻重更有威慑力。」不要把 NIJ 的句子说成 Nagin 原文；威慑理论由《法律》系列主讲，本课只用一句结论。
  - GRADE B key=`deterrence-certainty-over-severity` — 「确定性比严厉性更有威慑力」：综述层面的主流结论，但多为观察性研究，大小因情境而异；《法律》系列未给等级，此处研究员定 B。
- [V] NIJ 同一小册子转引 Nagin, Cullen & Jonson (2009), "Imprisonment and Reoffending", *Crime and Justice* vol. 38, pp.115–200：「compared to non-custodial sanctions, incarceration has a null or mildly criminogenic impact on future criminal involvement. We caution that this assessment is not sufficiently firm to guide policy…」(copied from law_qa FACTS；原文未另开，经 NIJ 转引) — https://www.ojp.gov/pdffiles1/nij/247350.pdf
  - 建议教学措辞：「与非监禁刑相比，坐牢对日后再犯的影响是零或略有促进——作者自己也说这个判断还不够硬，不足以直接指导政策。」
  - GRADE C key=`prison-vs-noncustodial-reoffending` — 「坐牢比非监禁刑不降低再犯（零或略增）」：作者自称证据不够确定，研究多为非随机比较。

## 课 18 · 网络诈骗与激进化：同一套逻辑搬到线上

### 18-A 规模：FBI IC3 2024
- [V] ★ FBI Internet Crime Complaint Center（IC3），*2024 IC3 Annual Report*：「In 2024, complaints totaled 859,532, with losses of $16.6 billion, representing a 33 percent increase from 2023. 256,256 complaints reported an actual loss.」平均报告损失 $19,372；「Last year saw a new record for losses reported to IC3」；「Fraud represented the bulk of reported losses in 2024」；「As a group, those over the age of 60 suffered the most losses and submitted the most complaints.」 — IC3 PDF, https://www.ic3.gov/AnnualReport/Reports/2024_IC3Report.pdf
- [V] ★ 同报告按损失排序：Investment（投资诈骗）**$6,570,639,864**（第一）；Business Email Compromise $2,770,151,146；Tech Support $1,464,755,976；Personal Data Breach $1,453,296,303；Non-Payment/Non-Delivery $785,436,888；Confidence/Romance $672,009,052。按投诉数最多的是 Phishing/Spoofing（193,407 件），但其损失只有 $70,013,036。 — 同上
- [V] ★ 年龄：60 岁以上 147,127 件投诉、损失 $4.8 billion（专章写 $4.885 Billion，投诉与损失分别较上年增 46% 与 43%）；50–59 岁 84,540 件、$2.5 billion；40–49 岁 112,755 件、$2.2 billion。 — 同上
- [V] 「杀猪盘」（pig butchering）：报告原文「Cryptocurrency investment fraud, also known as "pig butchering," is a confidence-based scam」；FBI 的 Operation Level Up（2024 年 1 月启动）据 IC3 数据通知了 4,323 名加密货币投资诈骗受害者，其中「76% of those victims were unaware they were being scammed」。加密货币相关投诉 149,686 件、损失 $9.3 billion；其中 crypto investment fraud 41,557 件、$5.8 billion。 — 同上
  - 建议教学措辞：「2024 年美国 FBI 收到约 86 万件网络犯罪投诉，报告损失 166 亿美元，比上年多 33%；损失最大的是投资诈骗（约 66 亿），投诉最多的是钓鱼（损失却很小）；60 岁以上的人报告的损失最多（约 48 亿）。」必须说明口径：**这是向 IC3 自愿报告的投诉与报告损失**，不是全部网络犯罪；同一数据源的数字可以并列，不要和其他国家的数字拼成序列。**红线：不写诈骗话术与流程。**
  - 本条为官方统计，无 GRADE。

### 18-B 中国：《反电信网络诈骗法》
- [V] ★ 《中华人民共和国反电信网络诈骗法》（2022 年 9 月 2 日第十三届全国人大常委会第三十六次会议通过；第五十条：「本法自2022年12月1日起施行。」）：
  - 第一条：「为了预防、遏制和惩治电信网络诈骗活动，加强反电信网络诈骗工作，保护公民和组织的合法权益，维护社会稳定和国家安全，根据宪法，制定本法。」
  - 第二条：「本法所称电信网络诈骗，是指以非法占有为目的，利用电信网络技术手段，通过远程、非接触等方式，诈骗公私财物的行为。」
  - 第九条：「电信业务经营者应当依法全面落实电话用户真实身份信息登记制度。」基础电信企业和移动通信转售企业应承担对代理商落实实名制的管理责任。
  - 第十六条：「开立银行账户、支付账户不得超出国家有关规定限制的数量。」对异常开户，银行业金融机构、非银行支付机构「有权加强核查或者拒绝开户」；建立跨机构开户数量核验机制和风险信息共享机制。
  — 新华网（受权发布全文）, https://www.news.cn/2022-09/02/c_1128972464.htm
  - 建议教学措辞：「2022 年的《反电信网络诈骗法》把电诈定义为『以非法占有为目的，利用电信网络技术手段，通过远程、非接触等方式』诈骗财物；它的思路是在电话卡、银行账户这些『通道』上设卡：电话实名（第 9 条）、限制开户数量并核查异常开户（第 16 条）。」只写法条，不评价。
  - 公安部年度破案数：本轮**未查**（预算），不写。

### 18-C 激进化：没有「恐怖分子画像」
- [V] ★ Horgan, J. (2008). From profiles to pathways and roots to routes: Perspectives from psychology on radicalization into terrorism. *Annals of the American Academy of Political and Social Science* 618:80–94（卷页为通行引用，本轮仅从 OpenAlex 核到题目、年份、DOI 10.1177/0002716208317539）。摘要：「Attempts to profile terrorists have failed resoundingly」；卷入恐怖主义是「a complex psychosocial process」，至少分三阶段：becoming involved、being involved、disengaging（后者未必伴随去激进化）。 — OpenAlex 摘要, https://api.openalex.org/works/https://doi.org/10.1177/0002716208317539
  - 建议教学措辞：「心理学家 Horgan 2008 年总结：给恐怖分子做心理画像的尝试『彻底失败』；更有用的是看人怎样一步步卷入、又怎样退出。」
  - GRADE B key=`no-terrorist-profile` — 「不存在可用于筛查的恐怖分子心理画像」：领域综述的共识性结论，但为叙述性综述、非定量元分析。
  - 基率论证（罕见事件筛查必然产生大量误报）：本轮没有找到专门的学术来源逐字陈述，**用 NRC 2003 测谎报告的筛查表（12-C，10,000 人中 10 名间谍）作为同构的权威例子**，并在页面上自行推导；不要把这一论证归于 Sageman 或其他未核的作者。
- [V] ★ McCauley, C. & Moskalenko, S. (2017). Understanding political radicalization: The two-pyramids model. *American Psychologist* 72(3):205–216（卷期页为通行引用，本轮仅核到 DOI 10.1037/amp0000062 与摘要）。摘要：回应对「激进化」概念的批评，提出「a 2-pyramids model that responds to the criticism by separating radicalization of opinion from radicalization of action」，呼吁更多关注情绪体验。 — OpenAlex 摘要, https://api.openalex.org/works/https://doi.org/10.1037/amp0000062
  - 建议教学措辞：「McCauley 与 Moskalenko 把『观点的激进』和『行动的激进』分成两座金字塔：持极端观点的人很多，走向暴力的极少，两者不是同一条滑梯。」「持极端观点的人很多、行动者极少」是模型的通行解读，摘要只写了「separating radicalization of opinion from radicalization of action」，可在页面里作为模型含义讲解。
  - GRADE B key=`two-pyramids-opinion-vs-action` — 「观点激进与行动激进是两个过程」：概念模型，有调查数据支持观点—行动的分离，但它是理论框架，不是检验过的预测工具。
- [V] ★ Gill, P., Corner, E., Conway, M., Thornton, A., Bloom, M. & Horgan, J. (2017). Terrorist use of the Internet by the numbers: Quantifying behaviors, patterns, and processes. *Criminology & Public Policy* 16(1):99–117, doi:10.1111/1745-9133.12249。摘要：「a unique data set of 223 convicted United Kingdom–based terrorists」，分析他们在犯罪过程中如何使用互联网；极右翼、策划袭击者、实施致命袭击者、IED 袭击、武装袭击、团伙作案、试图招募他人、**同时有线下网络活动与线下场所互动**者，显著更可能在线学习；徒手袭击者更少在线学习。政策含义写道：结果对理解整体暴力激进化有意义，「not just into violent online radicalization」。 — Crossref 摘要, https://api.crossref.org/works/10.1111/1745-9133.12249
  - **未核**：预设「~61% 的人有与犯罪相关的线上活动」不在摘要里，本轮未核，课文不写这个百分数。
  - 建议教学措辞：「对 223 名在英国被定罪的恐怖分子的研究发现，网络使用与线下的人际网络、线下场所互动是一起出现的——线上和线下不是二选一。」
  - GRADE B key=`terrorist-internet-online-offline` — 「线上活动与线下网络同时出现」：一个国家、一个定罪样本的描述性研究，样本较大但只有被定罪者。

### 18-D 诈骗者为何说自己来自尼日利亚（Herley 2012）
- [V] ★ Herley, C. (2012). Why Do Nigerian Scammers Say They are From Nigeria? WEIS（Workshop on the Economics of Information Security），2012 年 6 月，Microsoft Research。摘要要点：「False positives cause many promising detection technologies to be unworkable in practice. Attackers, we show, face this problem too.」攻击者选目标是一个二分类问题，可用 ROC 曲线分析其经济学；受害者密度越低，可获利攻击的比例急剧下降，「a 10× reduction in density can produce a 1000× reduction in the number of victims found」；对标题的回答：荒诞的西非财富故事让多数人觉得可笑，这对攻击者反而是优势——「By sending an email that repels all but the most gullible the scammer gets the most promising marks to self-select, and tilts the true to false positive ratio in his favor.」 — Microsoft Research 出版物页, https://www.microsoft.com/en-us/research/publication/why-do-nigerian-scammers-say-they-are-from-nigeria/
  - 建议教学措辞：「微软研究员 Herley 把诈骗者也看成一个『检测者』：回复的人里大多数最后不会上钩，每个都要耗费人力（这是诈骗者的误报）。一封荒唐到大多数人一眼看穿的邮件，等于让最可能上钩的人自己举手——这和测谎、风险评估是同一张 ROC 图，只是坐在机器另一边的人换了。」只讲机制，**不写任何话术**。
  - GRADE C key=`herley-scam-self-selection` — 「荒诞话术是用来筛选最易上钩者」：一个形式化模型加推理，作者自己没有用真实诈骗数据检验这一解释；作为模型可教，不能说成已证实的事实。

### 18-E 英国 CSEW 诈骗占比
- 本轮未核（预算），见 COULD NOT VERIFY；与课 03 协调时由主编另核 ONS 最新一期。

## 课 17 补充（架构师 2026-12-07 补核）

- [V] Lowenkamp, Latessa & Holsinger 2006, "The Risk Principle in Action: What Have We Learned From 13,676 Offenders and 97 Correctional Programs?", *Crime & Delinquency* 52(1):77–93, doi:10.1177/0011128705281747。摘要（Crossref，转述）：用两项独立研究里的 97 个矫正项目，检验「把干预对准更高风险的人、并按风险等级调整时长与服务」对降低再犯的作用；发现遵循风险原则与再犯下降**强相关**，住宿式与非住宿式项目都如此。 — https://api.crossref.org （书目与摘要）
  - 建议教学措辞：「一项覆盖 97 个矫正项目、一万三千多人的研究发现：越是把资源对准高风险的人，项目降低再犯的效果越好。」**不要写「对低风险者反而有害」**——摘要里没有这句，本轮未核（见 COULD NOT VERIFY）。
- GRADE B key=`risk-principle-lowenkamp-2006` — 「遵循风险原则与再犯下降强相关」：大样本、跨项目，但是相关设计（项目不是随机分配的风险组合），研究者与 RNR 传统同源。

## COULD NOT VERIFY（一律禁止写入课文）

1. Bond & DePaulo（2006）或其他元分析中「专家识谎并不比常人准」「专家只是更自信」——摘要无此语句，2008 年个体差异论文的检索失败。
2. 旧课「测谎结果在美国多数法院不被采信为证据」——未核。
3. NRC 准确性指数 A 的逐字定义「area under the ROC curve」——只核到它是 ROC 类指标（报告用 A 值标 ROC 曲线）；课文可讲 ROC 下面积的一般含义，但不要加引号归于报告。
4. 日本警方常规使用 CIT（Osugi；Ogawa 等）——未查。
5. 美国 Employee Polygraph Protection Act 1988 的条文与年份——未查。
6. 具体说谎线索方向（如旧课「说谎者手部动作减少」）——未核。
7. Dror, Charlton & Péron 2006 的人数「5 名专家中 4 人改判」；Dror & Charlton 2006 的「6 名专家、48 份指纹」与卷号（51 还是 56）——摘要均无。
8. Mayfield 案中 OIG 使用「circular reasoning」「confirmation bias」措辞——在打开的 OIG 半年报中未见（OIG 报告正文为扫描 PDF，无法检索）；Mayfield 被捕的具体日期（来源自相矛盾）。
9. O'Brien 2009（早定嫌疑人导致隧道视野）；LSU-E 2021——未查。
10. Kahler v. Kansas（2020）——未查（预算）。
11. 「Insanity Defense Reform Act」作为法案名称与「因 Hinckley 判决而立法」的因果表述——只核到 18 U.S.C. § 17 的条文与 1984 年公法编号；Hinckley 判决年份 1982 未在打开页面中看到。
12. 美国现行采用 M'Naghten 的州数、废除精神错乱辩护的州数——未查。
13. Callahan et al. 1991 的「0.9%」——摘要为「one percent」。
14. 「NGRI 者关押时间常比坐牢更长」与「绝大多数 NGRI 者被收治」的数字——未核到（Silver 1995 摘要只支持弱化表述）。
15. Steblay et al. 1999 的效应量「r ≈ .16」——摘要无。
16. Kalven & Zeisel 1966 法官—陪审团一致率 75–78%——未查。
17. 德国参审法庭的人数配比与参审员投票权；日本裁判员制度施行月份（2009 年 5 月）与「同时决定定罪和量刑」——未核。
18. 陪审员对法官指示理解程度的元分析——未查。
19. Grove et al. 2000 的「136 studies」「~94%」——摘要无（94% 只是由 6–16% 推出的区间端点）。
20. Meehl 1954 书本身（出版社页面未开）——书名年份为通行引用，可写，不引书中内容。
21. Oskamp 1965 的结论数字（信心上升、准确率不升）——未核到结果部分。
22. Singh, Grann & Fazel 2011 各工具 AUC——摘要未取到。
23. Dressel & Farid 2018 的百分数（约 67% vs 65%）——摘要无。
24. Static-99（Hanson & Thornton 2000）与 HCR-20 的描述——未查；课文若提，只作「有这类结构化工具」的一般说明，不点名不配数字。
25. Landenberger & Lipsey 2005 的「约降 25%」「OR 1.53」与「58 项研究」之外的数字；Lipsey 2009（548 项研究）——未核。
26. Lowenkamp & Latessa 2004 的结果——未查。（Lowenkamp, Latessa & Holsinger 2006 的摘要已由架构师补核，见上「课 17 补充」：只可按那里的建议教学措辞写；「对低风险者反而有害」仍禁止。）
27. Nagin (2013) 与 Nagin, Cullen & Jonson (2009) 原文——只经 NIJ 小册子转引（《法律》系列 FACTS 同样未开原文）。
28. CSEW 最新诈骗占比——本文件未查；已由研究员 A 在 `FACTS_02_08_crime_causes_scene.md` 课 03 核到（YE June 2026：约 450 万 / 970 万，写「将近一半」），课 18 用那里的条目。
29. 公安部关于电信网络诈骗的年度官方统计——未查。
30. 「预测罕见恐怖行为必然大量误报」的专门学术来源（Sageman 等）——未找到；用 NRC 测谎筛查表作同构例子。
31. Gill et al. 2017 的「约 61% 有与犯罪相关的线上活动」——摘要无。
32. Horgan 2008 与 McCauley & Moskalenko 2017 的卷期页（618:80–94；72(3):205–216）——只核到 DOI、题目、摘要。
- （架构师补）「矫正项目对低风险者反而提高再犯」（常归于 Lowenkamp & Latessa 2004 / 2006）：2006 年摘要没有这句，未核，**禁止写成事实**；部件里的「对低风险者的副作用」只能作为示意参数，默认 0。
