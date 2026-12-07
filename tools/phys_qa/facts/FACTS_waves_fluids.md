# FACTS_waves_fluids.md — 《物理的逻辑》课 07–09 事实底稿

研究日期：2026-12-07 · 研究员 R1

**写课人只可使用本文件内容。** 未在本文件中出现、或列在文末 COULD NOT VERIFY 的说法，一律不得写入课文。

标记说明：
- `[V]` = 研究员打开了页面，并在页面里看到了该数字/措辞。
- `[~]` = 只有检索摘要/二手来源、来源之间有分歧、或只核到一部分；条目里写清分歧，按「建议教学措辞」写。
- `## COULD NOT VERIFY` = 没核到的预设项，禁止写入课文。
- 「更正：…」= 主编预设有误，已按来源纠正。

## 课 07 · 振动与共振

- [V] 塔科马海峡大桥（第一座）1940-07-01 通车，1940-11-07 垮塌：上午约 9:45（PST）在强风中开始扭转摆动，主跨约 11:00 坠入普吉特湾；当时风速约 40 mph（64 km/h）；破坏模式为扭转（torsional）——桥面一侧升、另一侧降，中线不动。唯一死亡的是一只名叫 Tubby 的可卡犬（被留在车里）。 — Wikipedia "Tacoma Narrows Bridge (1940)", https://en.wikipedia.org/wiki/Tacoma_Narrows_Bridge_(1940)
  - 建议教学措辞：1940 年 11 月 7 日，通车才四个月的塔科马海峡大桥在每小时约 64 公里的风中扭成麻花后坠落。
- [V] 主流解释是气动弹性颤振（aeroelastic flutter）——一种自激振荡，振幅无界增长；旧的「涡脱落造成简单共振」说法被认为是错的；AAPT 的指南写道该垮塌「was not a case of resonance」。经典参考：K. Billah & R. Scanlan (1991), "Resonance, Tacoma Narrows Bridge Failure, and Undergraduate Physics Textbooks", Am. J. Phys. 59(2):118–124。 — 同上
  - 建议教学措辞：塔科马桥常被当成「共振」的例子，但工程界的解释是「颤振」：桥自己的扭动从风里不断吸取能量——不是风恰好按桥的固有频率推它。
- [V] 伦敦千禧桥 2000-06-10 开放，开放当天约 9 万人过桥、桥上同时最多约 2 000 人；行人不自觉地让步伐与桥的横向摆动同步，形成正反馈（"synchronous lateral excitation"）；2000-06-12（开放两天后）关闭，近两年后于 2002-02-22 重开。改造（2001-05 至 2002-01，耗资 500 万英镑）加装 37 个黏滞流体阻尼器与 52 个调谐质量阻尼器；原造价 1 820 万英镑。后续试验人群最多 275 人，最大摆幅约 70 mm。 — Wikipedia "Millennium Bridge, London", https://en.wikipedia.org/wiki/Millennium_Bridge,_London
  - 建议教学措辞：桥一晃，人就跟着晃的节奏迈步，人一迈步，桥就晃得更厉害——这是「人和桥锁在了一起」。
- [V] 布劳顿吊桥（索尔福德附近）1831-04-12 垮塌：第 60 步枪团（60th Rifles）74 人的分队四列纵队齐步过桥；约 40 人落入浅河或撞上链条，无人死亡，20 人受伤（6 人重伤）。调查发现一根锚固拉链的螺栓（单根、锻造质量差）断裂；结论是齐步行进的振动触发了破坏，但该螺栓迟早会坏。此后英军下令过桥时「break step」。更正/提示：这不是纯粹的「共振震垮」，结构缺陷是主因之一。 — Wikipedia "Broughton Suspension Bridge", https://en.wikipedia.org/wiki/Broughton_Suspension_Bridge
  - 建议教学措辞：1831 年一队士兵齐步走过布劳顿吊桥，一根质量不好的螺栓断了，桥塌了；此后英军规定过桥要「便步走」。千禧桥页还提到伦敦 Albert Bridge 上 1873 年起就有提醒行军士兵便步过桥的告示牌（[V]，来源同上条千禧桥页）。
- [V] 石英表晶振 32 768 Hz = 2<sup>15</sup>：经 15 级二分频得到 1 Hz 秒脉冲；高于人耳可听范围，又低到足以省电、小巧。标准石英表约每 30 天快慢 15 秒（标准谐振器保证约 6 ppm）。首台石英钟：Horton 与 Marrison 1927 年 10 月在贝尔实验室，晶体频率 50 000 Hz；首款商用石英腕表：精工 Quartz-Astron 35SQ，1969 年 12 月，8 192 Hz。 — Wikipedia "Quartz clock", https://en.wikipedia.org/wiki/Quartz_clock
  - 建议教学措辞：表里那块石英每秒振动 32 768 次，电路把它对半分 15 次，正好得到每秒一跳。
- [~] 石英的品质因数 Q：该页只说「high Q factor」，没有数字。 — 同上
  - 建议教学措辞：只说「石英的 Q 值极高，振起来很久才衰减」，不写数字。

## 课 08 · 波与声

- [V] 声速：20 °C 干燥空气约 343 m/s（表中 343.2 m/s），近似式 v ≈ 331.3 + 0.606θ m/s（θ 为摄氏温度）；20 °C 淡水约 1 481 m/s；海水约 1 500 m/s（随温度约 +4 m/s/°C）；钢：典型钢合金计算纵波约 6 000 m/s、某种钢实测 5 930 m/s，表列 304 不锈钢 5 912 m/s、316 不锈钢 5 882 m/s。更正：预设「水约 1 480、钢约 5 900」大致对，但钢的数值依材料而异，宜写「约 6 千米每秒」。 — Wikipedia "Speed of sound", https://en.wikipedia.org/wiki/Speed_of_sound
  - 建议教学措辞：声音在空气里约 343 m/s，在水里约 1 500 m/s（快四倍多），在钢里约 6 000 m/s。
- [V] 空气中声压参考值 20 µPa（0 dB SPL），「often considered as the threshold of human hearing」；页表把 1 kHz 听阈列为 2.00×10<sup>−5</sup> Pa（0 dB）；痛阈 120–134 dB（20–100 Pa）；喷气发动机 1 m 处约 150 dB（630 Pa）。人对 3 000–4 000 Hz 最敏感。 — Wikipedia "Sound pressure", https://en.wikipedia.org/wiki/Sound_pressure
  - 建议教学措辞：人耳能听到的最小声压约 20 微帕——不到大气压的五十亿分之一。（「五十亿分之一」= 20 µPa / 101 325 Pa ≈ 2×10<sup>−10</sup>，研究员算的。）

- [V] 人耳可听范围通常说「20 to 20,000 Hz」；个体差异很大（尤其高频），高频灵敏度随年龄下降，约从 8 岁起范围就开始缩小。 — Wikipedia "Hearing range", https://en.wikipedia.org/wiki/Hearing_range
  - 建议教学措辞：年轻人大约能听到 20 Hz 到 20 000 Hz，年纪越大，高频听得越少。
- [V] A4 = 440 Hz：1939 年欧洲多国代表在伦敦 BBC 总部开会议定；1955 年 ISO 以 Recommendation R 16 采纳；1975 年正式成为 ISO 16。 — Wikipedia "A440 (pitch standard)", https://en.wikipedia.org/wiki/A440_(pitch_standard)
  - 建议教学措辞：中央 C 上方的 A 定为每秒 440 次振动，这是国际标准 ISO 16。
- [V] 梅森定律：弦的固有频率 f<sub>0</sub> ∝ 1/L、∝ √F（张力）、∝ 1/√μ（线密度）；梅森（Marin Mersenne）1636 年在《普遍和谐》（Harmonie universelle）中提出；该页说他用实验考察并精化了这些关系，但「did not himself originate them」，结果与伽利略的「没有实质差别」。 — Wikipedia "Mersenne's laws", https://en.wikipedia.org/wiki/Mersenne%27s_laws
  - 建议教学措辞：1636 年梅森把「弦越短、越紧、越细，音越高」写成了定量的比例关系。

## 课 09 · 压强与流体

- [V] 1 标准大气压（atm）= 101.325 kPa（= 1 013.25 hPa ≈ 760 torr ≈ 29.92 inHg ≈ 14.696 psi）；1 atm 相当于约 10.3 m（33.8 ft）淡水柱的重量；在该深度潜水员承受约 2 atm 总压；10.3 m 也是标准条件下用抽吸能把水提升的最大高度。 — Wikipedia "Atmospheric pressure", https://en.wikipedia.org/wiki/Atmospheric_pressure
  - 建议教学措辞：头顶的整层大气，压在你身上的力和一根约 10 米高的水柱一样；所以每往水下潜 10 米左右，就多一个大气压。（「101 325 Pa 是精确定义值」本页未明说，课文写「标准大气压定为 101 325 帕」即可。）
- [V] 托里拆利（Evangelista Torricelli）通常被认为发明了水银气压计：传统年份 1643，史家 W. E. Knowles Middleton 主张 1644（托里拆利首次报告实验之年）；1644 年他写信给 Michelangelo Ricci 讲述实验。更早的 Gasparo Berti 在 1640 年代做过粗糙的水柱实验。标准条件下大气托起约 760 mm 水银柱；水银约比水密 14 倍，管长约 80 cm 即可。1648 年 9 月，Florin Périer 应帕斯卡之请把气压计带上多姆山（Puy de Dôme），水银柱随高度下降。 — Wikipedia "Barometer", https://en.wikipedia.org/wiki/Barometer
  - 建议教学措辞：1643–1644 年，托里拆利把装满水银的玻璃管倒插进水银盆，管里的水银停在约 76 厘米高。
- [~] 托里拆利名句「We live submerged at the bottom of an ocean of elementary air」（我们生活在空气海洋的底部）：维基引自二手书（Strangeways），不是直接引自致 Ricci 的信。 — 同上
  - 建议教学措辞：「托里拆利有一句常被引用的话：我们生活在空气之海的海底。」
- [V] 丹尼尔·伯努利 1738 年在《流体动力学》（Hydrodynamica）中发表伯努利原理；今天通行形式的伯努利方程由欧拉 1752 年推导。 — Wikipedia "Bernoulli's principle", https://en.wikipedia.org/wiki/Bernoulli%27s_principle
  - 建议教学措辞：1738 年，丹尼尔·伯努利发表《流体动力学》：流得快的地方压强低。
- [~] 「等时说」（equal transit time，上下两股气流必须同时到达后缘）解释升力是错的：维基称没有任何物理原理要求等时，理论与实验都表明上表面的气流用时更短（先到后缘）；这错在等时假设，不是伯努利原理本身。维基引用 NASA Glenn "Incorrect Lift Theory #1"（http://www.grc.nasa.gov/WWW/K-12/airplane/wrong1.html），引文："The actual velocity over the top of an airfoil is much faster than that predicted by the "Longer Path" theory"。研究员打开 NASA 原址时页面已迁移、无正文，存档站不可抓取——故 NASA 原文为二手转引。 — Wikipedia "Bernoulli's principle", https://en.wikipedia.org/wiki/Bernoulli%27s_principle
  - 建议教学措辞：「上面路程长、所以要跑快才能同时到达」这个常见说法是错的：上面的空气其实比后面这股空气先到后缘，速度比『等时』算出来的快得多。NASA 的航空科普页面专门把它列为错误理论。
- [V] 马格努斯效应：维基称牛顿最早观察并解释此效应（在剑桥一所学院看人打网球，1672 年）；Benjamin Robins 1742 年用旋转解释火枪弹道偏移；Heinrich Gustav Magnus 1852 年用快速旋转的黄铜圆柱和鼓风机演示该效应（参考文献含其 1853 年《Annalen der Physik》论文）。更正/提示：「1852 年发表」应写成「1852 年演示，1853 年论文」。 — Wikipedia "Magnus effect", https://en.wikipedia.org/wiki/Magnus_effect
  - 建议教学措辞：牛顿早在 1672 年就注意到旋转的网球会拐弯；1852 年马格努斯用旋转的铜圆柱在风里演示了这股侧向力。
- [~] 罗伯托·卡洛斯的「香蕉球」：维基马格努斯效应页把它作为足球里马格努斯效应的例子，但没有给出「1997 年对法国」的日期。 — 同上
  - 建议教学措辞：可写「罗伯托·卡洛斯的著名弧线任意球」；「1997 年对法国」本次未核，不写日期与比赛。
- [V] Dupeux, Le Goff, Quéré, Clanet (2010), "The spinning ball spiral", New J. Phys. 12, 093004（2010-09-02）：在密度相近的流体中高速旋转的球，受阻力减速而转速不变时，轨迹是指数螺线（"follows an exponential spiral as long as the rotation speed remains constant"）；在阻力显著改变球速的特征距离附近，轨迹弯曲「increases, surprisingly」；作者指出这种高度弯曲的轨迹「relevant to sports」。摘要页未提卡洛斯或具体比赛。 — IOP Science 摘要页, https://iopscience.iop.org/article/10.1088/1367-2630/12/9/093004
  - 建议教学措辞：球被踢得越远、速度掉得越多，同样的旋转造成的拐弯就越急——轨迹像一条越收越紧的螺线（2010 年法国物理学家的论文）。不要说论文分析了卡洛斯那一脚。
- [V] 高尔夫球酒窝与阻力危机：球体在雷诺数约 300 000 附近阻力系数由约 0.5 骤降到约 0.2；粗糙球（如带酒窝的高尔夫球）的这一转变发生在比光滑球（如乒乓球）更低的雷诺数。 — Wikipedia "Drag crisis", https://en.wikipedia.org/wiki/Drag_crisis
  - 建议教学措辞：酒窝让高尔夫球在较低速度下就「提前」进入低阻力状态，所以飞得更远。（「酒窝使边界层提前转为湍流」是机理，本页未明说，可作课内解释，但不要标成引文。）

## COULD NOT VERIFY

- 课 07 台北 101 调谐质量阻尼器约 660 t（未查）。音叉/石英的 Q 值数字（见课 07 [~]）。
- 课 08 多普勒 1842 年；主动降噪耳机原理的来源（未查；原理本身可在课内由相消干涉推出，不需要 FACTS）。
- 课 08 钢中声速「约 5 900 m/s」作为单一数值（来源给的是 5 882–6 000 m/s 依钢种而异，见课 08 条目）。
- 课 09 ★ NASA Glenn "Incorrect Lift Theory #1" 原页：原址已迁移、存档站不可抓取，只有维基转引（见课 09 [~]）。
- 课 09 ★ 罗伯托·卡洛斯 1997 年对法国任意球的日期与比赛（只核到维基把「卡洛斯的香蕉球」当例子）。
- 课 09 足球规格（FIFA 规则第 2 条：周长 68–70 cm、质量 410–450 g）；棒球质量 5–5¼ oz（142–149 g）——未查。
- 课 09 阿基米德「浴缸」故事出自维特鲁威——未查（课文若提，只能写「据传」，不写出处）。
