// w07 — 虚构药 X 的血药浓度 (lesson 07). node tools/med_qa/proto/w07.js
// One-compartment, V = 1, IV bolus every τ h, first-order elimination: C(t) = Σ_{nτ ≤ t} D_n · 2^{−(t − nτ)/t½}; r = 2^{−τ/t½};
// R = 1/(1 − r); peak after dose n = D(1 − rⁿ)/(1 − r); trough after dose n = r·peak_n. Loading: first dose = D·R (then every peak = D·R).
// MEC = 2, MTC = 8 (示意单位). Fictional drug, 示意 parameters only.
'use strict';
const f = (x, d = 2) => Number(x.toFixed(d));
const MEC = 2, MTC = 8;
function pk(D, tau, th, load) {
  const r = Math.pow(2, -tau / th), R = 1 / (1 - r), pSS = D * R, tSS = pSS * r;
  const peak = n => load ? pSS : D * (1 - Math.pow(r, n)) / (1 - r);
  const trough = n => r * peak(n);
  let nIn = 0; if (tSS >= MEC - 1e-9) { for (let n = 1; n < 2000; n++) if (trough(n) >= MEC - 1e-9) { nIn = n; break; } }
  let nTox = 0; for (let n = 1; n < 2000; n++) if (peak(n) > MTC + 1e-9) { nTox = n; break; }
  return { r, R, pSS, tSS, peak1: peak(1), trough1: trough(1), nIn, troughIn: nIn ? trough(nIn) : NaN, nTox, tTox: nTox ? (nTox - 1) * tau : -1, peakTox: nTox ? peak(nTox) : NaN };
}
function conc(D, tau, th, load, t) { let c = 0; for (let n = 0; n * tau <= t + 1e-9; n++) c += (n === 0 && load ? D / (1 - Math.pow(2, -tau / th)) : D) * Math.pow(2, -(t - n * tau) / th); return c; }
const show = (lab, D, tau, th, load) => { const o = pk(D, tau, th, load); console.log(lab.padEnd(22), `R ${f(o.R)}  ss ${f(o.pSS)}/${f(o.tSS)}  first ${f(o.peak1)}/${f(o.trough1)}  trough≥MEC from dose ${o.nIn || '—'} (${o.nIn ? f(o.troughIn) : '—'})  tox ${o.nTox ? 'dose ' + o.nTox + ' at ' + o.tTox + ' h (peak ' + f(o.peakTox) + ')' : 'never'}`); return o; };
show('刚刚好 3/8/8', 3, 8, 8, false);
show('清除变慢 t½16', 3, 8, 16, false);
show('t½24', 3, 8, 24, false);
show('负荷剂量', 3, 8, 8, true);
show('间隔太长 τ12', 3, 12, 8, false);
show('t½4', 3, 8, 4, false);
show('τ4 t½8 (self-check)', 3, 4, 8, false);
show('t½16 + load', 3, 8, 16, true);
show('D6 τ16 t½8', 6, 16, 8, false);
show('t½32 D6 τ4 (max)', 6, 4, 32, false);
show('D1 τ24 t½2 (min)', 1, 24, 2, false);
console.log('peaks t½16:', [1, 2, 3, 4, 5, 6].map(n => f(3 * (1 - Math.pow(2 ** -0.5, n)) / (1 - 2 ** -0.5))).join(' '));
console.log('troughs 刚刚好:', [1, 2, 3, 4, 5].map(n => f(0.5 * 3 * (1 - 0.5 ** n) / 0.5)).join(' '));
console.log('remaining after 1..5 half-lives:', [1, 2, 3, 4, 5].map(n => f(100 * 0.5 ** n, 3) + '%').join(' '));
console.log('fraction of SS after 1..5:', [1, 2, 3, 4, 5].map(n => f(1 - 0.5 ** n, 3)).join(' '));
console.log('self-check: washout t½16 → 4–5 half-lives =', 4 * 16, '–', 5 * 16, 'h; left after 5 =', f(100 / 32, 1) + '%');
console.log('sum check conc at 32h (t½16, just after dose 5):', f(conc(3, 8, 16, false, 32)));
console.log('max conc over 0–96 h for t½16:', f(Math.max(...Array.from({ length: 961 }, (_, i) => conc(3, 8, 16, false, i / 10)))));
// time-to-90% of steady state = log2(10)·t½ ≈ 3.32 t½
console.log('3.32 half-lives: t½8 →', f(Math.log2(10) * 8, 1), 'h; t½16 →', f(Math.log2(10) * 16, 1), 'h');
