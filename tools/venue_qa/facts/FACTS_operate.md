# FACTS_operate — 《场馆的逻辑》课 06–10（房间声音、疏散、排队、黑灯夜、换场）

日期：2026-12-30。写课人只可使用本文件内容。[V] = 打开过原页并看到该说法；[~] = 只见摘要、二手，或来源互相不一致（写明哪里不一致）。

## 课 06　一间大房间为什么天生难听：混响、空座位和墙

（扩声系统不在本课：归《演唱会的逻辑》。）

- [~] ★ 赛宾（Wallace Clement Sabine，哈佛）1895 年起被请去治福格讲堂（Fogg lecture room）的混响，从桑德斯剧场（Sanders Theatre）借来坐垫一批批往里搬、逐次测声音持续多久；后来得出混响时间 T 与房间体积 V 成正比、与总吸声量 A 成反比，并参与设计 1900 年落成的波士顿音乐厅。 — 搜索摘要：APS News, https://www.aps.org/apsnews/2011/01/death-wallace-sabine-pioneer-acoustics ；Linda Hall Library, https://www.lindahall.org/about/news/scientist-of-the-day/wallace-clement-sabine/
  - 建议教学措辞：他用坐垫当砝码，称出了一间房间「吃掉」声音的本事。
  - 它没有说明什么：公式假设声音在房间里分布均匀；场馆很大、吸声集中在观众席时，只能当估算。
- [~] ★ 公式的公制写法 T = 0.161 V/A（V 立方米，A 平方米等效吸声面积，T 为声音衰减 60 分贝所需秒数）。系数是教科书常数，本次搜索没有哪一页把 0.161 印出来；可作为模型公式使用，不要给它挂具体来源。
- [V] ★ 阿德尔曼-拉森等人（Adelman-Larsen, Thompson & Gade, JASA 2010）测了丹麦 20 个摇滚场地，再请职业乐手和音响师打分：评价最好的几个，混响约 0.6–1.2 秒，且各频段大致一样长；评价最差的，63 Hz 和 125 Hz 低频混响明显更长。 — https://backend.orbit.dtu.dk/ws/files/4463173/Thompson.pdf
  - 注意：摘要写的体积范围是 1000–6000 m³，结论段写 1000–7000 m³。建议只写「几千立方米的小场地」。
  - 它没有说明什么：这是小场馆的结论，样本 20 个；论文没有研究体育馆。
- [V] 同一篇给出回归线：建议混响 T30 ≈ 0.55 秒 + 1.04×10⁻⁴ × V（V 为立方米；来自评分最好的 10 个场地）。 — 同上
  - 警告：**不要把这条线外推到体育馆**。代入 40 万 m³ 会得到约 42 秒，荒谬；论文自己也提示更大体积可能改为随对数增长。
- [V] ★ 同一篇：站立观众对中高频声音的吸收是低频的五到六倍；低频几乎不吸。所以空场测得「各频段一样长」的房间，坐满以后低频反而显得过长。 — 同上
  - 建议教学措辞：人是很好的吸音材料，但只吃高音，不吃低音。
- [~] ★ 体育馆级别的设计目标：芬兰坦佩雷 Nokia Arena（论文题目称 1.5 万人多功能馆，按 15 万 m³ 取值）按阿德尔曼-拉森对大馆的建议，把目标定为中频 2 秒、125 Hz 2.2 秒；论文称完工实测「非常接近」目标。 — Laukkanen 等，Institute of Acoustics 2023（正文需登录，只见搜索摘要）, https://pub.ioa.org.uk/conference-proceeding/11th-international-conference-on-auditorium-acoustics-greece-28-30-sep-2023-vol-45-pt2/p-laukkenen-j-riionheimo-j-patynen-h-pentinnen-room-acoustic-design-of-a-15000-capacity-multi-purpose-arena
- [~] ★ 体育馆的体积量级：同一篇引 The O2 London 约 40 万 m³（2 万人）、汉堡的 O2 场馆约 50 万 m³（1.6 万人）。 — 同上（摘要）
  - 可用于模型：V = 400,000 m³、目标 T = 2 秒 → 需要 A ≈ 0.161×400000/2 ≈ 32,000 m² 等效吸声面积（自行计算，写「按公式估算」）。
- [~] 大馆的推荐值本身是作者的「最佳估计」，不是实验定论。 — 搜索摘要：Adelman-Larsen, IOA 2015（原 PDF 已 404）
- [V] 伦敦皇家阿尔伯特音乐厅（Royal Albert Hall）：穹顶造成著名的回声；1969 年初在穹顶下挂上玻璃纤维扩散体（俗称「蘑菇」，直径约 12 英尺 ≈ 3.7 米），上面铺约 2,000 平方英尺（≈186 m²）玻璃棉，回声「几乎完全」消除，混响也降到可接受。 — Nature 223, 556 (1969-08-09), https://nature.com/articles/223556a0.pdf
- [V] 当年共装 135 个；2001 年声学测试后拆掉 50 个，余下 85 个重新排布。 — Designing Buildings, https://www.designingbuildings.co.uk/wiki/Royal_Albert_Hall
- [~] 混响时间从约 3.5 秒降到 3 秒以下。 — 搜索摘要：Metkemeijer, IOA 1997（原 PDF 已 404）。摘要里另有「部分位置 11 秒」的说法，出处不清，不要用。
- [V] 人群噪声纪录：吉尼斯「体育场最响人群吼声」为 142.2 dBA，堪萨斯城酋长队球迷，箭头球场（Arrowhead Stadium），2014-09-29。 — https://www.guinnessworldrecords.com/world-records/loudest-crowd-roar-at-a-sports-stadium
  - 它没有说明什么：这是露天球场某一测点的峰值，不是全场平均，也不说明「建筑让它更响」。前纪录 137.6 dB（西雅图海鹰队主场）为 [~]，同一批新闻摘要。
- [~] 洛杉矶 Forum（现 Kia Forum）由麦迪逊广场花园公司买下后翻新，2014 年重开，以演唱会为主。造价说法不一：Time Out 写 1 亿美元，维基百科信息栏写 7,650 万美元。 — https://www.timeout.com/los-angeles/music/kia-forum ；https://www.wikipedia.com/wiki/Kia_Forum
  - 建议教学措辞：「约 1 亿美元（另有 7650 万的说法）」。没有查到具体吸声做法，不要写。
- [V] 休斯敦 Compaq Center（1.6 万人的篮球/冰球馆）改成湖木教会（Lakewood Church）礼堂前：250 Hz 以下平均混响超过 5 秒，150 Hz 以下部分位置超过 10 秒；改造时把座位下原有的混凝土回风口做成调谐的低频吸声体，使用方称低频混响「从 11 秒降到 3 秒」。 — Russ Berger, Acoustics Today 2011 冬季号, https://acousticstoday.org/issues/2011AT/Jan2011/files/basic-html/page29.html 与 page31.html
  - 建议教学措辞：同一座馆，球赛时没人抱怨，改成要听清说话的地方才成了大问题。
  - 它没有说明什么：11→3 秒是使用方负责人的原话，指低频，不是全频段；作者是该项目的声学设计方；没有给出体积。

### 最适合扛这一课的真实例子（课 06）
**主例：赛宾的福格讲堂（哈佛，1895–1898）**：体积、改造前后都有实测数，可直接进计算器。它不是体育馆，正好先用小房间学会公式，再放大到 The O2。
- [V] 体积：现代三维模型 2,632 m³，比赛宾自己的估计小约 4%。 — Katz & Wetherill, Acoustics Today 2007-07, https://acousticstoday.org/issues/2007AT/Jul2007/files/basic-html/page16.html
- [V] 赛宾实测（512 Hz）：空房 5.61 秒；座位全部铺上坐垫 2.03 秒；全屋共放 1,500 个坐垫 1.14 秒。 — 同刊 page17.html
- [V] 实际留下的改造（1898，墙上装毛毡）确有改善，但没有降到坐垫实验那么低；论文判断改造后仍有一片座位听不清。 — 同上
- 计算器输入（自行推算，A = 0.161 V/T，V = 2632）：空房 A ≈ 76 m²；座位全铺 ≈ 209 m²；1,500 个坐垫 ≈ 372 m²。
- **大馆对照（体育馆级别）：** Compaq Center 低频 11 → 3 秒 [V]；The O2 约 40 万 m³ [~]。两者没有同时具备体积和前后混响，不能单独扛计算。

## 课 07　坐得下，还要出得去：容量其实由门和楼梯决定

- [V] ★ 最终容量取四个数里最小的一个：入场容量（一小时内能过闸机的人数）、容纳容量、出场容量、紧急疏散容量。 — 英国《体育场地安全指南》（Guide to Safety at Sports Grounds，俗称 Green Guide）第 5 版 2008，§2.3, https://www.jesip.org.uk/uploads/media/incident_reports_and_inquiries/Guide%20to%20Safety%20at%20Sports%20Grounds.pdf
  - 现行第 6 版（2018）的官方算例沿用同样的取最小值步骤 [V]：SGSA Worked Example A, https://sgsa.org.uk/wp-content/uploads/2024/02/Worked-Example-A-Football-and-Rugby.pdf
- [V] ★ 流量：阶梯面每米宽每分钟 66 人；平地 82 人（来自欧洲标准：1.2 米宽，一分钟过 79 人 / 100 人）。 — 第 5 版 §10.6。66 在第 6 版算例中原样使用 [V]；82 在第 6 版仍有效为 [~]（SGSA 网站摘要）。
  - 更早的 1997 版用 73 / 109。引用时要带版本。
- [V] ★ **更正（预设把两件事合成一件）**：「8 分钟」是**正常散场**（egress）的上限，指所有人离开看台、进入通畅的出口系统所需时间，**不含**走完整条出口路线。**紧急疏散**时间另算，按火灾风险在 2.5–8 分钟之间；高火险看台不得超过 2.5 分钟。 — 第 5 版 §10.7、§10.9
- [V] 8 分钟的理由：研究与经验认为，这段时间内观众不太容易烦躁、受挫或紧张。 — §10.7
- [V] ★ 闸机：计算时每个入口每小时最多按 660 人算；实测更慢就用实测值，实测更快仍按 660。 — §7.6；第 6 版算例沿用。
- [V] ★ P 系数（physical，场地状况）和 S 系数（safety management，管理水平）都在 0.0–1.0 之间；站席密度 = 较小的那个系数 × 每 10 m² 47 人。例：P 0.6、S 0.9 → 28.2 人/10 m²。 — §2.4、§2.9
  - 建议教学措辞：同一块看台，管得差，准许进来的人就少。
- [V] 官方算例（第 6 版，示意球场西看台，非真实球场）：可用座位 1,848；入场 660×6 = 3,960；出场 5,702；紧急 3,960；最终 1,848。出场算式：4 个 1.5 米宽的通道 × 8 分钟 × 66 = 3,168。 — SGSA Worked Example A

**北美与中国的写法**
- [V] 美国 IBC/IFC 2021（见西雅图 2021 消防规范表 1030.6.2）：有烟气控制的看台（smoke-protected assembly seating），每座所需通道宽度随总座位数递减。带扶手的阶梯通道：≤5,000 座 0.200 英寸/座，20,000 座 0.076，≥25,000 座 0.060；平通道：0.150 / 0.056 / 0.044。 — https://seattle.gov/documents/Departments/SDCI/Codes/SeattleFireCode/2021SFCChapter10.pdf
- [V] 露天看台：阶梯通道 0.08 英寸/座，平通道 0.06 英寸/座。 — 同上 §1030.6.3
  - 例（自行计算）：2 万座带烟控的馆，阶梯通道合计 20000×0.076 = 1,520 英寸 ≈ 38.6 米。用减宽指标须另做 NFPA 101 生命安全评估 [V，同上]。NFPA 101 原文未核对。
- [V] ★ 中国 GB 50016-2014 表 5.5.20-2（体育馆，每 100 人最小疏散净宽，米）：3000–5000 座，平地 0.43、阶梯与楼梯 0.50；5001–10000 座，0.37 / 0.43；10001–20000 座，0.32 / 0.37。 — https://ylaqjdb.dicp.ac.cn/__local/B/50/27/DE69BE1DA05C0B3C39F030E7790_97E042CF_629214.pdf
- [V] ★ 条文说明：这三档按观众离开观众厅的时间 **3 分钟、3.5 分钟、4 分钟**定出；算式 B = 0.55×100 /（分钟数 × 每股每分钟人数），平地每股 43 人/分、阶梯 37 人/分，每股宽 0.55 米。 — https://sbc.shu.edu.cn/JZSJFHGF.pdf
  - 预设「3–4 分钟」正确。它是**离开观众厅**的时间，不是走到街上的时间。
  - 口径差：英国的 66 和 82 是「每米宽」，中国的 37 和 43 是「每股 0.55 米」。换算：37/0.55 ≈ 67，43/0.55 ≈ 78 人/米·分，两国几乎一样（自行计算，很适合课文）。
- [V] JGJ 31-2003《体育建筑设计规范》表 4.3.8：室外看台 60,001 座以上，平地 0.16、阶梯 0.19 米/百人；体育馆每个安全出口平均疏散 400–700 人，体育场 1,000–2,000 人。 — https://www.csdp.edu.cn/upload/attachment/201610/18/112051/%E4%BD%93%E8%82%B2%E5%BB%BA%E7%AD%91%E8%AE%BE%E8%AE%A1%E8%A7%84%E8%8C%83_JGJ31-2003.pdf
  - 时效：这是 2003 年版，是否已有新版未核对；写「2003 年版规范」。

**官方调查（只写结论，语气平实）**
- [V] ★ 希尔斯堡（Hillsborough，谢菲尔德，1989-04-15）。泰勒中期报告（1989）：莱平斯巷一侧 10,100 名站席观众只有 7 个闸机（A–G）可走，平均每个近 1,450 人；当年指南称每机每小时不大可能超过 750 人，按此也要近两小时；球场另一侧 29,800 人有 60 个闸机，平均不到 500 人。 — §187–188, https://humanfactors101.com/wp-content/uploads/2025/07/Hillsborough-Taylor-Interim-Report-1989.pdf
- [V] 同一报告：1981 年中央围栏区容量定为 2,200；1985 年再分隔后，有人把它拆成 3 号栏 1,200、4 号栏 1,000，报告认为「过高」；健康与安全执行局的计算是：即使护栏符合指南，也只有 1,015 和 1,036，而护栏并不符合。改建后安全证书没有相应修订。 — §136–138、146
- [V] 独立警察行为办公室（IOPC）：1979 年安全证书给西看台 7,200 人；古德林审讯（Goldring Inquests）的工程专家按当年指南严格计算，不应超过 4,518，可能低至 3,089。 — https://www.policeconduct.gov.uk/node/10835
- [~] 遇难人数为 97 人（IOPC 2025-12 最终报告的报道摘要）。泰勒报告写于 1989 年，写的是 95 [V]；引用报告时不要改它的数字。
- [~] 2016 年审讯陪审团认定 96 名遇难者属非法致死（unlawfully killed），并认定球迷行为没有造成或促成事故。 — 摘要：Irish Times, https://www.irishtimes.com/news/world/uk/hillsborough-inquest-the-jury-s-main-findings-1.2625466
  - 建议教学措辞：总票数没有超，局部却超了；证书上的数字过时了，没有人重新算。不要写成「球迷太多」。
- [V] 艾布罗克斯（Ibrox，格拉斯哥，1971）66 名观众遇难；其后的报告建议对球场做认证和检查，带来 1973 年第一版 Green Guide 和 1975 年《体育场地安全法》。 — IOPC, https://www.policeconduct.gov.uk/node/10841
- [V] 布拉德福德（Bradford，1985）：调查认为起火很可能是火柴、香烟或烟丝意外落到看台下堆积的垃圾上；若当时遵守了 Green Guide，悲剧不会发生。 — 英国议会 1985-07-24 陈述, https://api.parliament.uk/historic-hansard/commons/1985/jul/24/sports-grounds-safety-and-control 。遇难 56 人为 [~]。
- [V] 上海外滩（2014-12-31，23 时 35 分）：陈毅广场通往观景平台的阶梯处拥挤踩踏，36 人死亡、49 人受伤。官方报告估算风景区人流 20–21 时约 12 万、22–23 时约 24 万、23 时至事发约 31 万；陈毅广场公共活动面积约 2,877 m²；认定未及时研判预警、应对不当。 — 调查报告全文转载, https://www.rmzxw.com.cn/c/2015-01-21/435259.shtml
  - 注意：31 万是**整个风景区**的估算流量，不能除以 2,877 m² 去算密度。

**密度与「越急越慢」**
- [V] 密度：基思·斯蒂尔（G. Keith Still）网站称，5 人/m² 应是站立观看区的上限；活动通常按 2 人/m² 评估；移动排队按 4 人/m²。 — https://gkstill.com/Support/crowd-density/CrowdDensity-1.html
- [V] ★ 「越急越慢」（faster is slower）有受控实验支持：同一批学生过一扇门，不许推挤（5 次）平均每人 0.32±0.05 秒，允许中等推挤（7 次）0.38±0.04 秒。 — Garcimartín 等 2014, https://en.unav.edu/documents/15083165/15065268/experimental-evidence-of-the-faster-is-slower-effect.pdf
  - 它没有说明什么：两个均值的误差范围有重叠，论文主要靠「卡住时间的分布」来论证；实验只有窄门、学生、中等推挤。不要写成「任何出口都是越急越慢」。

### 最适合扛这一课的真实例子（课 07）
**主例：奥德萨球场（Odsal Stadium，英格兰布拉德福德，橄榄球联盟）**：市议会公开的安全证书（2021 年 5 月版）附表 3，写出了每个看台的几个容量，正好让读者自己取最小值。 — [V] https://www.bradford.gov.uk/media/7110/odsal-safety-certificate-may-2021.pdf

| 区域 | 座位/站立面积 | 楼梯 | 出口门 | 闸机 | 证书取值 |
|---|---|---|---|---|---|
| 主看台 The Stand | 4,890 座 | — | 9,076 | 5,280 | **4,890**（座位最小） |
| Rooley Avenue 站席 | 12,529 | 9,309 | 19,854 | 11,220 | **5,000**（护栏测试变形，P 系数下调） |
| Stadium Road 站席 | 10,532 | 11,170 | 12,741 | 7,920 | **7,920**（闸机最小） |

- 三个看台恰好由三种不同的东西卡住：座位、护栏状况、闸机。
- [V] 证书另有一条：每个闸机至少要能每小时放进 660 人。按此反推闸机数（自行计算）：5,280/660 = 8；11,220/660 = 17；7,920/660 = 12。
- **陷阱：证书里的总数对不上。** 表中写总计 22,763，它等于 4,890+24（轮椅位）+9,309+7,920+620（宴会厅），也就是用了 9,309，而不是下调后的 5,000。课文只用分看台数字，不要写「全场容量 22,763」。
- 表头注明「2013 年 1 月重新计算」；没有写明各出口宽度，不要反推宽度。这是一座老式碗形球场，不代表现代馆。
**第二例（事故怎样发生）：** 希尔斯堡 1989，输入见上：10,100 人 ÷ 7 闸机 ÷ 750 人/小时 ≈ 1.9 小时；对面 29,800 ÷ 60 ≈ 497 人/机。
**补充：** 温布利球场 90,000 座、164 个闸机 [V，见课 08]；90,000 ÷ 164 ≈ 549 人/机，按 660 算约 50 分钟（自行计算，假设闸机全开且均匀使用）。

## 课 08　中场十五分钟：厕所的队和啤酒的队是同一道题

- [V] ★ Intuit Dome（快船主场，2024 年 8 月启用）：老板鲍尔默 2023-03 封顶仪式上说有「1,160 个马桶和小便器」，是「NBA 平均的三倍」；目的是让球迷中场后赶回座位。报道写座位 17,500。 — LA Magazine, https://www.lamag.com/citythinkblog/will-it-take-a-2-billion-arena-to-get-los-angeles-to-care-about-the-clippers/
  - **更正**：1,160 是马桶**加**小便器，不是「1,160 个厕所」。启用后的说法不一：NBC「超过 1,100」[V]；Facilitiesnet「超过 1,100 件洁具、120 多间洗手间」[V]；The Ringer「超过 1,400」[V]；60 Minutes「超过 1,000 个马桶」[V]。写「老板公布的 1,160」最稳。
  - 「三倍」是老板的说法，没有查到联盟平均数的独立来源；由此反推的平均约 387 个只能写「照这个说法」。没有男女分配，也没有实测排队时间。
- [V] 温布利球场：90,000 座，2,618 个马桶，164 个闸机，30 部扶梯，26 部电梯。 — 官方, https://help.wembleystadium.com/support/solutions/articles/7000028145-stats-and-facts
- [V] ★ 埃德蒙顿 Rogers Place（冰球馆）：市规范要求 172 个马桶和小便器，实际 485 个（部分只供包厢和会员区），仍然排长队；2017 年花约 50 万加元，在两间男厕加了 35 个马桶/小便器。馆方目标是进出约 4 分钟；季后赛把部分女厕改成男厕后，有女观众说等了 25 分钟以上。 — Global News 2017-08-03, https://globalnews.ca/news/3645780/rogers-place-adding-more-urinals-sinks-stalls-to-mens-bathrooms-ahead-of-ufc-fight/
  - 建议教学措辞：是规范要求的近三倍，照样排队。总数够，不等于那一间、那几分钟够。
  - [~] CBC 另给一组：182 个小便器加 315 个隔间（合计 497，与 485 不一致），未分男女。
- [~] 中场长度：NBA 15 分钟；足球中场最多 15 分钟；NHL 局间休息来源不一（17 或 18 分钟）；NFL 12 或 13 分钟。均为二手摘要。**预设「NHL 约 18 分钟」未能证实**，写「十七八分钟」。
- [V] ★ 纽约市 2005 年第 57 号地方法（Women's Restroom Equity）：竞技馆、酒吧、音乐厅、电影院、体育场、剧院等，女厕马桶数为男厕的两倍；450 人以上，每增加 300 人，男 1、女 2；男厕最多一半可用小便器代替。适用于新建，以及改动达到一定规模的旧建筑；可设不分性别的厕所。 — https://www.nyc.gov/assets/buildings/local_laws/ll_5705.pdf
- [V] ★ 根特大学（Ghent University，2017）排队模型：平均用时男 1 分钟、女 1 分 30 秒；同样面积，男厕能多放 20–30% 的位置；在其设定下，女性平均等 6 分多钟，全部改为不分性别后降到 1 分半以内；最省时的布局让总等待减少 63%。 — https://sciencedaily.com/releases/2017/07/170714142749.htm
  - 它没有说明什么：是计算机模拟，不是现场实测；用时取自其他研究。
  - [~] 某报道给出同面积分设时女 6 分 19 秒、男 11 秒。
- 利特尔法则（Little's law）：排队人数 = 到达率 × 平均停留时间。作为模型基础直接使用，本次未另找来源。

**食品和饮料**
- [V] ★ 亚特兰大梅赛德斯-奔驰体育场，第一年（2017）「fan first」定价：餐饮降价 50%，人均消费反而升 16%，售出食品多 53%；对比 2016 年的旧馆 Georgia Dome。 — Sports Business Journal 2018-01-29, https://www.sportsbusinessdaily.com/Journal/Issues/2018/01/29/Franchises/Atlanta.aspx
  - 它没有说明什么：球队只给百分比、不给金额；同时还换了新馆，不能把 16% 全算在降价头上；人均消费升，不等于利润升。
- [V] 免结账商店（Amazon Just Walk Out）：厂商称西雅图 Lumen Field 的店每场销售额 +38%、交易数 +47%、通过人数 +50%。 — https://www.justwalkout.com/resources/how-autonomous-stores-increase-revenue-and-speed-fan-experiences
  - 是卖方自己的宣传数字，没有独立核查，必须写「厂商称」。

### 最适合扛这一课的真实例子（课 08）
**主例：Intuit Dome 对温布利，Rogers Place 作反例。**

| 场馆 | 洁具数 | 座位 | 每个洁具对应人数（自行计算） |
|---|---|---|---|
| Intuit Dome | 1,160（马桶+小便器，老板公布） | 17,500 | ≈ 15 |
| 照「三倍」反推的 NBA 平均 | ≈ 387 | 按同样 17,500 | ≈ 45 |
| 温布利 | 2,618（官方写 toilets，是否含小便器未说明） | 90,000 | ≈ 34 |
| Rogers Place | 485（含受限区域） | 座位数本次未核对 | — |

- 计算器输入：中场 15 分钟；每次 60 秒（男）/ 90 秒（女）；一个位置 15 分钟最多服务 15 / 10 人（没有空当的理想值）。1,160 个位置按 75 秒平均 ≈ 13,900 人次，约占 17,500 人的八成；387 个位置 ≈ 4,600 人次。
- 这是「全部位置都用满、人均匀分布」的上限；Rogers Place 说明现实做不到。

## 课 09　空着的晚上也在花钱：一年要开几场才养得起

（整栋房子的收支账——Barclays、The O2、MSG、Sphere——见 FACTS_accounts.md。这里只给「一年几场」。）

- **口径警告：** 「场次」有四种算法：有票的大型活动；加上企业包场；活动日（一天两场算一天）；一个公司旗下所有场馆合计。下面逐条写明，不可互相比大小。

| 场馆 | 一年几场 | 口径与年份 | 标记 |
|---|---|---|---|
| The O2（伦敦，约 2 万人） | 239 | 2025 年馆内演出场数，创纪录，比 2024 年多 19%；售票超 290 万张 | [V] |
| Crypto.com Arena（洛杉矶） | ≈ 200 | 官网：1999-10-17 开馆以来超 5,400 场、超 9,400 万人次；除以约 27 年（自行计算） | [V] 总数 |
| 麦迪逊广场花园（MSG，纽约） | 320 | ESPN 专题「一年平均」，发表年份未核对，未说明是否含同楼剧院 | [V] 口径不清 |
| T-Mobile Center（堪萨斯城，无常驻大联盟球队） | ≈ 100 | Axios 2026-12；同文称圣路易斯 Enterprise Center 约 175 | [~] |
| Allegiant Stadium（拉斯维加斯，NFL） | 有票 39；连企业包场 145 | 2025 自然年，见下 | [V] |
| 温布利球场 | 上限 54 | 市议会许可：每年大型**非体育**活动上限，2024-09 由 46 增至 54；是上限，不是实际场数 | [~] |
| 鸟巢（北京，国家体育场） | 75 | 2026 年，万人以上大型赛演**及冰雪活动**；人次超 400 万 | [V] |
| 启德主场馆（香港，5 万座） | 9 个月 90 多个活动日 | 2025-03-01 开幕后约九个月，40 多项大型活动，累计入场超 160 万 | [V] |
| 上海梅赛德斯-奔驰文化中心（约 1.8 万座） | 年均约 70（自行计算） | 2010-11 开馆，约 15 年「一千多场大型活动、近千万人次」 | [~] |

来源：
- The O2：https://aegeurope.com/press-centre/the-o2-delivers-historic-record-breaking-2025-performance/
- Crypto.com Arena：https://cryptoarena.com/vital-stats 。**更正**：「每年 240–250 多场」只见于第三方网站，与官网累计数（年均约 200）不符，不要用。官网的「250」是开馆以来「一天两场」的累计次数。
- MSG：https://www.espn.com/espn/feature/story/_/id/21819079/inside-view-madison-square-garden 。MSG Entertainment 2026 财年（截至 2026-06-30）「近 960 场、约 640 万人次」是**旗下全部场馆合计** [V, 10-K]，不是花园一座：https://s202.q4cdn.com/493887674/files/doc_financials/2026/ar/508fa037-28bd-49f8-a96a-dce353e7501d.pdf
- T-Mobile Center：https://www.axios.com/local/kansas-city/2026/12/16/t-mobile-center-kc-built-pro-hockey-basketball-team-history （只见摘要）
- 温布利：https://www.brent.gov.uk/news-in-brent/2024/september/wembley-stadium-given-go-ahead-to-host-additional-non-sporting-events （只见摘要）；1999 年最初许可为 37 场 [~]
- 鸟巢 2026：北京日报, https://news.bjd.com.cn/2026/11/17/12033193.shtml 。2024 年大型演唱会 39 场、超 216 万人次 [~]。
- 启德：https://www.cimunity.com/en/kai-tak-sports-park-records-over-7-million-visits-in-its-first-year/ 。一周年新闻稿另称约 50 项大型活动、120 多个活动日、180 万人次 [~]。
- 奔驰文化中心：https://www.smartshanghai.com/articles/arts-and-stage/katy-perry-returns-to-shanghai-for-mercedes-benz-arena-s-15th-anniversary

- [V] ★ Allegiant Stadium 分类账（球场运营方按租约报给拉斯维加斯体育场管理局），2025 自然年（四个季度相加，自行加总）：NFL 10 场，UNLV 大学橄榄球 6 场，演唱会 13 场，其他有票活动 10 场，**有票合计 39**；企业/私人活动 106 场，总计 145 场；总人次 1,722,823，其中私人活动只有 80,895。 — https://www.lvstadiumauthority.com/docs/2026/02/19/allegiant/Item%204%20Attchmt%20-%20Section%207.4%20Stadium%20Activity%20Reporting%20Data%20and%20Information%20Q4%202025.pdf
  - 建议教学措辞：房子亮灯 145 次，坐满人的大约只有 39 次。
  - 另一个 12 个月窗口（2025-07 至 2026-06）：有票 38 场 = NFL 10 + UNLV 6 + 演唱会 15 + 其他 7 [V], https://lvsportsbiz.com/?p=94159
- [~] 鸟巢每年整体运行费用约 8,000 万元：2012 年人民网的说法，2026 年仍被转引。 — 只见转述, https://c.m.163.com/news/a/L540A1FL0556BHOF.html
  - 建议教学措辞：「2012 年媒体报道约 8,000 万元」；不要写成现在的数。运营公司称 2026 年全成本口径下税后盈利 [V，北京日报]。

### 最适合扛这一课的真实例子（课 09）
**主例：Allegiant Stadium 2025 年**。它是本次查到的唯一一座逐季、逐类公开场次和人次的场馆 [V]。对照用 The O2 的 239 场 [V]。
- 计算器输入：有票 39 场 / 365 天 = 11%；The O2 239 场 / 365 ≈ 65%（若一天一场，自行计算）。
- 平均人次（自行计算）：Allegiant 有票活动 (1,722,823−80,895)/39 ≈ 42,100 人；The O2 约 290 万张 / 239 ≈ 12,100 张。
- 成本端数字请用 FACTS_accounts.md；本文件没有 Allegiant 的运营成本。

## 课 10　下午打球，晚上冰球：换一张地板值多少钱

**Crypto.com Arena（原 Staples Center）**
- [V] ★ 官网：冰球换篮球 1 小时 50 分；篮球换篮球 1 小时；转换总共 45 人（转换队、活动队、维修和工程）。 — https://cryptoarena.com/vital-stats
  - 各来源时间和人数不同，因为年份和算法不同：2012 年 AEG 说地板来回换约 2 小时 15 分、约 40 人 [V, https://www.cbsnews.com/losangeles/news/6-games-in-4-days-staples-center-gears-up-for-busy-week ]；2013 年常规 2:15、最快 1:50，两队篮球地板互换约 90 分钟，35 人在场地作业，另有 120 多人清扫全馆 [V, https://www.nbclosangeles.com/news/sports/lakers-clippers-basketball-court-change-nba-nhl/2057819/?amp=1 ]；2016 年平常 26 人、5 小时以上，双赛日约 60 人、2 小时内 [V, https://www.sikids.com/kid-reporter/how-staples-center-swaps-rinks-courts ]。
  - 建议教学措辞：同一件活，26 人要做五个多小时，60 人两小时内做完。快是用人换来的。
- [V] ★ 盖冰的隔板共 530 块，多为 4×8 英尺；湖人和快船的球场地板各由 220 块 4×8 英尺枫木板拼成。 — NBC Los Angeles 2013（同上）
- [V] 盖冰板每块约 90 磅（≈41 公斤）；篮球地板每块不到 200 磅（≈91 公斤）；场地须在开赛前至少 90 分钟换好；篮球换篮球不必揭冰，省约 30 分钟；转换队总数约 90 人。 — CBS Sports 2023-04-21, https://www.cbssports.com/nba/news/2023-nba-playoffs-how-crypto-com-arena-will-pull-off-lakers-clippers-double-header-just-90-minutes-apart
- [V] 开馆至 2012 年 5 月，共 127 次「一天两场」转换，其中 44 次是冰球换篮球；到 2023 年 4 月为 251 次。每年约 10–15 次（2016 年说法）。 — https://www.sportsvideo.org/2012/05/22/staples-center-survives-playoff-perfect-storm/ ；CBS Sports；SI Kids

**别的馆**
- [V] 麦迪逊广场花园：2013-12-08 下午尼克斯对凯尔特人，当晚游骑兵对首都人，60 多名木工、电工等在不到 4 小时内换好。 — SI, https://www.si.com/nhl/2013/12/10/madison-square-garden-changeover 。ESPN 专题：2.5 小时、228 块地板、160 人 [V]。
- [V] 柏林的体育馆：冰面在 1,249 块隔热板下可放几小时到几天而不化。 — 设备商 GEA, https://gea.com/ar/news/trade-press/2023/gea-compressor-packages-at-berlin-arena
- [~] 冰不拆，只盖住；主要麻烦是结露：暖湿空气遇到冷地板会出水，明尼苏达森林狼队曾因此取消比赛。 — Athletic Business（摘要）, https://www.athleticbusiness.com/stadium-arena/addressing-surface-condensation-in-multipurpose-arenas.html

**大球场：换的是草**
- [V] 托特纳姆热刺球场：草皮分三大块，每块由 33 个小托盘拼成；三块同时滑出约 25 分钟；侧边液压段每段 480 吨。 — 俱乐部 2018-05-23, https://www.tottenhamhotspur.com/news/998095/retractable-pitch-test-a-success-at-new-stadium 。每块超过 3,000 吨、合计 9,000 多吨为 [~]（Ingenia 摘要）。
  - 25 分钟只是**滑动**时间，不是整个转换时间。
- [V] 皇马伯纳乌：场地拆成托盘，沉入 25–30 米深的地下空间，里面有光照、灌溉、通风、供暖和排水。 — ENR 2025, https://www.enr.com/articles/62198-best-project-specialty-construction-fully-automated-pitch-changeover-solution-at-santiago-bernabeu-stadium 。6 个托盘、每个约 107×11.67 米、约 1,500 吨，以及「不到 5 小时」或「约 6 小时」为 [~]（ICE、Sener 等摘要，时间说法不一）。
- [~] ★ 伯纳乌演唱会现状：因居民投诉噪声于 2024 年停办；2026-05 马德里省法院判皇马一方无责；2026-11-21 俱乐部称隔音工程完成；对方已上诉到最高法院；截至 2026-12 的报道，**没有公布重开日期**。 — 摘要：IQ Magazine, https://www.iqmagazine.com/2026/05/real-madrid-cleared-in-bernabeu-stadium-concert-noise-case/ ；StadiumDB 2026-12, https://stadiumdb.com/news/2026/12/spain_bernabeu_moves_closer_to_hosting_concerts_after_real_madrids_tests
  - 建议教学措辞：地板换得动，不等于日历填得满：邻居也有发言权。
- [~] Allegiant Stadium：天然草托盘约 9,500 短吨（1,900 万磅）、4 英尺深，平时停在室外晒太阳，移入约 65–90 分钟（来源不一）。 — Las Vegas Review-Journal 摘要, https://www.reviewjournal.com/sports/football/super-bowl/super-bowl-field-moved-into-allegiant-stadium-2997553
- [~] 温布利：2007 年重开后头几年换草 10 次、共约 125 万英镑（2009 年报道）；2010 年一块加人造纤维的新草约 25 万英镑；场外种草、整块搬入后，演唱会后 5 天可踢球，以前最多要 5 周。 — 摘要：Pollstar, https://news.pollstar.com/2009/04/29/wembley-pitches-in-again/ ；https://accessaa.co.uk/wembley-stadium-unveils-new-pitch-technology/
- [~] U2 为柏林奥林匹克体育场换草付 9 万欧元（2017）。 — 摘要：https://www.thestadiumbusiness.com/2017/07/24/u2-pay-e90000-towards-berlins-olympic-stadium-pitch-replacement
- [~] 启德主场馆：可在天然草与其他地面之间切换，演唱会时揭走草皮、使用下面一层。没有查到转换小时数。 — 摘要：RTHK, https://news.rthk.hk/rthk/en/component/k2/1756474-20240607.htm

**演唱会进出场**
- [V] Drake 2016 年巡演每晚约 28 辆 53 英尺挂车，另有 20 辆巡演大巴；在麦迪逊广场花园那一站，8 辆停在馆旁，另外 20 名司机在新泽西等候。 — FreightWaves, https://www.freightwaves.com/news/rock-roll-and-the-road-how-trucker-guys-and-gals-bring-the-music
- [~] 组织得好的体育馆拆台约 90 分钟到 2 小时。 — Daysheets 词条摘要, https://www.daysheets.com/glossary/load-out 。装台小时数没有可靠来源。

### 最适合扛这一课的真实例子（课 10）
**主例：Staples Center，2012 年 5 月 17–20 日，4 天 6 场季后赛。** 开赛时间均为洛杉矶时间。

| 日期 | 比赛 | 开赛 | 比赛时长 | 观众 |
|---|---|---|---|---|
| 周四 5/17 | 国王 对 郊狼（冰球） | 未核对 | — | 18,367 [V] |
| 周五 5/18 | 湖人 对 雷霆 | 19:30 [V] | 2:42 | 18,997 [V] |
| 周六 5/19 | 快船 对 马刺 | 12:30 [V] | 2:30 | 19,060 [V] |
| 周六 5/19 | 湖人 对 雷霆 | 19:30 [V] | 2:33 | 18,997 [V] |
| 周日 5/20 | 国王 对 郊狼（冰球） | 12:00 [V] | 预计 15:00 左右结束（常规时间） | 18,402 [V] |
| 周日 5/20 | 快船 对 马刺 | 19:30 [V] | 2:36 | 19,060 [V] |

来源：Basketball-Reference 各场页面（东部时间减 3 小时），如 https://www.basketball-reference.com/boxscores/201205190LAC.html ；Hockey-Reference, https://www.hockey-reference.com/boxscores/201205200LAK.html ；周日安排见 Sports Video Group, https://www.sportsvideo.org/2012/05/22/staples-center-survives-playoff-perfect-storm/
- [V] 周日预案：9:00 提前一小时开门；冰球每个加时约加 45 分钟到 1 小时；若冰球到 **16:30** 还没打完，NBA 可以把快船那场推到周一。
- [V] 换场时间：冰球换篮球约 2:15（2012 年说法）；篮球换篮球不超过 1:15。
- 计算器（自行计算）：
  - 周六：12:30 + 2:30 = 15:00 散场；须在 19:30 前 90 分钟即 18:00 换好 → 有 3 小时窗口，只需 1:15，余 1:45。
  - 周日：15:00 结束 → 18:00 前换好，窗口 3 小时，需 2:15，只余 45 分钟，大约刚够**一个**加时。若拖到 16:30，加 2:15 = 18:45，离开赛只剩 45 分钟，已不满足「提前 90 分钟」。这解释了 16:30 这条线为什么画在那里（是我们的推断，不是官方说明）。
  - 「提前 90 分钟换好」来自 2023 年报道，用在 2012 年是假设，课文要说明。
- 六场合计观众（自行加总）：112,883 人次。
- 没有核对冰球实际结束时刻，不要写「实际用了几分钟换完」。

## COULD NOT VERIFY（禁止进入课文）
- 课 06：T = 0.161 V/A 中系数的具体出处页；音乐厅约 2 秒的权威来源；阿尔伯特音乐厅的体积（86,000 m³）；阿德尔曼-拉森给大馆的逐体积推荐数；Co-op Live、Intuit Dome、Barclays、Kia Forum、The O2 的混响秒数；Forum 翻新的吸声做法；空座椅与坐人座椅的吸声系数对比；室内馆噪声纪录；托特纳姆的看台声学设计；声速（用物理常识值即可，不要挂来源）。
- 课 07：Green Guide 第 6 版正文（付费，只核对了官方算例）；NFPA 101 原文；Fruin 原始密度分级；梨泰院官方结论；艾布罗克斯「13 号楼梯」细节；布拉德福德出口上锁和火势蔓延时间；温布利、酋长球场、罗马斗兽场的散场分钟数；曼联和切尔西安全证书（网站拒绝访问或失效）；Intuit Dome GameFace 和 MLB 刷脸入场「快 68%」。
- 课 08：NBA 平均洁具数的独立数字；Intuit Dome 男女分配与实测排队时间；Rogers Place 座位数；厕所用时实测（Rawls 1988 的 178/118 秒）；提前点单的效果；MSG 人均餐饮消费；NHL 局间准确分钟数。
- 课 09：Accor Arena、T-Mobile Arena（拉斯维加斯）、Climate Pledge、Chase Center、SoFi、Barclays 的年场次；堪萨斯城馆的运营利润与偿债；各馆保险和电费；鸟巢现在的年维护费。
- 课 10：冰面温度（没有来源给出具体度数）；United Center 换场；工人体育场、新加坡换草费用；SoFi 草皮系统；启德转换小时数；体育馆巡演标准装台小时数；热刺球场存放深度和完整转换时间。

## 时效性（容易过期）
- 伯纳乌演唱会：截至 2026-12 报道，未定重开日期，案件仍在上诉。
- The O2 239 场：2025 年；2026 年数字应在 2026-12 至 2027-01 公布，未查到。
- 鸟巢 75 场：2026-11-17 报道，年度收官数。
- Allegiant：2025 自然年；2026 年各季报告陆续公布。
- Crypto.com Arena 累计数：官网 2026-12-30 所见；快船 2024 年已搬走，「一天两场」会变少（推断）。
- 启德：九个月数截至 2026-01，一周年数截至 2026-03。
- 温布利上限 54 场：2024-09 许可；年度实际场数未查。
- 奥德萨安全证书：2021-05 版，容量为 2013-01 重算。
- 中国规范：所用为 GB 50016-2014 与 JGJ 31-2003，写课前若能查到新版须更新。
