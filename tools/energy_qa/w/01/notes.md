# 01_thermodynamics — running notes

## Status
- [x] read BIBLE, lessons.json, exemplars 00/12, FACTS_physics A/B/CNV/teaching, FACTS_world A
- [x] proto tools/energy_qa/proto/w01.js
- [x] write lesson (38.7 KB)
- [x] verify errors=0 (2 planned-file warnings); kpi matches hint+prose; layout 320/700 0 OOB, 0 text overlaps; Chrome shots OK (halo labels added)

## Facts to use (all FACTS_physics §B unless noted)
- Carnot 1 − Tc/Th; FACTS example 600 °C / 30 °C → 65%
- coal: 亚临界 33–37% (<550 °C), 超临界 37–40% (565 °C), 超超临界 ~43% (MIT, 600–610 °C) / IEA HELE 45% LHV; phrasing 「老式亚临界煤电约三分之一，最好的超超临界机组约 45%（按低位热值）」
- CCGT record EDF Bouchain 62.22% net (Guinness 2016); phrasing 「最先进的燃气联合循环已超过 60%」
- nuclear LWR ≈33% (EIA 2024, 10 443 Btu/kWh ≈ 32.7%)
- US fleet 2024 HHV: coal 31.7%, gas 44.0%, nuclear 32.7% (EIA Table 8.1)
- Newcomen ≤0.5%, Watt >2%, Cornish ≤11% (Cruquius); 「从约 0.5% 到约 45%：约百倍」
- car fuel→wheels 18–25% combined, engine losses 68–72%; Toyota peak 40%
- heat pump ideal COP Th/(Th−Tc): 35 °C from 0 °C → 8.8; −15 °C → 6.2; UK median SPF 2.80 (742 units, 2020–22), coldest 2.44; Fraunhofer air 3.1
- resistance heat 100%
- FACTS_world §A: EI 2025 edition accounting change; physical-content: wind/solar/hydro 1:1, nuclear grossed up ~33% (100 TWh → ~300 TWh); old substitution ~38–41% → 100 TWh solar counted ~250 TWh; EI 2026: ~2/3 of energy supply wasted as heat
- teaching note: thermal plant ~3 kWh fuel heat per kWh electricity

## Temperatures NOT in FACTS → label 示意
- nuclear steam ~300 °C, gas-turbine inlet ~1400 °C, Newcomen steam ~100 °C
- USC 600 °C IS in FACTS (600–610 °C)

## Banned / not in FACTS
- Sadi Carnot name/date/nationality; Clausius/Kelvin; global coal-fleet avg 33%; compound-engine %

## Model decisions (proto w01.js done)
- presets set Tc=30 (FACTS Carnot example), Th, k = round(real/carnot, 3)
- k ranges: steam 0.027, nuke 0.701, usc 0.689, ccgt 0.757 → modern machines ≈0.7 of limit; steam engine ~3% → engineering gap
- CHANGE vs spec: k slider widened 0.4–0.85 → 0.01–0.90 (step 0.001) so the 早期蒸汽机 preset (k≈0.027) fits
- added 4th KPI 「其中物理上躲不掉的」 = 100(1−ηC)
- numbers: usc 65%/45%/55/35 (eng 20); nuke 47/33/67/53 (eng 14); ccgt 82/62/38/18 (eng 20); steam 19/0.5/99.5/81.2 (eng 18.3)
- +100 °C: 300→+7.9, 1400→+1.0 ; exergy vs 20 °C: 40→6.4, 100→21.4, 1000→77.0
