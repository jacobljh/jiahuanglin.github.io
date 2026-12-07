// w03.js — prototype for 03_credible_displays widget 「言行一致的传承」 + prose/self-check numbers.
// Model (spec): p' = p*r + (1-p)*c*p*(1-h), r = (1-h)aH + h aL.
// Re-derivation: fixed points p=0 and 1 = r + c(1-h)(1-p)  ->  p* = 1 - (1-r)/(c(1-h)).
// Near p=0: p' ≈ p (r + c(1-h)) -> "replacement number" R0 = r + c(1-h); belief survives iff R0 > 1.
// R0 = 1 -> (1-h)(aH+c) + h aL = 1 -> h_c = (aH + c - 1)/(aH + c - aL).
// NOTE: p*(h) is continuous (transcritical): it falls to 0 at h_c, accelerating; no jump. So the
// 反直觉 is phrased as "accelerating loss, then extinction past a threshold well below half".
'use strict';
const aH = 0.95;
function sim(h, c, aL, p0, G = 12) {
  const r = (1 - h) * aH + h * aL; let p = p0; const tr = [p];
  for (let g = 0; g < G; g++) { p = Math.max(0, Math.min(1, p * r + (1 - p) * c * p * (1 - h))); tr.push(p); }
  const pstar = c * (1 - h) > 0 ? Math.max(0, 1 - (1 - r) / (c * (1 - h))) : 0;
  const hc = (aH + c - 1) / (aH + c - aL);
  let half = null; for (let g = 0; g < tr.length; g++) if (tr[g] <= p0 / 2) { half = g; break; }
  return { r, R0: r + c * (1 - h), pstar, hc, tr, half };
}
const pc = x => (x * 100).toFixed(1) + '%';
for (const h of [0, 0.1, 0.2, 0.3, 0.4, 0.43, 0.45, 0.5, 0.7]) {
  const x = sim(h, 0.5, 0.4, 0.9);
  console.log(`h=${h}`.padEnd(7), 'r', x.r.toFixed(3), 'R0', x.R0.toFixed(3), 'p*', pc(x.pstar), 'hc', x.hc.toFixed(3), 'gen6', pc(x.tr[6]), 'half', x.half, 'traj', x.tr.map(v => (v * 100).toFixed(0)).join(' '));
}
// differences per 10 points of h (accelerating)
{ const v = [0, 0.1, 0.2, 0.3, 0.4].map(h => sim(h, 0.5, 0.4, 0.9).pstar * 100); console.log('drops', v.slice(1).map((x, i) => (v[i] - x).toFixed(1)).join(' ')); }
// long run at h=0.45 : generations until < 1%
{ const x = sim(0.45, 0.5, 0.4, 0.9, 200); let g = x.tr.findIndex(v => v < 0.01); console.log('h=.45 gens to <1%:', g, 'gen12', pc(x.tr[12])); }
{ const x = sim(0.5, 0.5, 0.4, 0.9, 200); let g = x.tr.findIndex(v => v < 0.01); console.log('h=.5 gens to <1%:', g, 'gen12', pc(x.tr[12])); }
// sensitivity: aL (talkers' own children) higher -> hc?
for (const aL of [0, 0.4, 0.6, 0.8]) { const x = sim(0.3, 0.5, aL, 0.9); console.log('aL', aL, 'hc', x.hc.toFixed(3), 'p*(h=.3)', pc(x.pstar)); }
for (const c of [0.2, 0.3, 0.5, 0.8, 1]) { const x = sim(0.3, c, 0.4, 0.9); console.log('c', c, 'hc', x.hc.toFixed(3), 'p*(h=.3)', pc(x.pstar), 'half', x.half); }
// p0 independence of p*
for (const p0 of [0.1, 0.5, 1]) { const x = sim(0.3, 0.5, 0.4, p0); console.log('p0', p0, 'gen12', pc(x.tr[12]), 'p*', pc(x.pstar)); }
// self-check: if c (conversion contact) drops from 0.5 to 0.3 with h=0.1
{ const x = sim(0.1, 0.3, 0.4, 0.9); console.log('SC1 c=.3 h=.1 p*', pc(x.pstar), 'hc', x.hc.toFixed(3), 'R0', x.R0.toFixed(3)); }
// self-check: h = 0.3, aL = 0 (talkers' kids never keep belief)
{ const x = sim(0.3, 0.5, 0, 0.9); console.log('SC2 aL=0 h=.3 p*', pc(x.pstar), 'hc', x.hc.toFixed(3)); }
// SC: R0 at h=0.3 default
{ const x = sim(0.3, 0.5, 0.4, 0.9); console.log('SC R0 h=.3', x.R0.toFixed(3), 'r', x.r.toFixed(3), 'c(1-h)', (0.5 * 0.7).toFixed(3)); }
{ const x = sim(0.5, 0.5, 0.4, 0.9); console.log('SC R0 h=.5', x.R0.toFixed(3), 'r', x.r.toFixed(3)); }
