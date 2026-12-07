# FACTS_engine — 《战争的逻辑》课 00–07 事实底稿（引擎：Fearon 1995 讨价还价模型）

- 研究日期：2026-12-07
- **写课人只可使用本文件内容。**没有出现在本文件里的事实、数字、引文，一律不得写入课文；`## COULD NOT VERIFY` 里的项目禁止写入课文。
- 标记：`[V]` = 研究员打开了页面并在页面里看到了该数字/措辞/结论；`[~]` = 只有检索摘要/二手来源、来源有分歧，或只核到一部分（看条目里的「建议教学措辞」）。
- 证据分级（只给实证结论）：A 稳健 / B 成立但有限定 / C 有争议 / D 站不住。纯形式模型写「理论，不评级」。
- 红线：分析不是主张；不评判任何正在进行的冲突；无操作性/武器内容；无台海情景。

## 课 00　导览：打仗双方都亏，为什么不先谈好


### UCDP 定义（UCDP/PRIO Armed Conflict Dataset Codebook, Version 25.1, 覆盖 1946–2024）
- [V] UCDP 对 state-based armed conflict 的定义原文："a contested incompatibility that concerns government and/or territory where the use of armed force between two parties, of which at least one is the government of a state, results in at least 25 battle-related deaths in a calendar year." 门槛按「每年、每个交战对（dyad）」计 25 人战斗相关死亡。 — UCDP/PRIO Armed Conflict Dataset Codebook v25.1 (Pettersson 2025), https://ucdp.uu.se/downloads/ucdpprio/ucdp-prio-acd-251.pdf
  - 建议教学措辞：UCDP 把「至少一方是国家政府、为了政府权力或领土而动用武力、一个日历年里战斗相关死亡至少 25 人」的对抗算作一场「国家参与的武装冲突」。
- [V] 强度两档：1 = Minor（一年 25–999 人战斗相关死亡）；2 = War（"at least 1,000 battle-related deaths in a given year"）。另有 cumulative_intensity 变量：冲突自开始以来累计是否超过 1,000 人。早期版本曾有第三档 "intermediate"，已取消。 — 同上（codebook v25.1, intensity_level 条目）
  - 建议教学措辞：在 UCDP 的口径里，「战争」只是强度标签：同一场冲突，一年战斗死亡达到 1,000 人就记为 war，不到就记为 minor。
- [V] 四种类型（type_of_conflict）：1 = extrasystemic（国家与其领土之外的非国家团体作战，政府一方为保住国家体系之外的领土而战，即殖民地类战争）；2 = interstate（双方都是国家）；3 = intrastate（一方是政府，另一方是一个或多个反叛团体，没有外国政府派兵）；4 = internationalized intrastate（同 3，但至少有一个外国政府派兵参与，即编码了 side_a_2nd 或 side_b_2nd）。 — 同上（type_of_conflict 条目）
  - 建议教学措辞：国家间、国内、有外国出兵的国内冲突、殖民地类冲突四种。
- [~] 「battle-related deaths」在 UCDP 指交战方在争议中使用武力直接造成的死亡（通常含交火中的平民）；它**不是**「所有与战争有关的死亡」（不含疾病、饥荒等间接死亡）。研究员在 codebook v25.1 中未找到该术语的完整原文定义（codebook 只写「use of arms, resulting in deaths」），细节以 UCDP 网站定义页为准（uu.se 页面拒绝抓取）。 — codebook v25.1 + 一般知识
  - 建议教学措辞：UCDP 的数字只数战斗中直接被打死的人，比战争实际夺走的生命少得多；不要和「战争相关总死亡」相加或拼接。

### UCDP 最新年度数字
- [V] 2024 年（2025 年发布）：state-based armed conflicts 从 2023 年的 59 个增至 61 个（文章称连续第二年处于历史高位）；达到 war 级（≥1,000）的从 9 个增至 11 个，为 2016 年以来最多；state-based 死亡约 128,400（2023 年约 131,000），全部有组织暴力约 160,000 人。 — Davies, Pettersson, Sollenberg & Öberg, "Organized violence 1989–2024, and the challenges of identifying civilian victims", Journal of Peace Research 62(4): 1223–1240, 2025 年 6 月 11 日在线, https://academic.oup.com/jpr/article/62/4/1223/8324565
  - 建议教学措辞：按 UCDP 2025 年发布的数据，2024 年全世界有 61 场国家参与的武装冲突，其中 11 场达到「战争」强度。
- [V] 2025 年（2026 年 6 月 9 日发布，**最新**）：state-based conflicts 达 65 个，"a record high"（UCDP 自 1946 年起的序列中最高）；interstate conflicts 连续第二年翻倍（由 2024 年的 4 个到 8 个）；war 级 13 个（正文，与 2013 年峰值持平）；state-based 死亡 153,600；全部有组织暴力死亡 244,600（文章称 2024 年约 187,000）。 — Davies, Pettersson & Öberg, "Organized violence 1989–2025, and violent political protests", Journal of Peace Research 63(4): 705–723, 2026（2026-06-09 在线）, https://academic.oup.com/jpr/advance-article/doi/10.1093/jopres/xjag046/8703754
  - 建议教学措辞：按 UCDP 2026 年 6 月发布的数据，2025 年有 65 场国家参与的武装冲突，是 1946 年有记录以来最多的一年；其中 13 场达到战争强度，国家之间的冲突有 8 场。
  - 注意：2024 年的全部有组织暴力死亡，2025 年版写「近 160,000」，2026 年版写「约 187,000」——UCDP 每年回溯修订数据。写课时**只用一个版本**并注明版本，不要把两版数字放进同一序列。8 个 interstate 的「战后最高」说法来自摘要工具对正文的转述，属 [~]，建议只写「8 场，比上一年翻倍」。

### COW 与 MID
- [V] Correlates of War（COW）对战争的统一门槛：要有 "sustained combat, involving organized armed forces, resulting in a minimum of 1,000 battle-related combatant fatalities" within "a twelve month period"（各类战争共用；出自 Sarkees 的 codebook）。COW Wars v4.0 覆盖 1816–2007（Sarkees & Wayman, Resort to War: 1816–2007, CQ Press/SAGE 2010）。 — Wikipedia "Correlates of War"（转引 Sarkees codebooks）, https://en.wikipedia.org/wiki/Correlates_of_War ；版本与年份见 https://correlatesofwar.org/data-sets/cow-war/
  - 建议教学措辞：COW 把「有组织的武装力量持续交战、12 个月内战斗死亡的**战斗人员**至少 1,000 人」算作战争。注意：COW 数的是战斗人员死亡，UCDP 数的是战斗相关死亡、按日历年算——两个口径不同，数字不能混用或相加。
  - 注意：此条措辞经 Wikipedia 转引，研究员未打开 Sarkees codebook 原文；措辞本身可用，但写「据 COW 项目的定义」即可，不要标页码。
- [~] COW 的 Militarized Interstate Disputes（MID）数据：v5.0 覆盖 1816–2014（MID5 由 Palmer et al., "The MID5 Dataset, 2011–2014: Procedures, coding rules, and description", Conflict Management and Peace Science 39(4): 470–482, 2022 介绍）。MID 指国家之间威胁、展示或使用武力而未达全面战争的事件。Wikipedia 称 1816–2014 年间「超过 2,400 起」MID；研究员**没有**在 COW 或 MID5 原文中看到确切总数。 — https://correlatesofwar.org/data-sets/MIDs ；https://en.wikipedia.org/wiki/Militarized_interstate_dispute ；https://ideas.repec.org/a/sae/compsc/v39y2022i4p470-482.html
  - 建议教学措辞：COW 项目记录的 1816–2014 年国家间「军事化争端」（威胁、展示或动用武力）有两千多起，而其中升级为战争的只占一小部分。（不要写具体百分比；国家间战争的总场数见 COULD NOT VERIFY。）

### 两个「结局与战前相差无几」的例子（只用程序性事实）
- [V] 联合国安理会第 598 号决议：1987 年 7 月 20 日依《联合国宪章》第七章一致通过（15–0–0）；要求立即停火、遣返战俘、双方撤回国际边界，并由秘书长派观察员监督。伊拉克在通过两天后接受；伊朗起初拒绝，1988 年 7 月 17 日致函秘书长表示接受（7 月 15 日前后霍梅尼表态接受）。决议于 1988 年 8 月 8 日生效，停火定于 1988 年 8 月 20 日凌晨 3 时；联合国伊朗—伊拉克军事观察团（UNIIMOG）驻扎边界至 1991 年。 — Wikipedia "United Nations Security Council Resolution 598", https://en.wikipedia.org/wiki/United_Nations_Security_Council_Resolution_598
  - 建议教学措辞：两伊战争打了八年，最后按一份 1987 年就摆在桌上的联合国决议停火，双方撤回战前的国际边界。
- [~] 结局：双方从对方领土撤军（少数伊拉克部队留在伊朗领土的小块地区，直到伊拉克入侵科威特前夕才撤出），Wikipedia 称之为按 1975 年边界 "the final restoration of the status quo ante bellum"；两国从未签订和约，至今在法律上处于停火状态。 — 同上（二手综述）
  - 建议教学措辞：「回到战前边界」可以说；不要给伤亡数字（本文件未核到带数据集口径的伤亡数）。
- [V] 朝鲜停战协定：1953 年 7 月 27 日签署（联合国军司令部、朝鲜人民军、中国人民志愿军三方；正文写由 Nam Il 与 William K. Harrison Jr. 签字）。停战谈判 1951 年 7 月 10 日在开城开始，1951 年 10 月 25 日移至板门店复会，前后约两年；主要卡点是战俘遣返（许多中国和朝鲜战俘拒绝被遣返）。军事分界线大体沿联合国军的 Kansas Line，接近 38 度线（东段在其以北）。没有签署和平条约，停战协定只是军事停火。 — Wikipedia "Korean Armistice Agreement", https://en.wikipedia.org/wiki/Korean_Armistice_Agreement
  - 建议教学措辞：朝鲜战争的停战线最后落在离战前 38 度线不远的地方；谈判从 1951 年 7 月一直谈到 1953 年 7 月，仗也边谈边打了两年。
  - 注意：「谈判期间仗还在打」是 Wikipedia 综述的一般事实；不要给这两年的伤亡数字（未核到带口径的数据）。

### Fearon 1995：引擎
- [V] 文章开篇的谜题："The central puzzle about war, and also the main reason we study it, is that wars are costly but nonetheless wars recur."（p. 379） — Fearon, "Rationalist Explanations for War", International Organization 49(3): 379–414, Summer 1995（研究员读了全文 PDF）, https://pages.ucsd.edu/~bslantchev/courses/pdf/fearon-io1995v49n3.pdf （DOI 10.1017/S0020818300033324）
  - 建议教学措辞：Fearon 说，战争研究的核心谜题是：打仗代价高昂，可战争还是一再发生。
- [V] Fearon 把解释分三类：(1) 人（尤其领导人）有时非理性；(2) 下令打仗的领导人享受好处、不付代价（代价由士兵和平民承担）；(3) 即使理性、考虑了代价与风险的领导人，也可能打起来。他只讨论第三类，称之为 "rationalist explanations"（p. 379）。脚注 1：他认为第二类（"second-image" 机制）"very important empirically"，但本文不讨论；更准确的标签是 "rational unitary-actor explanations"。 — 同上
  - 建议教学措辞：课 06 讲的「决定者不付账」正是 Fearon 自己说「经验上很重要、但本文不讨论」的那一类。
- [V] 核心论点："war is costly and risky, so rational states should have incentives to locate negotiated settlements that all would prefer to the gamble of war."（p. 380）理性解释必须说明 "why states are unable to locate an alternative outcome that both would prefer to a fight." — 同上
  - 建议教学措辞：一个像样的解释，不能只说「打仗对某方有利」，而要说清：为什么双方找不到一个都比打仗更好的协议。
- [V] 他认为不成立的五种「标准」理性解释：(1) anarchy；(2) expected benefits greater than expected costs；(3) rational preventive war；(4) 缺乏信息导致的理性误判；(5) 对相对实力的理性误判/分歧。前三者「根本没有回答」是什么阻止了领导人谈出避免战争代价的协议；后两者回答了，但没解释为什么不能用外交沟通来避免误判（p. 381）。他说，仅仅说「无政府状态下没有什么能阻止国家用武」是不够的（p. 380）。 — 同上
  - 建议教学措辞：Fearon 认为「国际上没有警察」「打仗划算」这类说法不完整：它们解释了为什么有人想打，却没解释为什么谈不拢。
- [V] 三种可辩护的机制（p. 381–382）：(1) "private information about relative capabilities or resolve and incentives to misrepresent such information"；(2) "commitment problems, situations in which mutually preferable bargains are unattainable because one or more states would have an incentive to renege on the terms"；(3) "issue indivisibilities"——他自己说第三种 "less compelling than the first two, although it is logically tenable"。 — 同上
  - 建议教学措辞：私有信息加上虚报的动机、承诺问题、赌注不可分；Fearon 本人认为前两种才是主角。
- [~] Fearon 模型本身：理论，不评级。批评（据 Wikipedia "Bargaining model of war" 的综述）：Lake 2010 认为该模型假设单一行为体、只看两方、假设协议能结束战争；Gartzke 认为它给出的是战争的必要条件而非充分条件；Powell 指出模型难以解释长期战争（双方本应很快学到对方的底细）。 — https://en.wikipedia.org/wiki/Bargaining_model_of_war
  - 建议教学措辞：这个模型是「放大镜」不是「水晶球」：它告诉我们该问什么，而不能单独预测哪场仗会打。

### Clausewitz
- [~] 克劳塞维茨《战争论》（Vom Kriege）1832 年在他身后出版，由其遗孀 Marie von Brühl 整理（著作 1832–1835 年陆续出版；书未完成）。名句出处：第一篇第一章第 24 节。Wikipedia 引 Graham 译本（第 1 篇第 1 章 §24，p. 18）："War is not merely a political act, but a real political instrument, a continuation of the political process, an application by other means." 通行的 Howard & Paret 译本（Princeton 1976/1984）措辞通常引作 "war is merely the continuation of policy by other means"——研究员**未**打开 Howard & Paret 原文核对页码。 — Wikipedia "On War", https://en.wikipedia.org/wiki/On_War
  - 建议教学措辞：克劳塞维茨在《战争论》第一篇第一章写道，战争是政治以另一种手段的继续。（用中文意译，不加英文引号；不要标页码。）

## 课 01　讨价还价区间：仗还没打，结局就能谈出来

- [V] 模型设定（p. 386–387）：A、B 两国在议题区间 X = [0,1] 上讨价还价，A 偏好靠近 1，B 偏好靠近 0（可把 x 想成两国间领土由 A 控制的比例）。若开战，A 以概率 p 获胜，胜者拿走自己最喜欢的结果；A 的战争期望效用为 p − cA，B 为 1 − p − cB；cA、cB 都 > 0。"War is thus represented as a costly lottery." 在风险中性情形下，双方都严格偏好区间 (p − cA, p + cB) 内的任何和平协议，这就是 "bargaining range"，p − cA 与 p + cB 是保留值。 — Fearon, "Rationalist Explanations for War", International Organization 49(3): 379–414, Summer 1995（研究员读了全文 PDF）, https://pages.ucsd.edu/~bslantchev/courses/pdf/fearon-io1995v49n3.pdf （DOI 10.1017/S0020818300033324）
  - 建议教学措辞：把争的东西想成一条从 0 到 1 的线。打仗像一张昂贵的彩票：A 有 p 的机会赢走全部，但双方都要先付代价。所以 p 减去 A 的代价、到 p 加上 B 的代价之间的任何分法，双方都比开战更划算。
  - 注意：c 不只是伤亡和花费，Fearon 说它是「相对于可能收益的战争代价」——若双方觉得打赢也没多少好处，c 也会很大（p. 387）。
- [V] 结论原文："there always exists a set of negotiated settlements that both sides prefer to fighting."（在上述假设下，附录有证明，p. 387） — 同上
- [V] Fearon 的数字例子（p. 387–388）：两方分 $100，可以花 $20 去打仗，各有 50% 赢走全部，战争期望值为 $30（0.5·100 + 0.5·0 − 20），风险中性者不接受少于 $30；但从 ($31, $69) 到 ($69, $31) 之间的分法都让双方严格好过打仗。 — 同上
  - 建议教学措辞：可直接用作课 01 的互动部件示例（$100、$20 代价、50%）。
- [V] 风险态度："Risk aversion will tend to increase the range yet further"；即使领导人不付任何战争代价，只要双方对议题风险厌恶，仍存在双方都偏好的协议集合。区间存在的根源："war is inefficient ex post."（p. 388） — 同上
  - 建议教学措辞：越是怕赌的一方，越愿意接受一个稳妥的折中，所以可谈的范围更宽。
- [V] 结果所需的三个实质假设（p. 388–389）：(1) 双方知道存在某个真实的获胜概率 p（即使各自估计不同，理性者也该知道真实概率只有一个）；(2) 双方对议题风险中性或风险厌恶（风险偏好者"is analogous to a compulsive gambler"，Fearon 认为这样的领导人很少，"Hitler being a possible exception"——写课时不必引用这句）；(3) 存在连续的和平协议区间（议题完全可分）。他说三条假设 "none of which seems particularly strong"。 — 同上
  - 建议教学措辞：区间之所以不会是空的，靠的是三件事：只有一个真实胜率、领导人不爱赌、要争的东西可以切分。后面几课分别看这三条什么时候失灵。
  - 以上模型条目：理论，不评级。

### Schelling：冲突即讨价还价
- [V] Schelling 1960 第 1 章："To study the strategy of conflict is to take the view that most conflict situations are essentially bargaining situations."（p. 5）多数有意思的国际冲突不是「常和博弈」而是「变和博弈」："There is a common interest in reaching outcomes that are mutually advantageous." — Schelling, The Strategy of Conflict, Harvard University Press 1960（研究员读了 1980 年版全文 PDF）, https://stafforini.com/pdfs/schelling-1980-strategy-conflict.pdf
  - 建议教学措辞：Schelling 早在 1960 年就说，大多数冲突本质上是讨价还价：双方利益对立，但也有「别两败俱伤」这一共同利益。
- [~] Powell 1999（In the Shadow of Power: States and Strategies in International Politics, Princeton UP）把国际政治中的讨价还价放在「若谈不拢就可能动武」的阴影下分析；Fearon 1995 注 16 引用了 Powell 1993 年同名油印稿 "Bargaining in the Shadow of Power"（[V]，Fearon 1995 p. 388）。Powell 2002 Annual Review 综述未核。 — Fearon 1995 注 16
  - 建议教学措辞：写「讨价还价在实力的阴影下进行」作为一般概念即可，不要给 Powell 书中具体论点。

## 课 02　私有信息：每一方都知道自己的底牌，又都有理由虚张声势

- [V] 私有信息与虚报动机：领导人知道自己的军力与作战意愿，别国不知道；讨价还价中他们有动机虚报以争取更好条件；"communication may not allow rational leaders to clarify relative power or resolve without generating a real risk of war"（p. 381）。 — Fearon, "Rationalist Explanations for War", International Organization 49(3): 379–414, Summer 1995（研究员读了全文 PDF）, https://pages.ucsd.edu/~bslantchev/courses/pdf/fearon-io1995v49n3.pdf （DOI 10.1017/S0020818300033324）
  - 建议教学措辞：每一方都知道自己的底牌，又都有理由把牌说得更好，所以「直接说出来」不管用。
- [V] 风险—收益取舍（risk–return trade-off）：若 B 有关于自身实力或代价的私有信息，A 不知道某个要价会换来战争还是和平，于是 "faces a trade-off in deciding whether and how much territory to 'grab': The larger the grab, the greater the risk of war, but the better off A will be if state B acquiesces."（p. 394）在很宽的条件下，若 A 无法得知 B 的私有信息且自身代价不太大，A 的最优要价会带来正的战争概率。 — 同上
  - 更正：Fearon 原文用的词是 "trade-off"（"whether and how much territory to grab"），没有写 "risk–return trade-off" 这个合成词；这个标签是后来教材的说法。写课可说「风险与收益的取舍」，不要给它加引号当原文。
  - 建议教学措辞：要价越高，对方翻脸的风险越大；理性的出价方会故意接受一点开战风险来换更好的条件。
- [V] 昂贵信号可能反而增加风险："a rational state may choose to run a real risk of (inefficient) war in order to signal that it will fight if not given a good deal in bargaining."（p. 397）空口声明（cheap talk）一般无法可信地传递信息。 — 同上
- [V] Fearon 用 1914 年七月危机举例：德国领导人收到俄国会开战的口头表示，但因知道俄方有虚报动机而不太相信；7 月 18 日 Jagow 致驻伦敦大使 Lichnowsky 的电报写道 "there is certain to be some blustering in St. Petersburg."（p. 397，Fearon 转引）。另举 1904 年日俄战争前日本无法向俄国透露自身实力：透露作战计划会削弱先手优势，"there is a trade-off between revealing information about resolve or capabilities to influence bargaining and reducing the advantages of a first strike"（p. 400）。 — 同上
  - 建议教学措辞：这是 Fearon 对 1914 的一种解读，写成「Fearon 用七月危机说明……」，不要写成史实定论。
- [V] Blainey 的名句经 Fearon 转引："wars usually begin when two nations disagree on their relative strength."（Blainey, The Causes of War, New York: Free Press, 1973, p. 246）Fearon 指出：Blainey 本人把这种分歧归于非理性（"moods which cannot be grounded in fact"），并非理性解释（p. 391–392）。若 A 估计自己胜率 p、B 估计自己胜率 r 而 p + r > 1，这种「双方都乐观」会缩小乃至消除讨价还价区间（p. 391）。 — 同上（原书页码由 Fearon 注 22 给出；研究员未见 Blainey 原书）
  - 建议教学措辞：历史学家 Blainey 说，战争往往开始于两国对彼此实力看法不一；Fearon 接着追问：理性的双方怎么会都以为自己能赢？

## 课 03　让威胁可信：付出代价的信号、绑住自己的手与边缘政策

### Schelling：留有余地给运气的威胁、边缘政策、威慑与强制
- [V] 「The Threat That Leaves Something to Chance」是 Strategy of Conflict 第 8 章（第三部分 "Strategy with a Random Ingredient"，从 p. 187 起）。更正：不是第 9 章——RAND 网站说 1959 年内部稿是后来「第九章」的初稿，与书的目录冲突，以目录为准（第 8 章）。 — Schelling, The Strategy of Conflict, Harvard University Press 1960（研究员读了 1980 年版全文 PDF）, https://stafforini.com/pdfs/schelling-1980-strategy-conflict.pdf ；RAND HDA1631-1 https://www.rand.org/pubs/historical_documents/HDA1631-1.html
- [V] 边缘政策定义："Brinkmanship is thus the deliberate creation of a recognizable risk of war, a risk that one does not completely control."（p. 200 前后）"It is the tactic of deliberately letting the situation get somewhat out of hand"，因为局面失控可能让对方无法承受而被迫让步；用共担的风险来恐吓对手。 — 同上
  - 建议教学措辞：边缘政策不是「我一定会动手」，而是「事情可能会失控，连我也拦不住」——风险是双方共担的，这让威胁变得可信。
- [V] Schelling 指出危机中「无意间开战」的概率会上升；他说，即便我们不自觉地使用这种威胁，也要理解它，因为它可能被用来对付我们（p. 189、p. 203 前后）。 — 同上
- [~] Schelling 1966（Arms and Influence, Yale UP）区分 deterrence（威慑：让对手不要采取行动，主动权在对手，若对方行动才施罚）与 compellence（强制：通过威胁伤害促使对方撤退、默许或合作；要求"the punishment be administered until the other acts rather than if he acts"）。强制通常被认为比威慑更难成功（Schelling；Art & Cronin 2003 的研究发现强制成功率低于威慑）。 — Wikipedia "Compellence"（转引 Nemeth 的论文；研究员未见原书页码）, https://en.wikipedia.org/wiki/Compellence
  - 建议教学措辞：威慑是「你别动，动了我就打」；强制是「你得退，不退我就一直打下去」。让人停下比让人改主意容易。
  - 证据分级建议（「强制比威慑难」）：B（多位学者结论一致，但「成功」的编码分歧大）。

### Fearon：两种昂贵信号与观众成本
- [~] Fearon 1997 区分两种昂贵信号：tying hands（绑住双手：事先公开表态，若事后退缩将承担观众成本——只有在对方真的挑战时才付出代价）与 sinking costs（沉没成本：一开始就付出的代价，如动员花费，它不改变打与让的相对价值）。摘要的结论：平均而言领导人用 tying hands 效果更好，"despite the fact that the ability to do so creates a greater ex ante risk of war than does the use of sunk-cost signals"。 — Fearon, "Signaling Foreign Policy Interests: Tying Hands versus Sinking Costs", Journal of Conflict Resolution 41(1): 68–90, 1997, DOI 10.1177/0022002797041001004（sagepub 拒绝抓取；摘要经检索摘要与 econpapers 书目核对）, https://econpapers.repec.org/RePEc:sae:jocore:v:41:y:1997:i:1:p:68-90
  - 建议教学措辞：一种是先花钱（沉没成本），一种是先把话说死、退缩就丢脸（绑住手）。理论，不评级。
- [~] Fearon 1994：民主国家的领导人退缩时要付出更大的 "audience costs"（国内观众成本），因此更能可信地发出信号；Fearon 1995 也提到，用国内观众成本发信号已经超出单一理性行为体框架，因为它假定领导人是「代理人」、观众是「委托人」（Fearon 1995, p. 396–397，[V]）。 — Fearon, "Domestic Political Audiences and the Escalation of International Disputes", American Political Science Review 88(3): 577–592, 1994（研究员未打开原文；卷期页经 Wikipedia "Audience cost" 和 Fearon 1995 注 21 两处一致）, https://en.wikipedia.org/wiki/Audience_cost
  - 建议教学措辞：公开放话，等于把自己的退路押给国内观众：退缩会被国内选民惩罚，所以对手更相信你是认真的。理论，不评级（实证见课 06）。

### 古巴导弹危机（只用程序性日期）
- [V] 1962 年 10 月 14 日，美国 U-2 侦察机拍到古巴境内的苏联导弹阵地；10 月 16 日上午，Bundy 向肯尼迪出示照片并汇报（危机通常被算作 10 月 16 日至 28 日）。 — Wikipedia "Cuban Missile Crisis", https://en.wikipedia.org/wiki/Cuban_Missile_Crisis
- [V] 10 月 22 日，肯尼迪发表电视讲话，宣布对古巴实施海上「隔离」（quarantine）；用 quarantine 而非 blockade，是为了避免「封锁」在国际法上等同战争行为的含义。 — 同上
  - 建议教学措辞：用词本身就是信号：「隔离」比「封锁」少一步，给双方都留了台阶。（「留台阶」是解读，写成「这一选词常被解读为……」。）
- [V] 10 月 27 日，罗伯特·肯尼迪私下告诉苏联大使多勃雷宁，土耳其的「朱庇特」导弹将在危机结束后不久撤除（"within a short time after this crisis was over"）；这一部分当时没有公开。10 月 28 日，赫鲁晓夫同意拆除古巴导弹的表态通过莫斯科广播播出，肯尼迪接受。朱庇特导弹于 1963 年 4 月撤除。苏方撤走进攻性武器后，美国于 1962 年 11 月 20 日正式结束隔离。这一秘密安排在 1989 年 1 月的莫斯科会议上由 Dobrynin 与 Sorensen 首次正式承认。 — 同上（第二段文本，offset 100000）
  - 建议教学措辞：公开版本是苏联撤导弹、美国承诺不入侵古巴；不公开的部分是美国稍后撤走土耳其的导弹。双方都拿到了可以向国内交代的东西——这正是讨价还价区间里的一个点。
  - 注意：「美国承诺不入侵古巴」研究员在本次抓取的文本中未单独核到，属 [~]；不确定就只写土耳其导弹这一部分。不写任何军事部署细节。

## 课 04　承诺问题：今天的约定，绑不住明天更强的一方

- [V] Fearon 1995 论承诺问题：即便双方对讨价还价区间看法一致，也可能 "for structural reasons they cannot trust each other to uphold the deal"（p. 401）；无政府状态在这里以「非标准」的理由重新出场：当一方或双方有动机背弃本可互利的协议时，它才导致战争。他讨论三种情形（小节标题）："Preemptive war and offensive advantages"、"Preventive war as a commitment problem"、"Commitment, strategic territory, and the problem of appeasement"。他主张预防性战争源于承诺问题，"rather than from differential power growth per se"（p. 381）。在这些论证里双方没有私有信息、动机也不变。 — Fearon, "Rationalist Explanations for War", International Organization 49(3): 379–414, Summer 1995（研究员读了全文 PDF）, https://pages.ucsd.edu/~bslantchev/courses/pdf/fearon-io1995v49n3.pdf （DOI 10.1017/S0020818300033324）
  - 建议教学措辞：问题不在于「对方会变强」本身，而在于变强的一方今天无法可信地承诺「将来不拿新实力来改约」。
- [V] 先发优势：若先打的一方胜率更高，"first-strike advantages narrow the de facto bargaining range"（p. 403）。 — 同上

### Powell 2006
- [V] Powell 2006 把三类承诺问题统一起来：预防性战争、由先手/进攻优势引起的先发制人攻击、以及「谈判的议题本身会改变未来议价实力」的冲突；在每种情形中，"large, rapid shifts in the distribution of power can lead to war." 他认为信息类解释有局限，尤其难以解释旷日持久的战争；并主张 "bargaining indivisibilities should really be seen as commitment problems"。另提出一个机制：比较「长期威慑对现状的攻击」的成本与「一次性消除威胁」的预期成本。 — Powell, "War as a Commitment Problem", International Organization 60(1): 169–203, 2006（IDEAS 摘要页）, https://ideas.repec.org/a/cup/intorg/v60y2006i01p169-203_06.html
  - 建议教学措辞：Powell 认为，几种承诺问题背后是同一件事：实力的分布将要发生又大又快的变化。理论，不评级。

### 预防与先发制人
- [~] 定义（通行用法）：preemptive（先发制人）= 在对方攻击迫在眉睫时抢先动手；preventive（预防性）= 冲突并不迫近，但担心未来实力对比变得不利而现在就打。Walt（Taming American Power, p. 224）："Preventive war is distinct from preemptive strike, which is the first strike when an attack is imminent"（经 Wikipedia 转引）；Levy 2011（"Preventive War: Concept and Propositions", International Interactions 37(1): 87–96）把预防性战争与权力转移相联系。 — Wikipedia "Preventive war", https://en.wikipedia.org/wiki/Preventive_war
  - 建议教学措辞：先发制人是「他马上要打我，我先打」；预防性战争是「他将来会比我强，趁现在打」。
  - 注意：预设中的 Levy 1987（"Declining Power and the Preventive Motivation for War", World Politics 40(1)）研究员未打开，其中的定义原文未核——见 COULD NOT VERIFY。写课时可用上面的通行定义，归给「国际关系学界通常的区分」，不要归给 Levy 1987。
- [~] Reiter 1995 认为先发制人的战争 "almost never happen"；据 Carnegie Council 圆桌纪要转述，他在过去一个世纪里只找到三例：第一次世界大战（1914）、中国介入朝鲜战争（1950）和 1967 年六日战争。预防性战争要常见得多。 — Reiter, "Exploding the Powder Keg Myth: Preemptive Wars Almost Never Happen", International Security 20(2): 5–34, 1995（研究员未见原文；卷期页与三例来自检索摘要中的二手引用）, https://www.carnegiecouncil.org/media/journal/866
  - 更正：预设写「1816–1980?」——研究员没有核到 Reiter 的考察年份范围，只核到「三例」这一二手转述；不要写年份范围。
  - 建议教学措辞：有研究者统计后发现，真正「抢在对方动手前一刻」的先发制人战争极少，常被引用的只有寥寥几例。
  - 证据分级建议：B（结论被广泛引用；但「哪些战争算先发制人」取决于编码）。

### 权力转移与「修昔底德陷阱」
- [~] Organski 的权力转移理论出自其教科书 World Politics（New York: Knopf, 1958）——更正：World Politics 在这里是**书名**，不是同名期刊。核心思想：崛起国赶上主导国时，战争风险最高。研究员未打开原书，只在 Levy 2011 与一般文献中见到此归属。 — 一般文献；https://en.wikipedia.org/wiki/Preventive_war（提及权力转移与预防性战争的联系）
  - 建议教学措辞：「崛起国追上霸主时最危险」，这一想法在国际关系学里叫权力转移理论（Organski, 1958）。
- [V] Allison：在 Destined for War（Houghton Mifflin Harcourt, 2017）及哈佛 Belfer 中心的 "Thucydides's Trap" 案例档案中，列出 16 个「崛起国挑战守成国」的历史案例，其中 12 个以战争告终（Belfer 表格：12 个标为 War，1 个标为冷战/代理/经济战，3 个 No war）。 — Wikipedia "Thucydides Trap"（转引 Allison 2017 与 Belfer 案例档案）, https://en.wikipedia.org/wiki/Thucydides_Trap
- [V] 已发表的批评：Joseph Nye, "The Kindleberger Trap", Belfer Center, 2017-01-09：质疑 12/16 的数字，"it is not clear what constitutes a 'case'"，并认为 Allison 错认了一些案例（如一战）。Lawrence Freedman 在 PRISM（美国国防大学）2017-09-14 的书评：案例来自对战争与权力理解不同的时代，称其为 "an unhelpful construct"。Arthur Waldron, "There is no Thucydides Trap", SupChina, 2017-06-12：认为 Allison 错误描述了若干冲突（如日俄战争）。 — 同上（研究员未打开各批评原文）
  - 建议教学措辞：「16 次里 12 次打起来」很抓人眼球，但批评者指出：什么算一个「案例」、哪方算崛起国，本身就是编码者的判断；样本是挑出来的，不能当成概率。
  - 证据分级建议：C（案例挑选与编码争议大；不是系统抽样）。
  - 中立提醒：这一框架常被用于当前大国关系的评论；写课只讲方法问题（案例怎么选），不做任何当代预测或情景，不涉台海。
- [~] Copeland（The Origins of Major War, Cornell UP, 2000）认为 1914 年德国领导层出于对俄国崛起的恐惧而有预防性战争动机；反方：Vasquez 2014（"Was the First World War a preventive war? Concepts, criteria, and evidence", 收于 Levy & Vasquez 编 The Outbreak of the First World War, Cambridge UP, pp. 199–224）专门检讨「一战是预防性战争」这一判断。研究员未打开两书，Vasquez 的具体结论未核。 — https://en.wikipedia.org/wiki/Preventive_war（Vasquez 2014 书目）
  - 建议教学措辞：有学者（Copeland）认为 1914 年德国担心俄国日益强大，想趁早打；也有学者（如 Vasquez）专门质疑这种看法是否站得住。写成「学者之间有争论」，不要替任何一方下结论。

## 课 05　不可分的赌注：只能有一个的时候

- [V] Fearon 1995 论议题不可分：在原则上它能为战争提供理性解释（若议题只有有限几种解决办法，可能没有一种落在双方都比打仗更好的区间里）；但他认为经验上不太可信：(1) 大多数议题复杂、多维；(2) 可以付钱/给物（side-payments）或与别的议题挂钩（linkages），使议题「完全可分」；(3) 若只有两种解法，可以 "random allocation or alternation"（抽签或轮流）。例子：美国从法国买路易斯安那、从俄国买阿拉斯加，1898 年麦金莱曾探索从西班牙买古巴以避免战争（p. 389）。 — Fearon, "Rationalist Explanations for War", International Organization 49(3): 379–414, Summer 1995（研究员读了全文 PDF）, https://pages.ucsd.edu/~bslantchev/courses/pdf/fearon-io1995v49n3.pdf （DOI 10.1017/S0020818300033324）
  - 建议教学措辞：Fearon 认为真正「切不开」的东西很少——可以加钱、挂钩别的议题，或者轮流、抽签。
- [V] 他承认实践中困难：普法战争的直接起因是西班牙王位由哪位亲王继承，"It doubtless occurred to no one to propose that the two candidates alternate year by year"；轮流当国王会违反太多惯例，在国内行不通（p. 389）。民族主义兴起后，领导人不能像 17、18 世纪君主那样买卖、分割领土。结论：真正的问题是什么阻止了领导人造出中间方案，答案多半是 "other mechanisms (often domestic political) rather than the nature of the issues themselves"（p. 390）。 — 同上
  - 建议教学措辞：Fearon 的看法是：「不可分」通常不是东西本身切不开，而是国内政治、规范让人不肯切。

### 领土与圣地：「不可分」从哪里来
- [~] Toft：民族暴力的可能性很大程度上取决于主要对手如何看待领土；当 (1) 少数民族要求对其所居领土拥有主权，且 (2) 国家把这块领土视为不可分时，谈判解决的努力会失败。研究员核到的是她 2001 年哈佛 WCFIA 工作论文 "Indivisible Territory and Ethnic War" 的摘要（经检索摘要；WCFIA 页面拒绝抓取），该论点在 The Geography of Ethnic Violence: Identity, Interests, and the Indivisibility of Territory（Princeton UP, 2003）中展开——书的具体内容研究员未打开。 — https://www.wcfia.harvard.edu/publications/indivisible-territory-and-ethnic-war
  - 建议教学措辞：Toft 认为，当一个少数民族把自己居住的土地当作家园、要求主权，而国家又认为这块地一寸都不能让时，最难谈出妥协。
  - 证据分级建议：B（论点被广泛引用；书中有统计与案例，但研究员未核其数据与重复情况）。
- [~] Hassner, "To Halve and to Hold: Conflicts over Sacred Space and the Problem of Indivisibility", Security Studies 12(4)（起始页 133，2003）——研究员只核到书目信息，未读摘要。其核心论点（圣地因宗教意义被当作不可分割，使妥协格外困难）出自一般文献，未在原文核对。 — 检索结果中的书目引用
  - 建议教学措辞：只可写「有研究专门讨论圣地为什么被当作不可分」，不要转述 Hassner 的具体论点或案例。
- [V] Goddard 2006：领土是否显得不可分，取决于 "how actors legitimate their claims to territory during negotiations"；各方为争取议价优势选择正当化策略，有的策略在联盟之间搭桥、让双方能承认彼此的主张，有的则把自己锁死在无法接受对方要求的立场上——后者「建构」出不可分的领土。她以阿尔斯特（Ulster）为案例，认为其不可分 "not inevitable"，而是关于爱尔兰自治权的正当性斗争的产物；文章提及耶路撒冷、爱尔兰、科索沃、克什米尔等不可分领土之争。 — Goddard, "Uncommon Ground: Indivisible Territory and the Politics of Legitimacy", International Organization 60(1): 35–68, 2006, https://www.cambridge.org/core/product/B3C046CB74EFE70F130B12A95D4E2B5A
  - 建议教学措辞：Goddard 认为，「这块地不能分」往往是在谈判过程中被说出来、说死的：双方为了争取支持而给出的理由，最后把自己的退路堵上了。
  - 中立提醒：只用阿尔斯特这一历史案例举例，不要用耶路撒冷、克什米尔等当前争议做具体论断。
- [V] 用时间切分「切不开」的东西：雉鸡岛（Pheasant Island / Île des Faisans / Isla de los Faisanes）位于法西边界的 Bidasoa 河中，是法国与西班牙共同主权的共管地（condominium）；法国管理 8 月 1 日至 1 月 31 日，西班牙管理 2 月 1 日至 7 月 31 日，实际由 Hendaye（法）与 Irun（西）的市长轮流管理。共管安排可追溯到 1659 年《比利牛斯条约》（该条约在岛上谈成）；1856 年《巴约讷条约》规定该岛「在两国王室之间不分割」，现行管理依据 1901 年协议（1902 年生效）。 — Wikipedia "Pheasant Island", https://en.wikipedia.org/wiki/Pheasant_Island
  - 更正：预设「自 1659 年起每六个月轮换」需要收窄——共管的源头是 1659 年，但每半年轮换的具体管理安排的现行法律依据是 1856 年条约与 1901 年协议；研究员未核到「从 1659 年就开始半年轮换」。建议写「几百年来两国共管，如今每半年轮换一次」。
  - 「条约在岛上谈成」出自一般知识，属 [~]；不确定就删掉这半句。

## 课 06　谁来拍板：打仗的决定者，常常不是付账的人

### 民主和平：数据规律与因果解释要分开
- [V] Levy 1988 原句："This absence of war between democracies comes as close as anything we have to an empirical law in international relations."（重印本 p. 88）同段：民主国家按比例卷入的战争与非民主国家一样多（"The evidence is conclusive that democratic states have been involved, proportionately, in as many wars as non-democratic states"）；但 "liberal or democratic states do not fight each other"，此观察由 Babst 1972 首先强调；过去两个世纪民主国家之间的战争「从零到不足一手之数」，取决于如何定义民主。 — Levy, "Domestic Politics and War", Journal of Interdisciplinary History 18(4): 653–673, Spring 1988；研究员读的是其重印本（Rotberg & Rabb 编 The Origin and Prevention of Major Wars, Cambridge UP 1989，页码为重印本页码）, https://pestuge.iliauni.edu.ge/wp-content/uploads/2017/12/Jack-S.-Levy-Domestic-Politics-and-War.pdf
  - 更正：预设措辞 "as close as anything we have to an empirical law" 正确，完整主语是 "This absence of war between democracies comes …"；期刊与卷期（JIH 18(4), 1988）正确。
  - 建议教学措辞：1988 年 Levy 写道，民主国家之间几乎不打仗，这是国际关系里「最接近经验定律」的发现；但他同时说，民主国家打的仗总数并不比别的国家少。
- [~] 二元（dyadic）与一元（monadic）之分：多数研究支持的是二元命题「民主国家之间不打仗」；很少有研究支持一元命题「民主国家整体更和平」（Müller & Wolff 2004：民主国家平均也许只是略微不那么好战）。Mansfield & Snyder（2002、2005）：正在向民主转型的国家尤其容易卷入战争。Gowa（1999）：1939 年以前民主和平的证据不显著。 — Wikipedia "Democratic peace theory", https://en.wikipedia.org/wiki/Democratic_peace_theory
- [~] 批评：Rosato 2003 认为民主和平理论提出的各种因果机制（规范、制度）在逻辑和证据上都站不住，"makes several false assumptions"（Wikipedia 转述）。Gartzke 2007 认为起作用的是经济发展、自由市场和相近的利益，而非民主本身（"capitalist peace"）——研究员**未**核到 Gartzke 原文。Russett 1993（Grasping the Democratic Peace, Princeton UP）认为民主文化影响领导人解决冲突的方式（Wikipedia 转述）。 — Rosato, "The Flawed Logic of Democratic Peace Theory", American Political Science Review 97(4), 2003（页码 585–602 未核）；Gartzke, "The Capitalist Peace", American Journal of Political Science 51(1): 166–191, 2007（卷期页未核）；https://en.wikipedia.org/wiki/Democratic_peace_theory
  - 建议教学措辞：「民主国家之间很少打仗」这一相关性很稳；「为什么」仍有争论——是民主制度、民主规范，还是富裕、贸易和利益相近在起作用？
  - 证据分级建议：二元相关性 A（多数据集、多团队一致，Levy 称其接近经验定律）；「是民主本身导致和平」的因果解释 C（Rosato、Gartzke、Gowa 等提出强替代解释）；一元命题「民主国家更和平」C。

### 转移视线（scapegoat / diversionary）
- [V] Levy 1988 综述「替罪羊/转移视线理论」：大量只做相关分析的定量研究 "have generally agreed that there exists no relationship" between 国内冲突与对外冲突；控制政体等变量的一些研究发现正向但微弱的关系；比较历史研究与个案研究则发现更强的关系（重印本 p. 93–94）。他指出 Coser 的内群体/外群体假说有一个常被忽略的限定：只有当外部威胁被认为威胁整个群体时才会增进团结，否则会导致内部分裂。 — Levy, "Domestic Politics and War", Journal of Interdisciplinary History 18(4): 653–673, Spring 1988；研究员读的是其重印本（Rotberg & Rabb 编 The Origin and Prevention of Major Wars, Cambridge UP 1989，页码为重印本页码）, https://pestuge.iliauni.edu.ge/wp-content/uploads/2017/12/Jack-S.-Levy-Domestic-Politics-and-War.pdf
  - 建议教学措辞：「领导人在国内有麻烦，就去国外挑事转移视线」——这个说法流传很广，但大样本统计长期找不到稳定的关系，个案研究里倒常能看到。
  - 证据分级建议：C（定量与个案结论不一致；预设所说的 Levy 1989 综述与元分析研究员未核）。

### 观众成本的证据（分级见各条）
- [V] Tomz 2007：用嵌入民意调查的实验（survey experiments）检验观众成本；发现观众成本在很多条件下都存在，随威胁升级的程度而增大，遍及整个公众，在政治活跃的公民中最强；初步证据显示其原因是公民在乎国家或领导人的国际声誉。 — Tomz, "Domestic Audience Costs in International Relations: An Experimental Approach", International Organization 61(4): 821–840, 2007（IDEAS 摘要页）, https://ideas.repec.org/a/cup/intorg/v61y2007i04p821-840_07.html
  - 样本量未核到（预设没有给出；不要写人数）。
  - 建议教学措辞：在美国的调查实验里，听到「总统先放话、后退缩」的受访者，对总统的评价明显低于听到「从未放话」的受访者。
  - 证据分级建议：B（「美国公众在假想情境里会惩罚食言」已被多次调查实验重复，如 Kertzer & Brutger 2016、Levendusky & Horowitz 2012 在此基础上细化；但假想情境能否外推到真实危机有争议）。
- [~] Snyder & Borghard 2011：认为 "there is no evidence of audience costs in any post-1945 crises"（Wikipedia 转述其结论）；领导人很少发出毫不含糊的威胁，公众更在意政策实质与国家荣誉，而不是言行一致——题目即「一便士，而非一英镑」。 — Snyder & Borghard, "The Cost of Empty Threats: A Penny, Not a Pound", American Political Science Review 105(3): 437–456, 2011；https://en.wikipedia.org/wiki/Audience_cost
  - 建议教学措辞：有学者翻查 1945 年后的真实危机，几乎找不到领导人因「放话后退缩」而受罚的案例。
- [~] Trachtenberg 2012（Security Studies 21(1): 3–42）分析十来个大国危机，没有发现观众成本的证据。Levendusky & Horowitz 2012（Journal of Politics 74(2): 323–338）：领导人若给出退缩理由（如出现新情报），观众成本会减少。Downes & Sechser 2012（IO 66(3): 457–489）：未发现政体类型与威胁是否奏效有关。 — 同上（Wikipedia 综述）
- [~] Weeks 2008：某些威权政体（如有精英能约束领导人的政体）也有与民主国家相近的观众成本。 — Weeks, "Autocratic Audience Costs: Regime Type and Signaling Resolve", International Organization 62(1): 35–64, 2008；https://en.wikipedia.org/wiki/Audience_cost
  - 建议教学措辞：「有人会追责」并不只存在于民主国家。
  - 证据分级建议（观众成本整体）：实验室/调查中的存在 B；真实危机中观众成本是否左右结局 C（历史案例研究与观察数据结果不一）。

## 课 07　算错：过度自信、误读与赌一把的心态

### Jervis 1976
- [V] Jervis, Perception and Misperception in International Politics（Princeton UP, 1976；2017 年新版附作者长序，544 页）。出版社介绍：研究决策者的知觉过程，包括 "how decision makers learn from history"，以及常见误判，如 "overestimating one's influence"；把认知心理学用于政治决策，并用 19、20 世纪欧洲史检验。《纽约时报》称其为 "the seminal statement of principles underlying political psychology"。 — Princeton University Press 书页, https://press.princeton.edu/books/paperback/9780691175850/perception-and-misperception-in-international-politics
  - 建议教学措辞：Jervis 把心理学带进国际关系：领导人会从历史里学到错误的教训，也常高估自己对局势的影响力。
- [V] Fearon 1995 注 51 引用 Jervis 1976 pp. 62–67 作为「安全困境/螺旋模型」论证的代表：互不信任来自无法观察对方的动机。 — Fearon 1995（见课 00 来源）
- [~] 通常归于 Jervis 1976 的其他核心论点（研究员**未**在原文核对）：「螺旋模型」与「威慑模型」的对比（对手若只是缺乏安全感，强硬会引发恶性循环；若对手确有扩张意图，示弱会招致进犯）；决策者倾向于把新信息同化进既有信念（认知一致性）；倾向于把对方看得比实际更统一、更有计划、更敌对。 — 一般文献
  - 建议教学措辞：可以讲「螺旋」与「威慑」两种相反的危险作为一般概念，归给「国际关系学界」，不要给 Jervis 加引号或页码。

### 过度自信
- [~] Johnson 2004（Overconfidence and War: The Havoc and Glory of Positive Illusions, Harvard UP）：「积极错觉」（positive illusions，即高估自身美德、对事件的控制力与前景）推动战争；这种倾向可能因提高战斗表现或虚张声势的能力而被自然选择保留；书中考察四个转折点：两个打成了战争（一战、越战），两个没有（慕尼黑危机、古巴导弹危机）。他对「战争之谜」（理性国家本应对实力差距看法一致而不打）的回答是：领导人对自身的高估压过了这种一致。 — 检索摘要汇总自 Stanford FSI 书页 https://fsi.stanford.edu/node/24194 与 Oxford Politics 页面 https://www.politics.ox.ac.uk/news/overconfidence-and-war
  - 建议教学措辞：Johnson 认为，人普遍略高估自己，这在进化上也许有好处，但放到战争决策里，可能让双方都以为自己会赢——正好填上 Fearon 模型里「双方怎么会都乐观」的缺口。
  - 证据分级建议：C（案例研究 + 进化论推测；四个案例是挑选的）。
- [~] Johnson, McDermott, Barrett, Cowden, Wrangham, McIntyre & Rosen 2006，"Overconfidence in wargames: experimental evidence on expectations, aggression, gender and testosterone", Proceedings of the Royal Society B 273: 2513–2520。电脑模拟战争游戏实验：参与者普遍高估自己的成功机会；越过度自信的人越可能发动攻击；过度自信与攻击在男性中更明显；睾酮与成功预期有关，但作者无法把睾酮的作用与其他性别相关因素分开。 — 检索摘要（PMC 页面拒绝抓取）
  - 更正：作者名单还包括 Matthew H. McIntyre；预设中的样本量研究员未核到，不要写人数。
  - 建议教学措辞：在一个实验室战争游戏里，越自信的玩家越爱先动手；这是实验室证据，不等于国家领导人在真实危机里也如此。
  - 证据分级建议：C（单一实验、学生样本、实验室情境；研究员未见独立重复）。

### 其余（研究员未在本轮核到原文，见 COULD NOT VERIFY）
- Kahneman & Renshon 2007 "Why Hawks Win"（Foreign Policy）、Levy 1997 前景理论（ISQ 41(1)）、1914 年「短期战争幻想」——均未核，禁止写入。

## COULD NOT VERIFY

以下预设项研究员**没有核到**（或只核到书目），**一律禁止写入课文**：

**课 00**
- COW 国家间战争的总场数（如「1816–2007 年 95 场」）——未在 COW 页面或原书看到数字；MID 的确切总数（只有 Wikipedia「超过 2,400」，见课 00 [~] 条）；因此「MID 中升级为战争的百分比」不得给数字。
- Clausewitz 名句的 Howard & Paret 译本原文措辞与页码（p. 87 之类）。
- 两伊战争、朝鲜战争的任何伤亡数字（未核到带数据集口径的来源）。
- UCDP 对「battle-related deaths」的完整原文定义（codebook 中未找到；见 [~] 条）。

**课 01**
- Powell 2002, "Bargaining theory and international conflict", Annual Review of Political Science 5: 1–30——未核。
- Powell 1999 In the Shadow of Power 书中的具体论点——只核到 Fearon 引用其 1993 年同名油印稿。

**课 02**
- Fey & Ramsay 2007 AJPS "Mutual Optimism and War" 与 Slantchev & Tarar 2011 AJPS "Mutual Optimism as a Rationalist Explanation of War"——两文的卷期、论点均未核。
- Blainey 原书中 "mutual optimism" 的原话与页码（只经 Fearon 转引核到 p. 246 的那句和 "moods which cannot be grounded in fact"）。
- 「risk–return trade-off」作为 Fearon 原文术语——Fearon 只写 "trade-off"（见课 02 更正）。

**课 03**
- Schelling 1966 Arms and Influence 中 deterrence / compellence 的原书措辞与页码（只有 Wikipedia 转引）。
- Schelling 1960 中 "most conflict situations…" 以外的其他原文引句。
- 古巴导弹危机中「美国承诺不入侵古巴」——本轮抓取文本未单独核到。

**课 04**
- Levy 1987, "Declining Power and the Preventive Motivation for War", World Politics 40(1)——原文与其中的定义未核。
- Reiter 1995 的考察年份范围（预设「1816–1980」）与编码规则——未核；只核到「三例」的二手转述。
- Copeland 2000 的具体论证与页码；Vasquez 2014 的结论。
- Organski 1958 书中原话。

**课 05**
- Hassner 2003 的论点与案例（只核到书目：Security Studies 12(4)，起始页 133）。
- Toft 2003 书中的统计结果与案例（只核到 2001 年工作论文摘要的论点）。
- 雉鸡岛「自 1659 年起每半年轮换」（现行轮换依据为 1856 条约与 1901 协议，见更正）。

**课 06**
- Russett 1993 / Oneal & Russett 的具体数据与结论（只有 Wikipedia 一句转述）。
- Gartzke 2007 的卷期页（51(1): 166–191）与核心变量的原文表述。
- Rosato 2003 的页码。
- Goemans 2000 War and Punishment（「赌一把求翻身」gamble for resurrection、哪类政体）——未核。
- Blattman 2022 Why We Fight 的「五个原因」原名（unchecked interests, intangible incentives, uncertainty, commitment problems, misperceptions）——未核。
- 「转移视线」理论的元分析或 Levy 1989 综述——未核（只核到 Levy 1988 的综述段落）。
- Tomz 2007 样本量；Weeks 2008 副标题。

**课 07**
- Kahneman & Renshon 2007, "Why Hawks Win", Foreign Policy（Jan/Feb 2007）——未核。
- Levy 1997, "Prospect Theory, Rational Choice, and International Relations", International Studies Quarterly 41(1)——未核。
- 1914 年「短期战争幻想」（short-war illusion）及其是否普遍的学术讨论——未核。
- Jervis 1976 的螺旋/威慑模型、认知一致性等具体论点的原文与页码（见 [~] 条）。
- Johnson et al. 2006 的样本量。
