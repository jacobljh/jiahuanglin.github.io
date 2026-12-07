// w19.js — prototype of the lesson-19 widget (serial founder effect) + self-check arithmetic.
// Each station: a group of Nb founders, bottleneck lasting tb generations: H ← H·(1 − 1/(2Nb))^tb (expected heterozygosity, no mutation).
// Optional gene flow from the previous station: H ← (1−m)·H + m·H_prev (linear mixing — a lower-bound simplification, 示意).
// H0 = 0.75 is the model's starting value (示意; FACTS has no measured start value).
'use strict';
function serial(H0, Nb, tb, steps, m) { const H = [H0]; for (let k = 1; k <= steps; k++) { let h = H[k - 1] * Math.pow(1 - 1 / (2 * Nb), tb); if (m) h = (1 - m) * h + m * H[k - 1]; H.push(h); } return H; }
const rows = [['小群 25/5', 25, 5, 0], ['大群 250/5', 250, 5, 0], ['小群+通婚 25/5 m=0.3', 25, 5, 0.3], ['中等 50/3', 50, 3, 0], ['中等×10 500/3', 500, 3, 0], ['小群×10 250/5', 250, 5, 0], ['通婚×10 250/5 m=.3', 250, 5, 0.3]];
for (const [lab, Nb, tb, m] of rows) {
  const H = serial(0.75, Nb, tb, 30, m);
  const ret = H[30] / H[0], per = 1 - Math.pow(ret, 1 / 30);
  console.log(`${lab}: H 0/10/20/30 = ${[0, 10, 20, 30].map(k => H[k].toFixed(3)).join(' / ')}; retained ${(ret * 100).toFixed(1)}%; per-station decline ${(per * 100).toFixed(2)}%`);
}
// generations (page arithmetic with 26.9 y/gen, Wang 2023)
console.log('300,000 y / 26.9 =', (300000 / 26.9).toFixed(0), 'gens; 70,000 / 26.9 =', (70000 / 26.9).toFixed(0), '; 50,000 / 26.9 =', (50000 / 26.9).toFixed(0));
console.log('35e6 / 3e9 =', (35e6 / 3e9 * 100).toFixed(2), '%');
// self-check
console.log('Q1: Nb=100, tb=1, 20 stations retained', (Math.pow(1 - 1 / 200, 20) * 100).toFixed(1), '%; 40 stations', (Math.pow(1 - 1 / 200, 40) * 100).toFixed(1), '%');
const H10 = serial(0.75, 10, 2, 5, 0); console.log('Q3 island: Nb=10, tb=2, 5 stations: H', H10.map(x => x.toFixed(3)).join(' '), 'retained', (H10[5] / 0.75 * 100).toFixed(0), '%');
