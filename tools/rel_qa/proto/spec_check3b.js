// spec_check3b.js — v2 prototypes for W15 and W17, plus W08 (Pew 2011 only), W09 (no calendar anchor), W13 (CGSS 2018 items only).
// node tools/rel_qa/proto/spec_check3b.js
'use strict';
const pc = x => (x * 100).toFixed(1) + '%';

console.log('=== W15 v2 新宗教：沿着关系网长大 ===');
// N_{t+1} = N + N*k*(1-ins)*p*(1-N/P) + cold - a*N ; cold = fixed converts per year (stranger outreach)
function w15(o) { let N = o.N0, viaTie = 0, viaCold = 0; const tr = [N];
  for (let t = 0; t < o.Y; t++) { const tie = N * o.k * (1 - o.ins) * o.p * (1 - N / o.P); viaTie += Math.max(0, tie); viaCold += o.cold; N = Math.max(0, N + tie + o.cold - o.a * N); tr.push(N); }
  return { N, tr, dec: tr[10] / tr[0] - 1, tie: viaTie / (viaTie + viaCold || 1) }; }
const b15 = { N0: 1000, k: 8, ins: 0.3, p: 0.011, cold: 5, a: 0.03, P: 6e7, Y: 260 };
for (const [nm, o] of [['默认', b15], ['只靠陌生人 k=0', { ...b15, k: 0 }], ['陌生人 x10, k=0', { ...b15, k: 0, cold: 50 }], ['封闭 ins=0.8', { ...b15, ins: 0.8 }], ['高流失 a=0.06', { ...b15, a: 0.06 }], ['p 减半', { ...b15, p: 0.0055 }]]) {
  const r = w15(o); console.log(nm.padEnd(18), 'yr50', Math.round(r.tr[50]), 'yr100', Math.round(r.tr[100]), 'yr260', Math.round(r.N), 'first decade', pc(r.dec), 'via ties', pc(r.tie));
}
console.log('net per-tie rate default', (8 * 0.7 * 0.0115 - 0.03).toFixed(4), '; 40%/decade =', pc(Math.pow(1.4, 0.1) - 1), '/yr ; 1000*1.4^26 =', Math.round(1000 * Math.pow(1.4, 26)));

console.log('\n=== W17 v2 神圣价值：加钱 vs 象征让步 ===');
// support iff u >= 0 ; non-absolutist u0~U[-1,0.5] + beta*m ; absolutist u0~U[-1,0.3] - lam*m + gam*s
function supp(lo, hi, shift) { return Math.max(0, Math.min(1, (hi + shift) / (hi - lo))); }
function w17(a, m, s, beta = 0.5, lam = 0.3, gam = 0.6) { const non = supp(-1, 0.5, beta * m), abs = supp(-1, 0.3, -lam * m + gam * s); return { non, abs, tot: (1 - a) * non + a * abs }; }
for (const a of [0.2, 0.5, 0.8]) console.log(`a=${a}:`, [[0, 0], [0.5, 0], [1, 0], [2, 0], [0, 1], [1, 1]].map(([m, s]) => `m${m}s${s} tot ${pc(w17(a, m, s).tot)} non ${pc(w17(a, m, s).non)} abs ${pc(w17(a, m, s).abs)}`).join(' | '));
for (const a of [0.2, 0.5, 0.8]) { let best = { m: 0, v: -1 }; for (let i = 0; i <= 40; i++) { const m = i * 0.05, v = w17(a, m, 0).tot; if (v > best.v + 1e-12) best = { m, v }; } console.log(`a=${a}: best money alone m=${best.m.toFixed(2)} -> ${pc(best.v)}; m=2 -> ${pc(w17(a, 2, 0).tot)}`); }

console.log('\n=== W08 南移（只用 Pew 2011：1910 / 2010） ===');
const R = { 欧洲: [400, 567], 美洲: [162, 807], 撒哈拉以南非洲: [9, 516], 亚太: [28, 285], 中东北非: [13, 13] };
let t10 = 0, t110 = 0; for (const k in R) { t10 += R[k][0]; t110 += R[k][1]; }
for (const k in R) { const [a, b] = R[k]; console.log(k.padEnd(8), '1910', a, pc(a / t10), '2010', b, pc(b / t110), 'growth/yr', pc(Math.pow(b / a, 0.01) - 1)); }
console.log('totals', t10, t110);
// projection: g_eu, g_ssa sliders, years after 2010
for (const [ge, gs] of [[0, 0.02], [-0.002, 0.025], [0.003, 0.01]]) { let y = 0, eu = 567, ss = 516; while (ss <= eu && y < 200) { eu *= 1 + ge; ss *= 1 + gs; y++; } console.log(`proj g_eu=${ge} g_ssa=${gs}: SSA passes Europe after ${y} yr`); }

console.log('\n=== W09 斋月：同一条规则，不同的白天（无日历锚点） ===');
function sunTimes(latDeg, doy, dawnDeg) { const r = Math.PI / 180; const dec = -23.44 * Math.cos(2 * Math.PI * (doy + 10) / 365); const lat = latDeg * r, d = dec * r;
  const H = alt => { const c = (Math.sin(alt * r) - Math.sin(lat) * Math.sin(d)) / (Math.cos(lat) * Math.cos(d)); if (c <= -1) return 180; if (c >= 1) return 0; return Math.acos(c) / r; };
  const hs = H(-0.833), hd = H(-dawnDeg); return { fast: (hs + hd) / 15, noDawn: hd >= 180 }; }
for (const lat of [0, 21.4, 40, 51.5, 60]) { let mn = 99, mx = 0, nd = 0; for (let doy = 0; doy < 365; doy++) { const x = sunTimes(lat, doy, 18); mn = Math.min(mn, x.fast); mx = Math.max(mx, x.fast); if (x.noDawn) nd++; } console.log(`lat ${lat}: fast ${mn.toFixed(1)}–${mx.toFixed(1)} h, days without 18° dawn ${nd}`); }
console.log('drift per year', (365.2422 - 354.367).toFixed(2), 'days; cycle', (365.2422 / (365.2422 - 354.367)).toFixed(1), 'yr');
// 30-day month starting at day d: average fasting at lat 51.5
for (const d0 of [172 - 15, 355 - 15]) { let s = 0; for (let i = 0; i < 30; i++) s += sunTimes(51.5, (d0 + i) % 365, 18).fast; console.log(`lat 51.5 month centred on doy ${d0 + 15}: avg fast ${(s / 30).toFixed(1)} h`); }

console.log('\n=== W13 数信徒：只用 CGSS 2018 的四个题目 ===');
// marginals (CGSS 2018 via Pew 2023): identify 10%, visited graves 75%, temple for luck 24%, care auspicious days 62%
// one-factor Gaussian latent: z_i = sqrt(rho)*F + sqrt(1-rho)*e_i ; item yes iff z_i > Phi^-1(1-m_i). Monte Carlo with LCG.
function lcg(seed) { let s = seed >>> 0; return () => { s = (1664525 * s + 1013904223) >>> 0; return s / 4294967296; }; }
function gauss(rnd) { const u = Math.max(1e-12, rnd()), v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function invPhi(p) { let lo = -8, hi = 8; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (Phi(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
function Phi(x) { const t = 1 / (1 + 0.2316419 * Math.abs(x)); const d = 0.3989423 * Math.exp(-x * x / 2); const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; }
const M13 = [0.10, 0.75, 0.24, 0.62];
function w13(rho, n = 4000) { const rnd = lcg(13), th = M13.map(m => invPhi(1 - m)); let any3 = 0, two3 = 0, all3 = 0, idOnly = 0, idPlusPrac = 0;
  for (let i = 0; i < n; i++) { const F = gauss(rnd); const y = th.map(t => Math.sqrt(rho) * F + Math.sqrt(1 - rho) * gauss(rnd) > t); const k = (y[1] ? 1 : 0) + (y[2] ? 1 : 0) + (y[3] ? 1 : 0);
    if (y[0]) idOnly++; if (k >= 1) any3++; if (k >= 2) two3++; if (k === 3) all3++; if (y[0] && k >= 1) idPlusPrac++; }
  return { id: idOnly / n, any: any3 / n, two: two3 / n, all: all3 / n, idNoPrac: (idOnly - idPlusPrac) / n }; }
for (const rho of [0, 0.3, 0.6]) { const r = w13(rho); console.log(`rho=${rho}: 自认 ${pc(r.id)} | 三项做过任一 ${pc(r.any)} | 至少两项 ${pc(r.two)} | 三项都做 ${pc(r.all)} | 自认但三项全无 ${pc(r.idNoPrac)}`); }

console.log('\n=== W13 exact (Gauss–Hermite-style grid, no MC) on CGSS 2018 practice items ===');
function w13x(marg, rho, k) { const t = marg.map(m => invPhi(1 - m)), a = Math.sqrt(rho), b = Math.sqrt(Math.max(1e-9, 1 - rho)); let tot = 0, ws = 0;
  for (let i = -400; i <= 400; i++) { const z = i / 80, w = Math.exp(-z * z / 2); const ps = t.map(tj => 1 - Phi((tj - a * z) / b));
    let dp = [1]; for (const p of ps) { const nd = new Array(dp.length + 1).fill(0); dp.forEach((v, j) => { nd[j] += v * (1 - p); nd[j + 1] += v * p; }); dp = nd; }
    let pk = 0; for (let j = k; j < dp.length; j++) pk += dp[j]; tot += w * pk; ws += w; } return tot / ws; }
const P3 = [0.75, 0.24, 0.62];
for (const rho of [0, 0.3, 0.6, 0.9]) console.log(`rho=${rho}: ≥1 of 3 ${pc(w13x(P3, rho, 1))} | ≥2 ${pc(w13x(P3, rho, 2))} | all 3 ${pc(w13x(P3, rho, 3))} | identify 10.0%`);
