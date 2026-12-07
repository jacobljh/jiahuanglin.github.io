// review_04.js — independent re-derivation of the lesson-04 widget numbers (reviewer's check)
const G = [[400,2],[300,14],[220,6],[170,3],[130,9],[100,24],[80,7],[70,5],[60,10],[45,12],[32,6],[20,5]]; // [v, q]
const base = 60, S0 = G.filter(g => g[0] >= base).reduce((s, g) => s + g[1], 0);
function run(cutPct) {
  const S = S0*(1 - cutPct/100);
  // free price: lowest p with demand(p) <= S, with a fractional marginal class
  let rem = S, Vp = 0, price = base, taken = [];
  for (const [v, q] of G.filter(g => g[0] >= base)) { const a = Math.min(q, rem); taken.push(a); Vp += a*v; if (q > rem + 1e-9 && price === base && a < q) price = v; rem -= a; }
  // cap: proportional
  let Vc = 0, mis = 0; const ratio = S/S0; let i = 0;
  for (const [v, q] of G.filter(g => g[0] >= base)) { Vc += q*ratio*v; mis += Math.max(0, taken[i] - q*ratio); i++; }
  return {S, price, Vp: Vp/10, Vc: Vc/10, loss: (Vp - Vc)/Vp*100, mis};
}
console.log('S0', S0);
for (const c of [0, 10, 12.5, 13, 30, 60]) { const r = run(c); console.log('cut', c, 'S', r.S, 'p', r.price, 'Vp', r.Vp.toFixed(1), 'Vc', r.Vc.toFixed(1), 'loss%', r.loss.toFixed(2), 'misallocated t', r.mis.toFixed(2)); }
// hand check of the ascii block in the lesson
console.log('free30', 2*400+14*300+6*220+3*170+9*130+22*100, 'cap30', 0.7*(2*400+14*300+6*220+3*170+9*130+24*100+7*80+5*70+10*60));
console.log('free60', 2*400+14*300+6*220+3*170+7*130, 'cap60', 0.4*11910);
console.log('Nixon-era ratio', (11.65/2.90).toFixed(3));
