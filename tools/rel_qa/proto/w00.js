// w00.js — prototype for 00_orientation widget 「信任能走多远」 and the numbers quoted in its prose / self-check.
'use strict';
const B = 3, L = 4, G = 4, KC = 0.4, K = 150, Q = 0.5, THR = L / (B + L);
function model(N, s, w) {
  const qe = Q + (1 - Q) * 0.6 * w, k = Math.min(1, K / N);
  const wearC = B >= KC * s, wearO = G >= s;            // s=0: both wear (useless)
  const regime = wearC && wearO ? 'pool' : wearC ? 'sep' : 'none';
  let succ = qe * k, bet = 0;
  if (regime === 'sep') succ += qe * (1 - k);
  else if (qe > THR) { succ += qe * (1 - k); bet = (1 - qe) * (1 - k); }
  return { succ, bet, regime, qe };
}
function radius(s, w) { let last = 0; for (let e = 1; e <= 5.0001; e += 0.01) { const N = Math.pow(10, e); if (model(N, s, w).succ >= 0.4) last = N; else break; } return last >= 99999 ? Infinity : last; }
const pc = x => (x * 100).toFixed(1) + '%';
console.log('threshold 4/7 =', THR.toFixed(3));
for (const [nm, s, w] of [['只靠熟人', 0, 0], ['便宜的标记 s=2', 2, 0], ['难装的标记 s=6', 6, 0], ['太贵 s=9', 9, 0], ['相信有人在看 w=0.5', 0, 0.5], ['w=0.2', 0, 0.2]]) {
  console.log(nm.padEnd(16), [50, 150, 1000, 1e5].map(N => { const r = model(N, s, w); return `N=${N}: ${pc(r.succ)} bet ${pc(r.bet)} ${r.regime}`; }).join(' | '), '| radius', radius(s, w));
}
// self-check: s=12 at N=1000
console.log('s=12 N=1000', pc(model(1000, 12, 0).succ), model(1000, 12, 0).regime);
// watcher needed to tip strangers: qe > 4/7 => w > (4/7-0.5)/(0.5*0.6)
console.log('min w to trust strangers', ((THR - Q) / ((1 - Q) * 0.6)).toFixed(3));
// separating window: 4 < s <= 7.5
console.log('separating window', G, '< s <=', B / KC);
