# 14 · 酸与糖酸比：柠檬水、果茶与酸梅汤 — working notes

## Status
- [x] read BIBLE, SPECS (amendments + ## 14), lessons.json, exemplars 04/00/16, FACTS body F/F-cont/E/C2/C3/C5/C6/A7/G, market B/E/H, water_shelf D1/D7/F1/H + CNV lists
- [x] write file (≈36 KB)
- [x] verify errors=0; kpi hint numbers checked (tea 73:1→0.35 acid 31:1, sweq 9.7→9.0, pH 2.48; lemon 10:1 → sugar 12 20:1 pH 2.35; plum halve 4.5/0.18 清爽, 2.5/0.10 寡淡); layout 320/700 clean all states; screenshots OK (scratchpad/w1415/shot1415.py)
- [x] fact re-check pass 1 (removed 乌梅熏制, lemon-sugar claim, shop SOP claim, FDA '更严杀菌'; hedged cola-suppression as inference; 他们→研究者)
- [x] final re-run after 15 done (verify 0/0, layout clean, kpi re-checked). DONE.
- Spec deviations: misconception 「喝完酸饮马上刷牙」 dropped (no brushing fact); 「酸的东西 pH 都很低」 reframed as 「尝着不酸 pH 就不低」.

## Decisions
- Widget 「糖酸比地图」 w14-: sugar 0–15 g/100 mL, citric 0–1.2 g/100 mL.
  pH: Ka1 = 7.4e-4, C = g/L / 192.1, [H+] = (−Ka+√(Ka²+4KaC))/2 (+1e-7 floor → pH 7 at 0 acid).
  Perception (示意): S0=(sugar/10)^0.8, A0=(acid/0.5)^0.8; sweet=S0(1−0.35·A0/(A0+1)); sour=A0(1−0.35·S0/(S0+1)).
  KPI sweet/sour shown as "相当于纯糖水 / 纯酸水" equivalents. Zones by perceived balance b=sweet/sour + intensity (示意), drawn on a grid → curves ≈ rays (ratio emerges).
- Spec misconception 「喝完酸饮马上刷牙」 DROPPED — no brushing-timing fact in FACTS. Replaced with 「酸只是味道，和保质无关」 (sets up 17).
- Lemon juice pH 2.25 (Reddy 2016) usable as a reference tick.
