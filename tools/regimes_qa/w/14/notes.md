# 14 notes (widget model changes vs BIBLE §5 spec)

Prototype: tools/regimes_qa/proto/w14.js

- λ (democracy's redistribution) 0.5 → 0.8. With 0.5 the democracy cost to the rich (1.0–4.25/period) sat below most of the κ range (0.5–8), so the right (repression) arm of the inverted U barely appeared, and at θ > 2μ−0.1 "democracy" left the poor worse off than revolution (spec never checked this).
- Added check: democracy only counts if it beats revolution for the poor: λ(θ−δ) ≥ θ−μ.
- Promise = minimal transfer that just matches revolution (AR-style); its feasibility test is exactly the spec's V_promise ≥ V_rev (τ=1). Rich's per-period cost (θ−μ)/δ; elites take it only if cheaper than κ. Promise is then always cheaper than democracy → credible promises never yield democratization (checked over the whole μ×κ grid at p=0.9).
- μ slider 0.25–0.70 (spec 0.2–0.7) so that whenever repression is chosen the rich can afford it (y_r ≥ κ).
- Defaults μ=0.40, p=0.20, κ=5.0, θ=0.60: strip = 维持现状 [0.30,0.40] → 许诺 → 民主化 0.52–0.72 → 镇压.

Facts wanted but not in FACTS (written around): specific 19th-c. UK unrest episodes behind each Reform Act; year/title of AR's narrow-corridor book (cited only via the sibling lesson).
