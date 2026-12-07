// w08.js — prototype for 08_christianity widget 「人数涨了，份额却塌了」 + prose / self-check numbers.
// Data (Pew 2011, 1910 & 2010, millions, 约数/推算): 欧洲 396→567 (1910 = 2/3 of 600 [~]; 2010 = 26% of 2180),
// 美洲 162→807 (27% of 600; 37% of 2180), 撒哈拉以南非洲 9→516, 亚太 28→285, 中东北非 5 (remainder) →13.
// Interpolation (示意): N_r(t) = N_r(1910)·(N_r(2010)/N_r(1910))^((t−1910)/100).
'use strict';
const R = [['欧洲', 396, 567], ['美洲', 162, 807], ['撒哈拉以南非洲', 9, 516], ['亚太', 28, 285], ['中东北非', 5, 13]];
const pc = x => (x * 100).toFixed(1) + '%';
function at(t, cf) { // cf: others frozen at 1910
  const f = (t - 1910) / 100;
  const v = R.map(([n, a, b], i) => (cf && i > 0) ? a : a * Math.pow(b / a, f));
  const tot = v.reduce((s, x) => s + x, 0);
  return { v, tot, sh: v.map(x => x / tot) };
}
console.log('1910 total', at(1910).tot, '2010 total', at(2010).tot.toFixed(0));
for (const t of [1910, 1930, 1960, 1990, 2010]) {
  const r = at(t); console.log(t, R.map((x, i) => `${x[0]} ${r.v[i].toFixed(0)} (${pc(r.sh[i])})`).join(' | '), 'tot', r.tot.toFixed(0));
}
R.forEach(([n, a, b]) => console.log(n, 'growth/yr', ((Math.pow(b / a, 0.01) - 1) * 100).toFixed(2) + '%', 'x', (b / a).toFixed(2), 'change', pc(b / a - 1)));
const cf = at(2010, true); console.log('counterfactual 2010 (others at 1910): Europe share', pc(cf.sh[0]), 'tot', cf.tot.toFixed(0), 'SSA share', pc(cf.sh[2]));
// first year Europe share < 50%
for (let t = 1910; t <= 2010; t++) { if (at(t).sh[0] < 0.5) { console.log('Europe share first < 50% in', t, pc(at(t).sh[0])); break; } }
// first year Americas count > Europe
for (let t = 1910; t <= 2010; t++) { const r = at(t); if (r.v[1] > r.v[0]) { console.log('Americas > Europe first in', t, r.v[1].toFixed(0), r.v[0].toFixed(0)); break; } }
// SSA vs Europe ever crosses 1910-2010?
console.log('SSA 2010', at(2010).v[2], '< Europe', at(2010).v[0]);
// Self-check 1: Americas 162->807 share
console.log('Q Americas share 1910', pc(162 / 600), '2010', pc(807 / at(2010).tot));
// Self-check 2: region doubles while world total quadruples -> share halves (generic)
console.log('Q generic: share x 2/4 =', 2 / 4);
// Self-check: if Europe had grown at SSA's rate? not used. Europe needed to keep 2/3 share in 2010:
console.log('Europe count needed for 2/3 share in 2010 given others:', (2 * (at(2010).tot - 567)).toFixed(0));
// Stark arithmetic (one sentence only; 15 owns it): 40%/decade -> per year
console.log('40%/decade per year', pc(Math.pow(1.4, 0.1) - 1));
// Pew 2025 prose: Christians 2.3bn 28.8% ; 2010 30.6%
console.log('Pew 2011 shares within Christianity sum', 50 + 37 + 12 + 1);
// self-check arithmetic
console.log('Q1 Americas x', (807 / 162).toFixed(2), 'world x', (2188 / 600).toFixed(2));
console.log('Q2 other four 2010', 2188 - 567, '; Europe needed 2x =', 2 * (2188 - 567), '; ratio', (2 * (2188 - 567) / 567).toFixed(1));
console.log('SSA x', (516 / 9).toFixed(1));
