// w02.js — prototype for lesson 02 widget 「证言机」 + self-check numbers. Run: node tools/med_qa/proto/w02.js
// Model (BIBLE §5 02; identical draw order to spec_check1.js testimonial()):
// person i: A ~ U[0.8,1.2], T ~ U[1.5,3.5]; symptom S(t) = A·(t/T)·e^{1−t/T} + σ·z_t (self-limiting) or 0.6 + σ·z_t (chronic), σ = .15
// start on day d (or on the worst of days 1..d), judged w = 3 days later: felt better ⇔ S(start+w) − b − e < S(start) − 0.05
// a parallel "used nothing" person with an independent noise path (b = e = 0).
'use strict';
function lcg(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function gauss(r) { let u = 0, v = 0; while (u === 0) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function sim({ N = 1000, seed = 7, d = 3, w = 3, sigma = 0.15, b = 0, e = 0, worst = false, chronic = false, margin = 0.05 }) {
  const r = lcg(seed); let better = 0, betterCtl = 0;
  for (let i = 0; i < N; i++) {
    const A = 0.8 + 0.4 * r(), T = 1.5 + 2 * r();
    const n1 = [], n2 = []; for (let t = 0; t <= 30; t++) n1.push(gauss(r)); for (let t = 0; t <= 30; t++) n2.push(gauss(r));
    const base = t => chronic ? 0.6 : A * (t / T) * Math.exp(1 - t / T);
    const S = (t, nz) => base(t) + sigma * nz[t];
    const pick = nz => { let st = d; if (worst) { let m = -1e9; for (let t = 1; t <= d; t++) if (S(t, nz) > m) { m = S(t, nz); st = t; } } return st; };
    const s1 = pick(n1); if (S(s1 + w, n1) - b - e < S(s1, n1) - margin) better++;
    const s2 = pick(n2); if (S(s2 + w, n2) < S(s2, n2) - margin) betterCtl++;
  }
  return { took: +(100 * better / N).toFixed(1), ctl: +(100 * betterCtl / N).toFixed(1), diff: +(100 * (better - betterCtl) / N).toFixed(1) };
}
const P = [
  ['p0 自限，第 3 天开始', {}],
  ['p1 一病就用（第 1 天）', { d: 1 }],
  ['p2 慢性，7 天里最难受那天', { chronic: true, worst: true, d: 7 }],
  ['p3 真有一点用 e .15', { e: 0.15 }],
  ['b .1 (expectation)', { b: 0.1 }],
  ['chronic, day 3, not worst', { chronic: true }],
  ['chronic, day 7, not worst', { chronic: true, d: 7 }],
  ['chronic worst-of-7, e .15', { chronic: true, worst: true, d: 7, e: 0.15 }],
  ['self-lim day 5', { d: 5 }],
  ['self-lim day 2', { d: 2 }],
  ['self-lim day 3 e .3', { e: 0.3 }],
  ['day 1, e .15', { d: 1, e: 0.15 }],
  ['day 1, e .3', { d: 1, e: 0.3 }],
];
for (const [lab, o] of P) console.log(lab.padEnd(30), JSON.stringify(sim(o)));
// seed spread for the default and for e .15
for (const o of [{}, { e: 0.15 }, { chronic: true, worst: true, d: 7 }]) { const xs = []; for (let s = 1; s <= 10; s++) xs.push(sim(Object.assign({ seed: s }, o)).diff); console.log('diff over seeds 1–10', JSON.stringify(o), xs.join(' ')); }
// shape facts for prose: peak of base curve at t = T (value A); at day 3 + 3 = 6, base fraction of peak for T = 1.5, 2.5, 3.5
for (const T of [1.5, 2.5, 3.5]) { const fr = t => (t / T) * Math.exp(1 - t / T); console.log(`T ${T}: base at day 1 ${fr(1).toFixed(2)}, day 3 ${fr(3).toFixed(2)}, day 4 ${fr(4).toFixed(2)}, day 6 ${fr(6).toFixed(2)} (×A)`); }
// SMD intuition: −0.28 SD shift; share of a normal distribution moved past the other mean
console.log('SMD 0.28: P(Z<0.28) =', (0.5 * (1 + erf(0.28 / Math.SQRT2))).toFixed(3));
function erf(x) { const t = 1 / (1 + 0.3275911 * Math.abs(x)); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; }
// seed button walks 7 → 8 → 9 …: spread of the difference over seeds 7–30 (prose: 「换一批运气」)
for (const o of [{}, { e: 0.15 }]) { const xs = []; for (let s = 7; s <= 30; s++) xs.push(sim(Object.assign({ seed: s }, o)).diff); console.log('seeds 7–30', JSON.stringify(o), 'min', Math.min(...xs), 'max', Math.max(...xs)); }
