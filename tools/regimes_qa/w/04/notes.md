# 04_revenue — writer notes

## Model change vs BIBLE §5 spec
- Spec: ruler's return on public investment = b·(1−ρ) with b = 0.6. That is < 1 for every ρ (max 0.6 at ρ = 0),
  so "investing in people stops paying when ρ is high" never appears — it never pays at all. Degenerate.
- Fix: an investment of 1 unit raises the taxed part of the economy; only the tax share (1−ρ) of revenue grows with it,
  so the ruler recovers r = B·(1−ρ) with B = 2.5 (示意). r > 1 ⇔ ρ < 1 − 1/B = 60%.
- Added (beyond spec): a toggle 「油钱也养安全部门」 = Ross's repression effect: s_eff = s·(1 − 0.5ρ).
  Default s = 30%, c = 15 → bargaining threshold moves from 50% to (3 − √5)/2 ≈ 38.2%.
- Added three ρ presets (10% / 55% / 85%) and a reset. Presets change ρ only (s, c, toggle kept).
- Ties: |L − c| ≤ 0.05 → 「刚好打平」; |r − 1| ≤ 0.005 → 「刚好回本」 (integer sliders hit ρ = 50% / 60% exactly).

## Proto (tools/regimes_qa/proto/w04.js), defaults s = 0.3, c = 15
- ρ 20%: T 80, L 24.0 > 15 谈; r 2.00.
- ρ 55%: L 13.5 < 15 不必谈; r 1.13 (> 1) — "stationary bandit band" 50–60%.
- ρ 85%: L 4.5; r 0.38.
- toggle on, threshold 38.2%.

## Facts wanted but not in FACTS
- Norway: year oil was found / that Norway was a parliamentary democracy before oil — not in FACTS; Norway used only via the fund value + teaching note "institutions can break the link".
- Chinese characters for Da-Hsiang Donald Lien's name — not in FACTS; transliterated as 唐纳德·连 with the romanised name.
- Any aid-dependence data — none; aid mentioned only as a category.
