// Reviewer's independent check for lessons 04–06 (own derivation: convolution, year-by-year ledger, week-by-week till).
const p = (...a) => console.log(...a), pc = x => (x*100).toFixed(1) + '%';
// 04: build the distribution of hits one signing at a time; count a batch as losing when money back < money spent
function dist(n, q) { let d = [1]; for (let i = 0; i < n; i++) { const e = Array(d.length + 1).fill(0); d.forEach((x, k) => { e[k] += x*(1 - q); e[k + 1] += x*q; }); d = e; } return d; }
function lose(n, q, h, s = 0) { const at = r => dist(n, r).reduce((t, x, k) => t + (k*h + (n - k)*.2 < n - 1e-9 ? x : 0), 0); return q*at(s + (1 - s)*q) + (1 - q)*at((1 - s)*q); }
p('04 mean', .1*12 + .9*.2); for (const n of [1, 5, 9, 10, 13, 14, 15, 20, 29, 30, 43, 44, 45, 50, 100]) p(' n', n, pc(lose(n, .1, 12)), 'need', (() => { let k = 0; while (k*12 + (n - k)*.2 < n - 1e-9) k++; return k; })());
p(' s50', pc(lose(100, .1, 12, .5)), pc(lose(20, .1, 12, .5)), 's20/s50 n=1', pc(lose(1, .1, 12, .5)), '1-in-10 exactly:', pc(10*.1*.9**9), 'none of 10/14/15/20', pc(.9**10), pc(.9**14), pc(.9**15), pc(.9**20), 'exactly one of 15', pc(15*.1*.9**14));
p(' break-even hit', [.1, .2, .25, .35].map(q => ((1 - .2*(1 - q))/q).toFixed(2)).join(' / '), ' 3x hit, ten:', 9*.2 + 3);
// correlation between two signings under s: s^2
p(' s=0.5 pair correlation', .5*.5);
// 05
function label(n, names, C = 5000) { const q = 1 - .9**(240*names/n); let old = 1 - .9**30, neu = .2; const s = [], f = []; for (let y = 1; y <= 8; y++) { let tot = 0, first = 0; for (let i = 0; i < names; i++) { const b = i ? neu : old; tot += n/names*(1e4*b - C); first += 1e4*b/names; } s.push((tot/1e4).toFixed(1)); f.push(Math.round(first)); old = (old + q)/2; neu = (neu + q)/2; } return { q: pc(q), s: s.join(' '), f: f.join(' '), long: (n*(1e4*q - C)/1e4).toFixed(2) }; }
for (const a of [[8, 1], [40, 1], [40, 5], [20, 1], [24, 1], [15, 1]]) p('05', a, JSON.stringify(label(...a)));
for (const C of [3000, 5000, 6500, 8000]) { let b = [-1e9, 0]; for (let n = 1; n <= 60; n++) { const v = n*(1e4*(1 - .9**(240/n)) - C); if (v > b[0]) b = [v, n]; } p(' best at C', C, b[1]); }
p(' listening days', (106000/60/24).toFixed(1));
// 06: one till, pay first or collect first in the week; money back k weeks later
function till(g, k, own, lend, w = 40) { const o = []; for (let t = 0; t < w; t++) o.push(t < 8 ? 1000*g**t : o[t - 1]/2); let c = own, made = [], brk = 0, cum = 0, deep = 0, lost = 0; for (let t = 0; t < w; t++) { const back = t >= k; if (back) { c += 10*made[t - k]; cum += 10*o[t - k]; } const m = Math.min(o[t], Math.max(0, (c + lend)/4)); if (m < o[t] - 1e-6 && !brk) brk = t + 1; made.push(m); c -= 4*m; cum -= 4*o[t]; deep = Math.max(deep, -cum); lost += o[t] - m; } const T = o.reduce((a, b) => a + b), M = made.reduce((a, b) => a + b); return { brk, deep, lost: pc(lost/T), got: (6*M/1e4).toFixed(1), full: (6*T/1e4).toFixed(1), o: o.slice(0, 9).join(',') }; }
for (const a of [[1, 6, 5e4, 0], [2, 6, 5e4, 0], [2, 6, 5e4, 1.5e6], [2, 6, 5e4, 1.2e6], [2, 6, 5e4, 1.3e6], [2, 2, 5e4, 0], [2, 6, 2e5, 0]]) p('06', a, JSON.stringify(till(...a)));
