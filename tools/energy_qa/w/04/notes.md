# 04_oil — running notes

## Status
- [x] read BIBLE (all), lessons.json, exemplars 00/12 (+07 head), 03 (exists; its 下一步 promises 「每公斤比烟煤多六七成，能用管子泵、装进油箱」), 14 §五, 16 §一 (「浓、能装、好运」), 13 §三 (76 vs 23.7 kWh table — don't steal)
- [x] FACTS: phys B/C/G/I + CNV + notes; hist B + CNV + notes; world A/H + CNV + notes
- [x] proto tools/energy_qa/proto/w04.js
- [x] write lesson (40 KB)
- [x] verify errors=0 warnings=0; kpi hint path matches (31 kg/42 L, 675 kg/383 L ×22, truck 4.5 t ×33, plane 1000 km battery 带多少都不够 / ≈200 km, kerosene 2.3 t, LH2 vol 3.0×); layout 320+700 all states 0 OOB; headless-Chrome shots checked (scratchpad shot04.py, iframe trick: headless window min width 500)
- DONE 2026-10-13. EROI term aligned with 05 (能源投资回报率). .ascii is white-space:pre → keep formula lines short.

## Facts to use
- IPCC LHV MJ/kg: crude 42.3, gasoline 44.3, jet 44.1, diesel 43.0, LPG 47.3, NG 48.0, bituminous 25.8, wood 15.6, ethanol 27.0
- per litre: gasoline 31.3–32.4 (DOE LHV), diesel 35.8, ethanol 21.3; jet ≈35 [~ Wikipedia] → phrase 「汽油、柴油、航煤每升都在 32–38 兆焦之间」; NG 35.2 MJ/m³ (≈1/1000 of gasoline per L); LNG 49.4 MJ/kg (DOE), ≈22 MJ/L [~]; anthracite 36.3 GJ/m³; stacked logs 5.2–7.4 GJ/m³; heating oil 36 GJ/m³
- H2: 120 MJ/kg LHV; LH2 ~8 MJ/L (DOE) / 8.5 derived (70.85 kg/m³), boils −252.87 °C; liquefaction 10–13 kWh/kg vs 33 → 30–39% of LHV; 700 bar gas ≈4.5 MJ/L [~ 「每升约 4–5 兆焦，大约是汽油的七分之一」]; 700-bar SYSTEM 1.4 kWh/kg, 0.8 kWh/L [V DOE]
- batteries: NMC cell up to 255 Wh/kg (0.92 MJ/kg), LFP 205, Na-ion 175 (IEA Feb 2026); packs: LFP 1/5 lower Wh/kg & 1/3 lower Wh/L than NMC packs; lead-acid 35–40 Wh/kg, 80–90 Wh/L. NO Li-ion Wh/L, NO pack Wh/kg → model 示意
- engines: gasoline car fuel→wheels combined 18–25% (engine losses 68–72%); Toyota 40%/41% peak (2018 claim); diesel up to ~43% cars / ~45% trucks / ~55% marine two-stroke; diesel ~10–15% more energy per gallon, 20–35% farther
- EV: >77% grid→wheels; motor+inverter+gear 76.4–80.2%; charging 84–93%; EPA 2025 median 38.2 kWh/100mi ≈ 23.7 kWh/100km, range 14.4–44.6; 「15–25 度」; US MY2024 27.2 mpg ≈ 8.6 L/100km ≈ 76 kWh fuel
- fuel cells 「可超过 60%」 (DOE)
- aviation [~]: 44.1 vs 0.92 → ~48× cell; 「航煤的能量是最好锂电池的约 50 倍；电机效率再高也补不回这个差距」; aviation ~2.5% CO2 2019 (14 uses it — skip)
- history: Drake Well 27 Aug 1859 Titusville PA, 69.5 ft (21.2 m), first commercial US oil well; Smil: oil ~50 yr from 1860s to ~10%, ~30 more to ~25%; 5%→25% took ~40 yr (coal 35, gas 55); OWID oil share 4.9% 1920, 8.9% 1930, 19.5% 1950, 27.3% 1960, peak ~41.9% 1980, 31.4% 2025 (OWID method incl. trad. biomass); 2025 OWID: coal 25.9, gas 23.5
- EI 2026: oil 33.5% of TES (physical content) — don't splice with OWID; world oil 103 mb/d 2025 (+1.3%)
- EVs: IEA GEVO 2026 >20 M sales 2025 ≈ 1/4; EV fleet avoided ~1.7 mb/d oil in 2025; China gasoline+diesel consumption declined 2024–2025 (EI 2026)
- feedstock: Smil 2022 ~85% plastics feedstock from NG + crude; ~400 Mt plastics/yr
- chemistry sibling: 《物质为什么会变》第 13 课《碳的特殊：有机化学为什么自成一门》 (file 13_carbon_organic exists)

## Banned / not in FACTS
- Li-ion Wh/L; pack Wh/kg; LNG temperature; aircraft engine efficiency; airliner fuel burn/MTOW (→ 示意); truck fuel use (示意); fuel pump flow rate (示意); charger powers; Smil calendar years for oil (5% 1915, 25% 1953); tanker/pipeline facts; refinery anything; Ford/Model T/Otto/Diesel dates

## Model decisions
- (fill in after proto)

## Model decisions (proto done: tools/energy_qa/proto/w04.js)
- W/km = A + B·m_total (MJ/km). car m0 1450 kg, A .2736, B 1.824e-4 → gasoline 8.4 L/100 km (FACTS 8.6), EV 19–23 kWh/100 km (FACTS 15–25). truck m0 40 t (cargo 25 t), A 1.65, B 6.15e-5 → 32.8 L/100 km diesel (示意). plane A 0, B = g/(L/D=17) → 2.3 kg/km kerosene (示意).
- CHANGE vs BIBLE spec: mass feedback (carrier's own weight raises W/km; fuel burns off → average mass, battery & 700-bar tank don't) — closed form mc = R(A+Bm0)/(ηe)/(1−c·k), k = RB/(ηe), c = ½ burnable / 1 not; k-limit = 「带多少都不够」. Added volume budget (示意 24 m³) for plane besides MTOW budget (79−60 = 19 t). Max range under budgets: R = M·ηe/(A + Bm0 + cBM).
- η: gasoline car .20 (FACTS 18–25%), diesel truck .35 (示意 <45% peak), jet .35 (示意), battery .80 (FACTS 76–80% drive / >77% grid→wheel), H2 fuel cell .48 = .6 × .8 (示意).
- carriers: pack 170 Wh/kg, 300 Wh/L (示意; FACTS only has cell 255 Wh/kg); H2-700 system 5.04 MJ/kg 2.88 MJ/L (DOE); LH2 120 MJ/kg 8.5 MJ/L fuel only (tank NOT counted, flagged).
- key outputs: car 500 km oil 31 kg/42 L, battery 675 kg/383 L ×22; truck 500 km battery 4.5 t = 18% of cargo, 2000 km 22 t ≈ 90%; plane battery k=1 at 848 km, within 19 t ≈ 200 km; kerosene ≈ 7,300 km; H2-700 1000 km mass fits (18.8 t) volume 32.9 m³ > 24; LH2 volume ≈ 3× kerosene, hits 24 m³ at ≈ 2,800 km.
- raw ratios: gasoline/cell 48×, gasoline/pack 72×, after η 18× (pack) / 12× (cell)
