# 06 notes (06_brewing_tea)
Status: read BIBLE/SPECS/lessons.json/exemplars/FACTS (tea all; body A1,G,CNV; water A5). Next: prototype widget model in scratch, then write HTML.
Model decisions:
- reuse 04 tea constants: D_caf 6.7e-11 at r=0.5mm -> k_caf(100C)=1/272 s; amino x1.343, catechin x0.597, macro x0.224; f(T)=exp(-6440(1/T-1/366.15)); gate(T)=g20+(1-g20)*(T-20)/73 (04's cold-solubility cap; needed so low temp is SELECTIVE, as Unno 2024 says) -- spec only had f(T).
- leaf mg/g: amino 30, caf 30, catechin 150, macro 60 (spec).
- DONE: 06 written (35 KB), verify 0 errors, layout 0 OOB @320/700 all presets/buttons; hint numbers checked w/ kpi.js.
- Deviations: gongfu preset 20 s +10 s x10 (spec 15 s +5 s x8 never peaks in Hicks-calibrated model); KPI '能喝几泡' replaced by '最浓的是第几泡' (+ '苦涩:鲜'); threshold line kept as drawn 示意 line + note counts weak infusions; added leaf-shape toggle (条形=04 calibration exactly; 紧卷 u(τ)=1-0.5e^{-τ/60}) and 洗茶 30 s button (ties to Hicks 9%); 04's gate(T) included so low T is selective. Misconception '泡久有毒' dropped (no FACTS) -> '审评法=国家泡法' + 'IARC 说喝茶致癌'.
