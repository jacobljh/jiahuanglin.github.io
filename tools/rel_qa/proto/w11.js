// w11.js — prototype for 11_buddhism widget 「僧团与施主」 + prose / self-check numbers.
// Model (示意): H households; discipline strictness k in [0,1]; lay trust T = k^0.7;
// alms support H·d·T/c monks (d share of surplus given when trusting, c = upkeep per monk = 1);
// willing to ordain R = R0·(1−k)^1.2 (R0 = 120); sangha M = min(supported, R).
'use strict';
const R0 = 120, eT = 0.7, eR = 1.2, c = 1;
function m(k, H, d) { const T = Math.pow(k, eT), sup = H * d * T / c, R = R0 * Math.pow(1 - k, eR); return { T, sup, R, M: Math.min(sup, R), lim: sup < R ? '供养' : '出家人数' }; }
function best(H, d) { let b = { k: 0, M: -1 }; for (let i = 0; i <= 100; i++) { const k = i / 100, x = m(k, H, d); if (x.M > b.M + 1e-12) b = { k, M: x.M }; } return b; }
// exact crossing by bisection
function cross(H, d) { let lo = 0, hi = 1; for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2, x = m(mid, H, d); if (x.sup < x.R) lo = mid; else hi = mid; } return (lo + hi) / 2; }
const f1 = x => x.toFixed(1);
for (const [k, H, d] of [[0.2, 1000, 0.05], [0.63, 1000, 0.05], [0.95, 1000, 0.05], [0.63, 3000, 0.05], [0.4, 1000, 0.05], [0.5, 1000, 0.05], [0.8, 1000, 0.05], [0.2, 3000, 0.05], [0.63, 1000, 0.1], [0.63, 300, 0.05]]) {
  const x = m(k, H, d), b = best(H, d);
  console.log(`k=${k} H=${H} d=${d}: T=${x.T.toFixed(2)} sup=${f1(x.sup)} R=${f1(x.R)} M=${f1(x.M)} (${x.lim}) | best k=${b.k.toFixed(2)} M=${f1(b.M)} | cross ${cross(H, d).toFixed(3)}`);
}
// self-check: H 1000 -> 3000 at k=0.2 ; and d doubling
console.log('Q: k=0.2, H 1000->3000:', f1(m(0.2, 1000, 0.05).M), '->', f1(m(0.2, 3000, 0.05).M));
console.log('Q: best k as H grows:', [300, 1000, 2000, 3000].map(H => H + ':' + best(H, 0.05).k.toFixed(2) + '/' + f1(best(H, 0.05).M)).join(' '));
console.log('Q: best k as d grows (H=1000):', [0.01, 0.05, 0.1, 0.2].map(d => d + ':' + best(1000, d).k.toFixed(2) + '/' + f1(best(1000, d).M)).join(' '));
