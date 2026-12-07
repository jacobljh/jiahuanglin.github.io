// w13.js — prototype of the lesson-13 widget (single-cell bottleneck vs cheaters; two levels of selection) + self-check arithmetic.
// Body founded by k cells, j of them cheaters. Within the body: D = 10 divisions; each division a cooperator turns cheater w.p. m,
// cooperators ×2, cheaters ×2(1+b) → adult cheater fraction f_j (deterministic).
// Body fitness W_j = 1 − c·f_j. Next generation: parent body chosen ∝ W, k founders drawn binomially from its adult cells.
// State = distribution P(j) over founder groups; iterate deterministically.
'use strict';
function setup(k, b, c, m, D) {
  const F = [], W = [];
  for (let j = 0; j <= k; j++) { let co = (k - j) / k, ch = j / k; for (let d = 0; d < D; d++) { const mu = co * m; co = (co - mu) * 2; ch = (ch + mu) * 2 * (1 + b); const t = co + ch; co /= t; ch /= t; } F.push(ch); W.push(Math.max(0, 1 - c * ch)); }
  // binomial matrix B[j][i] = P(i cheaters among k founders | parent body f_j)
  const lf = [0]; for (let i = 1; i <= k; i++) lf.push(lf[i - 1] + Math.log(i));
  const B = F.map(f => { const row = []; for (let i = 0; i <= k; i++) { let lp = lf[k] - lf[i] - lf[k - i]; if (i) lp += i * Math.log(Math.max(f, 1e-300)); if (k - i) lp += (k - i) * Math.log(Math.max(1 - f, 1e-300)); row.push(Math.exp(lp)); } return row; });
  return { F, W, B };
}
function steady(k, b, c, m = 1e-3, D = 10, gens = 400) {
  const { F, W, B } = setup(k, b, c, m, D);
  let P = new Array(k + 1).fill(0); P[0] = 1;
  let last = null;
  for (let g = 0; g < gens; g++) {
    const Q = new Array(k + 1).fill(0); let tot = 0;
    for (let j = 0; j <= k; j++) { if (P[j] < 1e-300) continue; const w = P[j] * W[j]; tot += w; const row = B[j]; for (let i = 0; i <= k; i++) Q[i] += w * row[i]; }
    if (tot <= 0) break;
    last = P; P = Q.map(q => q / tot);
  }
  let mf = 0, mw = 0; for (let j = 0; j <= k; j++) { mf += P[j] * F[j]; mw += P[j] * W[j]; }
  const delta = last ? P.reduce((a, v, i) => a + Math.abs(v - last[i]), 0) : 0;
  return { mf, mw, clean: P[0], P, F, delta };
}
const f1 = (x, d = 1) => (x * 100).toFixed(d) + '%';
for (const k of [1, 2, 4, 8, 16, 32]) { const x = steady(k, 0.1, 0.8), y = steady(k, 0.1, 0.8, 1e-3, 10, 3000); console.log(`k=${k}: cheaters ${f1(x.mf)} fitness ${x.mw.toFixed(3)} clean ${f1(x.clean)} | Δ last gen ${x.delta.toExponential(1)} | 3000 gens: ${f1(y.mf)} ${y.mw.toFixed(3)}`); }
for (const b of [0.05, 0.2, 0.4, 0.5]) { const a = steady(1, b, 0.8), z = steady(16, b, 0.8), e = steady(8, b, 0.8); console.log(`b=${b}: k=1 ${f1(a.mf)}/${a.mw.toFixed(3)}; k=8 ${f1(e.mf)}/${e.mw.toFixed(3)}; k=16 ${f1(z.mf)}/${z.mw.toFixed(3)}`); }
for (const c of [0, 0.2, 0.5, 1]) { const a = steady(1, 0.1, c), z = steady(16, 0.1, c); console.log(`c=${c}: k=1 ${f1(a.mf)}/${a.mw.toFixed(3)}; k=16 ${f1(z.mf)}/${z.mw.toFixed(3)}`); }
// b=0: no within-body advantage
{ const a = steady(1, 0, 0.8), z = steady(16, 0, 0.8); console.log(`b=0: k=1 ${f1(a.mf)}/${a.mw.toFixed(3)}; k=16 ${f1(z.mf)}/${z.mw.toFixed(3)}`); }
// within-body: one cheater among 2 founders, no new mutation
{ const r = Math.pow(1.1, 10); const f = r / (1 + r); console.log(`Q1: 1.1^10=${r.toFixed(3)}; cheater share after 10 divisions from 1 of 2 = ${f1(f)}; body fitness at c=0.8 = ${(1 - 0.8 * f).toFixed(3)}`); }
// distribution at k=8 default
{ const x = steady(8, 0.1, 0.8); console.log('k=8 founder distribution j=0..8:', x.P.map(v => f1(v)).join(' '), ' adult f_j:', x.F.map(v => f1(v, 0)).join(' ')); }
{ const x = steady(1, 0.1, 0.8); console.log('k=1: P =', x.P.map(v => f1(v, 2)).join(' '), ' F =', x.F.map(v => f1(v, 2)).join(' ')); }
// cooperator-founded body with k=1: adult cheater fraction from mutation alone
{ const x = steady(1, 0.1, 0.8); console.log('k=1 cooperator-founded body adult cheater share', f1(x.F[0], 2)); }
