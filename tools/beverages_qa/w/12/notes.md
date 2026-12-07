# 12 · 甜 — working notes

## Status
- [x] write file (35.9 KB)
- [x] verify 0 errors; kpi: hint numbers (8.0/40 g, 6.8, 9.7, 6.4, solve 6.6 & 9.4, cola 35 g/140 kcal/140%) all match; layout 0 OOB @320/700 in all states; pronoun/LaTeX greps clean; facts re-checked
- DONE

## Decisions
- Section order: 1 甜不用学 · 2 各种糖 · 3 冷热 · 4 动手 (widget right after the temperature section it computes) · 5 一杯有几克 · 6 记不记账 · 7 上限 (+回到主线). Spec put 动手 at 6; moved up so the widget follows the mechanism it models.
- Model: perceived = conc × RS(type,T) × coldF(T). Fructose RS = Hyvönen table (linear interp). F55 = (0.55·fru(T) + 0.45·0.6)×1.2 — the ×1.2 is Hyvönen's 20–30 % glucose–fructose synergy (low end); WITHOUT it F55 at 22 °C = 0.96 < 1, contradicting Brouns "HFCS-55 >100". Report as model fix.
- coldF: 0.85 at ≤5 °C → 1.0 at ≥15 °C (示意, Green & Nachtigal direction).
- Energy 4 kcal/g (Atwater physical constant) instead of spec 3.9: matches the Irish label (10.6 g → 42 kcal/100 mL; 330 mL ≈ 139–140 kcal).
- Reference drink for the solver: 40 °C, 8 g/100 mL sucrose → target 8.0.
- Facts: Coca-Cola IRELAND label only; Shenzhen 2019 milk tea; DiMeglio n=15 + Almiron-Roig hedged; WHO 2015; 膳食指南 2022; GB 28050 thresholds; GB 28050-2025 dates. 2017 Shanghai + mainland cola label BANNED.
