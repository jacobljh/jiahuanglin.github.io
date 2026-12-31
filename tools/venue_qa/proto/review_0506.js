// Independent re-derivation for lessons 05 and 06 (does not import lesson code).
const ST = 0.90718474, LB = 0.45359237 / 1000;
// 05: moment by summing small loads, not by wL^2/8
function midMoment(w, L) { const n = 200000, dx = L / n; let below = 0; for (let i = 0; i < n / 2; i++) below += w * dx * (L / 2 - (i + 0.5) * dx); return w * L / 2 * L / 2 - below; }
const truss = 120 * ST, rig = 75000 * LB, w = Math.round((truss + rig) / 110 * 10) / 10, M0 = midMoment(w, 110), F0 = M0 / 14;
console.log('05 truss', truss.toFixed(1), 'rig', rig.toFixed(1), 'w', w, 'M', M0.toFixed(0), 'F', F0.toFixed(0), 'F at 7 m', (M0 / 7).toFixed(0));
for (const L of [180, 220, 312]) { const M = midMoment(w, L); console.log('  L', L, 'load', (w * L).toFixed(0), 'M x', (M / M0).toFixed(2), 'F', (M / 14).toFixed(0), 'depth for F0', (M / F0).toFixed(1)); }
console.log('  w at 312 m for F0', (F0 * 14 * 8 / 312 ** 2).toFixed(3), 'scaled-up self-weight force x', 4 * 4 / 2);
// uniformly loaded parabolic arch: funicular thrust by moment balance about the crown
{ const L = 312, f = 83, V = w * L / 2, H = (V * L / 2 - w * L / 2 * L / 4) / f; console.log('  arch thrust = M/f:', H.toFixed(1), (midMoment(w, L) / f).toFixed(1)); }
console.log('  snow kg/m2', 0.43 * 100, 'layers', (43 / (260000 / 40000)).toFixed(1));
// 06: 1/4 factor by integrating over directions, then 60 dB
let s = 0; const n = 100000; for (let i = 0; i < n; i++) { const c = -1 + 2 * (i + 0.5) / n; if (c > 0) s += c / n; }
const K = Math.log(1e6) / (343 * s), V = 2632, VO = 400000, S = v => 6 * v ** (2 / 3);
console.log('06 flux factor', s.toFixed(4), 'ln 1e6', Math.log(1e6).toFixed(2), 'K', K.toFixed(4));
console.log('  Fogg A', [5.61, 2.03, 1.14].map(t => (K * V / t).toFixed(0)).join(' '), 'per cushion', ((K * V / 1.14 - K * V / 5.61) / 1500).toFixed(3), 'bounces', (5.61 * 343 / (4 * V / S(V))).toFixed(0));
const A2 = K * VO / 2; console.log('  O2 same walls', (5.61 * (VO / V) ** (1 / 3)).toFixed(1), 'A for 2 s', A2.toFixed(0), 'cube walls', S(VO).toFixed(0), 'Eyring share', (1 - Math.exp(-A2 / S(VO))).toFixed(3));
for (const p of [10000, 20000]) console.log('  audience', p, 'high', (K * VO / (A2 + p * 0.5)).toFixed(2), 'low', (K * VO / (A2 + p * 0.5 / 5.5)).toFixed(2));
