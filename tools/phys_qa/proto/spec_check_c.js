// spec_check_c.js — numeric checks of the widget models for lessons 13–18 (《物理的逻辑》), plus a re-check of 09 with spin-dependent drag.
// run: node tools/phys_qa/proto/spec_check_c.js
'use strict';
const f = (x, d = 3) => (Math.abs(x) >= 1e5 || (Math.abs(x) < 1e-3 && x !== 0)) ? x.toExponential(d) : x.toFixed(d);
const hr = s => console.log('\n=== ' + s);
const g0 = 9.80665;

// ---------- 09 re-check: Cd rises with spin ----------
hr('09b golf with spin-dependent drag Cd = 0.22 + 0.6·S (示意)');
function ball(v0, deg, rpm, cdFn, clFn, dt = 1e-3) {
  const m = 0.0459, r = 0.02135, A = Math.PI * r * r, rho = 1.2, w = rpm * 2 * Math.PI / 60;
  let x = 0, y = 0, th = deg * Math.PI / 180, vx = v0 * Math.cos(th), vy = v0 * Math.sin(th), t = 0, H = 0;
  while (y >= 0 && t < 30) { const v = Math.hypot(vx, vy), S = r * Math.abs(w) / v, sg = w >= 0 ? 1 : -1; const kD = 0.5 * rho * cdFn(S) * A / m, kL = sg * 0.5 * rho * clFn(S) * A / m;
    const ax = -kD * v * vx - kL * v * vy, ay = -g0 - kD * v * vy + kL * v * vx; vx += ax * dt; vy += ay * dt; x += vx * dt; y += vy * dt; t += dt; H = Math.max(H, y); }
  return { R: x, H, T: t };
}
const CL = S => 0.5 * (1 - Math.exp(-3 * S));
const CD = S => 0.22 + 0.6 * S;
const vac = (v, d) => v * v * Math.sin(2 * d * Math.PI / 180) / g0;
for (const rpm of [0, 1500, 2700, 4000, 6000, 9000]) { const r = ball(75, 11, rpm, CD, CL); console.log(`75 m/s 11° ${rpm} rpm: R=${f(r.R, 1)} H=${f(r.H, 1)} T=${f(r.T, 2)} (vac ${f(vac(75, 11), 1)})`); }
{ let best = 0, br = 0; for (let rpm = 0; rpm <= 10000; rpm += 250) { const r = ball(75, 11, rpm, CD, CL); if (r.R > best) { best = r.R; br = rpm; } } console.log('best spin at 11° ≈', br, 'rpm →', f(best, 1)); }
{ let best = 0, bd = 0; for (let d = 4; d <= 45; d += 0.5) { const r = ball(75, d, 2700, CD, CL); if (r.R > best) { best = r.R; bd = d; } } console.log('best angle at 2700 rpm ≈', bd, '° →', f(best, 1)); }
{ let best = 0, bd = 0; for (let d = 4; d <= 50; d += 0.5) { const r = ball(75, d, 0, CD, CL); if (r.R > best) { best = r.R; bd = d; } } console.log('best angle at 0 rpm ≈', bd, '° →', f(best, 1)); }
for (const rpm of [-1500, -3000]) { const r = ball(75, 11, rpm, CD, CL); console.log(`topspin ${rpm}: R=${f(r.R, 1)}`); }

// ---------- 13 RC 充电：一半能量必然变热；分 N 级充电损耗 = ½CV²/N ----------
hr('13 RC charging');
function rc(R, C, V, N, dt) { // N equal voltage steps, each held until fully charged (5τ+)
  const tau = R * C; let q = 0, Eb = 0, heat = 0, t = 0; dt = dt || tau / 2000;
  for (let k = 1; k <= N; k++) { const Vs = V * k / N; const tEnd = t + 12 * tau; while (t < tEnd) { const i = (Vs - q / C) / R; Eb += Vs * i * dt; heat += i * i * R * dt; q += i * dt; t += dt; } }
  return { tau, Eb, stored: q * q / (2 * C), heat, eff: (q * q / (2 * C)) / Eb };
}
for (const [R, C, V, N] of [[1000, 1e-3, 10, 1], [10, 1e-3, 10, 1], [1e5, 1e-3, 10, 1], [1000, 1e-3, 10, 2], [1000, 1e-3, 10, 10]]) { const r = rc(R, C, V, N); console.log(`R=${R} C=${C} V=${V} N=${N}: τ=${f(r.tau)} s battery ${f(r.Eb, 4)} J stored ${f(r.stored, 4)} heat ${f(r.heat, 4)} eff ${f(100 * r.eff, 1)}% (theory heat ½CV²/N = ${f(0.5 * C * V * V / N, 4)})`); }
console.log('V_C after 1τ =', f(1 - Math.exp(-1), 3), 'V ; after 5τ =', f(1 - Math.exp(-5), 4));

// ---------- 14 转动线圈发电机 ----------
hr('14 rotating-coil generator');
function gen(Nturn, B, A, frev, Rload, Rcoil) { const w = 2 * Math.PI * frev, peak = Nturn * B * A * w; const Rt = Rload + Rcoil; const Pavg = isFinite(Rt) ? peak * peak / (2 * Rt) : 0; const torqueAvg = Pavg / w; return { peak, Pavg, torqueAvg, PloadAvg: isFinite(Rt) ? Pavg * Rload / Rt : 0 }; }
for (const [frev, Rl] of [[10, 10], [20, 10], [10, Infinity], [10, 1], [10, 100]]) { const r = gen(100, 0.2, 0.01, frev, Rl, 1); console.log(`f=${frev} rev/s R_load=${Rl}: peak EMF ${f(r.peak, 2)} V, avg power ${f(r.Pavg, 2)} W, avg torque ${f(r.torqueAvg, 4)} N·m, load power ${f(r.PloadAvg, 2)} W`); }
// phase: flux Φ = NBA cos ωt, EMF = NBAω sin ωt → EMF peak when Φ = 0
{ const w = 2 * Math.PI * 10; let tPeak = 0, best = 0; for (let t = 0; t < 0.1; t += 1e-6) { const e = Math.sin(w * t); if (e > best) { best = e; tPeak = t; } } console.log('EMF peak at ωt =', f(w * tPeak * 180 / Math.PI, 1), '°, flux there cos =', f(Math.cos(w * tPeak), 4)); }
// energy check: mechanical work = electrical heat over a full turn
{ const N = 100, B = 0.2, A = 0.01, w = 2 * Math.PI * 10, R = 11; let Wm = 0, We = 0, dt = 1e-6; for (let t = 0; t < 0.1; t += dt) { const e = N * B * A * w * Math.sin(w * t), i = e / R; We += e * i * dt; const tau = N * B * A * i * Math.sin(w * t); Wm += tau * w * dt; } console.log('one 0.1 s window: mech work', f(Wm, 4), 'J, electrical', f(We, 4), 'J'); }

// ---------- 15 折射：最短时间 → 斯涅尔；全反射临界角 ----------
hr('15 least time & Snell');
function lifeguard(n1, n2, h1, h2, D) { const c = 1; const T = x => n1 * Math.hypot(x, h1) + n2 * Math.hypot(D - x, h2); let lo = 0, hi = D; for (let i = 0; i < 200; i++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (T(a) < T(b)) hi = b; else lo = a; } const x = (lo + hi) / 2; const s1 = x / Math.hypot(x, h1), s2 = (D - x) / Math.hypot(D - x, h2); return { x, T: T(x), Tstraight: T(D * h1 / (h1 + h2)), s1n1: n1 * s1, s2n2: n2 * s2, th1: Math.asin(s1) * 180 / Math.PI, th2: Math.asin(s2) * 180 / Math.PI }; }
for (const [lbl, n1, n2] of [['air→water', 1.000, 1.333], ['water→air', 1.333, 1.000], ['air→diamond', 1.0, 2.42], ['air→glass', 1.0, 1.5]]) { const r = lifeguard(n1, n2, 1, 1, 1.5); console.log(`${lbl}: best x=${f(r.x)} θ1=${f(r.th1, 1)}° θ2=${f(r.th2, 1)}° n1 sinθ1=${f(r.s1n1, 4)} n2 sinθ2=${f(r.s2n2, 4)} ; T_best=${f(r.T, 4)} vs straight-line ${f(r.Tstraight, 4)} (+${f(100 * (r.Tstraight / r.T - 1), 2)}%)`); }
for (const n of [1.333, 1.5, 2.42]) console.log(`critical angle n=${n}→air: ${f(Math.asin(1 / n) * 180 / Math.PI, 1)}°`);

// ---------- 16 光电效应 ----------
hr('16 photoelectric');
const hc_eVnm = 6.62607015e-34 * 299792458 / 1.602176634e-19 * 1e9; console.log('hc =', f(hc_eVnm, 2), 'eV·nm');
const metals = { 铯: 2.1, 钠: 2.3, 锌: 4.3, 铜: 4.7 };
for (const lam of [700, 650, 590, 540, 450, 400, 300, 250, 200]) { const E = hc_eVnm / lam; const row = Object.entries(metals).map(([k, phi]) => `${k}:${E > phi ? f(E - phi, 2) : '—'}`).join(' '); console.log(`λ=${lam} nm E=${f(E, 2)} eV  KEmax ${row}`); }
for (const [k, phi] of Object.entries(metals)) console.log(`threshold ${k}: ${f(hc_eVnm / phi, 0)} nm`);
// photons per second from 1 mW at 650 nm and 250 nm; current with QE 1e-3
for (const lam of [650, 250]) { const Eph = 6.62607015e-34 * 299792458 / (lam * 1e-9); const n = 1e-3 / Eph; console.log(`1 mW @ ${lam} nm: ${f(n, 3)} photons/s ; with QE 0.1% on zinc → current ${hc_eVnm / lam > 4.3 ? f(n * 1e-3 * 1.602176634e-19 * 1e9, 3) + ' nA' : '0'}`); }

// ---------- 17 半导体：本征载流子、掺杂、电导率 ----------
hr('17 semiconductors');
const kBeV = 8.617333262e-5;
const mats = { Si: { Eg: 1.12, Nc: 2.8e19, Nv: 1.04e19, mun: 1400, mup: 450 }, Ge: { Eg: 0.66, Nc: 1.04e19, Nv: 6.0e18, mun: 3900, mup: 1900 }, GaAs: { Eg: 1.42, Nc: 4.7e17, Nv: 9.0e18, mun: 8500, mup: 400 }, 金刚石: { Eg: 5.5, Nc: 1e19, Nv: 1e19, mun: 2000, mup: 1500 } };
function ni(m, T) { return Math.sqrt(m.Nc * m.Nv) * Math.pow(T / 300, 1.5) * Math.exp(-m.Eg / (2 * kBeV * T)); }
function sigma(m, T, Nd) { const n_i = ni(m, T); const n = Nd / 2 + Math.sqrt(Nd * Nd / 4 + n_i * n_i), p = n_i * n_i / n; return 1.602176634e-19 * (n * m.mun + p * m.mup); } // S/cm
for (const [k, m] of Object.entries(mats)) console.log(`${k}: n_i(300K)=${f(ni(m, 300))} cm^-3, σ_i=${f(sigma(m, 300, 0))} S/cm, ρ_i=${f(1 / sigma(m, 300, 0))} Ω·cm`);
const Si = mats.Si; for (const T of [250, 300, 350, 400, 500]) console.log(`Si T=${T}: n_i=${f(ni(Si, T))} σ_i=${f(sigma(Si, T, 0))} (×${f(sigma(Si, T, 0) / sigma(Si, 300, 0), 1)} vs 300K)`);
for (const Nd of [0, 5e13, 5e14, 5e15, 5e16, 5e17]) { const s = sigma(Si, 300, Nd); console.log(`Si Nd=${f(Nd, 1)} (1 per ${Nd ? f(5e22 / Nd, 0) : '∞'} atoms): σ=${f(s)} S/cm ×${f(s / sigma(Si, 300, 0))} ; copper σ≈5.96e5 S/cm → copper/Si ${f(5.96e5 / s)}`); }
// doped Si vs temperature: freeze-out ignored; does σ stay ~flat until intrinsic takes over?
for (const T of [300, 400, 500, 600]) console.log(`Si Nd=1e15 T=${T}: σ=${f(sigma(Si, T, 1e15))}`);

// ---------- 18 诺特：二维粒子，三个破缺旋钮 ----------
hr('18 Noether toy: U = ½k(1+ε sin Ωt)(x² + (1+α)y²) ; k=0 → free');
function noether(k, alpha, eps, T = 40, dt = 1e-3) {
  const Om = 1.7; let x = 1, y = 0, vx = 0.3, vy = 0.8, t = 0;
  const acc = (x, y, t) => { const kk = k * (1 + eps * Math.sin(Om * t)); return [-kk * x, -kk * (1 + alpha) * y]; };
  const E = (x, y, vx, vy, t) => 0.5 * (vx * vx + vy * vy) + 0.5 * k * (1 + eps * Math.sin(Om * t)) * (x * x + (1 + alpha) * y * y);
  const L = (x, y, vx, vy) => x * vy - y * vx;
  const P = (vx, vy) => Math.hypot(vx, vy); // |p| for unit mass; components also tracked
  const E0 = E(x, y, vx, vy, 0), L0 = L(x, y, vx, vy), px0 = vx, py0 = vy;
  let dE = 0, dL = 0, dP = 0; let a = acc(x, y, t);
  while (t < T) { vx += 0.5 * dt * a[0]; vy += 0.5 * dt * a[1]; x += dt * vx; y += dt * vy; t += dt; a = acc(x, y, t); vx += 0.5 * dt * a[0]; vy += 0.5 * dt * a[1];
    dE = Math.max(dE, Math.abs(E(x, y, vx, vy, t) - E0) / Math.abs(E0)); dL = Math.max(dL, Math.abs(L(x, y, vx, vy) - L0) / Math.abs(L0)); dP = Math.max(dP, Math.hypot(vx - px0, vy - py0) / Math.hypot(px0, py0)); }
  return { dE, dL, dP };
}
for (const [lbl, k, al, ep] of [['free (k=0)', 0, 0, 0], ['central k=1', 1, 0, 0], ['anisotropic α=0.5', 1, 0.5, 0], ['time-varying ε=0.3', 1, 0, 0.3], ['both', 1, 0.5, 0.3], ['tiny α=0.02', 1, 0.02, 0]]) {
  const r = noether(k, al, ep); console.log(`${lbl}: max drift  p ${f(100 * r.dP, 3)}%  L ${f(100 * r.dL, 3)}%  E ${f(100 * r.dE, 3)}%`);
}
// note: for free particle, L about origin is conserved too (straight line) — check
