// review_15.js — independent re-derivation of lesson 15's widget (execution price), brute-force by numeric integration.
// Does NOT import the lesson code; re-derives from the stated model:
//   lender: (1-d)(1+r) = 1+rf   ->  1+r = (1+rf)/(1-d)
//   project gross return g ~ U[1,G], G=1.8; entrepreneur keeps (1-pi)g; funded iff (1-pi) g >= 1+r
//   added output = integral of (g-1) over funded g, divided by (G-1)  (pool-normalised)
//   circle: pool x0.5; d_c = min(d,0.05), pi_c = min(pi,0.03)
const G = 1.8;
function model(d, pi, rf, circ) {
  const de = circ ? Math.min(d, 0.05) : d, pe = circ ? Math.min(pi, 0.03) : pi, pool = circ ? 0.5 : 1;
  const R = (1 + rf) / (1 - de);
  // brute force: midpoint rule over g in [1,G]
  const N = 400000; let funded = 0, out = 0;
  for (let i = 0; i < N; i++) {
    const g = 1 + (i + 0.5) * (G - 1) / N;
    if ((1 - pe) * g >= R) { funded += 1 / N; out += (g - 1) / N * (G - 1) / (G - 1); }
  }
  // out above = mean of (g-1)*1{funded} under U -> already pool-normalised by (G-1)
  return { r: R - 1, gs: R / (1 - pe), funded: funded * pool, out: out * pool, pool };
}
function closed(d, pi, rf, circ) {
  const de = circ ? Math.min(d, 0.05) : d, pe = circ ? Math.min(pi, 0.03) : pi, pool = circ ? 0.5 : 1;
  const R = (1 + rf) / (1 - de), gs = R / (1 - pe);
  const phi = Math.max(0, Math.min(1, (G - gs) / (G - 1)));
  const lo = Math.max(gs, 1);
  const O = gs >= G ? 0 : ((G - 1) ** 2 - (lo - 1) ** 2) / (2 * (G - 1));
  return { r: R - 1, gs, funded: phi * pool, out: O * pool };
}
const REF = model(0.02, 0.02, 0.03, false).out;
const f = (x, k = 3) => x.toFixed(k);
function row(label, d, pi, rf, circ) {
  const b = model(d, pi, rf, circ), c = closed(d, pi, rf, circ);
  const err = Math.max(Math.abs(b.out - c.out), Math.abs(b.funded - c.funded));
  console.log(label.padEnd(26), 'r=' + f(100 * c.r, 2) + '%', 'g*=' + f(c.gs), 'funded=' + f(100 * c.funded, 1) + '%',
    'idx=' + f(100 * b.out / REF, 1), '(closed ' + f(100 * c.out / closed(0.02, 0.02, 0.03, false).out, 1) + ')', 'brute-vs-closed err=' + err.toExponential(1));
}
row('strong d2 pi2 rf3', 0.02, 0.02, 0.03, false);
row('weak d25 pi15 rf3', 0.25, 0.15, 0.03, false);
row('rf-only 8%', 0.02, 0.02, 0.08, false);
row('circle on strong', 0.02, 0.02, 0.03, true);
row('circle on weak', 0.25, 0.15, 0.03, true);
row('frictionless d0 pi0 rf3', 0, 0, 0.03, false);
row('frictionless d0 pi0 rf0', 0, 0, 0, false);

// rates at d=2,10,25,40
console.log('rate vs d (rf=3%):', [0.02, 0.10, 0.25, 0.40].map(d => f(100 * ((1.03 / (1 - d)) - 1), 1) + '%').join(', '));
// marginal points per point
const dr_dd = (1.03 / 0.74 - 1.03 / 0.75) * 100, dr_drf = (1.09 / 0.75 - 1.08 / 0.75) * 100;
console.log('at d=25%: +1pt d ->', f(dr_dd, 2), 'pts r ; +1pt rf ->', f(dr_drf, 2), 'pts r');
// premium
console.log('premium strong:', f(100 * (1.03 / 0.98 - 1 - 0.03), 2), 'weak:', f(100 * (1.03 / 0.75 - 1 - 0.03), 2));
// rf-only: rate
console.log('rf 8%: r=', f(100 * (1.08 / 0.98 - 1), 2));
// 40% project net per 100
for (const [lab, d, pi, circ] of [['strong', 0.02, 0.02, false], ['weak', 0.25, 0.15, false], ['circle(weak)', 0.25, 0.15, true]]) {
  const de = circ ? Math.min(d, 0.05) : d, pe = circ ? Math.min(pi, 0.03) : pi;
  const r = 1.03 / (1 - de) - 1;
  console.log('40% project net', lab, f(100 * 1.4 * (1 - pe) - 100 * (1 + r), 2));
}
// crossover d at pi=15%, rf=3%
for (const pi of [0.15, 0.02]) {
  let cross = null;
  for (let i = 0; i <= 4000; i++) { const d = i / 10000; if (closed(d, pi, 0.03, false).out <= closed(d, pi, 0.03, true).out) { cross = d; break; } }
  console.log('crossover d at pi=' + pi + ':', cross);
}
// G cap: g* >= G → zero
console.log('d=40 pi=30 rf=8:', closed(0.4, 0.3, 0.08, false));

// ---- caveat added to the lesson's 模型的边界 (3): output net of the lender's outside option rf
// netOut = ∫_{g*}^{G} (g − (1+rf)) dg / (G−1) ; compare strong / rf-only / weak, normalised to strong
function netOut(d, pi, rf) {
  const gs = (1 + rf) / ((1 - d) * (1 - pi)); if (gs >= G) return 0;
  const a = G - 1 - rf, b = gs - 1 - rf; return (a * a - b * b) / (2 * (G - 1));
}
const base = netOut(0.02, 0.02, 0.03);
console.log('net-of-rf index: strong', f(100 * netOut(0.02, 0.02, 0.03) / base, 1), '| rf-only 8%', f(100 * netOut(0.02, 0.02, 0.08) / base, 1), '| weak', f(100 * netOut(0.25, 0.15, 0.03) / base, 1));
