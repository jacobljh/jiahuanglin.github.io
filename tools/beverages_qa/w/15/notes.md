# 15 · 气泡：一口二氧化碳的刺痛 — working notes

## Status: DONE
- [x] read briefs + FACTS (body E/A7/C2/C5/C6/G, market E/H)
- [x] write file (≈38 KB)
- [x] verify errors=0; kpi hint numbers (soda7 4 °C 30 min 4.20 g/L 40%; 25 °C 1.88 73%; 4 °C hard+ice burst 25%, 1.21 g/L; beer 1.9 atm → 20 °C 3.3 atm); layout 320/700 clean across 18 states; screenshots OK
- [x] greps (pronouns/LaTeX/九成五) clean; facts re-checked; ranking words removed (「最有名」「最成功」outside baton)

## Decisions
- Widget 「开盖之后」 w15-: C(t)=C0(1−L)e^{−kt}, k=k0·nuc·e^{0.045(T−10)}, k0 = 0.0223/min (4 °C gentle smooth → 60% at 30 min).
  Burst L scales with supersaturation σ=C0/S(T): hard pour 0.06σ (10–25%), ice 0.05σ (10–20%); nuc ×1.6 / ×1.8. Spec said flat 10–25% → made it σ-dependent (more physical).
  Ice cooling/dilution not modelled; T slider = temperature in the glass (note says so).
  pH: √(Ka1([CO2]+1.3e-5)+Kw), pKa1 6.35 → 3.5–3.8 fresh, ~5.6 flat. Prose explains measured Perrier 5.25/club soda 5.24 are higher (minerals buffer, gas loss — hedged inference).
  Henry S(T) piecewise-linear on 0/10/20/25/30 table; KPI 封瓶分压 = C0/S(T).
- Faint 4 °C (grey) / 25 °C (orange) curves labelled in a legend row; label backgrounds so curves don't hide them.
- No cola/soda volumes; preset 「示意：汽水 7」 labelled 示意.
