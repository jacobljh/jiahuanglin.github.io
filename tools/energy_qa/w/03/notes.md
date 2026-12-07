# 03_coal_steam — running notes

## Status
- [x] read BIBLE, lessons.json, exemplars 00/07/12, skim 01 (Carnot; 01 promises "第 03 课会回到这段历史" = efficiency history), 02 not written yet (w02 notes read)
- [x] FACTS_hist A/B + CNV + teaching notes; FACTS_phys A/B/C/E + CNV + notes
- [ ] proto tools/energy_qa/proto/w03.js
- [ ] write lesson
- [ ] verify / kpi / layout 320+700

## Facts to use
- Wrigley organic economy quote; yield 1–2 t dry wood /acre/yr; woodland-equivalent 4.3 (1750) / 11.2 (1800) / 48.1 (1850) Macres = 13% / 35% / 150% of England; 1700 (2.2 Mt England) → 2–3 Macres; England ≈ 32 Macres ≈ 130,000 km² (derived, only allowed area)
- [~] Britain c.1700 "两三百万吨", c.1800 "约一千五百万吨（历史估算）"; E&W 1850–54 avg 61.4 Mt/yr (Wrigley quoting Mitchell/Church)
- NBER UK long tons: 1854 64.7; 1860 84.0; 1870 110.4; 1880 147.0; 1890 181.6; 1900 225.2 (1910 264.4, 1913 287.4)
- Newcomen 1712 Dudley Castle, drain coal mines (with John Calley); Watt separate condenser 1765, patent 5 Jan 1769 "lessening the consumption of steam and fuel"; Parsons turbine patent 1884, Turbinia 1897; Holborn Viaduct 12 Jan 1882; Pearl Street 4 Sep 1882 (six 100 kW Jumbo dynamos, 400 lamps / 82 customers)
- Efficiency: Newcomen ≤0.5%, Watt >2%, Cornish up to 11% (Cruquius); duty 7 / 25 / 65 million ft·lbf per bushel (Enys 1840); today best steam stations ~45% (phrasing "效率提高了约百倍"); no % for compound engines
- Smil global: coal >5% c.1840, >10% early 1850s, >25% late 1870s, half by ~1900; OWID 1800 1.7% / 1900 47.3%
- energy density: bituminous coal 25.8 MJ/kg (IPCC); firewood dry 16 MJ/kg (WNA); oven-dry wood 19 GJ/t; anthracite 36.3 GJ/m³ vs stacked logs 5.2–7.4 GJ/m³ (UK Forest Research)
- power density: wood 0.095–0.254 W/m² (MacKay); horse ≈ 10 labourers; labourer 75 W
- today: coal demand record 165 EJ 2024 (EI 2025), China 67% (FACTS_world A) — optional

## Banned / not in FACTS
- Smil Power Density (coal-mine extraction W/m²) — so no FACTS number for mine W/m²; use derived seam arithmetic (示意 seam thickness) instead
- England area from ONS; GB area; geological age of coal; coal density t/m³ (use anthracite GJ/m³ instead)
- compound engine %; Flinn exact 2.99/15.05; Jevons (not in FACTS) → rebound only qualitatively + coal series rising
- typical Newcomen engine hp; coal haulage costs

## Model decisions
- (fill in after proto)

## Model decisions (final)
- Spec's "extraction power density of coal mine (§E)" has no FACTS number (Smil banned) → derived 示意 seam arithmetic: anthracite 36.3 GJ/m³ × 1 m seam (示意) = 4,500–12,000 yr of forest growth (MacKay 0.095–0.254 W/m²); dug in 10–1 yr → ~115–1,150 W/m² (示意)
- Coal series: anchors 1700 2.5 / 1800 15 Mt ([~] "两三百万吨"/"约一千五百万吨", 示意 values) + NBER UK 1854–1900 (long tons ×1.016); log-linear interpolation; drawn dashed before 1854, solid after (two sources visibly separated, disclosed in 科学小注 + boundary). Wrigley's England-only points plotted as violet circles for comparison.
- Area = coal × 25.8 GJ/t ÷ (yield × 16 GJ/t); yield slider 1–2 t/acre (Wrigley) ↔ 0.13–0.25 W/m²; England = 32 Macres (Wrigley-derived).
- ADDED (not in spec): panel B "1 kW of work for a year" by engine efficiency (0.5/2/11/45%): coal t and forest km² if burning wood, vs muscle-on-grain land (25% × 0.5 W/m² = 0.008 km²/kW, lower bound). Makes the "coal must be cheap & close at hand" point numeric: Newcomen-on-wood = ~130× muscle land; modern 45% ≈ 1.5×.
- KPI: 当年产煤 / 影子森林面积 / 是英格兰的 / 越线年份 / 1 千瓦功一年 烧煤/柴林
- Key outputs (yield 1.5): 1800 1,500万吨 6.5万km² 0.50×; cross 1825 (1810 @1 t, 1836 @2 t); 1850 2.0×; 1900 2.29亿吨 100万km² 7.7× (5.8–11.5); Newcomen 244 t / 1.1 km² ×130; Watt 61/0.27 ×33; Cornish 11/0.048 ×6.0; modern 2.7/0.012 ×1.5

## Status (final)
- [x] proto, lesson written (~40 KB), verify errors=0 (04 planned-not-written warning), kpi matches hint/prose, layout 0 OOB at 260/320/559/560/700 across all states; headless-Chrome screenshots checked (scratchpad shot03.py)
