// spec_check_b.js — numeric checks of the widget models for lessons 07–12 (《物理的逻辑》).
// run: node tools/phys_qa/proto/spec_check_b.js
'use strict';
const f = (x, d = 3) => (Math.abs(x) >= 1e5 || (Math.abs(x) < 1e-3 && x !== 0)) ? x.toExponential(d) : x.toFixed(d);
const hr = s => console.log('\n=== ' + s);
const g0 = 9.80665;

// ---------- 07 受迫阻尼振子 ----------
hr('07 driven damped oscillator');
function steady(w0, gam, w, F0m) { const A = F0m / Math.sqrt((w0 * w0 - w * w) ** 2 + (gam * w) ** 2); const ph = Math.atan2(gam * w, w0 * w0 - w * w); return { A, ph }; }
const w0 = 2 * Math.PI * 1.0; // 1 Hz
for (const Q of [2, 10, 50]) {
  const gam = w0 / Q, stat = 1 / (w0 * w0);
  const rows = [0.3, 0.9, 1.0, 1.1, 2.0].map(r => { const s = steady(w0, gam, r * w0, 1); return `ω/ω0=${r}: A/Astat=${f(s.A / stat, 2)} lag=${f(s.ph * 180 / Math.PI, 0)}°`; });
  // FWHM of power ≈ γ
  console.log(`Q=${Q}: ` + rows.join(' | '));
}
// transient: integrate from rest at resonance, Q=50: how many cycles to reach 90% of steady amplitude? (envelope ~ 1-exp(-γt/2))
{ const Q = 50, gam = w0 / Q; let x = 0, v = 0, t = 0, dt = 1e-4, maxA = 0; const ss = steady(w0, gam, w0, 1).A; let t90 = null;
  while (t < 40) { const a = Math.cos(w0 * t) - gam * v - w0 * w0 * x; v += a * dt; x += v * dt; t += dt; if (Math.abs(x) > maxA) maxA = Math.abs(x); if (!t90 && maxA > 0.9 * ss) t90 = t; }
  console.log(`Q=50 from rest at resonance: reaches 90% of steady amplitude after ${f(t90, 1)} s ≈ ${f(t90, 0)} cycles (theory 2ln10/γ = ${f(2 * Math.log(10) / gam, 1)} s)`); }
// off-resonance from rest: beats
{ const Q = 200, gam = w0 / Q, w = 1.1 * w0; let x = 0, v = 0, t = 0, dt = 1e-4, maxA = 0; while (t < 20) { const a = Math.cos(w * t) - gam * v - w0 * w0 * x; v += a * dt; x += v * dt; t += dt; maxA = Math.max(maxA, Math.abs(x)); }
  console.log(`ω=1.1ω0, Q=200, from rest: transient max ${f(maxA / steady(w0, gam, w, 1).A, 2)}× steady (beats between ω and ω0)`); }

// ---------- 08 驻波：弦 ----------
hr('08 standing waves on a string');
function string(L, T, mu, n) { const v = Math.sqrt(T / mu); return { v, lam: 2 * L / n, f: n * v / (2 * L) }; }
for (const [T, mu] of [[70, 0.0004], [280, 0.0004], [70, 0.0016]]) { const s1 = string(0.65, T, mu, 1); console.log(`L=0.65 T=${T} μ=${mu}: v=${f(s1.v, 1)} m/s f1=${f(s1.f, 1)} Hz f2=${f(string(0.65, T, mu, 2).f, 1)} f3=${f(string(0.65, T, mu, 3).f, 1)}`); }
// superposition check: y = A sin(kx-ωt) + A sin(kx+ωt) = 2A sin kx cos ωt ; nodes at kx = mπ
{ const k = 2 * Math.PI / 1.3, w = 2 * Math.PI * 322; let maxNode = 0; for (let t = 0; t < 0.01; t += 1e-5) { const x = Math.PI / k; maxNode = Math.max(maxNode, Math.abs(Math.sin(k * x - w * t) + Math.sin(k * x + w * t))); } console.log('max |y| at node over time =', f(maxNode, 6)); }
// beats: f1=440, f2=444 at x=0
console.log('beats 440/444 Hz → beat frequency', 4, 'Hz (|f1−f2|)');
// sound: wavelength of A4 in air (v=343)
console.log('A4 440 Hz λ in air (343 m/s) =', f(343 / 440, 3), 'm');

// ---------- 09 带旋转的球：阻力 + 马格努斯 ----------
hr('09 spinning ball: drag + Magnus (golf-like, 示意)');
function ball(opts) {
  const { m, r, Cd, v0, deg, rpm, rho = 1.2, clFn, dt = 1e-3 } = opts; const A = Math.PI * r * r; const w = rpm * 2 * Math.PI / 60;
  let x = 0, y = 0, th = deg * Math.PI / 180, vx = v0 * Math.cos(th), vy = v0 * Math.sin(th), t = 0, H = 0;
  while (y >= 0 && t < 30) {
    const v = Math.hypot(vx, vy), S = r * w / v, CL = clFn(S);
    const kD = 0.5 * rho * Cd * A / m, kL = 0.5 * rho * CL * A / m;
    // drag opposite v; lift perpendicular (rotate v by +90° for backspin: (-vy, vx))
    const ax = -kD * v * vx + kL * v * (-vy), ay = -g0 - kD * v * vy + kL * v * vx;
    vx += ax * dt; vy += ay * dt; x += vx * dt; y += vy * dt; t += dt; H = Math.max(H, y);
  }
  return { R: x, T: t, H };
}
const CL = S => 0.5 * (1 - Math.exp(-3 * S)); // saturating fit, slope 1.5 at S→0 (示意)
const golf = { m: 0.0459, r: 0.02135, Cd: 0.25, clFn: CL };
const vac = (v, d) => v * v * Math.sin(2 * d * Math.PI / 180) / g0;
for (const [v0, deg, rpm] of [[75, 11, 0], [75, 11, 1500], [75, 11, 2700], [75, 11, 4000], [75, 11, 6000], [75, 20, 2700], [75, 30, 2700], [75, 45, 0], [75, 45, 2700], [75, 11, -2000]]) {
  const r = ball({ ...golf, v0, deg, rpm }); console.log(`golf v0=${v0} θ=${deg} spin=${rpm}rpm: R=${f(r.R, 1)} m H=${f(r.H, 1)} T=${f(r.T, 2)} (vacuum ${f(vac(v0, deg), 1)})`);
}
{ let best = 0, bd = 0; for (let d = 4; d <= 40; d += 0.5) { const r = ball({ ...golf, v0: 75, deg: d, rpm: 2700 }); if (r.R > best) { best = r.R; bd = d; } } console.log('best launch with 2700 rpm ≈', bd, '° →', f(best, 1), 'm'); }
{ let best = 0, bd = 0; for (let d = 4; d <= 50; d += 0.5) { const r = ball({ ...golf, v0: 75, deg: d, rpm: 0 }); if (r.R > best) { best = r.R; bd = d; } } console.log('best launch no spin ≈', bd, '° →', f(best, 1), 'm'); }
// the S at launch
console.log('S at launch (2700 rpm, 75 m/s) =', f(0.02135 * 2700 * 2 * Math.PI / 60 / 75, 3), ' CL=', f(CL(0.02135 * 2700 * 2 * Math.PI / 60 / 75), 3));
// Bernoulli / hydrostatics sanity
console.log('hydrostatic: 10 m water →', f(1000 * g0 * 10, 0), 'Pa ;', f(101325 / (1000 * g0), 2), 'm of water per atm');

// ---------- 10 麦克斯韦–玻尔兹曼 ----------
hr('10 Maxwell–Boltzmann');
const kB = 1.380649e-23, u = 1.66053906660e-27;
function mb(Mu, T) { const m = Mu * u; const vp = Math.sqrt(2 * kB * T / m); return { vp, vmean: Math.sqrt(8 * kB * T / (Math.PI * m)), vrms: Math.sqrt(3 * kB * T / m) }; }
function erfc(x) { // Numerical Recipes erfcc
  const z = Math.abs(x), t = 1 / (1 + 0.5 * z); const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? r : 2 - r; }
function tail(Mu, T, vstar) { const x = vstar / mb(Mu, T).vp; return erfc(x) + 2 * x / Math.sqrt(Math.PI) * Math.exp(-x * x); }
for (const [name, M] of [['H2', 2.016], ['He', 4.0026], ['H2O', 18.015], ['N2', 28.014], ['CO2', 44.01]]) { const s = mb(M, 300); console.log(`${name} 300K: vp=${f(s.vp, 0)} mean=${f(s.vmean, 0)} rms=${f(s.vrms, 0)} m/s`); }
for (const vs of [1000, 1500, 2000]) { const a = tail(28.014, 300, vs), b = tail(28.014, 330, vs), c = tail(28.014, 600, vs); console.log(`N2 fraction above ${vs} m/s: 300K ${f(a, 3)} | 330K ${f(b, 3)} (×${f(b / a, 2)}) | 600K ${f(c, 3)} (×${f(c / a, 1)})`); }
// numerical normalisation check of tail formula
{ const M = 28.014, T = 300, m = M * u, a = m / (2 * kB * T); let s = 0, s2 = 0; const dv = 0.5; for (let v = 0; v < 5000; v += dv) { const p = 4 * Math.PI * (a / Math.PI) ** 1.5 * v * v * Math.exp(-a * v * v) * dv; s += p; if (v >= 1000) s2 += p; } console.log('∫f dv =', f(s, 5), ' tail(1000) numeric', f(s2, 5), ' formula', f(tail(M, T, 1000), 5)); }
// energy-threshold version: fraction with KE > E* ; E* = 10 kT(300K)
{ const M = 28.014, m = M * u; const Es = 10 * kB * 300; const vs = Math.sqrt(2 * Es / m); for (const T of [300, 310, 330, 360]) console.log(`KE>10kT(300K) i.e. v>${f(vs, 0)}: T=${T} fraction ${f(tail(M, T, vs), 3)} ×${f(tail(M, T, vs) / tail(M, 300, vs), 2)}`); }

// ---------- 11 两块爱因斯坦固体交换能量量子 ----------
hr('11 Einstein solids');
function lnC(n, k) { return lgam(n + 1) - lgam(k + 1) - lgam(n - k + 1); }
function lgam(x) { // Lanczos
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, tmp = x + 5.5; tmp -= (x + 0.5) * Math.log(tmp); let ser = 1.000000000190015; for (let j = 0; j < 6; j++) ser += c[j] / ++y; return -tmp + Math.log(2.5066282746310005 * ser / x); }
function lnOmega(N, q) { return lnC(q + N - 1, q); }
function split(NA, NB, q) { const ln = []; let mx = -Infinity; for (let qa = 0; qa <= q; qa++) { const v = lnOmega(NA, qa) + lnOmega(NB, q - qa); ln.push(v); mx = Math.max(mx, v); } const p = ln.map(v => Math.exp(v - mx)); const Z = p.reduce((a, b) => a + b, 0); return p.map(x => x / Z); }
for (const [NA, NB, q] of [[3, 3, 6], [10, 10, 20], [50, 50, 100], [300, 300, 600], [3000, 3000, 6000], [100, 300, 400]]) {
  const p = split(NA, NB, q); let mode = 0; p.forEach((x, i) => { if (x > p[mode]) mode = i; });
  let mean = 0; p.forEach((x, i) => mean += x * i); let v = 0; p.forEach((x, i) => v += x * (i - mean) ** 2);
  // probability A holds ≥ 3/4 of the energy (heat "flowed back" to a hot A)
  let back = 0; p.forEach((x, i) => { if (i >= 0.75 * q) back += x; });
  const pAll = p[q];
  console.log(`NA=${NA} NB=${NB} q=${q}: mode qA=${mode} mean=${f(mean, 1)} sd=${f(Math.sqrt(v), 2)} (sd/mean=${f(Math.sqrt(v) / mean, 3)}) P(qA≥¾q)=${f(back, 4)} P(all in A)=${f(pAll, 4)}`);
}
// Monte Carlo with LCG: random quantum hops; start all in A
function lcg(seed) { let s = seed >>> 0; return () => { s = (Math.imul(1664525, s) + 1013904223) >>> 0; return s / 4294967296; }; }
function mc(NA, NB, q, steps, seed) { const N = NA + NB, e = new Array(N).fill(0); for (let i = 0; i < q; i++) e[i % NA]++; const R = lcg(seed); let qa = q, back = 0, after = 0; const tr = [];
  for (let s = 0; s < steps; s++) { const from = Math.floor(R() * N); if (e[from] === 0) { tr.push(qa); continue; } const to = Math.floor(R() * N); e[from]--; e[to]++; if (from < NA && to >= NA) qa--; else if (from >= NA && to < NA) qa++; tr.push(qa); if (s > steps / 2) { after++; if (qa >= 0.75 * q) back++; } }
  return { final: qa, backFrac: back / after, tr }; }
for (const [NA, NB, q] of [[3, 3, 6], [10, 10, 20], [100, 100, 200], [1000, 1000, 2000]]) { const r = mc(NA, NB, q, 200 * (NA + NB) + 2000, 12345); console.log(`MC NA=${NA} q=${q}: final qA=${r.final}, second-half fraction with qA≥¾q = ${f(r.backFrac, 4)}`); }
// temperature as dS/dq: equal at the mode when NA=NB → heat flows until slopes match
{ const NA = 300, NB = 300, q = 600; const dS = (N, qq) => lnOmega(N, qq + 1) - lnOmega(N, qq); console.log('at qA=450: dS_A/dq=', f(dS(NA, 450)), ' dS_B/dq=', f(dS(NB, 150)), ' → energy flows A→B (B has larger dS/dq = colder)'); }

// ---------- 12 单电荷 vs 偶极子 场强随距离 ----------
hr('12 monopole vs dipole falloff');
const ke = 8.9875517923e9, e = 1.602176634e-19, G = 6.67430e-11, mp = 1.67262192369e-27;
console.log('Coulomb/gravity for two protons =', f(ke * e * e / (G * mp * mp), 3));
console.log('Coulomb/gravity for two electrons =', f(ke * e * e / (G * (9.1093837015e-31) ** 2), 3));
function Eaxis(q1, q2, d, r) { return ke * (q1 / (r + d / 2) ** 2 + q2 / (r - d / 2) ** 2); } // point on +x axis at distance r from centre; q1 at -d/2, q2 at +d/2
for (const r of [0.02, 0.05, 0.1, 0.2, 0.5, 1]) { const mono = Eaxis(1e-9, 0, 0.01, r), dip = Eaxis(-1e-9, 1e-9, 0.01, r); console.log(`r=${r} m: mono ${f(mono)} V/m, dipole ${f(dip)} V/m, ratio ${f(dip / mono, 4)}`); }
// slope check between r=0.5 and 1
{ const s = Math.log(Math.abs(Eaxis(-1, 1, 0.01, 1) / Eaxis(-1, 1, 0.01, 0.5))) / Math.log(2); console.log('dipole log-slope far =', f(s, 3)); }
// imbalance: q2 = +1, q1 = -0.99 → far field is monopole of 0.01
for (const r of [0.05, 0.5, 5]) { const a = Eaxis(-0.99e-9, 1e-9, 0.01, r), b = Eaxis(0, 1e-9, 0.01, r); console.log(`99% cancelled, r=${r}: ratio to bare charge ${f(a / b, 4)}`); }
