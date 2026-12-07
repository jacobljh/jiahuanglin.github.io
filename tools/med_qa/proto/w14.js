// w14.js — prototype for lesson 14 「要多强的混杂，才能抹掉它」 (run: node tools/med_qa/proto/w14.js)
// Binary unmeasured confounder U: prevalence p1 among exposed, p0 among unexposed; U multiplies outcome risk by R (= RR_UD).
// If the exposure did nothing, the exposed/unexposed risk ratio would be the bias factor
//   B = (p1(R − 1) + 1)/(p0(R − 1) + 1);   adjusted RR = RR_obs / B.
// E-value (definition: VanderWeele & Ding 2017; the formula is NOT credited to them on the page): RR* = max(RR, 1/RR), E = RR* + √(RR*(RR* − 1)).
// Bounding curve (the strongest bias a confounder with strengths (x = RR_EU, y = RR_UD) can produce): x·y/(x + y − 1); it explains RR* away iff x·y/(x+y−1) ≥ RR*.
// Plotted point (defined here): keep y = R and take the "equivalent" x on the bound that produces exactly the bias B in the direction of RR:
//   B* = B if RR ≥ 1 else 1/B;  if B* ≤ 1 → x = 1 (pushes away from the null);  else x = B*(R − 1)/(R − B*)  (B* < R always unless p1=1, p0=0).
//   Then the point is above the curve ⇔ B* ≥ RR* ⇔ the adjusted RR crosses 1 — consistent with the verdict.
'use strict';
const f = (x, d = 2) => Number(x.toFixed(d));
const out = (k, v) => console.log(k.padEnd(50), JSON.stringify(v));
const E = rr => { const r = rr >= 1 ? rr : 1 / rr; return r + Math.sqrt(r * (r - 1)); };
function model(rr, p1, p0, R) {
  const B = (p1 * (R - 1) + 1) / (p0 * (R - 1) + 1), adj = rr / B, Bs = rr >= 1 ? B : 1 / B, rs = rr >= 1 ? rr : 1 / rr;
  const x = Bs <= 1 ? 1 : (R - Bs < 1e-9 ? Infinity : Bs * (R - 1) / (R - Bs));
  const bound = (x, y) => x * y / (x + y - 1);
  const trueEU = Math.max(p0 > 0 ? p1 / p0 : Infinity, p1 < 1 ? (1 - p1) / (1 - p0) : 0, p0 < 1 && p1 < 1 ? (1 - p0) / (1 - p1) : 0, p1 > 0 ? p0 / p1 : 0);
  return { B: f(B), adj: f(adj), E: f(E(rr)), xEff: f(x), above: isFinite(x) ? bound(x, R) >= rs - 1e-12 : true, trueRR_EU: f(trueEU), boundTrue: f(bound(trueEU, R)) };
}
console.log('== presets');
out('强关联 + 普通混杂 RR10 .5/.25 ×2', model(10, 0.5, 0.25, 2));
out('要抹掉强关联 RR10 .95/.05 ×20', model(10, 0.95, 0.05, 20));
out('弱关联 + 普通混杂 RR1.3 .6/.3 ×3', model(1.3, 0.6, 0.3, 3));
out('保护性关联 RR0.6 .3/.6 ×2.5', model(0.6, 0.3, 0.6, 2.5));
console.log('== spec extras');
out('RR10 .9/.1 ×5', model(10, 0.9, 0.1, 5));
out('RR1.3 .5/.25 ×2', model(1.3, 0.5, 0.25, 2));
out('RR10, p1 1 p0 0, ×10 (Cornfield-type extreme)', model(10, 1, 0, 10));
out('RR10 .95/.05 ×25', model(10, 0.95, 0.05, 25));
console.log('== E-values');
for (const rr of [1, 1.3, 1.5, 2, 3, 10, 20, 50, 0.6, 1.29, 1.58, 2.5]) out(`E(${rr})`, f(E(rr)));
// E on the diagonal: x = y = E solves E²/(2E − 1) = RR*
{ const e = E(10); out('check diagonal bound at E(10)', f(e * e / (2 * e - 1), 4)); }
console.log('== slider rounding (log10 sliders)');
for (const rr of [10, 1.3, 0.6]) out(`RR ${rr} → log10 ${f(Math.log10(rr), 4)} → back`, Math.round(Math.pow(10, Number(Math.log10(rr).toFixed(3))) * 100) / 100);
for (const R of [2, 20, 3, 2.5]) out(`R ${R} → log10 ${f(Math.log10(R), 4)} → back`, Math.round(Math.pow(10, Number(Math.log10(R).toFixed(3))) * 10) / 10);
console.log('== FACTS arithmetic');
out('Charig small A/B, large A/B, total A/B (%)', [81 / 87, 234 / 270, 192 / 263, 55 / 80, 273 / 350, 289 / 350].map(x => f(100 * x, 1)));
out('Charig large-stone share A / B (%)', [f(100 * 263 / 350, 1), f(100 * 80 / 350, 1)]);
out('Salk placebo vs not-consented per 100k', [f(115 / 201229 * 1e5, 1), f(121 / 338778 * 1e5, 1)]);
out('British doctors 35–69 death prob 1920s: smokers/non ratio', f(43 / 15, 2));
console.log('== self-check');
out('Q1: E(50) (Doll & Hill 1950 "may be 50 times")', f(E(50), 1));
out('Q2: RR 2 with confounder .4/.2 ×3 → B, adj; E(2)', model(2, 0.4, 0.2, 3));
out('Q2b: RR 1.29 (WHI-like size) E', f(E(1.29), 2));
