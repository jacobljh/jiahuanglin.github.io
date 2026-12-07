# 02_organic_economy — running notes

## Status
- [x] read BIBLE, lessons.json, exemplars 00/07/12, FACTS_hist A/B, FACTS_phys A/D/E, CNV + teaching notes, FACTS_world §A per-capita
- [x] proto tools/energy_qa/proto/w02.js (land ∝ w; ratio indep. of N; R ∝ √N; tonne-km ∝ N^1.5)
- [x] write lesson (36.5 KB)
- [x] verify errors=0 warnings=0; kpi hint path matches; layout 320/400/560/700 all states 0 OOB; headless-Chrome screenshots checked (labels moved to 55% x, readout at plot foot)

## Facts to use
- Wrigley organic economy: "production horizon ... set by the annual cycle of plant growth" (Wrigley 2010, CUP); mid-16th c. England: coal ~10%, wind+water very little, land ~nine-tenths
- Wrigley yield: 1 acre woodland → 1–2 tons dry wood/yr sustained
- wood oven-dry 19 GJ/t (UK Forest Research); firewood dry 16 MJ/kg (WNA) → derived 0.13–0.30 W/m² (1 acre = 4,047 m², yr = 31.536 Ms)
- MacKay: wood 0.095–0.254 W/m²; best energy crops Europe ~0.5; Miscanthus 0.75; plants 0.5 (Table 25.1); PV farm 5–20 (table) / 5–10 land; onshore wind 2
- Nøland 2022 medians: utility PV 9.1; gas 350 incl pipelines (2,247 excl); nuclear 587; biomass 0.08 (electric)
- photosynthesis max 4.6% C3 / 6% C4 (Zhu, Long & Ort 2008); real crops ~1%, harvested ≤0.5% ([~] phrasing)
- sunlight Britain flat ground avg ~100 W/m² (MacKay); China mean 1,496 kWh/m²/yr ≈ 171 W/m² (CMA 2023)
- food 100–150 W per person (FAO); human 75 W sustained mech; horse ≈ 10 labourers
- stacked air-dry logs 5.2–7.4 GJ/m³ vs heating oil 36 GJ/m³ → 1/5–1/7 per volume
- China per-capita 31,815 kWh/yr (EI 2026, 2025 data) → 3,632 W
- teaching ladder: biomass 0.1–0.5 < wind 1.5–2 < hydro 4–11 < PV 5–10 < CSP 10–15 << gas/nuclear hundreds–thousands; "差了两到三个数量级"

## Banned / not in FACTS
- Smil Power Density numbers (incl. coal-mine extraction W/m²) → no 煤矿 button with a number
- England land area from ONS (only Wrigley-derived ~32 Macres)
- pre-industrial per-capita energy levels → 示意
- charcoal-iron consumption numbers, city sizes/populations of historical cities

## Model decisions
- spec's 煤矿 button has no FACTS number (Smil banned) → replaced by 燃气电站（含气田管道） 350 W/m² (Nøland median), same dataset as PV 9.1
- spec slider max 3000 W < China 3,632 W → slider 100–10,000 W log
- radius = radius of circle holding city + its land (where the farthest field lies), not land alone
- map drawn as concentric discs (city disc inside a circle of city+land) instead of two squares, so R is visible; scale bar auto-picks 1/2/5 km
- sliders log, 2 sig figs: pop v=100 → 10万; w v=70 → 500, v=156 → 3,600 (China 3,632 rounded, as in 00)
- crops 0.5 and wood 0.2 W/m² are 示意 middles; PV 9.1, gas 350 Nøland medians
- added OWID: 1800 traditional biomass ≈98% of world primary energy (FACTS_hist §B)
- removed C3/C4 crop examples (not in FACTS); muscle efficiency phrased 「大约四分之一」, not 「最多」

## Hint numbers (kpi.js verified)
- default 10万/500 W/wood: 2,500 m², 25×, R 9.1 km; pop 100万 → R 28.8 km
- 只够吃饭 + 粮食作物: 200 m², 2.0×; 现代中国 + 薪柴林: 18,000 m², 180× (R 75.9 km @100万)
- 光伏 4.0×; 燃气 0.10×
