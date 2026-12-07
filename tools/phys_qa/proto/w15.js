// w15.js — prototype + prose/self-check arithmetic for 15_light_wave (救生员问题：光走最快的路)
// FACTS_light_solids_noether 课 15: c exact; n(589 nm) water 1.333, window glass 1.52, diamond 2.417, air 1.000293.
// FACTS_heat_em 课 14 μ0 = 1.25663706127e-6; 课 12 ε0 = 8.8541878188e-12 (CODATA 2022).
'use strict';
const f = (x, d = 3) => (Math.abs(x) >= 1e5 || (Math.abs(x) < 1e-3 && x !== 0)) ? x.toExponential(d) : x.toFixed(d);
const C = 299792458, D2R = Math.PI / 180;
const mu0 = 1.25663706127e-6, eps0 = 8.8541878188e-12;
console.log('--- §一 c from μ0 ε0 ---');
console.log('μ0ε0 =', (mu0 * eps0).toExponential(6), ' 1/sqrt =', (1 / Math.sqrt(mu0 * eps0)).toFixed(1), 'm/s  vs c', C, ' diff', f((1 / Math.sqrt(mu0 * eps0) - C), 2), 'm/s rel', f((1 / Math.sqrt(mu0 * eps0) / C - 1), 2));
console.log('--- §二 f = c/λ ---');
for (const lam of [656.279e-9, 486.135e-9, 1, 1000]) console.log('λ', lam, 'f', f(C / lam, 4), 'Hz');
console.log('--- §三 Young fringes Δy = λL/d, λ 656 nm, L 1 m, d 0.5 mm ---');
console.log('Δy', f(656e-9 * 1 / 0.5e-3 * 1000, 3), 'mm ; d 0.25 mm →', f(656e-9 / 0.25e-3 * 1000, 3), 'mm; 486 nm d0.5 →', f(486e-9 / 0.5e-3 * 1000, 3), 'mm');
console.log('--- §四 v = c/n ---');
for (const n of [1.000293, 1.333, 1.52, 2.417, 1.5]) console.log('n', n, 'v', f(C / n / 1e8, 4), 'e8 m/s', ' v/c', f(100 / n, 2) + '%');
console.log('air: c − v =', f(C - C / 1.000293, 0), 'm/s');
// model
function T(n1, n2, h1, h2, D, x) { return (n1 * Math.hypot(x, h1) + n2 * Math.hypot(D - x, h2)) / C; }
function best(n1, n2, h1, h2, D) { let lo = 0, hi = D; for (let i = 0; i < 200; i++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (T(n1, n2, h1, h2, D, a) < T(n1, n2, h1, h2, D, b)) hi = b; else lo = a; } return (lo + hi) / 2; }
function state(n1, n2, D, x) {
  const h1 = 1, h2 = 1, xb = best(n1, n2, h1, h2, D), tb = T(n1, n2, h1, h2, D, xb), t = T(n1, n2, h1, h2, D, x);
  const th1 = Math.atan2(x, h1), th2 = Math.atan2(D - x, h2);
  return { xb, tb_ns: tb * 1e9, t_ns: t * 1e9, extra: 100 * (t / tb - 1), th1: th1 / D2R, th2: th2 / D2R, s1: n1 * Math.sin(th1), s2: n2 * Math.sin(th2), crit: n1 > n2 ? Math.asin(n2 / n1) / D2R : null };
}
function show(lbl, n1, n2, D, x) { const s = state(n1, n2, D, x === 'best' ? best(n1, n2, 1, 1, D) : x === 'straight' ? D / 2 : x);
  console.log(lbl, 'xb', f(s.xb), 'T', f(s.t_ns, 3), 'ns (best', f(s.tb_ns, 3), ') +' + f(s.extra, 2) + '%', 'θ1', f(s.th1, 1), 'θ2', f(s.th2, 1), 'n1sin', f(s.s1, 4), 'n2sin', f(s.s2, 4), 'crit', s.crit === null ? '无' : f(s.crit, 1)); }
console.log('--- presets (D = 1.5, h1 = h2 = 1) ---');
show('p0 空气→水 best  ', 1, 1.333, 1.5, 'best');
show('   空气→水 straight', 1, 1.333, 1.5, 'straight');
show('p1 水→空气 D=6   ', 1.333, 1, 6, 'best');
show('   水→空气 D=1.5  ', 1.333, 1, 1.5, 'best');
show('p2 空气→钻石 best ', 1, 2.417, 1.5, 'best');
show('p3 空气→钻石 str  ', 1, 2.417, 1.5, 'straight');
show('   空气→玻璃 best ', 1, 1.52, 1.5, 'best');
show('   空气→玻璃 str  ', 1, 1.52, 1.5, 'straight');
console.log('--- water→air: θ1 approaches θc as D grows ---');
for (const D of [1.5, 3, 6, 20, 100]) show('   D=' + D, 1.333, 1, D, 'best');
console.log('--- §七 critical angles ---');
for (const n of [1.333, 1.52, 2.417]) console.log('n', n, 'θc', f(Math.asin(1 / n) / D2R, 2));
console.log('--- §七 fibre dB ---');
for (const [dbkm, L] of [[1000, 1], [17, 1], [4, 1], [0.2, 1], [0.2, 15], [0.2, 100], [0.2, 50]]) console.log(dbkm, 'dB/km ×', L, 'km → remaining', f(Math.pow(10, -dbkm * L / 10), 4));
console.log('3 dB =', f(Math.pow(10, -0.3), 4), '; 3/0.2 =', 3 / 0.2, 'km; 20 dB/km threshold →', f(Math.pow(10, -2), 3));
console.log('--- self-check ---');
console.log('Q1 glass n=1.5: v =', f(C / 1.5 / 1e8, 3), 'e8 m/s; diamond n=2.417 →', f(C / 2.417 / 1e8, 3));
console.log('Q2 fish cone: half-angle θc water', f(Math.asin(1 / 1.333) / D2R, 1), 'full cone', f(2 * Math.asin(1 / 1.333) / D2R, 0), '°');
console.log('Q3 snell air→glass 30°: θ2 =', f(Math.asin(Math.sin(30 * D2R) / 1.52) / D2R, 1), '; air→water 30° θ2 =', f(Math.asin(Math.sin(30 * D2R) / 1.333) / D2R, 1));
console.log('Q3b glass→water critical: arcsin(1.333/1.52) =', f(Math.asin(1.333 / 1.52) / D2R, 1));
console.log('§五 plug: air→water θ1 42.4 → sinθ2 =', f(Math.sin(42.4 * D2R) / 1.333, 4), 'θ2', f(Math.asin(Math.sin(42.4 * D2R) / 1.333) / D2R, 1));
console.log('§五 plug: air→water θ1 45 → θ2', f(Math.asin(Math.sin(45 * D2R) / 1.333) / D2R, 1));
console.log('Q1 wavelength in glass 589/1.5 =', f(589 / 1.5, 1), 'nm ; §五 in water 589/1.333 =', f(589 / 1.333, 1), 'nm');
console.log('§二 μ0ε0 (4 sig) =', f(1.2566e-6 * 8.854e-12 * 1e17, 4), 'e-17 ; 1/sqrt =', f(1 / Math.sqrt(1.2566e-6 * 8.854e-12) / 1e8, 4), 'e8');
