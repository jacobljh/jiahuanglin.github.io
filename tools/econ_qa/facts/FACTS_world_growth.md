# FACTS_world_growth —《经济的逻辑》第 20–23 课事实底稿（贸易与汇率 / 增长 / 度量与分配 / 终章）

研究日期：2026-11-05。写课人只可使用本文件内容；`[V]` = 已对照所给来源核实；`[~]` = 来源之间有分歧，或来源为二手/口径随时间变化（逐一给出数字+来源+建议的教学措辞）；"COULD NOT VERIFY" 下的一切禁止写入课文。每个数字都带数据年份和来源；**不要把两个来源的数拼成一个序列**。标有"本人算术"的数字是我用已核实的原始数字做的除法/复利计算，可用但须说明"据……数据计算"。

核实方法说明（供复查）：世界银行数字取自 World Bank Open Data API（`api.worldbank.org/v2`，响应头 `lastupdated: 2026-10-08`）；Maddison、WID 数字经 Our World in Data（OWID）的 CSV 取得；论文数字取自出版社/NBER/IMF/EconPapers 页面或下载的 PDF 全文；IGM 票数取自 Clark Center Forum（即 IGM 论坛）各调查页的面板成员表，部分票数由我逐行点算（已与二手报道交叉核对的会注明）。

先给写课人的 **六处纠偏**（用户任务书里的说法与来源不符，课文勿照搬）：
1. "200–240 万岗位"不是 Autor–Dorn–Hanson 2013 AER 的数字（该文期间是 1990–2007，结论是"约四分之一的制造业就业降幅"）；200–240 万出自 Acemoglu–Autor–Dorn–Hanson–Price 2016 JOLE（1999–2011，含一般均衡），且它是"高端估计"而不是"批评"。批评/较小估计的代表是 Caliendo–Dvorkin–Parro 2019（约 55 万个制造业岗位）。
2. 洗衣机关税"每岗位 8.15 万美元"是错的数量级：应为 **81.5 万美元**（815,000）。
3. 贸易收益"2–3% / 2–10%"得不到来源支持：Costinot–Rodríguez-Clare 对美国综述的区间是 **GDP 的 2%–8%**。
4. Baumol–Bowen 1965/66 经典例子在 AER 原文引文里是**舒伯特**弦乐四重奏，不是莫扎特（见 E 节 [~] 条）。
5. 广场协议"日元 240 → 120"没有一手来源，且 120 的时点多为 1988 年初而非 1987 年（见 C 节）。
6. Fajgelbaum 等 2020 QJE 的作者是 Fajgelbaum, Goldberg, Kennedy, Khandelwal（不是 Kim/Mantovani/Tintelnot）。

---

## A. 关税：斯穆特—霍利与近年实证（服务第 20 课 贸易与汇率）

- [V] 美国总统胡佛（Herbert Hoover）于 1930 年 6 月 17 日签署《1930 年关税法》（Tariff Act of 1930，通称 Smoot–Hawley / Hawley–Smoot Tariff Act） — EH.net (Anthony O'Brien, "Smoot-Hawley Tariff"), https://eh.net/encyclopedia/smoot-hawley-tariff/
- [V] 立法本身对关税的抬升幅度：美国关税委员会按 1928 年进口额算出的"等值从价税率"，应税进口品平均税率由 1922 年福德尼—麦肯伯法案下的 38.48% 升至 1930 年斯穆特—霍利下的 41.14%，即立法加税约 2.5 个百分点 — EH.net, https://eh.net/encyclopedia/smoot-hawley-tariff/
- [~] 平均关税水平因口径而异：Wikipedia 引美国国际贸易委员会（USITC）与《美国历史统计》，应税进口品平均税率 1929 年 40.1% → 1932 年 59.1%；Irwin 指出，许多税是按量计征的"特定税"，1930 年代初的通缩使其有效税率被动抬高。建议教学措辞："法案本身把平均税率提高了约 2.5 个百分点（约 38% → 41%）；随后物价下跌又让按量征收的税变得更重，到 1932 年应税进口品的平均税率达到约 59%。" — EH.net（立法税率）, https://eh.net/encyclopedia/smoot-hawley-tariff/ ；Wikipedia "Smoot–Hawley Tariff Act"（1929→1932 数字，转引 USITC 2017 与 Historical Statistics 1960）, https://en.wikipedia.org/wiki/Smoot%E2%80%93Hawley_Tariff_Act ；Irwin, NBER WP 5509, https://www.nber.org/papers/w5509
- [~] 联名反对信：1930 年 5 月，美国经济学家联名请愿胡佛否决该法案，常见人数为 1,028 人（组织者含 Paul Douglas、Irving Fisher、Frank Taussig 等；后来联署者增至 1,250 人以上）。Wikipedia 注明出处为 Fetter 1942 (AER) 与《纽约时报》1930-05-05；EH.net 仅写"一千多名"（more than 1,000）。我未读到原报。建议教学措辞："一千多名美国经济学家联名上书胡佛，请他否决这部法案。" — Wikipedia, https://en.wikipedia.org/wiki/Smoot%E2%80%93Hawley_Tariff_Act ；EH.net, https://eh.net/encyclopedia/smoot-hawley-tariff/
- [~] 世界贸易降幅：美国国务院历史办公室写"1929–1934 年世界贸易下降约 66%"（"world trade declined by some 66% between 1929 and 1934"），**未说明是价值还是数量**；同一页说学者对该法案实际提供的保护程度、是否引发各国报复仍有分歧。建议教学措辞："据美国国务院历史办公室，1929 到 1934 年世界贸易萎缩了约三分之二（该数字未区分价值与数量）。"不得写成"实际贸易量下降 66%"。 — Office of the Historian, "Protectionism in the Interwar Period", https://history.state.gov/milestones/1921-1936/protectionism
- [V] Irwin 的量化拆解：关税法 1930 年 6 月生效后两年，美国进口下降 40% 以上；他估计关税本身（保持其他因素不变）使进口减少 4%–8%；特定税叠加通缩使有效税率进一步上升，再使进口减少 8%–10%；反事实模拟显示，约 40% 的进口降幅中"接近四分之一"可归因于有效关税的上升（含立法税率与通缩效应），其余来自收入下降、外国报复等其他因素（摘要把它们作为对照项提出） — Douglas A. Irwin, "The Smoot-Hawley Tariff: A Quantitative Assessment", NBER WP 5509 (March 1996; 发表于 Review of Economics and Statistics, May 1998), https://www.nber.org/papers/w5509
- [~] "关税是否造成大萧条"：没有一句权威的单行共识。EH.net 写"学者间的结论更为混杂"（"more mixed"），并说多数经济学者怀疑报复规模大到使关税成为大萧条严重程度的重要因素；Wikipedia 称经济学家与历史学家普遍视其为"政策失误"（引 Whaples 1995 调查），而货币主义者 Friedman–Schwartz 视其为美国大萧条的"次要原因"。建议教学措辞："多数学者认为这部关税法是一次糟糕的政策，让贸易萎缩更严重；但它在大萧条中的分量有多大，学界仍有争论，多数人不认为它是主因。" — EH.net, https://eh.net/encyclopedia/smoot-hawley-tariff/ ；Wikipedia, https://en.wikipedia.org/wiki/Smoot%E2%80%93Hawley_Tariff_Act
- [V] 2018 年美国关税的传导：Amiti, Redding, Weinstein 发现关税被完全传导到进口品的国内价格（complete pass-through），并写道"迄今关税的全部负担落在了国内消费者和进口商身上"；估计到 2018 年底美国总实际收入每月减少约 14 亿美元 — Mary Amiti, Stephen J. Redding, David E. Weinstein, "The Impact of the 2018 Tariffs on Prices and Welfare", Journal of Economic Perspectives 33(4): 187–210 (Fall 2019), https://www.aeaweb.org/articles?id=10.1257/jep.33.4.187
- [V] 另一篇 2018 年关税研究：关税完全传导到买方价格；美国消费者与购买进口品的企业损失 510 亿美元（占 GDP 0.27%）；计入关税收入与国内生产者所得后，总体实际收入损失 72 亿美元（占 GDP 0.04%）。注意 NBER 早期稿数字不同（78 亿），引用已发表版 — Pablo D. Fajgelbaum, Pinelopi K. Goldberg, Patrick J. Kennedy, Amit K. Khandelwal, "The Return to Protectionism", Quarterly Journal of Economics 135(1): 1–55 (2020), https://econpapers.repec.org/RePEc:oup:qjecon:v:135:y:2020:i:1:p:1-55.
- [V] 洗衣机关税价格效应：2018 年覆盖几乎所有来源国的保障措施关税之后，洗衣机价格上涨近 12%；未被征税的烘干机也涨了同样幅度；计入烘干机与国内品牌涨价后，消费者价格对关税的弹性大于 1 — Aaron Flaaen, Ali Hortaçsu, Felix Tintelnot, "The Production Relocation and Price Effects of US Trade Policy: The Case of Washing Machines", American Economic Review 110(7): 2103–27 (July 2020), https://www.aeaweb.org/articles?id=10.1257/aer.20190611
- [~] 洗衣机关税"每个岗位的成本"：NBER 工作论文版（WP 25767, 2019 年 4 月）同文内出现三个相近数字——引言"超过 815,000 美元"、正文"约 817,000 美元"、结论"约 820,000 美元"；依据是：消费者每年多付约 15.4 亿美元（洗衣机每台 +86 美元、烘干机每台 +92 美元），关税收入仅约 8,220 万美元，报道称新增岗位约 1,800 个；为局部均衡估算。AER 发表版是否保留该数字**我没核实**。建议教学措辞："据估算，每保住或新增一个岗位，消费者每年要多付八十多万美元（工作论文版数字，局部均衡估算）。" — Flaaen–Hortaçsu–Tintelnot, NBER WP 25767 (PDF 全文), https://www.nber.org/papers/w25767
- [~] 2026 年美国关税水平（随政策变化，写课须带日期）：Yale Budget Lab《The State of U.S. Tariffs》2026-07-24 版：平均**法定**关税率 11.1%（Section 122 临时关税于 7 月 24 日到期，被新的 Section 301 关税取代后下降约 0.3 个百分点），现行法下年底将升至 11.8%；估计对消费者价格的最终影响约 0.7%；家庭年均成本约 1,100 美元；现行法关税未来十年约增收 1.9 万亿美元（计入对 GDP 的负面影响后略低） — Yale Budget Lab, https://budgetlab.yale.edu/research/state-us-tariffs （我读到的是该页 2026-07-24 版 PDF：https://budgetlab.yale.edu/sites/default/files/page_to_pdf/1568/publication_1568.pdf ）
- [~] 另一口径：Penn Wharton Budget Model 2026-10-14 更新：**有效**关税率（关税收入÷进口额）2026 年 8 月 7.1%（7 月 6.7%）；"替代前"口径 10.1%（8 月）；2025 年 1 月为 2.3%。2025 年 1 月至 2026 年 8 月，新增关税共产生约 3,148 亿美元关税收入（退款前）；IEEPA 关税在被撤销前共征收约 1,660 亿美元，全部须退还，海关（CBP）截至 2026-10-02 已核准退款约 1,260 亿美元。法定税率（Yale）与实收税率（Wharton）口径不同，**不可放在同一序列里**。建议教学措辞："2026 年下半年美国的平均关税水平大致在 7%–11% 之间（取决于口径），而 2025 年初约为 2%。" — Penn Wharton Budget Model, "Effective Tariff Rates and Revenues (Updated October 14, 2026)", https://budgetmodel.wharton.upenn.edu/p/2026-10-14-effective-tariff-rates-and-revenues-updated-october-14-2026/

本节写课时可用的最强一例：Irwin 的拆解——1930 年后两年美国进口跌了 40% 以上，但关税本身（含通缩抬高的有效税率）只能解释其中约四分之一；配上 Amiti 等"完全传导、负担落在国内买家身上"与 Flaaen 等"约 81.5 万美元/岗位"。

---

## B. 中国冲击与贸易收益估计（服务第 20 课）

- [V] 《中国综合症》：研究 1990–2007 年中国进口竞争对美国各地区劳动力市场的影响，以其他高收入国家自中国的进口变化作工具变量；进口竞争使"进口竞争型制造业集中"的地区失业上升、劳动参与率下降、工资下降；主规格下，进口竞争解释了同期美国制造业就业降幅的约四分之一 — David H. Autor, David Dorn, Gordon H. Hanson, "The China Syndrome: Local Labor Market Effects of Import Competition in the United States", American Economic Review 103(6): 2121–68 (Oct 2013), https://www.aeaweb.org/articles?id=10.1257/aer.103.6.2121
- [V] 较高的总量估计：Acemoglu, Autor, Dorn, Hanson, Price 估计，1999–2011 年中国进口竞争（含投入产出关联与其他一般均衡渠道）造成的岗位损失在 **200 万–240 万**之间 — "Import Competition and the Great US Employment Sag of the 2000s", Journal of Labor Economics 34(S1): S141–S198 (2016), https://econpapers.repec.org/RePEc:ucp:jlabec:doi:10.1086/682384
- [V] 较小的一般均衡估计：Caliendo, Dvorkin, Parro 的动态模型（22 个部门、38 个国家、50 个美国州）发现，2000–2007 年中国贸易冲击使美国制造业就业减少约 **55 万个**，约占同期制造业就业降幅的 16%；美国总体上获益，但福利与就业效应在各劳动力市场间差异很大 — "Trade and Labor Market Dynamics: General Equilibrium Analysis of the China Trade Shock", Econometrica 87(3): 741–835 (May 2019), https://econometricsociety.org/publications/econometrica/2019/05/01/trade-and-labor-market-dynamics-general-equilibrium-analysis
- [~] 综合：同一场"中国冲击"，估计从约 55 万个制造业岗位（CDP，2000–2007，一般均衡、有迁移与贸易摩擦）到 200–240 万个岗位（ADHP，1999–2011，含上下游关联），相差数倍；口径（行业范围、年份、是否计入关联效应与模型假设）不同。写课**必须同时给出口径**，不得只写"丢了 200 万岗位"。建议教学措辞："不同研究对中国进口冲击造成的美国岗位损失估计差别很大——从约 55 万个制造业岗位到 200 多万个岗位——取决于统计范围和模型；多数研究同意损失高度集中在特定地区和行业。"（最后半句"高度集中在特定地区"有 ADH 2013 的地区识别设计支持。） — 见上三条
- [V] 中国于 2001 年 12 月 11 日成为 WTO 第 143 个成员（部长级会议于 2001-11-10 通过入世文件） — WTO, "China and the WTO — Accession", https://www.wto.org/english/thewto_e/acc_e/a1_chine_e.htm
- [V] 贸易收益（美国）：Costinot–Rodríguez-Clare 在 2018 年 JEP 文中综述的、美国"从完全封闭到现状"的福利收益估计范围为 **GDP 的 2%–8%**（美国约 8% 的支出用于进口；美国是大而较封闭的经济体，收益小于多数国家） — Arnaud Costinot, Andrés Rodríguez-Clare, "The US Gains from Trade: Valuation Using the Demand for Foreign Factor Services", Journal of Economic Perspectives (2018); NBER WP 24407, https://www.nber.org/papers/w24407 （全文 PDF：https://andres.econ.berkeley.edu/papers/Published_CRC_2018.pdf ）
- [V] 同文转述其 2014 年 Handbook 章节（Costinot & Rodríguez-Clare 2014, "Trade Theory with Numbers", Handbook of International Economics vol. 4, ch. 4）的结果：用 2008 年世界投入产出数据库（WIOD），美国贸易收益在单部门模型中为 GDP 的 1.8%，在部门间替代弹性为 1 的多部门模型中为 4.4%，再允许中间品（并假设要素与各部门投入间替代弹性为 1）则升至 8.3%——**结果强烈依赖模型设定**。注：Handbook 章节本体的数字我只经 2018 JEP 文转述读到 — 同上 PDF（Costinot–Rodríguez-Clare 2018）, https://andres.econ.berkeley.edu/papers/Published_CRC_2018.pdf ；Handbook 章节摘要页：https://www.nber.org/papers/w18896
- [V] Frankel & Romer 1999：用地理因素决定的贸易份额作工具变量以回避"贸易与收入谁因谁果"，结果显示贸易对收入有"quantitatively large and robust"的正效应，但统计显著性只是中等 — Jeffrey A. Frankel, David Romer, "Does Trade Cause Growth?", American Economic Review 89(3): 379–399 (June 1999), https://www.aeaweb.org/articles?id=10.1257/aer.89.3.379

本节写课时可用的最强一例：同一"中国冲击"，55 万 vs 200–240 万——让学生看到"估计值"取决于口径；再用 Costinot–Rodríguez-Clare 的 2%–8%（模型不同则 1.8% 到 8.3%）说明"收益大但分散，损失小但集中"。

---

## C. 汇率史与购买力平价（服务第 20 课）

- [V] 布雷顿森林：1944 年 7 月，44 国代表在美国新罕布什尔州布雷顿森林开会，设立国际货币基金组织（IMF）与世界银行；IMF 负责监督"以美元和黄金为中心的固定汇率体系" — Office of the Historian, "Bretton Woods-GATT, 1941–1947", https://history.state.gov/milestones/1937-1945/bretton-woods
- [V] 体系的终结：1971 年 8 月 15 日尼克松宣布新经济政策，暂停美元兑黄金的可兑换（"尼克松冲击"）；1971 年 12 月十国集团达成史密森协议（重定固定汇率，美元贬值）；1973 年 3 月六个欧共体成员对美元联合浮动，该页将其描述为布雷顿森林固定汇率体系的放弃。故"1944–1971"是通行简称，严格说制度彻底终结在 1973 年 — Office of the Historian, "Nixon and the End of the Bretton Woods System, 1971–1973", https://history.state.gov/milestones/1969-1976/nixon-shock
- [V] 广场协议：1985 年 9 月 22 日，美国、日本、西德、英国、法国（G5）财长与央行行长在纽约广场饭店达成；公报称非美元货币"进一步有序升值是可取的"（"some further orderly appreciation of the non-dollar currencies is desirable"）。此前五年美元对主要货币升值 44%（对数计；美联储美元指数 1980 年 9 月 93 → 1985 年 2 月峰值 144，1973=100）；美元在 1985 年 2 月见顶后，到广场会议时已回落 13%；1985 年美国贸易逆差创纪录，达 1,220 亿美元；1985–87 两年美元回落 40% — Jeffrey Frankel, "The Plaza Accord, 30 Years Later", NBER WP 21813 (2015), https://www.nber.org/papers/w21813 （我读的是 PDF 全文）
- [V] 广场协议的教学要点（对本课"汇率贬值能否改善贸易差额"很有用）：Frankel 指出，尽管美元已经贬值，美国的贸易逆差在 1986、1987 年仍继续恶化（原因包括汇率传导到进口价格不是即时和完全的，以及美国衰退等） — 同上，Frankel NBER WP 21813, https://www.nber.org/papers/w21813
- [~] 日元数字（用户给的"约 240 → 约 120"）：**无一手来源**。我从二手来源看到的一致说法是：广场协议时约 240 日元/美元，1987 年初跌破 150，1987 年底约 130，1988 年初约 120。Frankel 一文也未给出日元汇率水平，只说日元在广场之后升值幅度比欧洲货币更大。建议教学措辞："此后两三年里，日元对美元大约升值了一倍（从约 240 日元/美元升到 120–130 日元/美元；具体时点各说法略有出入）。"并标明"据二手资料"。 — Nippon.com "Japan's Lost Decades Began in 1985", https://www.nippon.com/articles/-/15745 ；Toyota 公司史页面 https://www.toyota-global.com/company/history_of_toyota/75years/text/leaping_forward_as_a_global_corporation/chapter2/section2/item1.html ；Japan Times https://www.japantimes.co.jp/article/631465 （以上三页我只看到搜索摘要，未抓取全文）；Frankel（日元升值幅度更大一句）https://www.nber.org/papers/w21813
- [~] 黑色星期三（1992-09-16）：英镑退出欧洲汇率机制（ERM）。当天上午 10:30 利率由 10% 升至 12%，随后宣布将升至 15%，但交易商不相信，当晚 7 点左右财政大臣拉蒙特（Norman Lamont）宣布退出，利率回到 12%，次日回到 10%。事后成本：英国财政部 1997 年估计约 31.4 亿英镑，2005 年依《信息自由法》公开文件修订为约 33 亿英镑；早前媒体估计 130–270 亿英镑；索罗斯（George Soros）做空英镑盈利"超过 10 亿英镑"（《每日电讯报》2002）——另有来源写"约 10 亿美元"，**英镑还是美元来源不一**。建议教学措辞："据报道，索罗斯的基金靠做空英镑赚了十亿量级（英镑或美元，报道不一）；英国政府事后估算的损失约 33 亿英镑。"不得写"索罗斯一天赚 10 亿美元"。 — Wikipedia "Black Wednesday"（转引 Guardian 2012、Telegraph 2002、HM Treasury "The Cost of Black Wednesday Reconsidered"）, https://en.wikipedia.org/wiki/Black_Wednesday
- [V] 泰铢：1997 年 7 月 2 日泰国当局实行管理浮动；IMF 新闻稿称泰铢"随后在 7 月内对美元贬值约 20%"；IMF 简报同时记载泰国央行把基准利率从 10.5% 提到 12.5% — IMF Press Release No. 97/37, https://www.imf.org/external/np/sec/pr/1997/pr9737.htm ；IMF News Brief "IMF Welcomes Thailand's Exchange Rate Action", https://www.imf.org/external/np/sec/nb/1997/nb9712.htm
- [~] 2005 年 7 月 21 日人民币汇改：取消盯住美元，人民币一次性升值至 8.11 元/美元（此前长期在 8.27 左右）；升值幅度各来源写 2.0% 或 2.1%——算术上，8.27→8.11 约 1.97%，8.2765→8.11 约 2.05%。建议教学措辞："2005 年 7 月，人民币对美元一次性升值约 2%（8.27 → 8.11 元/美元），并转向参考一篮子货币的有管理浮动。" 我未取得中国人民银行当日公告原文。 — Wikipedia "Renminbi", https://en.wikipedia.org/wiki/Renminbi
- [~] 2015 年 8 月 11 日汇改：央行把人民币对美元中间价下调 1.9% 至 6.2298（前一日约 6.1162，据搜索结果中的二手报道），央行称为一次性调整；当日盘中市场汇率最多贬值约 1.9%。建议教学措辞："2015 年 8 月 11 日，央行把人民币对美元中间价一次下调约 1.9%，并改革中间价形成机制。"未取得央行原始公告。 — Wikipedia "Renminbi", https://en.wikipedia.org/wiki/Renminbi
- [V] 巨无霸指数：1986 年 9 月由《经济学人》的 Pam Woodall 创立，原本是对购买力平价（PPP）的"半开玩笑"式演示，此后每年发布 — Wikipedia "Big Mac Index"（转引 The Economist）, https://en.wikipedia.org/wiki/Big_Mac_Index
- [V] 计算方法：隐含汇率 = 外国巨无霸本币价格 ÷ 美国价格；隐含汇率与实际汇率之比决定"高估/低估"（The Economist 以瑞士 2023 年 7 月 6.70 瑞郎 ÷ 5.58 美元 = 隐含 1.20 瑞郎/美元 vs 市场 0.87 为例，瑞郎高估 38.5%） — Wikipedia "Big Mac Index", https://en.wikipedia.org/wiki/Big_Mac_Index
- [V] 最近一期（The Economist 数据文件日期 2026-07-01，即 2026 年 7 月期）：美国巨无霸 6.22 美元；中国 26.50 元；市场汇率 6.7708 元/美元；中国巨无霸折合 3.91 美元；The Economist 另列"按人均 GDP 调整"的指数，中国对美元为 −23.8%。**隐含 PPP 汇率 = 26.50 ÷ 6.22 ≈ 4.26 元/美元；原始指数显示人民币低估 4.26/6.77 − 1 ≈ −37.1%（本人算术）** — The Economist big-mac-data, big-mac-adjusted-index.csv, https://github.com/TheEconomist/big-mac-data
- [V] 上一期（2026-01-01，2026 年 1 月期）：美国 6.12 美元；中国 25.50 元；汇率 6.9627；隐含 PPP 汇率 ≈ 4.17；原始指数低估约 −40.2%（本人算术）；GDP 调整后指数对美元 −25.1% — 同上, https://github.com/TheEconomist/big-mac-data
- [~] 两期相差不要拼成序列；课文用一期并写清日期（建议用 2026 年 7 月期）。解读上要小心：原始指数不控制"穷国的非贸易品价格本来就低"（这是标准的巴拉萨—萨缪尔森直觉，我在本调研中**未核实其权威表述**，课文若用须自行从第一性原理推导，不要挂靠来源），The Economist 因此另列"按人均 GDP 调整"的指数，调整后中国对美元的低估约 24%（−23.8%）。**不得**据此说"人民币被低估 37% 就是被操纵"。 — 同上, https://github.com/TheEconomist/big-mac-data

本节写课时可用的最强一例：2026 年 7 月巨无霸——美国 6.22 美元 vs 中国 26.5 元（按市场汇率仅 3.91 美元），隐含 PPP 汇率 4.26 vs 市场 6.77；以及广场协议后美元已贬值 40% 而美国贸易逆差 1986–87 仍在恶化（Frankel）。

---

## D. 不可能三角与国际收支（服务第 20 课）

- [V] 不可能三角（trilemma）：汇率稳定、货币政策独立、资本市场开放三者之间存在"stark tradeoff"，三者只能同时实现两个（"三选二"是标准读法，Obstfeld 等的摘要措辞为 tradeoff 而非 "choose two"）；他们用 130 多年国际利率联动数据检验，结论是历史大体支持三角约束 — Maurice Obstfeld, Jay C. Shambaugh, Alan M. Taylor, "The Trilemma in History: Tradeoffs among Exchange Rates, Monetary Policies, and Capital Mobility", NBER WP 10396 (Mar 2004), Review of Economics and Statistics (2005), https://www.nber.org/papers/w10396
- [V] 经常账户差额 = 国民储蓄 − 国内投资（CA = S − I）：国民账户恒等式，无需来源。含义：经常账户赤字 ⇔ 国内投资大于国内储蓄，缺口由外国资金弥补（金融账户净流入）；这里的 S 含居民、企业与政府储蓄，故"赤字"不能只归因于某一部门或某一贸易伙伴。 — 数学/会计恒等式（不依赖外部来源）
- [V] 美国：2025 年经常账户赤字 1.12 万亿美元，较 2024 年缩小 693 亿美元（5.8%），占当期美元 GDP 的 3.6%（2024 年为 4.0%）；2026-03-25 发布。BEA 预定 2026-06-24 做年度修订，**我未取到修订后的 2025 数**，课文须注明"据 2026 年 3 月公布数" — BEA, "U.S. International Transactions, 4th Quarter and Year 2025", https://www.bea.gov/news/2026/us-international-transactions-and-investment-position-4th-quarter-and-year-2025
- [V] 中国：2025 年经常账户顺差 7,350 亿美元，与 GDP 之比 3.7%（国家外汇管理局 2026-03-27 发布《2025 年中国国际收支报告》） — 中国政府网转载, https://www.gov.cn/lianbo/202603/content_7064062.htm

本节写课时可用的最强一例：同一个恒等式 CA = S − I 并排看两个数——美国 2025 年赤字占 GDP 3.6%（据 2026-03 公布数），中国 2025 年顺差占 GDP 3.7%（国家外汇管理局）：一个国家投资大于储蓄，另一个国家储蓄大于投资。

---

## E. 增长理论：索洛、罗默、鲍莫尔（服务第 21 课 增长）

- [V] Solow (1956), "A Contribution to the Theory of Economic Growth", Quarterly Journal of Economics 70(1): 65–94；Solow (1957), "Technical Change and the Aggregate Production Function", Review of Economics and Statistics 39(3): 312–320 — EconPapers 记录, https://econpapers.repec.org/RePEc:oup:qjecon:v:70:y:1956:i:1:p:65-94. ；JSTOR 期卷页 https://www.jstor.org/stable/i333159
- [~] 1909–1949 年美国每工时总产出的增长中，约 87.5%（"八分之七"）归因于技术变化（Solow 用词包括生产函数的任何移动），其余 12.5% 归因于资本使用增加。我**未能读到 1957 年原文**（可获取的全文 PDF 需登录）；该数字有两份二手来源一致（ISI/Garfield 1988 文章写 "seven-eighths"；另一份综述写 87.5%）。另有单一二手来源称 Hogan (1958) 指出算术错误，修正后约 90%——未核实。建议教学措辞："索洛 1957 年的估算：1909–1949 年美国每工时产出的增长，约八分之七不能用资本积累来解释，只能归给广义的'技术进步'。" — Eugene Garfield, Current Contents/Citation Classic essay (1988), https://garfield.library.upenn.edu/essays/v11p123y1988.pdf
- [V] 1987 年诺贝尔经济学奖授予 Robert M. Solow，获奖理由 "for his contributions to the theory of economic growth" — Wikipedia, "List of Nobel Memorial Prize laureates in Economics"（转录诺贝尔奖官方措辞）, https://en.wikipedia.org/wiki/List_of_Nobel_Memorial_Prize_laureates_in_Economics
- [V] Romer (1990), "Endogenous Technological Change", Journal of Political Economy 98(5, Part 2): S71–S102。摘要要点：技术（想法）不是普通商品也不是公共品，而是**非竞争的（nonrival）、部分可排他的**投入；非竞争性引入的非凸性使价格接受者式的完全竞争无法成立，均衡是垄断竞争；主要结论：人力资本存量决定增长率，均衡中投入研究的人力资本过少，融入世界市场会提高增长率，仅人口大不足以产生增长 — EconPapers, https://econpapers.repec.org/RePEc:ucp:jpolec:v:98:y:1990:i:5:p:s71-102 ；全文：https://paulromer.net/posts/2015/pdf/Endogenous.pdf
- [V] 2018 年诺贝尔经济学奖：William D. Nordhaus "for integrating climate change into long-run macroeconomic analysis"；Paul M. Romer "for integrating technological innovations into long-run macroeconomic analysis" — Wikipedia, "List of Nobel Memorial Prize laureates in Economics"（转录官方措辞）, https://en.wikipedia.org/wiki/List_of_Nobel_Memorial_Prize_laureates_in_Economics
- [V] Lucas (1988), "On the Mechanics of Economic Development", Journal of Monetary Economics 22(1): 3–42（只核实了书目，**未核实内容表述**，不要转述其结论） — EconPapers, https://econpapers.repec.org/RePEc:eee:moneco:v:22:y:1988:i:1:p:3-42
- [~] 鲍莫尔成本病：Baumol & Bowen 1965 AER 论文 "On the Performing Arts: The Anatomy of Their Economic Problems"（AER 55(1/2): 495–502）与 1966 年 MIT Press 专著 *Performing Arts, The Economic Dilemma*。Wikipedia 引 1965 年论文原文："演奏舒伯特四重奏的小提琴手的每工时产出在标准音乐厅里是相对固定的"（"Schubert quartet"）。**通行说法里的"莫扎特弦乐四重奏/五重奏"在我读到的来源里没有一处出自原文**（搜索结果里同一例子既有四重奏也有五重奏版本）。建议教学措辞："一首弦乐四重奏，今天仍然需要四位演奏者、演奏同样长的时间（Baumol 与 Bowen 用的是舒伯特四重奏的例子）；而别的行业的工人每小时产出年年增加，工资随之上涨，于是这类服务相对变贵。"（最后一句是机制，不是来源的引文。） — Wikipedia "Baumol's cost disease"（引 AER 1965）, https://en.wikipedia.org/wiki/Baumol%27s_cost_disease

本节写课时可用的最强一例：罗默"想法是非竞争的"——同一个想法（如一个公式）可被所有人同时使用而不被用掉，所以知识的收益随使用者增加而放大，这解释了为什么索洛模型里的"残差"可以被理论化；配合 Romer 1990 的摘要要点。

---

## F. 长期数据与增速算术（服务第 21 课）

- [V] Maddison Project Database 2023（Bolt & van Zanden 2024, "Maddison style estimates of the evolution of the world economy: A new 2023 update", Journal of Economic Surveys, doi:10.1111/joes.12618）：覆盖 169 个国家，至 2022 年；单位为 2011 年价格的国际美元（international-$ at 2011 prices） — 格罗宁根大学 GGDC, https://www.rug.nl/ggdc/historicaldevelopment/maddison/releases/maddison-project-database-2023 ；OWID 图表说明 https://ourworldindata.org/grapher/gdp-per-capita-maddison
- [V] Maddison 2023 版，人均 GDP（2011 国际美元），中国：1820 年 882；1950 年 799；2018 年 15,977；2022 年 19,238。美国：1820 年 2,674；1950 年 15,240；2018 年 55,455；2022 年 58,487。（**同一数据库、同一口径；不要与 Maddison 2020 版或 1990 国际美元的老数字混用**） — OWID（Maddison Project Database 2023）, https://ourworldindata.org/grapher/gdp-per-capita-maddison-project-database 与 https://ourworldindata.org/grapher/gdp-per-capita-maddison
- [V] Maddison 2023 版，1820 → 2018 年人均 GDP（2011 国际美元）：英国 3,306 → 38,705；德国 2,041 → 46,377；法国 1,809 → 38,555；日本 1,317 → 38,404；印度 937 → 7,046；韩国 816 → 38,214；巴西 867 → 14,198 — 同上 OWID, https://ourworldindata.org/grapher/gdp-per-capita-maddison
- [V] 据上述数字的算术（本人算术）：1820→2018，中国 ×18.1（年均 1.47%），美国 ×20.7（年均 1.54%）；1820 年美国约为中国的 3.0 倍，2018 年约 3.5 倍；1950 年美国约为中国的 19 倍；1950→2022 中国年均 4.5%，美国年均 1.9%。——说明"一两个百分点的年增速，复利两个世纪就是 20 倍"。 — 本人算术（据上两条 OWID 的 Maddison 2023 数字）, https://ourworldindata.org/grapher/gdp-per-capita-maddison
- [V] 70 法则：翻倍时间 ≈ ln2 ÷ ln(1+g) ≈ 0.693/g ≈ 70 ÷（以百分数计的 g）。数学事实，无需来源。 — 数学事实（无需外部来源）
- [V] 用真实数据演示（世界银行"人均 GDP，不变 2015 美元"，NY.GDP.PCAP.KD，更新于 2026-10-08；增速为本人算术）：中国 1978 年 386.2 → 2018 年 9,798.6（×25.4，年均 8.42%，70 法则预测翻倍约 8.3 年；精确复利 8.6 年）；→ 2024 年 13,119.1（1978–2024 年均 7.97%）。韩国 1960 年 1,037.7 → 2018 年 32,852.9（×31.7，年均 6.14%，翻倍约 11.4 年）；→ 2024 年 37,048.4（1960–2024 年均 5.75%）。加纳 1960 年 1,100.8 → 2018 年 1,915.5（×1.74，年均 0.96%，翻倍约 73 年）；→ 2024 年 2,173.0 — World Bank, https://api.worldbank.org/v2/country/CHN;KOR;GHA/indicator/NY.GDP.PCAP.KD?format=json&date=1960:2024
- [V] 韩国与加纳 1960 年人均 GDP 相近，**该说法成立**：现价美元，韩国 158.8、加纳 174.9（韩国约为加纳的 91%）；不变 2015 美元，韩国 1,037.7、加纳 1,100.8（约 94%）。到 2018 年（不变 2015 美元）韩国 32,853、加纳 1,915，相差约 17 倍；2024 年现价美元：韩国 36,238.6、加纳 2,419.3 — World Bank, NY.GDP.PCAP.CD, https://api.worldbank.org/v2/country/KOR;GHA/indicator/NY.GDP.PCAP.CD?format=json&date=1960:2024
- [~] 注意：韩国现价美元数字对汇率很敏感——1961 年仅 94.2、1962 年 106.6（世界银行同一序列），所以不要写"完全相同"。建议教学措辞："1960 年前后，韩国和加纳的人均收入都只有一百多美元，水平相近；半个多世纪后，韩国的人均收入是加纳的十几倍。" — World Bank, https://api.worldbank.org/v2/country/KOR;GHA/indicator/NY.GDP.PCAP.CD?format=json&date=1960:2024
- [V] 世界与中国人均 GDP（世界银行，现价美元，NY.GDP.PCAP.CD，更新于 2026-10-08）：世界 2022 年 12,876.2；2023 年 13,313.9；2024 年 13,717.1。中国 2023 年 12,951.2；2024 年 13,293.1（约为世界平均的 96.9%，本人算术） — World Bank, https://api.worldbank.org/v2/country/WLD;CHN/indicator/NY.GDP.PCAP.CD?format=json&date=2022:2024

本节写课时可用的最强一例：韩国 vs 加纳——1960 年两国人均收入相近（现价美元 158.8 vs 174.9），2018 年（不变价）32,853 vs 1,915；年均增速 6.14% vs 0.96%，再用 70 法则翻译成"翻倍要 11 年还是 73 年"。

---

## G. 跨国差距：Hall–Jones、Pritchett、条件收敛（服务第 21 课）

- [V] Hall & Jones 1999：1988 年，127 个国家中，人均产出最高的五国比最低的五国高 31.7 倍（几何平均）；资本密集度差异贡献 1.8 倍、人均人力资本差异贡献 2.2 倍、**生产率（索洛残差）差异贡献 8.3 倍**；若没有生产率差异，最富五国只会比最穷五国高约 4 倍。美国对尼日尔：1988 年人均产出高 35 倍以上，其中资本密集度贡献 1.5、教育贡献 3.1、生产率残差 7.7。更深一层，他们把资本积累与生产率的差异归因于制度与政府政策，称为"社会基础设施"（social infrastructure） — Robert E. Hall, Charles I. Jones, "Why Do Some Countries Produce So Much More Output Per Worker than Others?", Quarterly Journal of Economics 114(1): 83–116 (1999)（数字取自全文 PDF）, https://www.depfe.unam.mx/doctorado/teorias-crecimiento-desarrollo/hall_jones_1999.pdf ；QJE 记录 https://econpapers.repec.org/RePEc:oup:qjecon:v:114:y:1999:i:1:p:83-116
- [V] Pritchett 1997：1870–1990 年，最富国与最穷国的人均收入之比由约 9:1 上升到约 45:1；最富国与其余各国的平均收入差距由 1,286 美元扩大到 12,000 美元（近十倍），人均收入对数的标准差翻了一番 — Lant Pritchett, "Divergence, Big Time", Journal of Economic Perspectives 11(3): 3–17 (Summer 1997), https://www.aeaweb.org/articles?id=10.1257/jep.11.3.3
- [V] 条件收敛约每年 2%：Barro 称国家间人均 GDP 差距以约每年 2% 的速度收敛（"iron law of convergence"）；2% 的速度意味着缩小一半差距要 35 年、缩小 90% 要 115 年。该速度在同质样本（如美国各州）中表现为无条件（绝对）收敛；在 98 国横截面中约 2% 的速度是在**控制了一系列变量之后**得到的（Barro & Sala-i-Martin 1992 "Convergence", Journal of Political Economy, 表 3）；Barro 2012 的更新面板估计条件收敛率在 1.7%–2.4% 之间。Barro 的措辞是：绝对（无条件）收敛只见于长期稳态特征较为同质的样本，对差异大的国家需要先控制各类变量 — Robert J. Barro, "Convergence and Modernization Revisited", NBER WP 18295 (Aug 2012)（取自 PDF 全文）, https://www.nber.org/papers/w18295

本节写课时可用的最强一例：Hall–Jones 的 31.7 = 1.8 × 2.2 × 8.3——富国五强比穷国五强高 31.7 倍，但"资本×教育"只解释 4 倍，剩下 8.3 倍是"同样的投入产出不同"，对着第 20、21 课的 Solow 残差。

---

## H. GDP 的度量（服务第 22 课 度量与分配）

- [V] 库兹涅茨 1934 年国民收入报告原文（U.S. Senate Document No. 124, 73rd Congress, 2nd Session, "National Income, 1929–1932", p. 7，1934 年 1 月 4 日送交参议院）："The welfare of a nation can, therefore, scarcely be inferred from a measurement of national income as defined above." 紧接此句之前，他给出理由：经济福利不知道个人收入分配就无法充分衡量，而且任何收入度量都不估计收入的"反面"，即赚取收入所付出努力的强度与不愉快程度。（美国联邦政府文件，属公有领域；措辞含 "therefore"，不少转引漏掉了它。） — FRASER (Federal Reserve Bank of St. Louis) 扫描件, https://fraser.stlouisfed.org/title/971 （PDF：https://fraser.stlouisfed.org/files/docs/publications/natincome_1934/19340104_nationalinc.pdf ）
- [V] 同一报告对"计入什么"的界定：其估计"主要只涵盖成果出现在市场上的努力"；**主妇及其他家庭成员的服务**被刻意省略（报告承认其总量"必定相当可观"，足以显著影响国民收入估计，但这些服务属于家庭生活而非商业活动，且"没有可靠的估值基础"；他还指出，市场经济收缩、家庭内活动扩张时，这一省略会削弱国民收入作为生产率指标的价值）；**非法活动的收入**（盗窃、非法毒品交易、私酒等）不作为国民收入的正当组成部分。（约在报告第一部分 "Concept, Scope, and Method" 的 pp. 5–7） — 同上 FRASER 扫描件, https://fraser.stlouisfed.org/title/971
- [V] GDP 的定义：一国在一定时期内生产的最终商品与服务的价值（BEA 的表述："the value of the final goods and services produced in the United States is the gross domestic product"）。BEA 该页不列"不计入什么" — BEA, "Gross Domestic Product", https://www.bea.gov/resources/learning-center/what-to-know-gdp
- [V] 库兹涅茨 1971 年诺贝尔经济学奖："for his empirically founded interpretation of economic growth"（我读到的是被截短的转录） — Wikipedia, "List of Nobel Memorial Prize laureates in Economics", https://en.wikipedia.org/wiki/List_of_Nobel_Memorial_Prize_laureates_in_Economics
- [V] 中国 2025 年 GDP：1,401,879 亿元，按不变价格计算比上年增长 5.0%（初步核算，国家统计局 2026-01-19）；年末全国人口 140,489 万人，比上年末减少 339 万人（出生人口 792 万，死亡 1,131 万） — 国家统计局 2026-01-19 发布的 2025 年全年国民经济初步核算结果页面, https://www.stats.gov.cn/xxgk/sjfb/zxfb2020/202601/t20260119_1962330.html
- [V] 中国 2025 年人均 GDP：99,665 元，比上年增长 5.1%（国家统计局《2025 年国民经济和社会发展统计公报》，2026-02-28 发布）。注：此句我经媒体页面转引公报原文核实，国家统计局 1 月 19 日快报页面本身**不含**人均 GDP；用总数除年末人口得 99,786 元（本人算术），与官方 99,665 元略有差别，因官方按年平均人口计算 — 扬州晚报网转引公报, https://www.yzwb.net/news/yw/202602/t20260228_326363.html
- [V] 世界银行世界人均 GDP（现价美元，最近年份 2024）：13,717.1 美元（2023 年 13,313.9）；见 F 节 — World Bank, https://api.worldbank.org/v2/country/WLD/indicator/NY.GDP.PCAP.CD?format=json&date=2022:2024

本节写课时可用的最强一例：库兹涅茨 1934 年自己写下的两个排除项——"主妇的服务"（不在市场上）与"非法活动收入"——再加那句"福利很难从国民收入推断出来"，用 1934 年原话开场最有力。

---

## I. 不平等的度量：基尼系数与最高收入份额（服务第 22 课）

- [V] 基尼系数定义：衡量收入（或在某些情况下消费支出）分配偏离完全平等的程度；洛伦兹曲线（累计收入占比按从穷到富排序）与完全平等线之间的面积；0 表示完全平等，100（或 1）表示完全不平等（世界银行序列用 0–100，各国官方常用 0–1，**比较前先看量纲**）；世界银行注明收入分配通常比消费分配更不平等，因此"收入基尼"与"消费基尼"不可直接比较 — World Bank, SI.POV.GINI metadata, https://api.worldbank.org/v2/sources/2/series/si.pov.gini/metadata
- [V] 世界银行基尼估计（SI.POV.GINI，0–100，更新于 2026-10-08）：中国 2022 年 36.0（2021 年 35.8；2018 年 38.5）；美国 2024 年 41.8（2023 年 41.8；2022 年 41.7）；瑞典 2023 年 29.3（2022 年 31.6）；南非 2022 年 54.1（2014 年 59.6；2010 年 60.9；2005 年 65.0）；巴西 2024 年 50.3（2023 年 51.5；2022 年 51.9）。**各国取用收入还是消费、税前还是税后不同，我未能逐国核实世界银行的口径**；不要把这些数字与各国官方基尼放在同一张表里 — World Bank, https://api.worldbank.org/v2/country/CHN;USA;SWE;ZAF;BRA/indicator/SI.POV.GINI?format=json&date=2015:2025
- [V] 美国官方（Census Bureau《Income in the United States: 2024》，2025-09-09 发布）：家庭**税前货币收入**（money income，不含非现金福利）基尼 2024 年 0.488（2023 年 0.485，两年差异不显著）；**税后**基尼 2024 年 0.446（2023 年 0.442），比税前低 8.7%；按家庭规模调整（equivalence-adjusted）的税前基尼 2024 与 2023 年均为 0.465。——同一个美国，不同口径（0.488 / 0.446 / 0.465 / 世界银行 41.8）相差可达 5–7 个基尼点 — U.S. Census Bureau, Report P60-286（取自 PDF 表 A-3 与表 B-3）, https://www.census.gov/library/publications/2025/demo/p60-286.html
- [V] WID（World Inequality Database，经 OWID 加工，2026-06-18 更新）：美国税前国民收入最高 1% 的份额，1980 年 10.42%；2000 年 17.34%；2011 年 18.08%；2023 年 20.73%（OWID 的 2024 年同值 20.73%，应视为沿用）。最高 10% 的份额：2000 年 42.73%，2024 年 46.76%。口径：税前国民收入（扣除养老金/社保缴款后加回待遇；含企业留存利润与自有住房的估算租金），非 Census 的家庭货币收入 — Our World in Data / WID, https://ourworldindata.org/grapher/income-share-top-1-before-tax-wid 与 https://ourworldindata.org/grapher/income-share-top-10-before-tax-wid
- [~] 中国（同一 WID 序列）：最高 1% 份额 2000 年 10.5%、2010 年 15.24%、2011 年 14.71%；最高 10% 份额 2000 年 36%、2010 年 42.95%。我只取到 2011 年及之前的中国数值，**不知道最近年份**。建议教学措辞："WID 估计，约 2010 年前后中国最高 1% 的人拿走税前国民收入的 15% 左右、最高 10% 约 43%。"——不得写成最近年份的值，也不得与国家统计局基尼并列比较。 — Our World in Data / WID, https://ourworldindata.org/grapher/income-share-top-1-before-tax-wid
- [~] 皮凯蒂：*Le capital au XXIe siècle*（Seuil，2013 年 8 月）；英译 *Capital in the Twenty-First Century*（Harvard University Press，2014 年 4 月，Arthur Goldhammer 译）。核心命题：当资本回报率 r 长期高于增长率 g，财富趋于集中 — Wikipedia "Capital in the Twenty-First Century", https://en.wikipedia.org/wiki/Capital_in_the_Twenty-First_Century
- [~] 对 r > g 的主要批评（Rognlie）：发达国家净资本收入份额的长期上升**完全来自住房**；扣除折旧后的"净"回报，除住房外净资本收入份额近于零或略为负；他认为皮凯蒂的假说只有在净替代弹性大于 1 时才成立，而这与多数估计不符。其他批评者：Acemoglu & Robinson（制度比 r vs g 更重要）、Summers（低估资本收益递减）、Homburg（财富≠资本，上升的财富/收入比反映地价）。建议教学措辞："皮凯蒂说 r>g 会让财富越来越集中；批评者如 Rognlie 指出，扣除折旧后，资本收入占比的上升几乎全来自住房——这场争论至今没有定论。" — Matthew Rognlie, "Deciphering the Fall and Rise in the Net Capital Share", Brookings Papers on Economic Activity (Spring 2015), https://www.brookings.edu/articles/deciphering-the-fall-and-rise-in-the-net-capital-share ；批评者名单：Wikipedia, https://en.wikipedia.org/wiki/Capital_in_the_Twenty-First_Century
- [~] "大象曲线"：Lakner & Milanovic 利用 1988–2008 年各国住户调查，2008 年全球基尼约 70.5（较 1988 年下降约 2 点）；若调整顶层收入低报，则近 76，下降趋势几乎消失。"赢家"是 1988 年全球中位数附近的各国十分位组（其中约 90% 的人口在亚洲），"输家"是 1988 年全球第 85 百分位附近的十分位组（其中近 90% 的人口在成熟经济体）。争议：（一）曲线比较的是"各百分位上的不同的人"，并非同一批人；（二）原图只覆盖约 80% 的世界人口，后续更新版覆盖 97.5%；（三）住户调查对顶层与底层不可靠，基于税收数据的估计（WID）给出不同的顶层图景，且"仍有争议"；（四）曲线形状可能被过度解读。建议教学措辞："1988–2008 年全球收入增长最快的是新兴经济体的中间群体，而富国中下层增长较慢——这一形状被称为'大象曲线'，但它有数据覆盖和解读上的争议。" — Christoph Lakner, Branko Milanovic, "Global Income Distribution: From the Fall of the Berlin Wall to the Great Recession", World Bank Policy Research WP 6719 (2013); World Bank Economic Review 30(2): 203–232 (2016), https://ideas.repec.org/p/wbk/wbrwps/6719.html ；争议点：Brookings, "What's happening to the world income distribution? The elephant chart revisited", https://www.brookings.edu/articles/whats-happening-to-the-world-income-distribution-the-elephant-chart-revisited/

本节写课时可用的最强一例：同一个美国、同一年（2024），Census 税前货币收入基尼 0.488，税后 0.446（低 8.7%），按家庭规模调整 0.465，世界银行 41.8——"基尼系数不是一个数，是一个数加一份口径说明"。

---

## J. 贫困（服务第 22 课）

- [V] 2022 年上调：世界银行 2022-05-02 宣布，国际极端贫困线由 $1.90/天（2011 PPP）调为 **$2.15/天（2017 PPP）**，2022 年 9 月起用于其头条贫困数字 — World Bank factsheet "An Adjustment to Global Poverty Lines"（2022-05-02，2022-09-14 更新）, https://www.worldbank.org/en/news/factsheet/2022/05/02/fact-sheet-an-adjustment-to-global-poverty-lines
- [V] 2025 年上调：世界银行 2025-06-05 的更新把国际贫困线定为 **$3.00/天（2021 PPP）**，取代 $2.15（2017 PPP）；中低收入国家线 $3.65 → $4.20，中高收入国家线 $6.85 → $8.30；2022 年约 8.38 亿人生活在新线以下，而在 $2.15 线下此前的估计为 7.13 亿 — World Bank factsheet "June 2025 Update to Global Poverty Lines", https://www.worldbank.org/en/news/factsheet/2025/06/05/june-2025-update-to-global-poverty-lines
- [V] 全球极端贫困率，**$3.00/天（2021 PPP）同一口径**（世界银行 SI.POV.DDAY，更新于 2026-10-08）：1990 年 43.4%；2000 年 36.2%；2010 年 21.0%；2022 年 10.9%；2023 年 10.5%；2024 年 10.1%。中国同口径：1981 年 97%；1990 年 83.1%；2010 年 20.6% — World Bank, https://api.worldbank.org/v2/country/WLD;CHN/indicator/SI.POV.DDAY?format=json&date=1981:2024
- [V] 全球极端贫困，**$2.15/天（2017 PPP）口径**：2019 年全球极端贫困率 8.4%（旧口径 8.7%），人数 6.48 亿 — World Bank Data Help Desk, "What is the international poverty line?", https://datahelpdesk.worldbank.org/knowledgebase/articles/746163-what-is-the-international-poverty-line
- [~] 两条线的数字**不可拼成一个序列**，也不能用 $3.00 线的 1990 年数字对比 $2.15 线的 2019 年数字。建议教学措辞："按世界银行 2025 年的新标准（每天 3 美元，2021 年购买力平价），1990 年全球约 43% 的人口处于极端贫困，2024 年约 10%。"（引用时写明这是一个口径下的两个年份。） — 同上两条 World Bank 数据, https://api.worldbank.org/v2/country/WLD/indicator/SI.POV.DDAY?format=json&date=1990:2024
- [V] 中国：世界银行《China Overview》原话："自 1978 年中国改革开放以来，GDP 年均增长超过 9%，使**近 8 亿人（almost 800 million）**摆脱极端贫困，并使中国从低收入国家转变为中高收入国家"；该句未注明贫困线；同页另给：2024 年有 15.2% 的人口日均支出低于 $8.30（2021 PPP，中高收入国家线，不是极端贫困线）。写课用"近 8 亿"，**勿自己用 1981 年占比乘人口来算** — World Bank, "China Overview", https://www.worldbank.org/en/country/china/overview

本节写课时可用的最强一例：贫困线本身会变——同一世界，2022 年在 $2.15 线（2017 PPP）下约 7.13 亿人，在 $3.00 线（2021 PPP）下约 8.38 亿人；"贫困人口"首先是一个口径选择。

---

## K. 效率与公平、收入与幸福（服务第 22 课）

- [V] Okun (1975) *Equality and Efficiency: The Big Tradeoff*（Brookings Institution, Washington, D.C.）p. 91 的比喻："The money must be carried from the rich to the poor in a leaky bucket." Okun 支持向较富者征税以帮助较穷者，但承认这一过程有损耗：征税与转移的行政成本，以及接受者与高收入者激励的改变 — Econlib, "Arthur M. Okun", https://www.econlib.org/library/Enc/bios/Okun.html
- [V] IMF 综述（Ostry, Berg, Tsangarides 2014, IMF Staff Discussion Note SDN/14/02, "Redistribution, Inequality, and Growth"）三条主要发现：（1）越不平等的社会再分配越多，故须区分市场不平等与净（税后转移后）不平等；（2）给定再分配水平，较低的净不平等与更快、更持久的增长稳健相关；（3）再分配总体上对增长"benign"，只有在极端情形下才有证据显示可能有直接负面影响，故再分配及其带来的不平等下降平均而言是促进增长的；对非极端的再分配，没有不利直接影响的证据。作者强调：这是跨国相关性，难以推断因果，未考察再分配的设计；文件声明观点属作者而不代表 IMF — IMF SDN/14/02（PDF 全文）, https://www.imf.org/external/pubs/ft/sdn/2014/sdn1402.pdf
- [~] Easterlin (1974) "Does Economic Growth Improve the Human Lot? Some Empirical Evidence"，载 David & Reder 编 *Nations and Households in Economic Growth*（Academic Press）：同一时点上，收入越高越幸福（个人间、国家间均如此）；但随时间推移，平均幸福并不随收入增长而上升（"伊斯特林悖论"） — Wikipedia "Easterlin paradox", https://en.wikipedia.org/wiki/Easterlin_paradox
- [V] Stevenson & Wolfers (2008)：用跨越数十年的多个数据集重新检验，发现各国平均主观幸福与人均 GDP 之间有明显正相关，**没有发现富国收益饱和的"平台"**；国家内部随时间的变化也是增长与幸福上升相伴；结论是绝对收入作用明显，相对收入比较的作用有限 — Betsey Stevenson, Justin Wolfers, "Economic Growth and Subjective Well-Being: Reassessing the Easterlin Paradox", NBER WP 14282 (Aug 2008), https://www.nber.org/papers/w14282
- [V] Kahneman & Deaton (2010)：Gallup-Healthways 幸福指数 45 万以上份美国回答；**生活评价**（life evaluation）随收入的对数持续上升，而**情绪福祉**（emotional well-being）在年收入约 7.5 万美元后不再上升；结论 "high income buys life satisfaction but not happiness"。注意：7.5 万美元只针对情绪福祉 — Daniel Kahneman, Angus Deaton, "High income improves evaluation of life but not emotional well-being", PNAS 107(38): 16489–16493 (2010), https://doi.org/10.1073/pnas.1011492107
- [V] Killingsworth (2021)：33,391 名在职美国成年人的 1,725,994 条经验取样报告；体验幸福与评价幸福都随收入的对数线性上升，"7.5 万美元以上没有幸福感平台的证据" — Matthew A. Killingsworth, "Experienced well-being rises with income, even above $75,000 per year", PNAS 118(4): e2016976118 (2021), https://doi.org/10.1073/pnas.2016976118
- [~] Killingsworth, Kahneman, Mellers (2023)，对抗性合作：重新分析 Killingsworth 的数据，发现**平台只出现在最不幸福的那部分人身上**；在较幸福的人群中，幸福感随收入对数稳步上升；他们还认为早先研究的指标有天花板效应，结果也许用"不幸福"来描述更恰当。争议标记：我**未核实**该文关于平台出现位置（约 10 万美元）与"最不幸福约 20%"的细节，不得写这两个数。建议教学措辞："两组原先结论相反的作者联手重新分析后发现：对大多数人，收入越高越幸福，并没有一道 7.5 万美元的天花板；只有最不幸福的那部分人，收入增加到一定水平后幸福感不再上升。" — Matthew A. Killingsworth, Daniel Kahneman, Barbara Mellers, "Income and emotional well-being: A conflict resolved", PNAS 120(10): e2208661120 (2023), https://doi.org/10.1073/pnas.2208661120

本节写课时可用的最强一例：Okun 的"漏水的桶"配上 IMF 2014 的检验——比喻问的是"漏多少"，IMF 的跨国数据说"适度再分配的漏损在宏观上不明显"（相关性，不是因果）；幸福感一例用 Kahneman–Deaton 的 7.5 万美元 vs Killingsworth 2021 / KKM 2023 的"平台只在最不幸福者身上"。

---

## L. 终章：经济学家共识与公众观点（服务第 23 课 新闻体检）

IGM 论坛（Clark Center Forum / Chicago Booth Economic Experts Panel）。以下均为美国面板，票数取自各调查页的面板成员表，**部分由我逐行点算**；已与二手报道交叉核对一致的有：2018 钢铝关税、2012 租金管制、2013 最低工资。命题措辞为英文原题的中文转述（带引号的是原题）。

- [V] 2018-03-12 钢铝关税：命题 "Imposing new US tariffs on steel and aluminum will improve Americans' welfare."——43 位成员，40 人作答（3 人未答）：强烈反对 28 人（70%），反对 12 人（30%），同意/强烈同意/不确定均为 0。二手报道把同一结果写成"占全体 43 人的 65% 强烈反对 + 28% 反对 = 93%" — Clark Center Forum, "Steel and Aluminum Tariffs", https://kentclarkcenter.org/surveys/steel-and-aluminum-tariffs/
- [V] 2024-04-30 三倍提高对华钢铝关税（三个问题，命题为转述）：46 位成员，41 人作答。（A）"能在五年内明显增加美国钢铁业就业"：同意 17 人（41.5%）、不确定 15、反对 7、强烈反对 2；（B）"会明显抬高钢铝及终端消费品价格"：强烈同意 10 + 同意 24 = 34 人（82.9%），不确定 6，反对 1；（C）"对美国经济的收益明显大于损失"：同意 2 人（含强烈同意 1），不确定 7，反对 23 + 强烈反对 8 = 31 人（75.6%），1 人无意见。注意 A 的结果显示专家们对"能增加就业"并不一边倒 — Clark Center Forum, "Tariffs", https://kentclarkcenter.org/surveys/tariffs/
- [V] 2012-02-07 租金管制：命题 "Local ordinances that limit rent increases for some rental housing units, such as in New York and San Francisco, have had a positive impact over the past three decades on the amount and quality of broadly affordable rental housing."——41 位成员：强烈反对 13 人，反对 20 人，不确定 3 人，同意 1 人，无意见 1 人，3 人未答；即 33/41（约 80%）反对或强烈反对，仅 1 人同意 — Clark Center Forum, "Rent Control", https://kentclarkcenter.org/surveys/rent-control/
- [V] 2012-12-04 碳税：命题（转述）"每吨 20 美元、每年上涨 4%、年收入约 1,500 亿美元的碳税，比把劳动所得边际税率提高同等收入所带来的有害净扭曲更少"——39 位成员，35 人作答：强烈同意 16 人，同意 18 人，不确定 1 人（作答者中 34/35 ≈ 97% 同意或强烈同意），4 人未答。注意这是"碳税 vs 提高劳动税"的**相对**命题，不是"应不应该征碳税" — Clark Center Forum, "Carbon Taxes II", https://kentclarkcenter.org/surveys/carbon-taxes-ii/
- [V] 2013-02-26 最低工资（**经济学家并不一边倒**的对照例子）：（A）"把联邦最低工资提高到每小时 9 美元会使低技能工人找工作明显更难"——38 位成员，34 人作答：同意 13（38.2%）、反对 12（35.3%）、不确定 9（26.5%）；占全部 38 人则为 34%/32%/24%；（B）命题称"把最低工资提高到 9 美元并与通胀挂钩的扭曲成本，相对于收益足够小"（原题后半截被截断，不得转述后半句）：强烈同意 2 + 同意 16 = 18 人（52.9%），不确定 12，反对 3，强烈反对 1 — Clark Center Forum, "Minimum Wage", https://kentclarkcenter.org/?p=2630
- [V] Sapienza & Zingales (2013)：把经济学专家的回答与具有全国代表性的美国人口样本的回答对比，两组答案相差 **35 个百分点**；意识形态和个人特征只能解释部分差距；差距在经济学家最一致、研究文献最多的问题上最大；告知受访者专家怎么想，几乎不改变其答案；普通人似乎怀疑专家答案背后未明说的假设 — Paola Sapienza, Luigi Zingales, "Economic Experts versus Average Americans", American Economic Review 103(3): 636–42 (2013), https://www.aeaweb.org/articles?id=10.1257/aer.103.3.636
- [~] 使用提醒：IGM 面板是一个**约 38–46 人（见上各调查页所列人数）的美国经济学教授小组**，不等同于"全体经济学家"；"同意/反对"按面板成员计，而非按他们的置信度加权（页面另有按置信度加权的视图，我没有读到加权数字）。建议教学措辞："在芝加哥大学 IGM 论坛的美国经济学家小组里，……（带日期与人数）。" — Clark Center Forum 各页（见上）

本节写课时可用的最强一例：2018-03-12 钢铝关税——40 位作答者中 0 人认为会改善美国人福利（28 强烈反对、12 反对）；再用 2013 年最低工资（13 同意 / 12 反对 / 9 不确定）作"经济学家也有真分歧"的反例，最后接 Sapienza–Zingales 的 35 个百分点：专家一致之处恰是公众分歧最大之处。

---

## COULD NOT VERIFY

以下说法本次**没有核实到**，写课时一律禁用（或只能照所述方式降格）：

- 斯穆特—霍利"涉及 2 万多种进口商品"：仅 Wikipedia 首段无引注。
- 世界贸易 1929–1934 下降 66% 的价值/数量口径，以及任何"实际贸易量下降 X%"的数字（二手书评里的 25%、约 30% 等未核实）；国联（League of Nations）一手数据、Kindleberger 的 75 国进口序列未取得。
- Hogan (1958) 把索洛 87.5% 修正为约 90%；索洛 1957 年原文的直接引文（"87½ per cent"）——仅有二手转述。
- 用户任务书里的贸易收益"2–3%""2–10%"区间（来源只支持 2%–8%，以及 Handbook 中的 1.8%/4.4%/8.3%）；Handbook 章节正文表格本体未直接读到。
- 日元"240 → 120"的一手来源与精确日期；广场协议后"1987 年内到 120"的说法（二手资料多指 1988 年初）。
- 泰铢 1997 年之后更长期的贬值幅度（如"从约 25 到约 56 泰铢/美元""贬值一半以上"）：IMF 页面只给出 7 月内约 20%。
- 索罗斯在黑色星期三的盈利单位（英镑还是美元）与精确数额；英格兰银行动用外汇储备的总额；HM Treasury 原始文件中的 33 亿英镑引文页。
- 2005 年 7 月 21 日、2015 年 8 月 11 日中国人民银行公告原文（升值/贬值幅度仅有二手来源）；2015 年前一日中间价 6.1162 的原始出处。
- 国家统计局官方基尼系数（2022 年 0.467、2023 年 0.465 等）：只在 Statista 转述中见到，未在国家统计局原始页面核实，**禁用**。
- 中国 2025 年人均 GDP 折合美元（13,953 美元之类）：只在搜索摘要中见到，未在公报文本核实。
- 世界银行各国基尼的福利口径（收入 vs 消费、税前 vs 税后）：世界银行序列说明里只有总体说明，未逐国核实。
- WID：中国最近年份（2011 年之后）的最高 1%/10% 份额；WID 美国 2024 年值是否为沿用；是否为"等分成人"口径（OWID 页面未明示）；WIR 2026 中关于中国的数字（仅有 Voronoi 二手："最高 10% 约 43%、后 50% 约 14%"）。
- 皮凯蒂《21 世纪资本论》正文中 r、g 的具体数值（如"r 约 4–5%，g 约 1–2%"）：未核实，禁用。
- Maddison 2023 版：1978 年的中国人均 GDP（OWID 抓取只有 1820、1950、2018、2022 等基准年）；"世界平均"人均 GDP 的 1820 年与 2018 年数；西欧总量；1950 年中美之外各国的数字。
- 世界银行：1990 年在 $2.15（2017 PPP）线下的全球极端贫困率与人数；中国在 $3.00 线下的近年数字（API 返回 0，疑为四舍五入，不可写"中国极端贫困为零"）；"中国使近 8 亿人脱贫"所对应的具体贫困线与年份区间。
- Killingsworth–Kahneman–Mellers (2023) 的"约 10 万美元""最不幸福的 20%"细节。
- Lucas (1988) 的论点内容；Caselli (2005) 的跨国核算结论（未调研）；Caplan《理性选民的神话》的数字（未调研）；Mundell (1963)、Fleming (1962) 的原文书目与页码（未核实）。
- 环境损耗不计入 GDP、地下经济规模：未取得权威来源（BEA 页面不列排除项；Kuznets 只涉及家务与非法活动）。
- Yale Budget Lab 其余各期数字：2026 年 1 月期"17.5%、1932 年以来最高"、2026 年 4 月期"11.8%（前替代）"、"2026-08-24 期 10.9%/9.0%"——仅在搜索摘要中见到，**未读到原文**；最高法院对 IEEPA 关税的裁决日期与内容也未直接核实（只从 Wharton 页面知道 IEEPA 关税已撤销并须退款）。
- BEA 2026-06-24 年度修订后的 2025 年美国经常账户数；2025 年中国经常账户的季度/月度细分；国家外汇管理局 2024 年对照数（搜索摘要显示 4,220 亿美元、2.2%，未在官方页面核实）。
- Flaaen 等 AER 发表版中"每岗位成本"的最终数字（本文件只核实到 NBER 工作论文版 815,000/817,000/820,000）。
- Frankel & Romer 1999 的具体系数与"贸易占 GDP 每升 1 个百分点收入增加 X%"之类的说法。
- 本调研未使用 PWT（Penn World Table）核对韩国/加纳 1960 年数字，仅用世界银行 WDI。
