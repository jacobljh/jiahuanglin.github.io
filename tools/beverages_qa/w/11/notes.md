# 11 · 牛奶进杯 — working notes

## Status
- [x] write file (35 KB)
- [x] verify errors=0; kpi targets ✓ (whole 1-shot 250 mL = 30 < 33; skim foam 100 most; coco foam 14 least, bitter 27 most masking); layout 320+700 × 14 states 0; greps clean; facts re-checked (softened rankings, IARC evidence framing, curdle-temp = model assumption)

## Decisions
- Masking formula = 16's: bitter = 100·(c/c_black)·(1 − 0.35·fat/(fat+2))·(1 − 0.3·sw/(sw+5)); fat, sw in g/100 mL of the whole cup; c_black = 1.25 g/100 mL (Golden Cup centre, lesson 10).
- **Shot = 7 g powder × 20 % = 1.4 g solids, 30 g liquid, 64 mg caffeine (USDA 30 g shot)**. Spec said 1.8 g (from an unsourced 18 g double) → 1-shot 250 mL whole latte = 38 (fails < ⅓). FACTS single-shot dose: Schmieder 6 ± 1.5 g; Illy 13.5 g / 2 cups; Choi 15–17 g / 2 → 7 g. Gives 30 (< 33 ✓). Matches lesson 10's 14 g "two shots".
- Milks (per 100 g ≈ per 100 mL): whole 3.25/3.15/5.05 lactose; skim 0.08/3.37/5.09; Oatly Barista 2.9 fat/1.25 protein/2.9 sugars (sweetness ×0.3 示意); canned coconut milk 21.3 fat/2.02 protein, sweetness 0 (not verified).
- Foam = 100·(P/3.37)·(1.012/(1+0.15·fat))·fT; fT 0.9 @40 → 1.0 @≥65 °C (plateau; NO collapse rule). skim 100, whole ~64, oat ~26, coconut ~14.
- Curdle risk only for plant milks; base oat-barista 0.2 (dipotassium phosphate), coconut 1.0 (model assumes no stabiliser); × coffee share × temperature. Dairy: 不计.
- Cup temp = mix(milk @ T, shots @ 70 °C 示意); 65 °C dashed line (06), 50–60 °C serving band.

## Left
- nothing; DONE. Prose numbers: dilution 40, fat −21 %, sweet −6 %; +10 g syrup → 26; 60→40 °C foam 64→57, cup 61→43; 75 °C cup 74; 3 shots/100 mL whole → 142, 192 mg; curdle @3/100/80 °C oat 18 coco 74.
