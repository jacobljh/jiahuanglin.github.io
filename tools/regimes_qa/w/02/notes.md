# 02_selectorate — writer notes

- Model: spec formulas kept (g* = (W/S)·g′, bill = W·g*, keep = R − bill, R = 1,000,000; bill > R → 养不起). Prototype: tools/regimes_qa/proto/w02.js.
- Changes vs spec: W slider 3 → 1亿 and S 3 → 10亿 (spec capped W at 1,000,000 but its own 议会民主 preset has W = 1,000万);
  canvas = log–log W–S map (shaded by W/S, iso-W/S dashed lines, grey S<W triangle, red bill>R region whose boundary
  log S = 2·log W + log g′ − 6 moves with g′) + budget bar, instead of a g*-vs-W/S line (an identity line on log axes);
  extra honesty flag: challenger's own total promise W·g′ vs R is computed and narrated (in 议会民主 the per-head promise is itself unpayable).
- KPI values quoted in hint/prose (kpi.js, g′ = 100): 宫廷 1/10, 10, 200, 99.98% · 军政府 1/10, 10, 2,000, 99.80% ·
  一党制·全民投票 1/25,000 (0.004%), 0.004, 8, ≈100% · 议会民主 1/4, 25, 2.5 亿 (250×), 养不起; g′ = 10 → 25×; challenger total 10 亿.
- Facts wanted but absent from FACTS: real-world sizes of W/S for monarchies/juntas/party organs (table kept typological, no numbers);
  an LPS-attributed statement that rigged universal-franchise systems have the smallest W/S (presented as the model's own derivation).
- layout.js: 13 states × {320, 700} → 0 out-of-bounds; headless-Chrome screenshots checked for label overlap.
