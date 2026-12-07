# 08_authoritarian_institutions — writer notes

## Status
- [x] read BIBLE (all), lessons.json batons 07-08 / 08-09, exemplars 00/03, FACTS §G, §E2, §A4–A6, §F, CNV, teaching notes
- [ ] proto tools/regimes_qa/proto/w08.js
- [ ] write lesson
- [ ] verify / kpi / layout

## Seams
- in  (07-08): 硬压会让统治者听不到真话，还会把枪手养大——有没有更省钱的办法把人拴住？奇怪的是，许多独裁者的答案是：建政党、开议会、办选举。
- out (08-09): 政党能让一代人忠诚，可最高的那把椅子终究要换人——统治者老去或死去的那一天，会发生什么？ → 09
- next h1: 继承：最高的那把椅子怎么交出去
- Promises made by others: 01 (典礼/近乎全票的投票 → 08 讲独裁者为什么办选举), 02 (办选举还有收集信息、展示实力), 03 (误解: 只要有选举就是大联盟 → 08), 14 (「第 08 课的结论……制度是锁在承诺上的锁」 — must state that phrase).

## Facts I may use
- §G: Gandhi 2008 (1946–2002, co-optation, "organize concessions to potential opposition"); Gandhi & Lust-Okar 2009; Magaloni 2006 (clockwise precision; not hollow rituals; vest interests; strategic dilemmas); Magaloni 2008 (credible power-sharing; parties & elections mitigate commitment problem); PRI 1929 PNR → PRM 1938 → PRI 1946, 71 yrs to 2000 lost to PAN; Vargas Llosa 1990 "the perfect dictatorship"; Boix & Svolik 2013 core idea; Svolik 3 features of regime parties (PRI-era Mexico, Saddam's Iraq, contemporary China); Geddes 1999 typology (163 regimes; downturns); durability ranking qualitative + GWF medians (14 overall; 8 military/personalist); PAP Singapore (founded 21 Nov 1954; majority every GE since 1959; Lee PM 1959, 31 yrs; since 1981 >60% vote & >80% seats) + classification caveat.
- §E2: GWF 2014 (280 regimes 1946–2010); 69% personalist leaders exile/prison/death vs 37% dominant-party; dominant-party regimes fell by about half at end of Cold War.
- §A6: Schelling focal point, Chwe common knowledge. §A4 Granovetter (taught in 01; cite).
- FACTS_change: Chile 1988 plebiscite under regime's own 1980 constitution (No 55.99%) — taught in 14, cite briefly; Belarus 2020 (official 80.23%, opposition rejected, protests, thousands arrested) — flat; Schedler 2002 menu of manipulation (16 territory — maybe skip).
- BANNED: Geddes 1999 8.8/15.1/22.7; "35 years" single-party; Boix–Svolik empirical results; PAP 2025 numbers.

## Model (proto tools/regimes_qa/proto/w08.js) — DONE
- V = Σ_{t=0..40} [0.92(1−h)(1−1/Y)]^t (1 + c·q·t); defect = one-time D. Party: h = 0.3·h0, c = 1; no party: h = h0, c = 0.4.
- CHANGE vs spec: (1) added slider Y = expected regime life (hazard 1/Y, NOT reduced by the party) so "value collapses if
  the regime's horizon is short" is a separate knob; (2) x-axis = purge rate the cadre actually faces (after party ×0.3),
  slider = ruler's unconstrained purge urge h0; (3) second panel: the yearly discounted contributions (base vs ladder).
- Defaults h0 .10, q .25, Y 50, D 15.
- Numbers: no party V 7.6 DEFECT cap 1.9% | party V 21.4 STAY h 3.0% cap 6.4% ladder 63% | party q=0 V 7.9 DEFECT cap none
  | party Y=15 V 13.4 DEFECT (stays from Y=19) | party h0=30% → h 9.0% V 11.9 DEFECT | no party h0=0 V 18.6 STAY
  | no party q=.5 V 9.9 DEFECT | party q=.5 V 34.9 STAY.

## Status (final)
- [x] html written (≈40.6 KB)  [x] verify errors=0 warnings=0  [x] kpi: every hint/prose number matches (7.6/15/1.9%/21.4/3.0%/6.4%/7.9/再低也不够/9.9/13.4/1.7%/19 yrs/9.0%/11.9)
- [x] layout 320/700 all states 0 OOB  [x] headless-Chrome screenshots (340 + 700 container) checked; D label now picks a spot clear of curves
- KPI set (4): 忠诚的价值 V / 干部的选择 / 实际年清洗率 / 能容忍的最大清洗率 (dropped 背叛的价值 KPI: D is on the slider, canvas and note)
- Terms aligned with 06: 有争议的独裁 / 巩固的独裁. States 14's promised phrase 「制度是锁在承诺上的锁」.
- Facts wanted, not in FACTS: a dominant-party median duration (GWF gives only 14 overall / 8 military & personalist);
  any direct evidence that elections serve information-gathering / show-of-strength (written as derived logic, not attributed);
  Brownlee's / Kricheli's first names; any "electoral revolution" literature (used Chile 1988, PRI 2000, Belarus 2020 flatly).
