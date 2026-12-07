// w17.js — prototype + prose/self-check arithmetic for 17_semiconductors (硅的载流子：温度与掺杂)
// FACTS_light_solids_noether 课 17 (Ioffe, 300 K): Eg Si 1.12, Ge 0.66, GaAs 1.42, diamond ~5.5 eV; n_i Si 1e10, Ge 2.0e13, GaAs 2.1e6, diamond ~1e-27 cm⁻³;
// Si atoms 5e22 cm⁻³; μn ≤ 1400, μp ≤ 450 cm²/(V·s); Nc 3.2e19, Nv 1.8e19. FACTS_heat_em 课 10 k = 8.617333e-5 eV/K; 课 13 ρ_Cu 1.68e-8 Ω·m.
'use strict';
const f = (x, d = 3) => (Math.abs(x) >= 1e5 || (Math.abs(x) < 1e-3 && x !== 0)) ? x.toExponential(d) : x.toFixed(d);
const k = 8.617333e-5, e = 1.602176634e-19, HC = 1239.84;
const MAT = { Si: [1e10, 1.12], Ge: [2.0e13, 0.66], GaAs: [2.1e6, 1.42], Dia: [1e-27, 5.5] };
const MUN = 1400, MUP = 450;
const ni = (m, T) => m[0] * Math.pow(T / 300, 1.5) * Math.exp(-(m[1] / (2 * k)) * (1 / T - 1 / 300));
function st(m, T, Nd) { const n_i = ni(m, T), n = Nd / 2 + Math.sqrt(Nd * Nd / 4 + n_i * n_i), p = n_i * n_i / n; return { n_i, n, p, s: e * (n * MUN + p * MUP) }; }
const s0 = st(MAT.Si, 300, 0).s;
console.log('--- §一 level spacing ---');
console.log('kT(300) =', f(k * 300, 5), 'eV ; 5 eV / 5e22 =', f(5 / 5e22, 2), 'eV');
console.log('--- §三 Boltzmann ---');
const kT = k * 300;
console.log('Eg/2kT Si =', f(1.12 / (2 * kT), 2), ' e^- =', f(Math.exp(-1.12 / (2 * kT)), 3), ' sqrt(NcNv) =', f(Math.sqrt(3.2e19 * 1.8e19), 3), ' n_i est =', f(Math.sqrt(3.2e19 * 1.8e19) * Math.exp(-1.12 / (2 * kT)), 3));
console.log('Eg/kT Si =', f(1.12 / kT, 2), ' e^- =', f(Math.exp(-1.12 / kT), 3));
console.log('atoms per free electron: 5e22/1e10 =', f(5e22 / 1e10, 2));
console.log('Si 300→400 ratio n_i:', f(ni(MAT.Si, 400) / ni(MAT.Si, 300), 1), ' (T^1.5 part', f(Math.pow(4 / 3, 1.5), 3), ', exp part', f(Math.exp((1.12 / (2 * k)) * (1 / 300 - 1 / 400)), 1), ')');
console.log('Si 300→310 ratio:', f(ni(MAT.Si, 310) / ni(MAT.Si, 300), 3));
console.log('intrinsic σ Si 300 =', f(s0, 4), 'S/cm ρ =', f(1 / s0, 3), 'Ω·cm (Ioffe 3.2e5)');
console.log('--- model presets ---');
function show(lbl, m, T, Nd) { const r = st(MAT[m], T, Nd); console.log(lbl, 'n_i', f(r.n_i, 3), 'n', f(r.n, 3), 'p', f(r.p, 3), 'σ', f(r.s, 3), '×', f(r.s / s0, 3)); }
show('p0 纯硅 300   ', 'Si', 300, 0);
show('p1 磷 5e16    ', 'Si', 300, 5e16);
show('p2 纯硅 400   ', 'Si', 400, 0);
show('p3 金刚石 300 ', 'Dia', 300, 0);
for (const T of [200, 250, 350, 400, 500, 600]) show('Si T=' + T, 'Si', T, 0);
for (const T of [300, 400, 500, 600]) show('Si 1e15 T=' + T, 'Si', T, 1e15);
for (const T of [300, 400]) show('Si 5e16 T=' + T, 'Si', T, 5e16);
show('Ge 300        ', 'Ge', 300, 0);
show('GaAs 300      ', 'GaAs', 300, 0);
show('Dia 600       ', 'Dia', 600, 0);
console.log('--- copper ---');
const sCu = 1 / 1.68e-6; console.log('σ_Cu =', f(sCu, 3), 'S/cm ; /σ(5e16) =', f(sCu / st(MAT.Si, 300, 5e16).s, 3), '; /σ_i =', f(sCu / s0, 3));
console.log('--- §四 doping ---');
console.log('1 per 1e6 → Nd =', f(5e22 / 1e6, 2), '; p = n_i²/n =', f(1e20 / 5e16, 0), ' ; ratio carriers n/n_i =', f(5e16 / 1e10, 2));
console.log('--- §六 LED / gaps ---');
for (const E of [1.9, 1.424, 1.42, 1.12, 0.66, 5.5, 1.34, 2.76]) console.log('E', E, '→ λ', f(HC / E, 0), 'nm');
console.log('blue 450 nm needs', f(HC / 450, 2), 'eV ; red 650 →', f(HC / 650, 3), '; violet 400 →', f(HC / 400, 2));
console.log('--- self-check ---');
console.log('Q1 1.9 eV LED λ =', f(HC / 1.9, 0), 'nm');
const a3 = st(MAT.Si, 300, 1e15), b3 = st(MAT.Si, 400, 1e15); console.log('Q2 doped 1e15 300→400: σ', f(a3.s, 4), '→', f(b3.s, 4), ' ratio', f(b3.s / a3.s, 4), ' ; pure ×', f(st(MAT.Si, 400, 0).s / s0, 0));
console.log('Q2 n_i(400) =', f(ni(MAT.Si, 400), 3), ' vs Nd 1e15');
console.log('Q3 GaAs LED λ =', f(HC / 1.42, 0), 'nm; Ge λ =', f(HC / 0.66, 0), 'nm');
console.log('Q3 doped 5e16 holes p =', f(1e20 / 5e16, 0), '; at 400 K p =', f(st(MAT.Si, 400, 5e16).p, 3));
