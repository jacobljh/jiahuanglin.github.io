# 13 · 代糖 — working notes

## Status
- [x] write file (39.3 KB)
- [x] verify 0 errors; kpi: all hint/prose numbers match (scl 16.7 mg/3.5 s/6.7×; ack off 70 tail 2.0; ery 14.3 g tail 0.4 body 0.72 9 kcal 12 kJ; four off 0 tail 5.5; half tail 3.2 body 0.66 68 kcal; stevia 80 mg → 116%); layout 0 OOB @320/700 all states; greps clean; facts re-checked
- DONE

## Decisions
- Intensity: SE_k(x) = Smax·x/(x+EC50), EC50 = x10·(Smax−10)/10 so that the FDA multiple holds EXACTLY at the 10 g-sucrose point (x10 = 10/P → sucralose 16.7 mg, ace-K 50 mg, stevia 33.3 mg [P=300 mid of 200–400]); erythritol linear 0.7×. Spec said "potency holds at low dose" — that would need ~3× more than the FACTS [D] masses to reach 10 g → changed so widget = [D] numbers. Smax (示意): sucralose 16, ace-K 14, stevia 13.
- Slider ranges widened so each sweetener alone can reach 10 g: erythritol 0–15 g (needs 14.3), ace-K 0–80 mg (needs 50), stevia 0–80 mg, sucralose 0–40 mg. Added sucrose 0–10 g slider (Andersen: sucrose+sucralose/erythritol blends mimic best; "减糖" case).
- Time profile: rise (t/τon)e^(1−t/τon) to τon, then exp tail τoff. sucrose 1.5/4; erythritol 1.2/3; sucralose 3.5/9; stevia 4/8; ace-K 1.5/5. Side taste: threshold θ (SE contributed) from Andersen (ace-K/Reb >25 % replacement → θ=3; sucralose/erythritol no diff at 75 % → θ=8), weight b 1.0 / 0.3; side tail τ 10–12 s.
- Scores: 峰值匹配 = peak/10; 余味 = ∫10–20 s blend / sucrose; 杂味 = 10·Σ b·max(0, I−θ) (cap 100); 身体 = 0.1/g sucrose + 0.05/g erythritol; energy 4 kcal/g sucrose, 0.2 erythritol (Regnat); label 无糖 ≤0.5 g, 低糖 ≤5 g, 无能量 ≤17 kJ/100 mL.
- 对标 button: bisection scale of all non-sucrose sweeteners to peak = 10.
- ace-K τon changed 1.5 → 2 s: "fast onset" has no FACTS support; DuBois 2011 says HIS onset is delayed.
- Note shows FDA ADI × 70 kg (WHO's example body weight) for each HIS in a 330 mL can.
