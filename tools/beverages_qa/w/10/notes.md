# 10 · 冲煮：浓度和萃取率是两个旋钮 — working notes

## Status
- [x] read BIBLE, SPECS (amendments + ## 10), lessons.json, exemplars 04/00/16, FACTS coffee D/E/A, body G
- [x] write file (41 KB)
- [x] verify errors=0; kpi numbers in hint/prose checked; layout 320+700 × 19 states all 0; greps clean; facts re-checked (removed UC Davis affiliation, Schmieder '几秒')

## Decisions
- EY engine = 04's coffee 4-class model (D, f(T), gate) — caffeine class A 1.0 % (spec: roasted arabica 0.6–1.2 %, Urugo 2024 → 1.0 %), 0.2 moved to 酸与糖 (6.7) so max EY stays 28.7 % (≈ 28–32 % extractable).
- TDS = dose × EY / beverage (exact mass balance, not a model).
- Presets (04's grind/time/temp): 手冲 15 g → 230 g (r .35 mm, 93 °C, 180 s) ≈ EY 19.3 %, TDS 1.26 %; 法压 15 g → 240 g (r .42, 240 s); 意式 **14 g → 28 g** (two shots; FACTS: Choi 15–17 g / Illy 13.5 g per two servings; spec said 18 → 36, unsourced) ≈ EY 19.9 %, TDS 10 %; 冷萃 35 g / 350 g water → beverage 263 g via Liang 2.48 g/g immersion retention (spec said ≈300 示意).
- 美式 button: add 200 g hot water to current shot → TDS 1.22 %, EY unchanged; dot drops vertically (rAF animation, state set synchronously).
- Off-chart (TDS > 1.8 %) cups shown in a log-scale inset 「图外」.
- Caffeine KPI = dose × 1.0 % × F_caf.
- Drip retention BANNED → never compute water for 手冲; only immersion (法压/冷萃) note gives water = beverage + 2.48 × dose.

## Left
- nothing; DONE. KPI facts: pour 19.3/1.26/148 mg; bev300→0.97; size .50→23.9/1.56; esp 19.9/10.0/139; amer 1.22; press 18.6/1.16 (plateau 21.0 @ hours, pour 28.7); cold 18.2/2.4/350 mg; 87 °C→16.8, 4.1 min →19.1
- headless screenshot helper: scratchpad/shot.sh (writes zz_tmp_shot.html in lessons dir, deletes it)
