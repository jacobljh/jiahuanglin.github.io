// w17.js — prototype of the lesson-17 widget (SIR, herd immunity, overshoot) + self-check arithmetic.
// SIR (Kermack–McKendrick type): N = 1e6, I0 = 10, infectious period 7 days (示意), β = R0/7, γ = 1/7, Euler dt = 0.05 d.
// Prior immunity v moves (N − I0)·v into R at t = 0. Final size (share of whole pop. newly infected): z = (1−v)(1 − e^{−R0 z}).
'use strict';
function sir(R0, v, D = 7, N = 1e6, I0 = 10) {
  const g = 1 / D, b = R0 * g, dt = 0.05;
  let S = (N - I0) * (1 - v), I = I0, R = (N - I0) * v, peak = I, tPeak = 0, t = 0, Sp = S;
  while (I > 0.5 && t < 3000) {
    const inf = b * S * I / N * dt, rec = g * I * dt;
    S -= inf; I += inf - rec; R += rec; t += dt;
    if (I > peak) { peak = I; tPeak = t; Sp = S; }
  }
  const attack = ((N - I0) * (1 - v) - S + I0) / N;
  return { peak: peak / N, tPeak, attack, Reff: R0 * (1 - v), immuneAtPeak: 1 - Sp / N, end: t };
}
function finalSize(R0, v) {
  if (R0 * (1 - v) <= 1) return 0;
  let lo = 1e-9, hi = 1 - v;
  for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; const f = m - (1 - v) * (1 - Math.exp(-R0 * m)); if (f < 0) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
const P = (x, d = 1) => (x * 100).toFixed(d) + '%';
for (const [lab, R0, v] of [['流感式 R0=1.3', 1.3, 0], ['R0=2', 2, 0], ['R0=2 v=40%', 2, 0.4], ['R0=2 v=50%', 2, 0.5], ['R0=2 v=60%', 2, 0.6], ['R0=15', 15, 0], ['R0=15 v=90%', 15, 0.9], ['R0=15 v=95%', 15, 0.95], ['R0=15 v=84%', 15, 0.84], ['R0=3', 3, 0], ['R0=4', 4, 0], ['R0=4 v=60%', 4, 0.6]]) {
  const x = sir(R0, v), fs = finalSize(R0, v), thr = 1 - 1 / R0;
  console.log(`${lab}: thr ${P(thr)} Reff ${x.Reff.toFixed(2)} peak ${P(x.peak, 2)} day ${Math.round(x.tPeak)} attack(sim) ${P(x.attack)} final-size ${P(fs)} | immune at peak ${P(x.immuneAtPeak)} | overshoot (v+z−thr) ${P(v + fs - thr)} end day ${Math.round(x.end)}`);
}
// thresholds for FACTS R0 values (page arithmetic)
for (const R0 of [12, 18, 1.3, 2.9]) console.log(`R0=${R0}: 1−1/R0 = ${P(1 - 1 / R0)}`);
// Self-check: antibiotic as a huge s (lesson 09 sweep formula)
const sweep = (s, p0, p1) => Math.log((p1 / (1 - p1)) / (p0 / (1 - p0))) / Math.log(1 + s);
const gq = sweep(1, 1e-6, 0.99); console.log(`s=100% (resistant doubles relative each gen), 1e-6 → 99%: ${gq.toFixed(1)} gens; at 20 min/gen = ${(Math.ceil(gq) * 20 / 60).toFixed(1)} h`);
const gq2 = sweep(0.5, 1e-6, 0.99); console.log(`s=50%, 1e-6 → 99%: ${gq2.toFixed(1)} gens; at 20 min/gen = ${(Math.ceil(gq2) * 20 / 60).toFixed(1)} h`);
