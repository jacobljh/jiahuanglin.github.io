// r22.js — lesson 22 on the 28 Legendary–Warner films (FACTS_real_before E1). Exact counting, no sampling.
// Rule: half of worldwide gross − production budget − marketing M per film (million USD).
'use strict';
const F = [['Batman Begins',150,356.8],['Superman Returns',232,391.1],['Lady in the Water',75,72.8],['The Ant Bully',45,49.6],['Beerfest',17.5,20.2],['We Are Marshall',65,43.5],['300',60,454.2],['10,000 B.C.',105,269.1],['The Dark Knight',185,1010.1],['Watchmen',138,187.0],['Observe and Report',18,27.1],['The Hangover',35,465.5],['Where the Wild Things Are',100,99.1],['Ninja Assassin',50,62.2],['Clash of the Titans',125,493.2],['Jonah Hex',47,11.0],['Inception',160,826.9],['The Town',37,152.6],['Due Date',65,211.7],['Sucker Punch',75,89.8],['The Hangover Part II',80,586.8],['Wrath of the Titans',150,305.3],['The Dark Knight Rises',230,1082.2],['Jack the Giant Slayer',195,197.7],['42',31,97.5],['The Hangover Part III',103,362.0],['Man of Steel',225,668.0],['Pacific Rim',190,411.1]];
const net = M => F.map(f => f[2] / 2 - f[1] - M);
const sum = a => a.reduce((x, y) => x + y, 0);
// number of ways to pick n films with a given total; unit 0.05 million
function counts(vals) {
  const v = vals.map(x => Math.round(x * 20)), lo = sum(v.filter(x => x < 0)), hi = sum(v.filter(x => x > 0)), W = hi - lo + 1, N = v.length;
  const c = Array.from({ length: N + 1 }, () => new Float64Array(W)); c[0][-lo] = 1;
  v.forEach((x, i) => { for (let k = i; k >= 0; k--) for (let s = Math.max(0, -x); s < Math.min(W, W - x); s++) if (c[k][s]) c[k + 1][s + x] += c[k][s]; });
  return { c, lo, W };
}
function pLoss(D, n, M) { let a = 0, t = 0; const cut = n * M * 20; for (let s = 0; s < D.W; s++) { const w = D.c[n][s]; if (!w) continue; t += w; if (s + D.lo < cut - 1e-6) a += w; } return a / t; }
if (require.main === module) {
  console.log('budget', sum(F.map(f => f[1])), 'gross', sum(F.map(f => f[2])));
  for (const M of [0, 35.9]) { const a = net(M), s = [...a].sort((x, y) => y - x);
    console.log('M', M, 'total', sum(a).toFixed(1), 'neg', a.filter(x => x < 0).length, 'median', ((s[13] + s[14]) / 2).toFixed(1), 'top5', sum(s.slice(0, 5)).toFixed(1), 'rest', sum(s.slice(5)).toFixed(1), 'winners', sum(s.filter(x => x > 0)).toFixed(1), 'losers', sum(s.filter(x => x < 0)).toFixed(1)); }
  const base = net(0), order = base.map((v, i) => i).sort((a, b) => base[b] - base[a]);
  console.log('order', order.map(i => F[i][0] + ' ' + (base[i] - 35.9).toFixed(1)).join(' | '));
  for (let K = 0; K <= 5; K++) { const drop = new Set(order.slice(0, K)), D = counts(base.filter((_, i) => !drop.has(i)));
    for (const M of [0, 35.9]) console.log('without best', K, 'M', M, 'total', (sum(base.filter((_, i) => !drop.has(i))) - (28 - K) * M).toFixed(1), [1, 3, 5, 10, 15, 20, 23].map(n => n + ':' + (100 * pLoss(D, n, M)).toFixed(1)).join(' ')); }
  const D = counts(base); console.log('all n', Array.from({ length: 28 }, (_, i) => (100 * pLoss(D, i + 1, 35.9)).toFixed(1)).join(' '));
  for (const M of [20, 30, 50, 54, 60]) console.log('M', M, [1, 10, 20, 28].map(n => n + ':' + (100 * pLoss(D, n, M)).toFixed(1)).join(' '));
  // with replacement: the next film is not drawn from this list, so repeats are allowed (seeded sample)
  let a = 12345; const r = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const v = net(35.9); for (const n of [10, 20]) { let k = 0; for (let t = 0; t < 200000; t++) { let s = 0; for (let i = 0; i < n; i++) s += v[(r() * 28) | 0]; if (s < 0) k++; } console.log('with replacement', n, (k / 2000).toFixed(1) + '%'); }
  // chance that a draw of n misses all five best films
  for (const n of [5, 10, 20]) { let p = 1; for (let i = 0; i < n; i++) p *= (23 - i) / (28 - i); console.log('no top-5 film in', n, (100 * p).toFixed(2) + '%'); }
}
module.exports = { F, net, counts, pLoss };
if (require.main === module) {
  const a = net(35.9); let c = 0; console.log('running total', a.map((v, i) => { c += v; return (i + 1) + ':' + c.toFixed(1); }).join(' '));
  const seq = ['The Dark Knight', 'The Dark Knight Rises', 'The Hangover Part II', 'The Hangover Part III', 'Wrath of the Titans'], s = sum(F.map((f, i) => seq.includes(f[0]) ? a[i] : 0)); console.log('sequels', s.toFixed(1), 'others', (sum(a) - s).toFixed(1), 'total outlay', (2988.5 + 28 * 35.9).toFixed(1));
  console.log('Terminator', [[6.4, 78.0], [100, 517.8], [170, 433.1], [200, 365.5], [155, 432.2], [185, 250.4]].map(([b, g]) => (g / 2 - b).toFixed(1) + ' x' + (g / b).toFixed(1)).join(' '));
}
