# SPECS — 《世界的逻辑》 per-lesson specifications

Read BIBLE.md first. Each spec gives: the job, what each section must do, the widget algorithm, the
「同一手牌，不同打法」 moment, cross-refs, and pitfalls. **Facts come from the FACTS file named in the spec —
never from this document** (numbers here are model constants or pointers, not citable facts).

## Final-facts amendments
(The lead adds corrections here after the FACTS files land. They override anything below.)

- **A1 Taiwan wording (all lessons).** Write 「台湾」 / 「台湾方面」; no scare quotes around 外交关系; do not use 「台湾当局」 or 「中华民国政府」 in the narrator's voice (quote them only inside a party's stated position). Structure per BIBLE §0: UNGA 2758 text (25 Oct 1971, 76–35–17) → PRC reading vs Taiwan's/other states' reading → formal-relations count with date (FACTS_frame §03).
- **A2 Facts the lead had to strip from 07/08 (do not repeat these mistakes):** professions not in FACTS (「政治学家」), geography adjectives not in FACTS (「浅海」), attributing cargo not in FACTS (galleons + silver), 「X 是商路通用语」 without a FACTS item, 「而不是征服」 when FACTS records a conquest. If FACTS is silent, cut the clause.
- **A3 Recent events (as of Oct 2026).** Bangladesh voted on 12 Feb 2026 (BNP won; Tarique Rahman sworn in as PM 17 Feb 2026) — FACTS_south_central_asia. The 2026 US–Israel war on Iran (strikes from 28 Feb 2026), the change of Supreme Leader and the Hormuz closure are in FACTS_middle_east / FACTS_frame §03: use only their wording and dates, each side's stated position, no casualty figures FACTS does not give, no predictions. EIA chokepoint flows are pre-2026 baselines — say so.
- **A4 Lesson 00 widget data** uses FACTS_frame §00 column mapping 农=①, 马=④, 经=③, 船=⑤, 旗=⑥ (earliest date of a range). 26 must reuse the same DATA if it shows the layer map. **Lead clarification (2026-10-13, after the 00 review):** ④ 马 counts conquests that ruled, not repelled attacks (so Japan, Đại Việt/mainland SE Asia and Java are empty; Central Asia = 1206 per ④, not the ② Xiongnu date); ⑤ 船 counts sea-borne outside control only (the Ottoman cells in rows 9/10 are land empires and are tagged 马 in lesson 13), and for colonizer stations (18, 19) the year their own colonies began (19 = Jamestown 1607); ⑥ 旗 = the first modern nation-state or independence among the station's focus countries (so 16 = 1878, 17 = 1922, 18 = 1830, 19 = 1789 — not Tsardom 1547, Portugal 1143 or Westphalia 1648); Arabia ① uses Dilmun (3rd millennium BCE) as a "farming by then" proxy because the oasis start is uncertain.
- **A5 02 ships** the network widget with four origins (佛教 9 / 伊斯兰 12 / 草原骑兵 10 / 跨洋的船 19); cavalry may not use sea links. Defaults quoted in 02's prose: 西欧 mean cost 9.9 → 2.7 after the 1500 toggle; 佛教 reaches 19/22 at progress 8.


---

## 00 导览：世界为什么长成这张地图 — FACTS_frame §00
**Job:** the hook and the map of the whole walk. Open with a concrete puzzle: the same planet, about two hundred
states, wildly different — and the reader's own country is one of them. State the engine (BIBLE §1) and the four
questions every people answers (吃什么、怎么守住、谁说了算、我们是谁). Introduce the three tools (发牌 热河海墙邻 / 出牌
农马经船旗 / 牌面 权钱人盟) in one paragraph each — lessons 01–03 build them. Show the route of the walk (22 stations,
parts 二–八) as a `.mini-flow` or table and *why* it goes in that order (follow the flows: 文字东传 → 季风南下 → 山口与草原 →
沙漠与信仰 → 帝国的遗产 → 欧洲 → 船 → 新大陆与非洲 → 大洋 → 回到亚洲). Say what the series is not: not an encyclopedia,
not a ranking, not determinism. Neutrality statement (立场声明) as a `.callout source-note`.
**Widget 「牌局层叠图」:** a schematic tile map — 22 rounded tiles placed roughly where the regions are (a 9×6 grid,
not a real map), connected by the tour route in lesson order. A time slider (−10000 → 2025, piecewise scale so the
last 500 years get more room) stacks colored stripes on each tile as each force arrives (农 amber, 马 brown/slate,
经 violet, 船 blue, 旗 red) using the arrival dates in FACTS_frame §00 (use the earliest date of a range; a force
that never arrived stays empty). Buttons ◀ ▶ step through the stations; clicking a tile selects it. KPIs: 选中的站 /
已到的外力 (count of 5) / 最早一层 (date) / 此刻层数最厚的地方. Note line narrates the selected station.
Hint: drag time to −3000, 600, 1600, 1900 and watch where the layers pile up.
**Pitfalls:** dates are ranges — label the widget 示意 and say the stripes mark "大致到达" with sources in FACTS.

## 01 地理发牌：热、河、海、墙、邻 — FACTS_frame §01
**Job:** build the hand card from first principles. Every group must eat, defend, coordinate; distance and terrain
set the *cost* of each. Sections: (一) why "cost", not "fate"; (二) 热 — warmth and water set carrying capacity
(cite 《地理的逻辑》06 for why climate zones exist); (三) 河 — irrigation concentrates people, navigation moves
grain and orders (cite 《人类与文明简史》04); (四) 海 — the cheapest road (forward-ref 18 for the cost ratio);
(五) 墙 — barriers protect and isolate; (六) 邻 — position: being between; (七) 动手; (八) how the five combine →
"a state's natural size" (Herbst's broadcasting-power idea; Scott's friction of terrain) — and the warning that
technology (roads, rail, telegraph) changes the costs, so the same land deals a different hand in 1900.
**Widget 「势力能伸多远」 (exemplar — lead writes it):** a 48×30 terrain grid, each cell ≈50 km (示意). Terrain
costs in days per cell (march ~25 km/day on plain; river boats faster; hills ×1.75; desert ×3; mountains ×5; steppe
cheaper for horsemen). Dijkstra from the capital (click a cell to move it). Slider: days of reach D. Toggle 海路.
Presets: 尼罗河走廊 / 华北平原与两条大河 / 欧洲：半岛与山脉 / 河谷与山脊 / 草原. KPIs: 可达人口占比 · 可达面积 ·
最大的「够不着」的粮仓（对手的种子）· 判断（易统一 / 多中心）. Each cell carries a relative people/grain value.
**同一手牌:** the same Rhine/plain hand was unified under Charlemagne for a generation and fragmented after — the
grid shows costs, not who wins.

## 02 历史出牌：农、马、经、船、旗 — FACTS_frame §02
**Job:** the five forces, each derived as a *change in costs*: 农 (settlement makes surplus, surplus makes states —
cite 《人类与文明简史》03/04); 马 (mobility makes small populations militarily huge — the steppe); 经 (a shared script
or scripture lets strangers cooperate across a whole region — "cultural spheres": 汉字圈、梵文/佛教圈、伊斯兰圈、拉丁
基督教圈、东正教圈); 船 (after ~1500 the open ocean becomes a road — the biggest reshuffle of distances in history;
cite 11/12); 旗 (the nation-state template and 20th-century ideologies; 51 → 193 UN members). For each force: where it
started, how it spread, what it did to the hand (e.g. 船 turned coasts from edges into fronts, and made the Atlantic
the centre). End: these forces are the order in which the walk visits the world.
**Widget 「外力怎么传」:** a network of the 22 stations (same schematic positions as 00) with links typed
陆路 / 翻山越漠 / 近海 / 远洋. Choose an origin force: 农（新月沃地）、经（阿拉伯半岛）、船（西欧）. Arrival time =
shortest path with per-link costs (陆路 1.0/unit, 翻山越漠 3.0, 近海 0.8, 远洋 = impassable before the toggle,
0.25 after 「1500 年后：远洋变成路」). KPIs: 已到达站数 / 最后到达的站 / 经海路首先到达的站 / 中位到达时间.
Show that before the toggle the Americas and Oceania are unreachable (except by the slow Pacific/Bering paths you
may model as very high cost), and after it Western Europe sits at the centre of the network.
**Pitfalls:** do not imply diffusion is only Europe → world; the 经 origin shows a non-European hub.

## 03 今天的牌面：一个国家的四个读数 — FACTS_frame §03
**Job:** what a "country" is (Montevideo four criteria; UN 193 + 2 observers; the edge cases: Taiwan, Kosovo,
Palestine — stated neutrally with counts and dates), how borders get drawn (natural features, negotiated lines,
straight colonial lines — Alesina–Easterly–Matuszeski), and the four readings 权·钱·人·盟 with how to measure each
(V-Dem regime categories and their 2024 counts; World Bank income groups; fractionalization; blocs and chokepoints).
**Widget 「一个国家里有几种人」:** up to five group-share sliders (auto-normalized) → F = 1 − Σsᵢ² (the probability
two random residents belong to different groups) and N_eff = 1/Σsᵢ². Canvas: a stacked bar of shares + a 0–1 scale
with markers for the Alesina et al. preset countries (values from FACTS — say which index: ethnic/linguistic/religious).
Preset buttons load a composition whose F matches the published value (示意 shares, real F). KPIs: F / 有效群体数 /
最大群体占比 / 判断.
**Pitfall:** high F is not "bad" — say Switzerland and Nigeria both score high; the reading is a measure, not a verdict.

## 04 中国：一片能被反复统一的大地 — FACTS_east_asia §04 (lead writes it — region exemplar)
**Hand:** 热 monsoon east vs dry west/plateau (the Hu line); 河 Yellow River & Yangtze plains — the largest connected
farmland block in Eurasia; 海 a long coast but the main threat came by land until 1840; 墙 plateau, mountains, deserts,
sea on three sides; 邻 the steppe to the north. **Forces:** 农 early (millet north, rice south) → 马 steppe pressure
along the whole northern frontier → 经 汉字 + Confucian bureaucracy/科举 (Buddhism arrives from outside) → 船 1840 →
旗 1912/1949. **Culture:** a single written language over many spoken ones; the examination state; family/lineage.
**Today:** PRC party-state (constitution's wording), reform-era growth, demographic turn, regional inequality along
the Hu line; Hong Kong/Macau one country two systems; Taiwan per §0.3.
**Widget 「胡焕庸线」:** schematic grid, NE corner = 黑河, SW corner = 腾冲 (labelled 示意). Rainfall falls from SE to
NW; a plateau raises elevation in the W/SW. A cell is farmable if rain ≥ threshold and elevation < limit; population
density ∝ farmability (plus a small pastoral density). Sliders: 降水门槛 (300–600 mm), 灌溉/技术 (lowers the
threshold's bite). KPIs: 线东南人口占比 / 线东南面积占比 / 「农耕区」面积. Calibrate defaults to the FACTS figures
(≈94% / ≈43% — use the exact published ones).
**同一手牌:** the same land was divided for long periods (三国两晋南北朝) — unification needed institutions too.
**Mechanism:** 能重新统一的大地. **Cross-ref:** 刘仲敬 05/08/09 as one contested reading; 01 reach model.

## 05 朝鲜半岛：夹在大国之间，与一场天然实验 — FACTS_east_asia §05
**Hand:** mountainous peninsula; 邻 is everything — China, Japan, Russia (and later the US). **Forces:** 农 → 经
(Confucian state, Buddhism, 汉字 then 训民正音 Hangul) → 马 (Mongol invasions) → 船/旗 (Japanese colonization
1910–45) → 旗 (division 1945, war 1950–53). **Culture:** Hangul as a deliberate invention; Confucian family; the speed
of South Korean change. **Today:** two states, one peninsula: one of the largest income gaps between neighbours on
earth; South Korea's democracy (1987) and fertility collapse; North Korea's dynastic one-party state and nuclear tests.
**Widget 「同一手牌，两种打法」:** two income paths from 1953 on a log scale; sliders 南方年均增长, 北方年均增长,
起点比例 (北/南 in 1953 — FACTS); KPIs: 2024 年的倍数 / 南方反超之年 / 差距翻倍所需年数 (ln2/Δg). Preset 「现实
量级」 calibrated so the 2024 ratio matches the Bank of Korea estimate in FACTS.
**Mechanism:** 天然实验 — the series' cleanest proof of throughline ③.
**Pitfalls:** North Korean statistics are estimates — say whose and how uncertain.

## 06 日本：可以自己决定开门关门的岛 — FACTS_east_asia §06
**Hand:** archipelago, mountainous, little flat land, a strait wide enough to block armies but not ideas. **Forces:**
经 by choice (Tang models, 645), 马 failed (Mongol invasions 1274/1281 — the strait + storms), 船 1853 forces the
door, Meiji's deliberate wholesale borrowing (Iwakura Mission), 旗 empire and defeat, 1947. **Culture:** borrowed
script made its own (kana), a society that imported selectively. **Today:** parliamentary democracy with one long-
dominant party; the demographic turn (peak, births, 65+ share).
**Widget 「岛国的人口时钟」:** a cohort model (5-year age groups) starting from a stylized 2024 Japan calibrated to the
FACTS totals; sliders 总和生育率, 预期寿命, 每年净移民; run to 2070. KPIs: 2070 人口 / 65 岁以上占比 / 老年抚养比
(65+ ÷ 15–64) / 年出生数. Note: compare with the IPSS projection in FACTS (量级).
**Mechanism:** 可调节的门 (sakoku and Meiji are the same door used two ways). **同一手牌:** Britain — another island
next to a continent — chose the opposite strategy (cite 19).

## 07 东南亚大陆：河谷里的王国，山上的人 — FACTS_southeast_asia §07
**Hand:** parallel north–south valleys (Irrawaddy, Chao Phraya, Mekong, Red River) with wet-rice deltas, separated
by forested ridges; monsoon. **Forces:** 经 Indic (Theravada, Sanskrit/Pali scripts) in the west valleys vs Sinic in
Vietnam; 农 padi states (Angkor, Pagan, Ayutthaya); 船 British Burma, French Indochina, Siam in between; 旗 wars of
independence, the Vietnam War, Khmer Rouge. **Culture:** temple-and-king, Buddhism; hill peoples' different languages
and practices (Scott's Zomia — and its critics). **Today:** Vietnam's one-party reform state, Thailand's monarchy and
coups, Myanmar's 2021 coup and civil war.
**Widget 「国家的海拔线」:** a cross-section (1-D profile) of 3 valleys and 2 ridges; population density high on
valley floors (wet rice), low on slopes; travel cost per km rises with slope (Tobler-style) and altitude; the state
reaches what lies within D days of the valley capital. Sliders: 道路与技术 (scales friction), 统治半径 D (days).
KPIs: 被国家「够得着」的人口占比 / 山上没被够着的人口占比 / 国家伸到的最高海拔 / 隔壁河谷是否被够着.
**Mechanism:** 国家的海拔线. **同一手牌:** Siam escaped colonization while its neighbours did not — position (a buffer
between two empires) and policy, not terrain. **Cross-ref:** 01 reach model (don't re-teach Dijkstra).

## 08 东南亚海岛：海峡、季风与一万七千个岛 — FACTS_southeast_asia §08
**Hand:** islands and shallow seas; the Strait of Malacca between the Indian Ocean and the South China Sea; monsoon
winds that reverse twice a year. **Forces:** 经 Hindu-Buddhist (Srivijaya, Majapahit) then Islam via merchants; 船
Portuguese 1511, Spanish Manila, Dutch VOC, British Straits; 旗 Indonesia 1945/49, Malaysia, Singapore 1965, the
Philippines. **Culture:** a lingua franca chosen on purpose (Bahasa Indonesia over Javanese), religious layering.
**Today:** Indonesia's democracy since 1998, Singapore's entrepôt state, Malaysia's ethnic bargain, the Philippines;
the South China Sea per §0.3.
**Widget 「等季风的港口」:** a 12-month wind calendar (SW monsoon ≈ May–Sep blows ships east/north; NE monsoon ≈
Nov–Mar blows them west/south; transition months calm). Two legs: 印度—海峡 and 海峡—中国 (durations from FACTS or
示意 30–40 days). Compare a *through* trader (India→China→India, must wait for the right wind at each end) with *relay*
traders who each run one leg and swap cargo at the strait. Slider: 出发月份, 航段天数. KPIs: 直航往返月数 / 接力每段
往返月数 / 在海峡等风的月数 / 同一条船一年能跑几趟. **Mechanism:** 风向表上的港口 (and the chokepoint idea — cite 15).

## 09 南亚：山墙围起的次大陆，为什么很少统一 — FACTS_south_central_asia §09
**Hand:** the Himalaya wall; the Indo-Gangetic plain (huge, fertile, and open to the northwest passes); the Deccan
plateau; a monsoon that delivers most rain in a few months. **Forces:** 农 Indus (c. 2600–1900 BC) → Vedic → 经
(Hinduism, Buddhism, Jainism; caste as a social order that does not need one state) → 马 repeated entries through the
northwest passes (Delhi Sultanate, Mughals) → 船 East India Company → 旗 1947 Partition, 1971. **Culture:** an order
of jati and religion that outlived dynasties; languages; food tied to the monsoon. **Today:** India's federal
parliamentary democracy at continental scale (linguistic states, 22 scheduled languages); Pakistan's military-civil
balance; Bangladesh's 2024 turn; Kashmir per §0.3.
**Widget 「季风的赌局」:** 100 simulated years; JJAS rainfall = LPA × (1 + CV·zₜ) with zₜ from a deterministic LCG
normal approximation (sum of uniforms); harvest falls steeply below ~90% of LPA (示意); granary storage carries
surplus forward (capacity slider, years of need) and irrigation share slider makes part of the harvest rain-independent.
KPIs: 歉收年数 / 断粮年数（储备也用完）/ 最长连续缺粮 / 灌溉+储备把断粮减少了多少. Calibrate LPA and CV from FACTS.
**Mechanism:** 季风的赌局. **同一手牌:** the same rainfall gambling, very different famine records before/after 1947
— institutions (Sen's argument, as [~]).

## 10 中亚、蒙古与阿富汗：草原、绿洲与帝国的十字路口 — FACTS_south_central_asia §10
**Hand:** steppe (grass, horses, no rivers to the sea), oases strung along mountain rivers, the farthest places from
any ocean; 邻 = China, Persia, India, Russia all around. **Forces:** 马 is born here; 经 Buddhism then Islam along the
Silk Road; 马 again (Turks, Mongols, Timur); 船 bypasses the region after 1500 (trade moves to the sea — the Silk Road's
relative decline); 旗 Russian conquest, Soviet borders 1924–36, independence 1991; Afghanistan as the buffer of the
Great Game. **Culture:** yurt and herd, hospitality, Persianate cities, Turkic languages. **Today:** post-Soviet
presidential states, resources, landlocked; Mongolia's democracy between two giants; Afghanistan since 2021.
**Widget 「草原与长城」:** a herd model: herd grows by r per year; random severe winters (dzud) with probability p kill
a fraction; the herders need grain G per year; 边市开放度 slider (0 = closed border, 1 = open markets): grain obtained
by trade = openness × tradeable surplus; shortfall turns into raid probability. 100 years with an LCG. KPIs: 劫掠年数 /
贸易换来的粮食 / 雪灾次数 / 牧群存活. Calibrate dzud magnitude from FACTS (e.g., the 2010 loss share).
**Mechanism:** 草原与农田的交换 (Barfield/Khazanov — say whose thesis). **同一手牌:** the same steppe produced the
largest land empire and, centuries later, five landlocked states drawn in Moscow.

## 11 伊朗：高原上的堡垒，与一个不肯消失的身份 — FACTS_middle_east §11
**Hand:** a high plateau ringed by mountains, deserts in the middle, on the land bridge between Mesopotamia and
Central Asia. **Forces:** 农/帝国 Achaemenid (the multi-ethnic empire template), Sasanian; 经 Arab conquest and Islam;
马 Seljuks, Mongols, Timurids — conquerors who ruled in Persian; 经 again: Safavid 1501 Twelver Shiʿism; 船/旗 Qajar
weakness, oil, 1953, 1979. **Culture:** New Persian and the Shahnameh; a Shia identity distinct from its neighbours;
Nowruz. **Today:** the Islamic Republic's dual structure (unelected/elected), oil and sanctions, a diverse population,
2022 protests, 2025 war (as verified).
**Widget 「语言的去留」:** Abrams–Strogatz: dx/dt = c·[(1−x)·xᵃ·s − x·(1−x)ᵃ·(1−s)], a = 1.31 (FACTS). x = share
speaking the local language; s = its status. Presets 波斯语（统治者也用它写诗记账：s 高）vs 科普特语（宗教与官府都转用
阿拉伯语：s 低）. Sliders s, 起始占比, 世纪. KPIs: 300 年后 / 1000 年后的占比 / 「消失」之年（x < 1%）/ 临界地位.
Point: in the model one language always wins; status decides which, and how fast.
**Mechanism:** 王座与语言. **同一手牌:** Egypt (14) received the same conquest and switched languages.

## 12 阿拉伯半岛与海湾：沙漠、信仰与石油 — FACTS_middle_east §12
**Hand:** desert without permanent rivers; oases; Hejaz caravan routes; coasts on two seas; Yemen's monsoon highlands.
**Forces:** 经 Islam 610/622 — and from a thin population, the fastest conquest in history (the camel and the trade
network as 马/路); later centuries at the periphery; 船 British protection treaties on the Gulf coast; 农→油: the
1930s discoveries; 旗 1932 kingdom, OPEC 1960. **Culture:** tribe and lineage, Mecca's centrality, the
Wahhabi–Saud pact. **Today:** monarchies that do not tax citizens; migrant-majority labour forces; Vision 2030; Yemen's
war as the contrast (same peninsula, no oil).
**Widget 「不收税的国家」:** sliders 油价, 日产量, 政府开支, 公民人数; revenue = production × 365 × price × government
take + non-oil revenue; breakeven = (spending − non-oil)/(production × 365 × take). Presets calibrated to the IMF
breakevens in FACTS (量级). KPIs: 石油占财政收入 / 财政平衡油价 / 盈余或赤字 / 每个公民分到的地下收入. A side bar
compares a "tax state" where the same budget must come from citizens' incomes.
**Mechanism:** 不收税的国家 (rentier; Mahdavy, Beblawi–Luciani). **同一手牌:** Norway (19) has oil and taxes
everyone — the curse is not the oil alone.

## 13 新月沃地与黎凡特：最早的农田，最晚画定的边界 — FACTS_middle_east §13
**Hand:** the arc of rain-fed hills and two rivers where wheat and barley were first domesticated; the crossroads of
three continents with no barriers between them. **Forces:** 农 first (Göbekli Tepe, Natufians, Uruk, cuneiform) →
every empire in turn → 经 Christianity and Islam both born nearby → Ottomans 1516–1918 → 旗 1916–1948: mandates and
lines → Israel 1948 and the Palestinian displacement, 1967, Oslo → 2003, 2011, ISIS, Dec 2024, Oct 2023 onward (all
per §0.3). **Culture:** layered religions and sects; cities among the oldest continuously inhabited. **Today:** states
whose borders do not match their peoples — Lebanon's confessional bargain, Iraq's federal Kurdistan, Syria after
2024, Israel and Palestine.
**Widget 「画在地图上的直线」:** an abstract strip with four groups A–D whose population densities are smooth blobs
(no real groups, no real map). Border modes: 直线（经线）with a slider to move it; 沿河流; 按人群画. Two or three
states result; KPIs per mode: 平均少数占比 / 被边界切开的群体数 / 最大少数群体占比. **Mechanism:** 画出来的边界.
**Pitfalls:** Sykes–Picot is often overstated — follow FACTS on what it did and didn't draw.

## 14 埃及与北非：一条河的国家，一片沙漠的海岸 — FACTS_mena_turkey §14
**Hand:** the Nile — one river through desert; nearly everyone on a thin green strip; the Sahara as a sea; the Maghreb's
Mediterranean coast and Atlas Mountains. **Forces:** 农 c. 3100 BC unification — the longest-lived centralized state
template; then Persians, Greeks, Romans (Egypt as Rome's granary — cite 18), 经 Arab conquest 639–642 and Arabization
(contrast 11), Fatimids, Mamluks, Ottomans 1517, 船 Napoleon 1798, Suez 1869, British 1882; 旗 1952 officers' state,
1956, Camp David, 2011, 2013; Maghreb: France in Algeria 1830–1962, Morocco, Tunisia 2010–11; Western Sahara per §0.3;
Sudan's war (as verified). **Culture:** Arabic and Amazigh; Coptic Christians as a minority. **Today:** Egypt's army-
centred state, Suez revenue, water; the Maghreb's monarchy/republics.
**Widget 「尼罗河的账本」:** annual Nile water available to Egypt (1959 allocation, FACTS); population from the 2024 WB
figure growing at r; an upstream reservoir filling over N years subtracts its volume/N from flow in those years;
reuse/efficiency slider. KPIs: 今天人均水量 (m³/人/年) / 跌破 500 m³ 的年份 / 蓄水年份里少了多少 / 判断（缺水等级 per
FACTS thresholds). **Mechanism:** 一条河的账本 (+ the army as the state's spine). **Pitfall:** GERD positions per §0.3.

## 15 土耳其：帝国的心脏，与两道海峡的钥匙 — FACTS_mena_turkey §15
**Hand:** Anatolia, a plateau bridge between continents; the Bosporus and Dardanelles — the Black Sea's only door to
the world. **Forces:** Byzantium/Constantinople; 马 Turkic arrival (Manzikert 1071); Ottoman rise (1453), peak, the
millet system; 船/旗 slow decline vs Europe, Tanzimat, WWI, 1915 (per §0.3 terminology), 1920 vs 1923, the population
exchange; 旗 Atatürk's republic (alphabet, caliphate, secular state); NATO 1952; coups; AKP and the 2017 presidential
system; Kurds. **Culture:** Turkish nation-building from a multi-ethnic empire; secular vs religious lines.
**Widget 「海峡的钥匙」:** a schematic Black Sea with 5 ports and the strait; cost per ton to the Mediterranean = sea
distance × sea rate; if the strait is closed, the cheapest alternative = overland distance × land rate (rates from
FACTS_frame/§18 ratios). Toggles: 开放 / 对交战国军舰关闭（蒙特勒公约第 19 条）/ 全部关闭. KPIs: 黑海港口出口的海路
替代方案数（=0）/ 关闭后运费变成几倍 / 每年过峡船只 (FACTS) / 钥匙的价值.
**Mechanism:** 咽喉的钥匙. **同一手牌:** the same straits under the Ottomans and the Byzantines.

## 16 巴尔干与中东欧：几个帝国之间的碎片带 — FACTS_europe_east §16
**Hand:** the North European Plain (no barrier between Germany and Russia), the Carpathians and Danube, Balkan
mountains that cut valleys apart; 邻 Habsburg, Ottoman, Russian, Prussian empires. **Forces:** 经 Catholic/Orthodox/
Muslim layers; 马 Mongols, Ottomans; empires' tug-of-war; Poland's partitions; 旗 1918 new states, WWII and the
Holocaust, Soviet bloc, 1989, Yugoslavia's wars, EU/NATO 2004–2013. **Culture:** mixed towns, languages, and the
"unmixing" of the 20th century (border shifts and expulsions). **Today:** convergence inside the EU; illiberal turns
(V-Dem per FACTS); Kosovo per §0.3; the Baltic states' Russian minorities.
**Widget 「追赶的速度」:** a joiner's income relative to the club, r(t); growth gap = β·ln(1/r) + institutional bonus;
sliders β (convergence speed; the classic ~2%/yr from FACTS), 起点比例 (Poland's 1995 figure from FACTS), 制度红利;
KPIs: 30 年后的比例 / 到 75% 需要几年 / 差距减半时间 (ln2/β) / 永远到不了 100% 的原因. Calibrate a preset to the FACTS
Poland series. **Mechanism:** 追赶的速度 (+ 碎片带: cite 13's widget for borders over mixed groups).

## 17 俄罗斯及其近邻：无边的平原与安全的焦虑 — FACTS_europe_east §17
**Hand:** the largest country; an open plain from the Carpathians to the Urals and beyond; rivers north–south; cold; few
ice-free ports. **Forces:** 经 Orthodoxy from Byzantium (Kyivan Rus'); 马 the Mongol conquest and the "yoke"; Muscovy
and "Third Rome"; expansion to the Pacific; invasions from the west (1610–12, 1708–09, 1812, 1941); 旗 USSR 1922–1991;
1991 independence of the neighbours. **Culture:** a multi-ethnic empire's state and church; Ukraine's and Belarus's
separate histories (Kyivan Rus' as shared origin claimed differently — per §0.3). **Today:** Russia's presidential
system, resource economy; Ukraine since 2014/2022 (control, UN votes, casualty and refugee ranges, per §0.3);
Belarus; Moldova, Georgia, Armenia–Azerbaijan.
**Widget 「用纵深换安全」:** a state of radius R on an open plain: invader success chance falls as e^(−R/λ) (supply-line
attrition), frontier length grows ∝ R and so does garrison cost; population concentrated near the core:
P(R) = P₀(1 − e^(−R/r₀)). Toggle 「有天然屏障」 (a barrier multiplies λ's effect — security reached at small R).
Sliders R, λ (侵略者补给能力), 守边成本. KPIs: 入侵者打到首都的概率 / 边界长度 / 守边成本占收入 / 再扩张一圈的边际
安全. **Mechanism:** 用纵深换安全. **同一手牌:** Poland lives on the same plain with a very different history (16).

## 18 地中海与南欧：一片内海连起来的世界 — FACTS_europe_west §18
**Hand:** an enclosed, tideless sea with peninsulas and islands; summer-dry climate (olive, vine, wheat); mountains
behind every coast. **Forces:** 农/船 Phoenician and Greek colonies; Rome's Mare Nostrum; 经 Christianity spreading
along sea lanes; the Arab conquest of Iberia (711–1492); Venice and Genoa; 船 Portugal and Spain launch the oceans;
旗 Italian unification, 20th-century dictatorships and late democratization (1974–78), EU entry, the euro crisis,
migration across the sea. **Culture:** city-centred life, Catholicism/Orthodoxy, food of the dry summer.
**Today:** EU members with north–south gaps inside them (Mezzogiorno), debt, migration.
**Widget 「海路便宜几十倍」:** a schematic inner sea with ~14 coastal cities and a few inland ones; cost from a chosen
centre = min over routes of (sea km × 1, river km × r, land km × L) with the Diocletian-edict ratios in FACTS
(sea : river : land). Slider: 运费预算; toggle 「只能走陆路」. KPIs: 预算内可达城市数（海路 vs 陆路）/ 最远可达 /
同样的钱在陆上只能走多远. **Mechanism:** 海路便宜几十倍.

## 19 西欧与北欧：分裂为什么成了发动机 — FACTS_europe_west §19
**Hand:** a peninsula of peninsulas; many navigable rivers; a mild, wet Atlantic climate; no single core plain big enough
to dominate the rest (cite 01's Europe preset). **Forces:** after Rome, fragmentation (hundreds of polities around 1500
per Tilly); 经 Latin Christianity as a shared "software" without a single ruler; competition → war → states (Tilly);
Westphalia; printing; Reformation; 船 the Atlantic powers; industrialization; 旗 nationalism, two world wars, the EU.
**Culture:** many languages, one shared civilizational frame; Protestant/Catholic map; Nordic welfare states.
**Today:** parliamentary democracies and the EU; Brexit; Norway's oil fund as the anti-rentier case (cite 12).
**Widget 「没人能全禁掉」:** N competing states; each bans a new idea with probability p; with probability ρ they act
as one (a shared overlord/church); an innovator banned at home moves with probability m. P(survive) = ρ(1−p) +
(1−ρ)[(1−p) + p·m·(1 − p^(N−1))]. A stream of 100 ideas (LCG) shows survivors. Sliders N, p, m, ρ. KPIs: 存活率 /
N = 1 时的存活率 / 被迫流亡的点子 / 判断. Mention Columbus's multiple pitches as the classic story (FACTS).
**Mechanism:** 没人能全禁掉 (Jones, Mokyr — and critics, as [~]). **同一手牌:** fragmentation also meant centuries of
war — the same feature cost Europe dearly.

## 20 墨西哥、中美洲与加勒比：征服、白银与糖 — FACTS_americas §20
**Hand:** a high central plateau with dense pre-conquest populations (Valley of Mexico), silver mountains, tropical
coasts and islands perfect for sugar; the narrow isthmus. **Forces:** 农 maize civilizations (Olmec, Maya, Aztec);
船 1492/1519–21: conquest + epidemics (population collapse ranges); silver (Zacatecas; the Manila galleon to China —
link back to 04); sugar islands and the Atlantic slave trade; 旗 independence (1821), loss of half of Mexico's
territory (1848), the Revolution, the PRI's 71 years, NAFTA/USMCA; Cuba 1959; Haiti's revolution; the Panama Canal.
**Culture:** mestizaje and indigenous languages, Catholicism with local layers, Afro-Caribbean cultures.
**Today:** Mexico's democracy since 2000 and its violence; remittances; Cuba's one-party state; Haiti's crisis.
**Widget 「土地、自由与人手」 (Domar):** sliders 人均可用土地 (land/labour ratio), 原住民或可强征人口密度, 作物
（甘蔗：规模经济强 / 小麦：家庭农场即可）, 强制的成本. With free land, a free worker earns what they could make
farming their own plot, so landowners' rent ≈ 0 unless labour is bound; the elite compares profit under free vs
coerced labour and picks the larger. KPIs: 自由劳动下的地租 / 强制劳动下的地租 / 精英的选择 / 劳动者所得占比.
**Mechanism:** 土地、自由与人手 (Domar 1970; Sokoloff–Engerman 2000). **同一手牌:** cite 24 for the contrast.

## 21 南美洲：安第斯、亚马逊与繁荣萧条的循环 — FACTS_americas §21
**Hand:** the Andes (a wall along the whole west), the Amazon basin, the temperate Southern Cone; populations on the
coasts and in high valleys; few internal connections. **Forces:** 农 Andean (Inca road network, vertical economy);
船 Pizarro 1532, Potosí silver; Brazil's sugar, gold and slavery (the largest destination of the slave trade);
旗 independence 1810–1825 and fragmentation into many republics (vs Brazil holding together); caudillos; export booms
(guano, rubber, beef, copper, soy, oil); military dictatorships 1960s–80s; return to democracy. **Culture:** Spanish
and Portuguese worlds; Andean indigenous majorities in some states; Afro-Brazil. **Today:** inequality, commodity
dependence, Venezuela's collapse and emigration, Argentina's cycles, Chile's fiscal rule.
**Widget 「原料的过山车」:** export price = trend × (1 + A·sin(2πt/T) + noise_LCG); revenue ∝ price; two fiscal rules:
「挣多少花多少」 vs 「结构平衡规则」 (spend the long-run price, save the excess in a fund, draw it in busts). 30 years.
Sliders A (price swing), T (cycle years), 规则. KPIs: 开支波动 / 萧条年最大削减 / 稳定基金余额 / 债务. Cite 12 for the
rentier half. **Mechanism:** 原料的过山车.

## 22 西非与萨赫勒：沙漠之岸与大西洋之岸 — FACTS_africa_oceania §22
**Hand:** rainfall bands that run east–west and decrease northward (forest → savanna → Sahel → Sahara — cite
《地理的逻辑》03 for the ITCZ); rivers (Niger, Senegal) with interior deltas; two "coasts": the Sahel (sāḥil = shore
of the desert sea) and the Atlantic. **Forces:** 农 sorghum/millet/yams; 经 Islam via trans-Saharan trade; the Sahel
empires (Ghana, Mali, Songhai — gold for salt, Mansa Musa); 船 the Atlantic slave trade (embarkation regions; Nunn's
findings as [~]); colonial conquest after Berlin 1884–85; 旗 1957 Ghana, 1960; Biafra; coups; the 2020–23 Sahel coups
and the AES (as verified). **Culture:** griots, Islam in the north and Christianity in the south of coastal states,
many languages. **Today:** Nigeria's federation and its north–south lines; Ghana's and Senegal's democratic turnovers;
Mali and the Sahel juntas; population growth.
**Widget 「雨带上的生计」:** a north–south band (schematic, labelled in degrees N, not a map): annual rainfall falls
from the coast to the desert (FACTS anchors); livelihood zones by thresholds: 森林与块根作物 / 雨养谷物 (≥ the
FACTS threshold) / 牧区 / 沙漠. Slider 雨带南移 (drought: rainfall −0% to −30%) shifts isohyets south; KPIs: 雨养农业
北界纬度 / 农牧交错带宽度 (km) / 牧区占比 / 「被挤到一起」的人口（示意）. **Mechanism:** 雨带上的生计. **Cross-ref:** 01's
reach model for Herbst's low-density point (one paragraph).

## 23 中部、东部与南部非洲：高原、裂谷与殖民者的土地 — FACTS_africa_oceania §23
**Hand:** high plateaus and the Rift Valley; the Ethiopian highlands; the Congo basin rainforest and the great rivers
broken by falls near the coast (not navigable from the sea); the temperate south. **Forces:** 农 Ethiopian highland
agriculture, Bantu expansion; 经 Aksum and Ethiopian Christianity, Swahili coast Islam and Indian Ocean trade; 船 the
Cape 1652, the scramble; the Congo Free State (death estimates as ranges); settler colonies (Kenya highlands, Rhodesia,
South Africa) and apartheid 1948–1994; Ethiopia's Adwa 1896; 旗 independence and wars (Rwanda 1994, Congo wars —
ranges); Botswana as a counter-example. **Culture:** Swahili, Amharic, Bantu languages; Christianity and Islam layers.
**Today:** Ethiopia's federation and conflicts, DRC's resources and war in the east, Kenya, South Africa's democracy
since 1994 and its inequality.
**Widget 「海拔、温度与蚊子」:** a cross-section from the Indian Ocean coast up to highlands (~2,500 m) and down into a
lake basin; temperature = T_sea − 6.5 °C/km × altitude (physics); malaria transmission suitable where T exceeds the
FACTS threshold; settler presence ∝ (cool & malaria-free) × farmland. Sliders 海平面年均温, 传播温度门槛. KPIs: 无疟疾
的海拔线 / 适合定居的面积占比 / 剖面上最高点的温度. Cite AJR 2001 and Albouy's critique as [~].
**Mechanism:** 海拔、温度与蚊子. **同一手牌:** Ethiopia's highlands were the same kind of land and were not settled —
because Ethiopia won at Adwa.

## 24 北美：两洋护城河与一张河网 — FACTS_americas §24
**Hand:** two oceans as moats; weak neighbours; the Mississippi–Missouri–Ohio network draining the largest block of
temperate farmland on earth to one port; the Great Lakes–St. Lawrence; temperate climate. **Forces:** 农 indigenous
societies (Cahokia) and the catastrophe after contact; 船 English, French, Spanish settlement; settlers become the
majority (contrast 23); 旗 1776/1787, westward expansion (Louisiana Purchase 1803, 1848), slavery and the Civil War,
immigration waves; Canada's confederation 1867 and its ~border-hugging population. **Culture:** immigrant nations,
federalism, Protestant and Catholic, Indigenous nations. **Today:** the US federal presidential republic, Canada's
parliamentary federation, USMCA, the alliance network, Greenland (as verified).
**Widget 「便宜的安全与便宜的运输」:** a schematic interior grid with a dendritic navigable river network flowing to one
port; transport cost to the port = land km × land rate (to the nearest navigable river) + river km × river rate;
a farm is "connected" if cost < share of grain value (slider). Toggles 河网 on/off, 铁路 (1850+: lowers land rate).
KPIs: 连通的农田占比 / 平均运费 / 没有河网时的占比 / 加上铁路后. **Mechanism:** 便宜的安全与便宜的运输.

## 25 大洋洲：最后被抵达的大陆 — FACTS_africa_oceania §25
**Hand:** Australia — old, flat, dry interior, people on the rim; New Zealand — temperate islands; the Pacific —
thousands of small islands across vast ocean. **Forces:** 农/船 the first Australians (≥ the FACTS date); Lapita and
Polynesian voyagers (the greatest pre-modern sea migration); 船 1788 First Fleet after the loss of the American
colonies; convicts; gold; 旗 federation 1901, the White Australia policy (1901–1973), Waitangi 1840; Pacific
independence, coups in Fiji, Bougainville, New Caledonia; climate and sea level. **Culture:** Aboriginal and Torres
Strait Islander cultures; Māori; PNG's language diversity. **Today:** Australia and New Zealand's democracies and their
Asia trade; PNG; Pacific microstates and the Falepili Union (as verified).
**Widget 「距离的暴政」:** Polynesian voyaging: islands at given distances and bearings from a source; prevailing
easterly trade winds; a canoe's speed and days of supplies; success probability per attempt falls with distance and
with how far upwind the target lies; expected discovery order. Sliders 船速, 补给天数, 逆风能力. KPIs: 可达岛屿数 /
预期最先与最后到达的 / 往返所需天数. Compare the model's order with the FACTS settlement dates. **Mechanism:** 距离的暴政
(Blainey). **同一手牌:** Australia and New Zealand: similar settler institutions, very different Indigenous treaties.

## 26 收官：一张卡片读懂任何一个国家 — all FACTS files
**Job:** compress the walk: the engine; the three tools as a single card; the 22 mechanisms as a ladder (table:
station → mechanism → where else it shows up); five ways the walk was "linear" (each station forced by the last);
how to read a news story with the card (worked example on one non-sensitive country); what the card cannot do (it
gives costs and constraints, not predictions). 「同一手牌，不同打法」 as the final word.
**Widget 「读一张卡片」:** ~20 focus countries scored on the three layers (发牌: 5 variables scored 0–3 by the lead from
the lessons; 出牌: which forces hit and when; 牌面: income from WB, regime category from V-Dem, fractionalization,
alignment). Pick a country; sliders weight each layer; the widget lists its 3 nearest neighbours by weighted distance.
KPIs: 最像它的国家 / 相似度 / 换权重后变了吗. Point: "similar" depends on which layer you read.

---

## Appendix A — shared schematic station map (00, 02, 26 must use exactly this)

An 11 × 5 tile grid (col 0–10 west→east, row 0–4 north→south). NOT a real map; label it 示意.
`[lesson, short label, col, row]`:
```
[4,'中国',8,1] [5,'朝鲜半岛',9,1] [6,'日本',10,1] [7,'东南亚大陆',8,2] [8,'东南亚海岛',9,3]
[9,'南亚',7,2] [10,'中亚',7,1] [11,'伊朗',6,2] [12,'阿拉伯',5,3] [13,'新月沃地',5,2]
[14,'埃及北非',4,2] [15,'土耳其',5,1] [16,'中东欧',4,0] [17,'俄罗斯',6,0] [18,'南欧',4,1]
[19,'西欧',3,0] [20,'中美加勒比',1,2] [21,'南美',2,4] [22,'西非',3,3] [23,'中东南非',4,4]
[24,'北美',1,1] [25,'大洋洲',10,4]
```
Tour route = lesson order 04 → 05 → … → 25 (then a dashed line 25 → 04 「回到起点」).

Links for 02's network `[a, b, type]` — types: L 陆路 (1.0 × distance), X 翻山越漠 (3.0 ×), C 近海 (0.8 ×), O 远洋 (impassable before the toggle; 0.25 × after), B 白令/极远 (6.0 ×):
```
[4,5,'L'] [4,10,'L'] [4,7,'X'] [7,9,'X'] [9,10,'X'] [10,11,'L'] [10,17,'L'] [11,13,'L'] [11,9,'X']
[13,15,'L'] [13,12,'X'] [13,14,'L'] [15,16,'L'] [16,17,'L'] [16,19,'L'] [15,18,'C'] [18,19,'X']
[14,22,'X'] [14,23,'X'] [22,23,'X'] [12,23,'C'] [12,9,'C'] [9,8,'C'] [8,4,'C'] [8,7,'C'] [5,6,'C']
[4,6,'C'] [14,18,'C'] [13,18,'C'] [12,14,'C'] [9,23,'C'] [8,25,'X'] [20,24,'L'] [20,21,'X']
[17,24,'B'] [19,24,'O'] [19,20,'O'] [18,20,'O'] [19,22,'O'] [22,21,'O'] [22,20,'O'] [19,23,'O'] [20,8,'O'] [24,25,'O']
```
Distance = Euclidean distance between tile centres in tile units. Origins offered in 02: 佛教（9 南亚）、伊斯兰（12 阿拉伯）、草原骑兵（10 中亚）、跨洋的船（19 西欧）. Do NOT offer a single origin for farming — farming arose independently in several centres (FACTS_frame §02); say so in the prose.
