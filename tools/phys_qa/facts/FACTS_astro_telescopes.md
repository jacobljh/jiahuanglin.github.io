# FACTS_astro_telescopes.md — 《物理的逻辑》课 18–22 事实底稿（星空、收光、成像、分辨率、看不见的光）

研究日期：2026-12-30　研究员：R-astro

**写课人只可使用本文件内容。**（光速、h、e、光电效应、普朗克 1900 年、玻璃折射率总表、硅带隙等已在 FACTS_light_solids_noether.md 里核过，可一并引用。）

标记说明：
- `[V]` = 研究员打开了页面/论文，并在里面看到了该数字或措辞。来源优先用 NASA/ESA/ESO/NIST/IAU/原始论文；用维基处已写明。
- `[~]` = 只有检索摘要、来源之间有分歧、或只核到一部分；按「建议教学措辞」写。
- 「课内计算」= 由本文件的 [V] 数字算出，写课人可直接用，但要在课文里写成计算，不写成引文。
- 会随时间变的事实都标了日期（截至 2026-12-30）。
- 文末 `## COULD NOT VERIFY` 所列项一律禁止写入课文。

## 课 18 · 星空

### 地球的转动

- [V] 恒星日 = 86 164.0905 s = 23 h 56 min 4.0905 s；NASA 事实表给恒星自转周期 23.9345 h、太阳日 24.0000 h。 — Wikipedia "Sidereal time", https://en.wikipedia.org/wiki/Sidereal_time ；NASA NSSDC Earth Fact Sheet, https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html
  - 建议教学措辞：地球相对星星转一圈是 23 小时 56 分 4 秒，比一天短将近 4 分钟——所以同一颗星每晚早约 4 分钟升起，一个月早约 2 小时（课内计算：3 分 56 秒 × 30 ≈ 118 分）。
- [V] 地轴倾角 23.44°（NASA 事实表 "Obliquity to orbit"）。 — https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html
- [V] 回归年 365.242 天（NASA 事实表）；平回归年 365.24219 天（2000 年）。一年里恒星日比太阳日**多一个**。 — 同上；Wikipedia "Tropical year", https://en.wikipedia.org/wiki/Tropical_year ；"Sidereal time"（"one fewer solar day per year than there are sidereal days"）
  - 建议教学措辞：一年有约 365.24 个昼夜，但地球相对星星其实转了约 366.24 圈——多出来的一圈，被绕太阳的公转「吃掉」了。
- [V] 岁差：地轴画一圈约 25 800 年（常说「约 26 000 年」），约每 72 年 1°。 — Wikipedia "Sidereal time"、"Axial precession", https://en.wikipedia.org/wiki/Axial_precession
  - 建议教学措辞：地轴像陀螺一样慢慢画圈，约 26 000 年一圈，所以「北极星」这个职位是轮换的。

### 星等

- [V] 星等传统：把星分成 1–6 等的做法由托勒密的星表流传下来；一般**认为**源自喜帕恰斯，但他的星表已失传，「cannot be proved or disproved」；现存的喜帕恰斯文本里他只用「大、小、亮、暗」等词，没有数字。 — Wikipedia "Apparent magnitude", https://en.wikipedia.org/wiki/Apparent_magnitude
  - 更正：不要写「喜帕恰斯发明了星等」当作确定事实。
  - 建议教学措辞：两千年前的希腊天文学家把肉眼可见的星分成六等，最亮的是一等，最暗的是六等。这套分法靠托勒密的星表传了下来，常被归功于更早的喜帕恰斯，但他的星表已经失传。
- [V] 1856 年普森（Norman Pogson）提出：1 等星恰好是 6 等星的 100 倍亮。差 5 等 = 恰好 100 倍；差 1 等 = 100^(1/5) ≈ 2.512 倍。 — CSIRO ATNF, https://www.atnf.csiro.au/outreach/education/senior/astrophysics/photometry_magnitude.html ；Wikipedia "Apparent magnitude"
  - 建议教学措辞：差 5 等，正好差 100 倍（这是规定）；差 1 等，约差 2.5 倍。数字越小越亮，可以是负数。
- [V] 「星等是对数，因为人眼的响应是对数」：维基称这在普森时代被认为是对的，现在一般认为更接近幂律（史蒂文斯定律）；CSIRO 的教学页仍写「对数」。 — Wikipedia "Apparent magnitude"；CSIRO 同上
  - 更正：不要写「人眼按对数感光」当作定论。建议：「人眼对亮度的感觉是压缩过的：亮度翻很多倍，只觉得亮了一点。」
- [V] 肉眼极限：理想暗空约 6.5 等（因人、因大气而异）；美国国家公园局（NPS）说 7.4 等「就是差不多能达到的最暗」。 — Wikipedia "Apparent magnitude"；CSIRO（表列 6.5）；NPS, https://www.nps.gov/subjects/nightskies/NSQmetrics.html
  - 建议教学措辞：在真正黑的地方，普通人能看到约 6 等到 6.5 等的星。
- [V] 亮星数目：耶鲁亮星表共 9 110 个天体，收 6.5 等及更亮的星，覆盖**整个天球**。其中恒星 9 095 颗（维基）；检索摘要里 VizieR 说明为 9 096 颗——相差 1，写「约 9 100」。NPS 说在自然暗空下平均约 **4 000** 颗星肉眼可见。 — KPNO/NOIRLab, https://www-kpno.kpno.noirlab.edu/Info/Caches/Catalogs/BSC5/bsc5.html ；Wikipedia "Bright Star Catalogue", https://en.wikipedia.org/wiki/Bright_Star_Catalogue ；NPS 同上
  - 建议教学措辞：整个天球上亮过 6.5 等的星大约 9 000 颗；你一次最多看见半个天空，贴近地平线的又被大气吃掉，所以再黑的夜里同时能看见的也就几千颗。（不要写「肉眼能看见无数颗星」。）

### 天体的星等

- [V] 太阳 −26.74；满月 −12.74（NASA 事实表）。维基给太阳 −26.832、平均满月 −12.74；CSIRO 教学表用粗值 −26.5 / −12.5。太阳约为满月的 40 万倍亮（课内计算：10^(0.4×14.0) = 3.98×10⁵；维基同样写约 400 000 倍）。 — NASA Sun Fact Sheet, https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html ；Moon Fact Sheet, https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html ；Wikipedia "Apparent magnitude"
  - 建议教学措辞：太阳约 −26.7 等，满月约 −12.7 等，正好差 14 等——太阳比满月亮约 40 万倍。
- [V] 金星最亮：−4.92（维基，引 Mallama & Hilton）；NASA 事实表写 −4.8；CSIRO 粗表写 −4.3。最亮时是**月牙形**，不是满圆。 — Wikipedia "Venus", https://en.wikipedia.org/wiki/Venus ；NASA Venus Fact Sheet, https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html
  - 建议教学措辞：金星最亮时约 −4.9 等（不同资料在 −4.8 到 −4.9 之间）。
- [V] 木星最亮 −2.94（NASA 事实表）。 — https://nssdc.gsfc.nasa.gov/planetary/factsheet/jupiterfact.html
- [V] 恒星（维基词条信息框，V 波段；赤纬为 J2000）：

  | 星 | V 星等 | 赤纬 | 距离 |
  |---|---|---|---|
  | 天狼星 Sirius | −1.46（CSIRO 写 −1.44） | −16°43′ | 8.61 光年 |
  | 老人星 Canopus | −0.74 | −52°42′ | 约 310 光年 |
  | 织女星 Vega | +0.03（0.026，微变） | +38°47′ | 25.04 光年 |
  | 参宿四 Betelgeuse | +0.50（变光，0.0–1.6） | +7°24′ | 约 400–550 光年，很不确定 |
  | 参宿七 Rigel | 约 0.13 | −8°12′ | 约 850 光年 |
  | 北极星 Polaris | 1.98（微变 1.86–2.13） | +89°16′ | （未核） |
  | 南门二 A（半人马 α A） | +0.01 | −60°50′ | 4.34 光年 |

  — https://en.wikipedia.org/wiki/Sirius ，/Canopus ，/Vega ，/Betelgeuse ，/Rigel ，/Polaris ，/Alpha_Centauri
  - 建议教学措辞：天狼星约 −1.5 等，是夜空最亮的恒星；织女星约 0 等；北极星只有 2 等——它有名是因为位置，不是因为亮。
  - 更正：「北极星是最亮的星」是常见误会；维基说它约排第 47 位。
- [V] 北极星离天球北极：2018 年 0.66°（39.6′）；2100 年后不久最近，约 0.45°（27′）。 — Wikipedia "Polaris", https://en.wikipedia.org/wiki/Polaris
  - **2026 年底的值（课内计算）**：用 IAU 岁差公式由 J2000 坐标推得约 0.63°（同一算法给 2018 年 0.66°、2100 年约 0.46°，与来源吻合）。
  - 建议教学措辞：今天北极星离真正的北天极约 0.6°，比满月的视直径（约 0.5°）略大一点；所以它也在画一个很小的圈。
- [V] 织女星约在公元 13700 年前后再当「北极星」（那时离天极仍有近 6°）。 — Wikipedia "Vega"（"around the year 13724 … less than six degrees from the Pole"）。同站 "Polaris" 写「14 500 年」，写「约一万二千年后」最稳。

### 地理纬度与中天高度

- [V] 纬度（维基坐标）：北京 39.91°N；上海 31.23°N；广州 23.13°N；新加坡 1.28°N；悉尼 33.87°S；（备用）哈尔滨 45.76°N；三亚 18.25°N。 — https://en.wikipedia.org/wiki/Beijing ，/Shanghai ，/Guangzhou ，/Singapore ，/Sydney ，/Harbin ，/Sanya
  - 课内计算（中天高度 = 90° − |纬度 − 赤纬|，未计大气折射）：
    - 北极星高度 ≈ 当地纬度：北京约 40°，上海约 31°，广州约 23°，新加坡约 1°（贴地平线，实际很难看见），悉尼看不见。
    - 老人星：北京 −2.6°（升不起来）；上海约 6°；广州约 14°；新加坡约 36°；悉尼约 71°。
    - 天狼星：北京约 33°；悉尼约 73°。　织女星：北京约 89°（几乎头顶）；悉尼约 17°。
  - 建议教学措辞：在北京永远看不到老人星，到了上海它贴着南方地平线露一下脸，到广州就有 14° 高了。

### 光子数

- [V] 0 等星在 V 波段（约 550 nm）的光子流量：999 光子/(cm²·s·Å)（Bessell 1979 定标，3.64×10⁻²³ W/m²/Hz）。 — STScI 单位换算表, https://www.stsci.edu/~strolger/docs/UNITS.txt
- [V] V 波段：中心 0.55 µm，Δλ/λ = 0.16，0 等 = 3 640 Jy；1 Jy = 1.51×10⁷ 光子/(s·m²)×(Δλ/λ)。这是**大气层顶**的值。 — 哈佛 CfA 课程页, https://lweb.cfa.harvard.edu/~dfabricant/huchra/ay145/mags.html
  - 课内计算：3 640 × 1.51×10⁷ × 0.16 = 8.8×10⁹ 光子/(s·m²) = **8.8×10⁵ 光子/(s·cm²)**；两个来源各算一遍都得 8.79×10⁵。
  - 建议教学措辞：一颗 0 等星（织女星），每秒向你每平方厘米送来约 90 万个可见光（绿光波段）光子。
  - 课内计算（瞳孔 7 mm、面积 0.385 cm²、不计大气与眼睛损失）：0 等星约 3.4×10⁵ 个/秒；6 等星约 1 350 个/秒，即每 0.1 秒约 135 个；6.5 等约 850 个/秒。
  - 很好的对照：与课 19 的「眼睛阈值 54–148 个光子（到达角膜）」同一量级——肉眼极限星等可以用光子数讲通。请写「量级吻合」，不要写「精确推出」（大气、颜色、背景天光都没算）。

### 颜色、到达时间、偏振

- [V] 不同温度的星颜色不同：用课 22 的维恩定律算。太阳有效温度 5 772 K → 峰值约 502 nm（课内计算）。参宿四、织女星的温度本次未核，不写数字，只写「红的较冷、蓝白的较热」。
- [V] 天狼星 8.6 光年、织女星 25 光年：看到的是 8.6 年前、25 年前的光。 — 见上表
- [V] 星光的偏振：恒星的热辐射本身通常几乎不偏振；穿过星际尘埃后会带上一点偏振。1949 年由希尔特纳（William Hiltner）与霍尔（John S. Hall）首先观测到。ESO 也写「来自太阳和其他恒星的光是非偏振的」，被尘埃或电子散射后会变成偏振光。 — Wikipedia "Polarization in astronomy", https://en.wikipedia.org/wiki/Polarization_in_astronomy ；ESO, https://www.eso.org/public/teles-instr/technology/polarimetry/
  - 建议教学措辞：星光出发时基本没有偏振；路上被星际尘埃「梳」过，才带上一点。所以偏振告诉我们的多半是路上的事。

## 课 19 · 收光

### 眼睛

- [V] 人的瞳孔直径大约在 2–8 mm 之间。 — Watson & Yellott 2012 (J. Vision 12(10):12), https://escholarship.org/content/qt4fh0726w/qt4fh0726w.pdf
- [V] 暗适应瞳孔随年龄缩小：一项研究的回归式为 8.13 mm（截距）− 0.408 mm/每十年（95% CI 0.279–0.538）。 — PMC11295891 (R. Soc. Open Sci. 2024), https://pmc.ncbi.nlm.nih.gov/articles/PMC11295891
  - 课内计算：20 岁约 7.3 mm，40 岁约 6.5 mm，60 岁约 5.7 mm，80 岁约 4.9 mm。这是平均趋势，个体差别很大。
  - 建议教学措辞：在黑暗里，年轻人的瞳孔能张到约 7 mm，六七十岁时平均只剩 5–6 mm。本课统一用 7 mm 计算。
- [V] 眼睛的积分时间：视杆细胞最长约 0.1 秒（100 ms），视锥约 10–15 ms；在这段时间内光是累加的（布洛赫定律）。 — Webvision（犹他大学）, https://webvision.med.utah.edu/book/part-viii-psychophysics-of-vision/temporal-resolution/
  - 建议教学措辞：暗处的眼睛大约每 0.1 秒「结一次账」，之前的光子就不再累加了。照相机可以攒几个小时——这才是望远镜配相机真正厉害的地方。
- [V] 眼睛能察觉多少光子：Hecht、Shlaer、Pirenne 1942：阈值为到达角膜 54–148 个蓝绿光光子。 — J. Gen. Physiol. 25:819, https://pmc.ncbi.nlm.nih.gov/articles/PMC2142545
- [~] 同一论文（检索摘要）：其中真正被视杆细胞吸收的上限是 5–14 个。由此吸收比例约 10%（课内计算 5/54 ≈ 14/148 ≈ 0.09）。
- [V] 而诺贝尔奖官网科普文写：100 个光子里 CCD 能抓住最多 90 个，照相底片**或人眼**只抓住 1 个。 — https://www.nobelprize.org/prizes/physics/2009/popular-information/
  - 两说不一致（取决于怎么定义「抓住」）。
  - 建议教学措辞：眼睛的效率不高：射到眼睛上的光子，只有百分之几到十分之一左右真正起作用。（不要给一个精确的「人眼量子效率」。）

### 底片与 CCD

- [V] 照相底片量子效率：很少超过 1%（阿拉巴马大学 Keel）；典型 1%（Krisciunas 综述）；专用天文乳剂 IIIaJ 最好约 3%，经敏化处理有时到 10%（CSIRO）。 — https://pages.astronomy.ua.edu/keel/techniques/photo.html ；https://arxiv.org/pdf/astro-ph/0106313 ；https://www.atnf.csiro.au/resources/education/senior-astrophysics/photometry/photographicastro/
- [V] 天文 CCD 峰值量子效率 >90%。 — CSIRO, https://www.atnf.csiro.au/resources/education/senior-astrophysics/photometry/photoelectricastro
  - 建议教学措辞：照相底片每 100 个光子大约只记下 1–3 个；好的 CCD 能记下 90 个。同一台望远镜，换个探测器就等于把镜子放大几十倍。
- [V] CCD：博伊尔（Willard S. Boyle）与史密斯（George E. Smith）1969 年在贝尔实验室发明（9 月 8 日的讨论里画出草图）；本意是做更好的**存储器**，不是相机。2009 年诺贝尔物理学奖一半归两人（另一半归高锟）。 — https://www.nobelprize.org/prizes/physics/2009/press-release/ ；.../popular-information/
- [V] 硅的长波极限约 1.1 µm：带隙 1.12 eV（Ioffe）→ 1239.84/1.12 = 1 107 nm（课内计算）；硅 CCD 可用到约 1 100 nm。 — http://www.ioffe.ru/SVA/NSM/Semicond/Si/bandstr.html ；https://arxiv.org/pdf/2307.02190
  - 建议教学措辞：波长超过约 1.1 微米的光子，能量不够把硅里的电子踢过带隙，硅相机就瞎了。韦布望远镜看更长的波长，必须换材料。

### 望远镜的开头

- [V] 汉斯·利伯希（Hans Lipperhey，常译利伯希/李普希）：1608 年 10 月 2 日向荷兰国会申请望远镜专利——已知最早的望远镜**书面记录**；没拿到专利（几周内就有 Jacob Metius 等人也来申请，议员们认为太容易仿制），但得到了制作双筒镜的酬金。那台约放大 3–4 倍。 — Rice 大学 Galileo Project, http://galileo.rice.edu/sci/instruments/telescope.html （1608 年 10 月）；具体日期 10 月 2 日：Wikipedia "Hans Lipperhey", https://en.wikipedia.org/wiki/Hans_Lipperhey
  - 更正：不要写「利伯希发明了望远镜」（谁先造的说不清），也不要写「伽利略发明了望远镜」。
- [V] 伽利略现存的两台：
  - 编号 2428（1609 年末–1610 年初）：物镜直径 37 mm，**有效口径 15 mm**，焦距 980 mm，放大 21 倍，视场 15′。（现在的目镜是十九世纪补的。） — https://catalogue.museogalileo.it/object/GalileosTelescope_n01.html
  - 编号 2427（约 1610 年）：物镜直径 51 mm，焦距 1 330 mm，放大 14 倍，视场 15′。 — https://catalogue.museogalileo.it/object/GalileosTelescope.html
  - Rice：1609 年末的典型仪器把物镜光圈缩到 0.5–1 英寸（约 13–25 mm），放大 15–20 倍；缩光圈是因为镜片边缘磨得不好。
  - 建议教学措辞：伽利略用的镜片只有几厘米宽，还故意遮住边缘，只用中间一两厘米；放大约 20 倍。
  - 课内计算：15 mm 口径对 7 mm 瞳孔 = 4.6 倍的光（忽略玻璃损失）；26 mm 则约 14 倍。
- [V] 1610 年 1 月 7 日，伽利略用自制的约 20 倍望远镜看木星，看到旁边三颗「小星」；几夜之后认出是绕木星转的卫星。 — NASA History, https://www.nasa.gov/history/410-years-ago-galileo-discovers-jupiters-moons
- [~] 第四颗出现在 1 月 13 日；《星际信使》1610 年 3 月出版。 — 仅检索摘要；写「几天后又找到第四颗」「同年春天出版《星际信使》」。

### 今天的大口径（截至 2026-12-30）

- [V] 哈勃主镜 2.4 m。 — NASA, https://science.nasa.gov/mission/hubble/observatory/design/optics/
  - 更正：同页说哈勃「比人眼多收 40 000 倍的光」。用 7 mm 瞳孔算是 (2400/7)² ≈ 118 000 倍。两者口径定义不同；课里统一用自己的计算，不要引用 40 000。
- [V] 韦布主镜约 6.5 m，18 块，净集光面积 25.4 m²。约为哈勃的 5–6 倍（课内计算：25.4/4.52 = 5.6，未扣哈勃的中央遮挡）。 — STScI JWST User Documentation, https://jwst-docs.stsci.edu/jwst-observatory-hardware/jwst-telescope
- [V] 凯克 I、II：各 10 m，36 块六边形镜片。加那利大望远镜 GTC：等效 10.4 m，36 块，目前最大的单口径光学望远镜。昴星团 Subaru：有效口径 8.2 m。甚大望远镜 VLT：4 台 8.2 m。 — https://keckobservatory.org/about/telescopes/ ；https://www.gtc.iac.es/gtc/gtc.php ；https://subarutelescope.org/en/about/ ；https://www.eso.org/public/teles-instr/paranal-observatory/vlt/
- [V] 大双筒望远镜 LBT：两面 8.4 m 镜装在同一架上，合起来集光相当于 11.8 m。 — Wikipedia, https://en.wikipedia.org/wiki/Large_Binocular_Telescope （所以写「GTC 是最大的**单口径**光学望远镜」）
- [V] 极大望远镜 ELT（ESO，智利）：主镜 39 m，798 块、每块约 1.4 m。**在建**。官方计划：望远镜首光 2029 年 3 月，科学首光 2030 年 12 月（2025 年 3 月 14 日公告；2026 年 12 月 30 日时间线页面仍写 2029 / 2030，镜片装完计划 2028）。2026 年 7 月 ESO 视频说整个项目完成 75% 以上。 — https://eso.org/public/announcements/ann25001/ ；https://elt.eso.org/about/timeline/ ；https://elt.eso.org/mirror/ ；https://eso.org/public/videos/potw2629a/
  - 建议教学措辞：正在智利建造的 ELT 主镜宽 39 米，由 798 块镜片拼成，计划 2029 年首光（2026 年底的计划）。集光面积是 7 mm 瞳孔的约 3 000 万倍（课内计算；ESO 也写「tens of millions of times」）。
- [V] 鲁宾天文台（智利 Cerro Pachón）：8.4 m 望远镜，3 200 百万像素相机（世界最大的数码相机）。首批图像 **2025 年 6 月 23 日**公布；十年巡天 LSST 于 **2026 年 6 月 30 日**宣布正式开始；约每 40 秒拍一张。 — https://rubinobservatory.org/news/first-imagery-rubin ；https://rubinobservatory.org/news/action-rubin-lsst-begins
  - [~] 正式开始的那一夜，费米实验室等写 6 月 29 日；写「2026 年 6 月底」即可。
- [V] FAST（贵州）：球面反射面直径 500 m，任一时刻实际用到的照明口径 300 m。 — https://arxiv.org/pdf/1903.06324 ；中国科学院（2016 年 9 月 25 日落成）, https://english.cas.cn/head/201609/t20160923_168102.shtml
  - [~] 2020 年 1 月 11 日通过国家验收、正式开放运行（检索摘要）。
  - 更正：算 FAST 的集光或分辨率要用 300 m，不能用 500 m。
- 集光倍数速查（课内计算，对 7 mm 瞳孔）：2.4 m → 1.2×10⁵；6.5 m → 8.6×10⁵；8.2 m → 1.4×10⁶；10 m → 2.0×10⁶；10.4 m → 2.2×10⁶；39 m → 3.1×10⁷。（6.5 m 按整圆算，实际面积 25.4 m² 对应 6.6×10⁵。）

### 天空背景与深空

- [V] 夜空亮度：22 mag/arcsec² 算原始暗空；亮于 20 就「大大偏离自然状态」（NPS）。CTIO 暗夜 V 波段 21.8；满月附近（月龄 14 天）20.0（哈佛页引 NOAO）。 — NPS, https://www.nps.gov/subjects/nightskies/NSQmetrics.html ；https://lweb.cfa.harvard.edu/~dfabricant/huchra/ay145/mags.html
- [V] 波特尔分级对照（近似）：1 级暗空 21.76–22.0；郊区 5 级 19.25–20.3；城市 8 级 <18.0。 — Wikipedia "Bortle scale", https://en.wikipedia.org/wiki/Bortle_scale
  - 建议教学措辞：最黑的天空约 22 等/平方角秒，大城市里约 18 等或更亮——每平方角秒的背景光亮了约 40 倍（课内计算：10^(0.4×4) = 39.8）。
- [V] 光污染趋势：Kyba 等，Science 2023：2011–2022 年 5 万多条「Globe at Night」肉眼观测，推得天空亮度平均每年增 9.6%；卫星测得的地面亮度增幅只有约每年 2%。作者的说法：出生时能看到 250 颗星的地方，孩子 18 岁时只能看到约 100 颗。 — NOIRLab 新闻稿, https://www.eurekalert.org/news-releases/977025
  - 限定：数据主要来自欧洲和北美；是推算，不是直接测光。课内计算：每年 9.6% ≈ 7–8 年翻倍。
- [V] 哈勃深场（1995 年 12 月 18–28 日，连续 10 天，342 次曝光，约 150 圈轨道）：约 3 000 个星系；视场约为满月直径的 1/30；最暗的接近 30 等，「比人眼极限暗近 40 亿倍」。 — NASA, https://science.nasa.gov/mission/hubble/science/universe-uncovered/hubble-deep-fields/ ；https://science.nasa.gov/asset/hubble/hubble-deep-field-image-unveils-myriad-galaxies-back-to-the-beginning-of-time/ ；Williams et al. 1996, https://arxiv.org/pdf/astro-ph/9607174
- [V] 哈勃超深场（2003 年 9 月 24 日–2004 年 1 月 16 日）：总曝光约 100 万秒（11.3 天），800 次曝光、400 圈轨道；至少 10 000 个天体，绝大多数是星系；点源极限约 29 等（AB）；视场 11 平方角分。最暗的天体大约**每分钟才送来一个光子**。 — Beckwith et al. 2006, https://arxiv.org/pdf/astro-ph/0607632 ；ESA/Hubble, https://esahubble.org/images/heic0611b/ ；STScI 2004-07, https://hubblesite.org/contents/news-releases/2004/news-2004-07.html
  - 建议教学措辞：哈勃盯着一小块「空」天看了一百万秒，在里面数出约一万个星系；最暗的那些，每分钟只有一个光子落进来。
  - 更正：「30 等」是深场新闻稿的说法，「29 等」是超深场论文的说法，定义不同，不要拿来互比。

## 课 20 · 成像

### 牛顿与反射镜

- [V] 牛顿 1668 年做成第一台反射望远镜（原型，镜面直径 1 英寸多，约 1.3 英寸），是已知的第一台能用的反射望远镜。第二台：镜面直径约 2 英寸（约 50 mm），焦距约 6¼ 英寸（158 mm）；巴罗 1671 年底带给皇家学会，1672 年 1 月展示并演示给查理二世。AIP 说镜面「略小于 1½ 英寸」、放大约 40 倍。 — Wikipedia "Newton's reflector", https://en.wikipedia.org/wiki/Newton%27s_reflector ；AIP, https://history.aip.org/exhibits/cosmology/tools/tools-early-reflectors.htm
  - 建议教学措辞：1668 年牛顿做出第一台反射望远镜；1671 年底，更好的第二台送到伦敦皇家学会，镜面只有几厘米宽。
  - 更正：皇家学会现存那台底座铭牌写着「第一台反射望远镜……1671 年亲手制作」（https://pictures.royalsociety.org/image-rs-8461 ）——但第一台是 1668 年的，铭牌不能当证据；现存这台是否就是 1671 年那台也有争议，不要写。
- [V] 为什么用镜子：牛顿断定任何透镜都会像棱镜一样把颜色分开（色差），折射望远镜没救了；镜子对各种颜色反射角度相同。他用的是**球面**镜（抛物面太难磨），镜材是铜锡合金加一点砷。 — 同上
  - 更正：「透镜的色差无法消除」是牛顿的判断，后来被消色差透镜推翻；写成「牛顿认为」。
- [V] 格雷戈里 1663 年《Optica Promota》先提出了用抛物面主镜的反射望远镜设计，但没做成；哈德利 1721 年前后做出 6 英寸、近似抛物面的牛顿式望远镜，展示给皇家学会。 — AIP 同上
- [V] 玻璃折射率随颜色变（肖特 N-BK7，常见光学玻璃）：486.1 nm（蓝，F 线）**1.5224**；587.6 nm（黄，d 线）**1.5168**；656.3 nm（红，C 线）**1.5143**。阿贝数 64.17。 — 由肖特目录的塞尔迈耶尔系数算出（目录直接给出 nd = 1.5168、Vd = 64.17，与计算吻合）, https://refractiveindex.info/database/data/specs/schott/optical/N-BK7.yml
  - 课内计算：单片薄透镜焦距 ∝ 1/(n−1)，蓝与红焦距差 (0.5224 − 0.5143)/0.5168 ≈ 1.6%：1 米焦距的镜片，蓝光和红光焦点差约 16 mm。
- [V] 最大的折射望远镜：叶凯士天文台 40 英寸（102 cm），1897 年启用；至今仍是真正用于天文研究的最大折射镜。1900 年巴黎世博会的 1.25 m 折射镜更大，但不适合科研，展后拆毁。瑞典太阳望远镜的透镜 1.09 m，但它不是传统的折射望远镜。 — Wikipedia "Yerkes Observatory", https://en.wikipedia.org/wiki/Yerkes_Observatory ；Wikipedia "Great Paris Exhibition Telescope of 1900", https://en.wikipedia.org/wiki/Great_Paris_Exhibition_Telescope_of_1900 ；叶凯士官网自称「World's Largest Refracting Telescope」, https://yerkesobservatory.org/
  - 建议教学措辞：1897 年的叶凯士望远镜，镜片宽约 1 米，至今仍是用于研究的最大透镜望远镜。（要加「用于研究的」。）
- [~] 为什么停在 1 米：透镜只能托住边缘，再大就会被自重压变形（芝加哥大学校刊，检索摘要）；镜子可以从背后整面托住。写成定性说法即可。
- [V] 铝镜反射率：新镀的铝在可见光约 90%（帕洛玛 200 英寸镜实测，并说这差不多是铝的极限）；印度 3.6 m DOT 新镀约 86%（0.4–1 µm 平均）。 — Caltech, https://pma.caltech.edu/news/palomar-observatory-crews-completerealuminizing-200-inch-hale-mirror-459 ；https://arxiv.org/pdf/1905.12896
  - 建议教学措辞：铝镜每反射一次大约留下九成的光；反射两次剩约 81%（课内计算）。

### 哈勃的错镜

- [V] 主镜边缘磨得太平，差约 **2.2 微米**（约为头发丝直径的 1/50）。2012 年综述写约 2.3 µm。 — NASA GSFC, https://asd.gsfc.nasa.gov/archive/hubble/missions/sm1.html ；https://arxiv.org/pdf/1203.0002 ；维基写约 2 200 nm
  - 更正：NASA 光学页写「差不到一百万分之一米——头发丝的 1/50」，两个说法自相矛盾（一微米不到 ≠ 2.2 µm）。**用 2.2 微米**，不要写「不到 1 微米」。
- [V] 形状参数（圆锥常数）：设计 K = −1.0023；实际造出来的在 −1.0132 到 −1.0144 之间（不同测法）。 — https://arxiv.org/pdf/1203.0002
  - [~] 常被引用的单一值 −1.0139 ± 0.0005 只见于 SPIE 论文摘要（检索摘要），可写「约 −1.014」。
- [V] 原因：检验镜面的「零位校正器」（null corrector）里一个透镜的间距错了 **1.3 毫米**；镜子被极精确地磨成了错误的形状。误差是允许值的 10 倍。 — NASA, https://science.nasa.gov/mission/hubble/observatory/design/optics/hubbles-mirror-flaw/
  - 建议教学措辞：镜子磨得极光滑，却严格照着一把错的尺子磨——尺子里一块透镜的位置差了 1.3 毫米。
- [V] 1993 年 12 月第一次维修任务装上 WFPC2（内置校正）和 COSTAR，恢复设计性能。 — 同上
  - 更正：没有更换主镜，也没有「戴眼镜」给镜子本身；是在后面的仪器里加了反向的校正。
- [V] 哈勃镜面本来要求抛光到约 10 nm，即红光波长的约 1/65。 — Wikipedia "Hubble Space Telescope", https://en.wikipedia.org/wiki/Hubble_Space_Telescope
  - 课内计算：2.2 µm ÷ 0.55 µm = 4 个波长。反射光程差是镜面误差的两倍。
- [V] 一般的「够好」标准：波前误差均方根 ≤ λ/14（斯特列尔比约 0.8），就算达到衍射极限。 — Rigby et al. 2023, PASP 135:048001, https://arxiv.org/pdf/2207.05632
  - 建议教学措辞：镜子要好，整个波面的起伏得小于波长的十四分之一——可见光大约 40 纳米（课内计算 550/14 = 39 nm）；镜面误差加倍算进光程，所以镜面本身要控制在约 20 纳米。

### 拼接镜面

- [V] 凯克：36 块六边形，每块宽 1.8 m；传感器和促动器每秒两次调整，相邻镜片位置精度约 **4 纳米**（约头发丝的 1/25 000）。凯克 I 1993 年开始科学观测。 — https://keckobservatory.org/about/telescopes/ ；Wikipedia "W. M. Keck Observatory", https://en.wikipedia.org/wiki/W._M._Keck_Observatory
- [V] 韦布：18 块六边形，每块约 1.4 m；单块镜面误差平均优于 25 nm rms；促动器步长可小于 10 nm；调好后整台望远镜的波前误差最好约 50 nm rms（2022 年 5 月被微流星体撞击后底线约 59 nm），在 1.1 µm 处就达到衍射极限（要求只是 2 µm）。 — STScI JWST User Documentation（同上）；https://arxiv.org/pdf/2207.05632
  - 建议教学措辞：韦布的 18 块镜子在太空里一块一块对齐，误差只有几十纳米——不到头发丝直径的千分之一（课内计算：按上文 2.2 µm ≈ 1/50 根头发，头发约 110 µm；50 nm ≈ 1/2 200）。
  - （NASA 事实页的「对齐到头发丝的 1/10 000」是修辞，不要和上面的数字混写。）

## 课 21 · 分辨率

### 衍射极限

- [V] 圆孔衍射第一暗环：θ = 1.22 λ/D（θ 用弧度）。艾里（George Biddell Airy）首先算出（论文 1835 年刊出；瑞利引作 1834 年卷）。瑞利 1879 年在《哲学杂志》里给出 1.2197 并用它讨论双星分辨。 — Wikipedia "Airy disk", https://en.wikipedia.org/wiki/Airy_disk ；Rayleigh, Phil. Mag. Oct. 1879, https://zenodo.org/records/1431143/files/article.pdf
  - 建议教学措辞：瑞利判据：两颗星的角距离等于 1.22 λ/D 时，刚好能分开。它是一条约定的线，不是一堵墙。
  - 课内计算（λ = 550 nm）：瞳孔 3 mm → 46″；7 mm → 20″；10 cm 望远镜 → 1.4″；2.4 m → 0.058″；8.2 m → 0.017″；39 m → 0.0035″。
- [V] 视力 1.0（6/6、20/20）对应最小分辨角 **1 角分**。 — Webvision, https://webvision.med.utah.edu/book/part-viii-psychophysics-of-vision/visual-acuity/
  - 建议教学措辞：正常视力能分开约 1 角分；这和 3 mm 瞳孔的衍射极限（约 0.8 角分）差不多。夜里瞳孔变大，但眼睛自身的像差也变大，视力并不会更好。（后半句是定性常识，不给数字。）
- [V] 哈勃分辨率约 **0.05 角秒**，NASA 比作从 138 km（86 英里）外看出一枚 10 美分硬币的宽度；比地面大望远镜通常能达到的约好 10 倍。 — https://science.nasa.gov/mission/hubble/observatory/design

### 大气

- [V] 视宁度：帕拉纳尔中位数 **0.72″**（ESO 官方 2016–2023 统计）；早年 DIMM 巡查为 0.66″。莫纳克亚：CFHT 16 夜自适应光学数据，r₀ 中位 15.8 cm，相当于 500 nm 处 0.65″。拉西亚 0.87″。 — https://eso.org/sci/facilities/paranal/astroclimate/site.html ；ING, https://www.ing.iac.es/Astronomy/development/hap/sites.html
- [V] 普通台址：法国 Calern（作者称「average site」）中位 1.19″，冬季 1.34″。 — https://arxiv.org/pdf/2012.08818
  - 建议教学措辞：最好的山顶约 0.6–0.7 角秒，一般的天文台约 1 角秒多，城市和平地更差。（「普通地点 2–3 角秒」本次没找到来源，不写数字。）
- [V] 弗里德参数 r₀：好台址可见光约 10–20 cm；它像大气里一根「安静的管子」的直径。r₀ ∝ λ^(6/5)。 — Wikipedia "Fried parameter", https://en.wikipedia.org/wiki/Fried_parameter
  - 课内计算：0.98 λ/r₀ 在 500 nm：10 cm → 1.0″；20 cm → 0.5″。
  - 建议教学措辞：没有校正时，地面上 10 米望远镜的清晰度和一台 10–20 厘米的小望远镜差不多——大镜子只多收光，不多看清。
- [V] 自适应光学：巴布科克（Horace W. Babcock）1953 年提出；1990 年代计算机够快后才实用。用激光在高空造「人造星」作参考，几乎整个天空都能用。 — Wikipedia "Adaptive optics", https://en.wikipedia.org/wiki/Adaptive_optics ；ESO, https://www.eso.org/public/teles-instr/technology/adaptive_optics/
- [V] 效果：凯克 II（10 m）1999 年 2 月首光，1.65 µm 处星像从 0.34″ 缩到 **0.040″**（另一晚 0.6″ → 0.044″），峰值亮了约 50 倍。理论 1.22λ/D = 0.042″（课内计算）。凯克 2004 年底启用 8–10 m 级望远镜上第一套激光导星系统。 — Wizinowich et al. 2000, https://www2.keck.hawaii.edu/optics/aodocs/PWetal2000PASPvol112_315.pdf ；2006, https://www2.keck.hawaii.edu/realpublic/optics/aodocs/PASP06_PW.pdf
- [V] 2018 年 VLT（MUSE 窄视场）在**可见光**做到比哈勃更清晰，达到 8 米镜的理论极限，但视场很小。 — ESO eso1824, https://www.eso.org/public/news/eso1824/
  - 更正：不要写「地面望远镜永远比不上哈勃」。

### 干涉

- [V] 1920 年 12 月 13 日，迈克尔孙与皮斯用装在威尔逊山 100 英寸望远镜前端的 20 英尺（6 m）干涉仪，测得参宿四角直径 **0.047″**——第一次量出太阳以外恒星的大小。后来的测量在 0.042″–0.056″ 之间，随波长而变。 — Linda Hall Library, https://www.lindahall.org/about/news/scientist-of-the-day/albert-michelson/ ；Wikipedia "Betelgeuse", https://en.wikipedia.org/wiki/Betelgeuse （原论文 Michelson & Pease 1921, ApJ 53:249）
  - 更正：论文是 1921 年，测量是 1920 年。不要用当年推出的公里数（所用距离比今天的值小得多）。
- [V] VLTI：用基线最长约 130–140 m（设计可到 200 m），能看清单台 8.2 m 望远镜约 17 倍细的细节；ESO 比作分辨月球上一辆汽车的前后车灯；光程差要控制在千分之一毫米内。 — https://www.eso.org/public/teles-instr/paranal-observatory/vlt/vlti/
- [V] 事件视界望远镜 EHT：波长 1.3 mm，最长基线约 10 700 km，理论衍射分辨率约 **25 微角秒**（论文）；ESO 新闻稿写 **20 微角秒**。M87* 光环直径 **42 ± 3 微角秒**。观测 2017 年 4 月；2019 年 4 月 10 日发表（ApJL 875:L1）。 — https://www.arxiv.org/pdf/1906.11238 ；https://www.eso.org/public/news/eso1907/
  - 课内计算：λ/B = 1.3 mm / 10 700 km = 25 微角秒 ✓。
  - 建议教学措辞：把八处射电望远镜（分布在六个地点）连成地球那么大的一台，分辨率约 20–25 微角秒，刚好够看清 M87 黑洞那圈 42 微角秒的光环。
  - 更正：论文写「eight stations over six geographic locations」；拍到的是黑洞周围的光与中间的「阴影」，不是黑洞本身。

### 月球、行星、放大倍数

- [V] 月球平均距离（半长轴）384 400 km。视直径约 31′（NASA 事实表给 1 896″，对应 378 000 km）。木星视直径 30.5″–50.1″。 — https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html ；.../jupiterfact.html
- [V] 阿波罗旗：3 × 5 英尺（0.91 × 1.52 m）。 — NASA ALSJ, https://www.nasa.gov/wp-content/uploads/static/history/alsj/ApolloFlags-Condition.html （"5 by 3 feet (1.5 by 1.0 meters)"）；Wikipedia "Lunar Flag Assembly", https://en.wikipedia.org/wiki/Lunar_Flag_Assembly （阿波罗 17 的那面稍大，宽 6 英尺）
  - 课内计算：1.5 m 旗在月球距离上只有 0.0008″。哈勃 0.05″ 在月球上对应约 **93 m**。要在 550 nm 分辨这面旗，需要口径约 **170 m** 的望远镜。
  - 建议教学措辞：哈勃也看不见月球上的国旗：它在月球上能分辨的最小东西约有 90 米宽，和一个足球场差不多。
- [V] LRO（月球勘测轨道器）从约 21 km 高处拍到每像素 25 cm 的阿波罗着陆点图像；看得见着陆舱、宇航员的脚印小径和旗的**影子**，旗本身太小看不出。之前约 50 km 高时每像素约 50 cm，约 100 km 时约 1 m。影像显示除阿波罗 11 外，其余着陆点的旗仍立着。 — LROC, https://www.lroc.asu.edu/posts/401 ；https://www.lroc.asu.edu/images/537 ；Universe Today, https://www.universetoday.com/articles/nasa-releases-closer-looks-at-apollo-landing-sites-from-the-lunar-reconnaissance-orbiter
  - [~] 该低轨图像 2011 年发布（来源页日期只见于检索摘要）。
- [V] 「最大有用倍率」：口径毫米数的约 2 倍（每英寸 50 倍）。Live Science 引用《Sky & Telescope》的说法；telescope-optics.net 说这条经验法则始于 1940 年代。原文页面未能打开。 — https://www.livescience.com/products/optics/understanding-telescope-magnification-a-beginners-guide-to-eyepieces-aperture-and-getting-the-best-views ；https://telescope-optics.net/telescope_magnification.htm
  - 建议教学措辞：经验法则：最大有用倍率约是口径毫米数的两倍，100 mm 的望远镜约 200 倍；大气不好时还要低。再大只是把模糊放大。
- [V] **安全句（必须放在任何提到用望远镜看太阳的地方）**：NASA：「Viewing any part of the bright Sun through a camera lens, binoculars, or a telescope without a special-purpose solar filter secured over the front of the optics will instantly cause severe eye injury.」；太阳滤镜必须装在**前端**；也不能戴着日食眼镜去看望远镜。 — https://science.nasa.gov/eclipses/safety/ ；美国天文学会 AAS, https://eclipse.aas.org/eye-safety
  - 建议教学措辞：绝对不要用没有装专用太阳滤镜的望远镜或双筒镜看太阳：会立刻造成严重的眼睛损伤。滤镜必须装在望远镜的最前端；日食眼镜不能代替它。

## 课 22 · 看不见的光

### 热辐射

- [V] 维恩位移常数 b = 2.897 771 955…×10⁻³ m·K（**精确**，CODATA 2022）；即约 2 898 µm·K。 — NIST, https://physics.nist.gov/cgi-bin/cuu/Value?bwien
- [V] 斯特藩–玻尔兹曼常数 σ = 5.670 374 419…×10⁻⁸ W·m⁻²·K⁻⁴（**精确**）。 — NIST, https://physics.nist.gov/cgi-bin/cuu/Value?sigma
- [V] 太阳有效温度 5 772 K（IAU 2015 名义值；测量值 5 772.0 ± 0.8 K）；太阳常数 1 361 W/m²（± 1，IAU 2015）。 — IAU 2015 Resolution B3, https://arxiv.org/pdf/1510.07674
  - 建议教学措辞：在地球大气层外，每平方米正对太阳的面每秒收到 1 361 焦耳。
  - 更正：老教材写「1 367」或「1 370」——用 1 361。
- [V] 宇宙微波背景温度 2.72548 ± 0.00057 K（Fixsen 2009），写 2.725 K。 — https://arxiv.org/pdf/0911.1955
- [V] 人的皮肤温度：舒适范围约 31.5–35.5 °C。 — PMC4977175, https://pmc.ncbi.nlm.nih.gov/articles/PMC4977175
- 峰值波长速查（课内计算，b/T；这是**按波长**画的谱的峰）：太阳 5 772 K → 0.502 µm；皮肤 33 °C（306 K）→ 9.5 µm；室温 293 K → 9.9 µm；韦布镜面 40 K → 72 µm；CMB 2.725 K → 1.06 mm。
  - 建议教学措辞：你的身体也在发光，只是峰值在约 9.5 微米的红外，眼睛看不见。
  - 更正：「太阳峰值在绿光，所以太阳是绿的/所以人眼对绿光最灵敏」——不要写。峰值位置取决于按波长还是按频率画图。
- [V] 「紫外灾难」：经典理论算出的能量在短波端趋于无穷大。瑞利 1900 年的原式带一个指数因子，**并没有**灾难；爱因斯坦（1905）、瑞利与金斯（1905）才指出经典理论必然给出无穷大；这个**词**是埃伦费斯特 1911 年才用的。普朗克 1900 年并不是为了解决「紫外灾难」：他是在给一条已经符合数据的公式找推导。 — Bomark & Renstrøm, "The Ultraviolet myth"（2024 年 arXiv 预印本，是否经同行评审未核）, https://arxiv.org/html/2402.03405v1 ；Wikipedia "Ultraviolet catastrophe", https://en.wikipedia.org/wiki/Ultraviolet_catastrophe
  - **更正（最常见的错）**：不要写「1900 年物理学面临紫外灾难的危机，普朗克为解决它提出量子」。
  - 建议教学措辞：1900 年，普朗克找到一条和实验完全吻合的公式；为了把它推导出来，他不得不假设能量一份一份地交换。几年后人们才看清：不这样假设，经典物理会算出无穷大的紫外辐射——1911 年埃伦费斯特给它起名「紫外灾难」。

### 看不见的光是怎么发现的

- [V] 1800 年赫歇尔（William Herschel）用棱镜分光，三支涂黑的温度计：一支放在某种颜色里，两支放在光谱外作对照；发现红光外侧没有可见光的地方温度最高——红外线。这是第一次证明存在眼睛看不见的光。 — IPAC/Caltech, https://coolcosmos.ipac.caltech.edu/page/herschel_experiment ；NASA, https://science.nasa.gov/ems/07_infraredwaves/
  - 限定：不要由此推出「太阳在红外发得最多」（棱镜把红端挤得更密，这是研究员的常识判断，未另核来源）——只写「他发现红光外面温度还在升高」。
- [V] 1801 年里特（Johann Wilhelm Ritter）受赫歇尔启发，用感光纸发现紫外线。 — 同两页（年份见 IPAC 页，纸变黑见 https://science.nasa.gov/ems/10_ultravioletwaves/ ）
- [V] 央斯基（Karl Jansky，贝尔实验室）为查无线电话的杂音，用 20.5 MHz（约 14.6 m）的转动天线，1932 年发表首篇，1933 年 4 月宣布信号来自银河系，最强在人马座方向（银河系中心）。 — NIST, https://www.nist.gov/blogs/taking-measure/grote-reber-radio-astronomer ；Wikipedia "Karl Guthe Jansky", https://en.wikipedia.org/wiki/Karl_Guthe_Jansky
- [V] 雷伯（Grote Reber）1937 年在伊利诺伊州惠顿自家后院建成 9 m 抛物面天线——第一台专门的射电望远镜；1938 年在 160 MHz 测到信号，证实央斯基；此后约十年几乎是全世界唯一的射电天文学家。 — NIST 同上；Wikipedia "Grote Reber", https://en.wikipedia.org/wiki/Grote_Reber
- [V] 氢的 21 厘米线：1 420.4 MHz；范德胡斯特 1944 年预言；尤恩（Ewen）与珀塞尔（Purcell）1951 年在哈佛首次测到。它能穿过挡住可见光的星际尘埃，被用来画银河系的旋臂。 — Wikipedia "Hydrogen line", https://en.wikipedia.org/wiki/Hydrogen_line

### 大气窗口

- [V] 主要窗口：可见光，和射电（约 1 mm 到 10 m，ESO）。维基给射电窗口低频端约 10 MHz（30 m，被电离层反射），30 MHz（10 m）以下就明显受影响；高频端取决于台址，最好可到约 0.3 mm。 — ESO, https://www.eso.org/public/images/atm_opacity/ ；Wikipedia "Radio window", https://en.wikipedia.org/wiki/Radio_window
  - 建议教学措辞：射电窗口大致从 1 厘米到 10 米最通透；毫米波要到又高又干的地方（如 ALMA）。
- [V] 紫外：到达地面的紫外在 290–400 nm 之间，290 nm 以下几乎没有；UV-C（100–280 nm）被臭氧层完全吸收。 — NASA Earth Observatory, https://earthobservatory.nasa.gov/features/UVB ；NOAA CSL, https://csl.noaa.gov/assessments/ozone/2022/downloads/twentyquestions/Q2.pdf
  - 建议教学措辞：波长短于约 300 纳米的紫外光，几乎全被臭氧挡住。
- [V] 近红外：超过 1 µm 后大气大多不透明，主要因为水汽和二氧化碳；中间有几个窗口：J（1.25）、H（1.6）、K（2.2）、L（3.6）、M（5.0）、N（10.2 µm）。红外天文台因此建在又高又干的地方。 — Starlink SC/6, https://starlink.eao.hawaii.edu/docs/sc6.htx/sc6se8.html ；波长值见 https://www.daviddarling.info/encyclopedia/A/atmospheric_window.html
- [V] X 射线几乎全被大气吸收；只有射电、可见光和一部分紫外能到海平面；部分红外在高山上可测；气球能到约 35 km，可飞几个月；火箭能出大气，但只有几分钟。 — NASA Imagine the Universe, https://imagine.gsfc.nasa.gov/science/toolbox/emspectrum1.html ；https://www.nobelprize.org/prizes/physics/2002/popular-information/
- [V] 地面红外的另一难题：大气、望远镜、探测器自己都在发红外。 — https://imagine.gsfc.nasa.gov/science/toolbox/emspectrum_observatories1.html

### 韦布

- [V] 2021 年 12 月 25 日发射；在日地 L2 附近绕太阳运行，离地球约 150 万公里（不是绕地球）；波长 0.6–28.5 µm。 — https://science.nasa.gov/mission/webb/fact-sheet/ ；https://science.nasa.gov/mission/webb/orbit/
- [V] 在轨温度：主镜各块 **35–55 K**（离遮阳板近的更热），次镜 29.3 K，近红外仪器 35–39 K，MIRI **6.4 K**（用氦制冷机，要求低于 7 K）。 — Rigby et al. 2023, https://arxiv.org/pdf/2207.05632
- [V] 遮阳板 21.2 m × 14.2 m（约一个网球场），5 层，每层比头发丝薄。热面最高 383 K（约 110 °C），冷面 36–221 K。NASA 另处写「约 85 °C 到 −233 °C」。 — 同上 fact-sheet
  - 建议教学措辞：遮阳板朝太阳的一面能到约 100 °C，背阴一面冷到约 −230 °C，中间只隔五层薄膜。
  - 建议教学措辞（为什么要冷）：40 K 的镜子自己的热辐射峰值在约 70 微米，正好躲开韦布要看的波段；要是像室温（峰值约 10 微米），它就会被自己的光晃瞎。
- [V] 斯皮策 2009 年用完液体冷却剂后转入「温任务」，2020 年 1 月 30 日退役。 — JPL, https://www.jpl.nasa.gov/missions/spitzer-space-telescope

### X 射线

- [V] 1962 年 6 月，贾科尼（Riccardo Giacconi）小组的 Aerobee 火箭飞行约 6 分钟，本想看月球是否发 X 射线，没看到，却发现天蝎座方向的强源——天蝎座 X-1，太阳系外第一个 X 射线源；同时发现弥漫的 X 射线背景。贾科尼获 2002 年诺贝尔物理学奖。 — https://www.nobelprize.org/prizes/physics/2002/popular-information/
  - 限定：1949 年已用火箭测到**太阳**的 X 射线，所以写「太阳系外第一个」。
- [V] X 射线正面撞镜子会穿进去；只有几乎贴着镜面掠过才反射（掠射角典型约 10 角分到 2 度）。钱德拉望远镜（1999 年 7 月 23 日发射）有 4 对这样的镜筒，镀铱，角分辨率 0.5″。 — https://chandra.harvard.edu/about/telescope_system.html ；https://chandra.harvard.edu/about/specs.html ；Wikipedia "Wolter telescope", https://en.wikipedia.org/wiki/Wolter_telescope
  - 建议教学措辞：X 射线像打水漂的石子：正着砸会沉进去，贴着水面才会弹起来。所以 X 射线望远镜的镜子像一层套一层的桶，不像碗。

## COULD NOT VERIFY

（以下未核到，一律禁止写入课文。）

- 课 18：参宿四、织女星等恒星的表面温度；北极星的距离；大气在天顶吸收多少星等。
- 课 18：「肉眼能看见约 6 000 颗星」这一常见数字（用上文的 9 100 / 4 000）。
- 课 19：人眼量子效率的单一精确值；Hallett 等后续测量。
- 课 19：Bradley 2011 年瞳孔论文的具体数值（摘要未能打开；改用 PMC11295891 的回归式）。
- 课 19：伽利略 1609 年最早 3 倍、8 倍望远镜的倍数。
- 课 19：中国城市的实测夜空亮度。
- 课 20：瑞典太阳望远镜的细节；艾伦报告原文（NASA TM-103443）未能打开，相关数字都来自 NASA 网页和综述。
- 课 21：「普通地点视宁度 2–3 角秒」。
- 课 21：瑞利判据的原文（1879 年论文里只看到 1.2197 和双星讨论，扫描质量差，不要引用原句）；瑞利 1874 年说法。
- 课 21：迈克尔孙–皮斯 1921 年论文原文（网站拦截）；《Sky & Telescope》关于 50×/英寸的原页面。
- 课 21：LRO 低轨图像的确切发布日期。
- 课 22：X 射线、紫外在大气中被吸收的具体高度（公里数）——只写定性。
- 课 22：斯皮策冷却剂的温度。
- 课 22：雷伯天线「31 英尺」（所见为 9 m）。
- 通用：任何本文件未列的望远镜造价、人数、参与国数目。
