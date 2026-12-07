# 05_six_teas — working notes

Status: facts read; prototyping model, then write file.

Model: spec kinetics kept (wither k 0.008/h; ox k = 0.008 + 0.9·b; 12% → TF, 88% → TR; TF → TR 0.25/h while enzyme
active; stop = 杀青 or 干燥; 闷黄 0.006/h → yellow products (kill only); 渥堆 C/TF/TR/Y → TB 0.06/0.05/0.04/0.05 per day).
Deviation to report: with spec constants TF peaks at ≈2 h of oxidation (not 1–1.5 h); kept them because they give
TR/TF ≈ 14 at the black preset (FACTS 陈玖琳 2015: 12.97–14.03) and TF ≈ 6% of initial catechins (≈1% dry if catechins ≈20% dry).

Facts: tea A (origin, Graham 1992), B (Graham 30%/3%, [~] 25–35%, theanine hedged, 陈玖琳 fresh-leaf ranges),
B2 (酚氨比 >15 红, 8–15 兼制, <8 green side = derived; 黄海涛 2020 Longjing 3.42–6.50; 陆建 2024 counter-example),
B3 (TF ~1% dry Zou 2024; 2–6% infusion solids He 2017; TR 60–70% infusion solids Kuhnert; colours [~]),
C (GB/T 30766-2014 dates/terms; GB/T 35825-2018; PPO 30–38 °C; mPPO chloroplasts; rolling; drying deactivates;
杀青 [~] 红梗红叶; oolong range only 业内说法; 闷黄 vendor-only; 熟普 1970s + 常见说法 1973 昆明茶厂; Aspergillus; Zhang 2016 aging).
Banned: leaf temp numbers, oolong % as fact, 闷黄 "non-enzymatic" as peer-reviewed, TB typical %, 陈椽 name w/o caveat.

TODO: write → verify → kpi (six presets + TF peak) → layout 320/700 all states → greps → fact re-check.

## 2026-10-07 progress
- DONE: file written (≈38 KB); verify errors=0; kpi: green 100.0 / white 78.7 / oolong 53.8 / black 7.8 (TR/TF 13.8,
  TF peak 6.7% @2.05 h, 4.3% @5 h → 红褐) / dark TB 90.9 — hint matches; layout 0 OOB @320/700 all presets + edge states.
- Trimmed 酚氨比 to formula + zones + forward ref to 07 (07, written in parallel, teaches it in depth with the same
  陈玖琳/黄海涛/陆建 examples). Removed verbatim-quote of GB/T 30766 Chinese text (only English preview verified),
  catechin "colourless" claim, TB "主要来自它" claim, Turkish PPO 30–80 °C numbers (direction only).
- Left: nothing (final report only).
