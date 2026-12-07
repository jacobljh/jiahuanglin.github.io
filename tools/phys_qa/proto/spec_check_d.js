// spec_check_d.js — re-runs after FACTS corrections (2026-12-07): 02 AASHTO preset, 04 rocket with FACTS v_e,
// 15 window glass 1.52 / diamond 2.417, 16 corrected work functions, 17 anchored to Ioffe n_i.
'use strict';
const f = (x, d = 3) => (Math.abs(x) >= 1e5 || (Math.abs(x) < 1e-3 && x !== 0)) ? x.toExponential(d) : x.toFixed(d);
const g0 = 9.80665;
console.log('=== 02 AASHTO design values 2.5 s, 3.4 m/s²');
const stop = (vk, tr, a) => { const v = vk / 3.6; return [v * tr, v * v / (2 * a)]; };
const resid = (vk, tr, a, d) => { const v = vk / 3.6, rd = v * tr; if (d <= rd) return vk; const r = v * v - 2 * a * (d - rd); return r > 0 ? Math.sqrt(r) * 3.6 : 0; };
for (const [tr, a] of [[2.5, 3.4], [1.5, 7]]) { const s50 = stop(50, tr, a), d50 = s50[0] + s50[1]; for (const v of [50, 60, 100]) { const s = stop(v, tr, a); console.log(`tr=${tr} a=${a} ${v} km/h: ${f(s[0], 1)} + ${f(s[1], 1)} = ${f(s[0] + s[1], 1)} m ; at ${f(d50, 1)} m: ${f(resid(v, tr, a, d50), 0)} km/h`); } }
console.log('=== 04 rocket with FACTS v_e: RS-25 vac 452.3 s, Merlin 1D sea level 282 s, MVac 348 s');
for (const [n, isp] of [['RS-25 vac', 452.3], ['Merlin SL', 282], ['MVac', 348]]) { const ve = isp * g0 / 1000; for (const dv of [9.5, 9.7]) { const r = Math.exp(dv / ve); console.log(`${n}: ve=${f(ve, 3)} km/s, Δv ${dv} → m0/mf=${f(r, 1)}, propellant ${f(100 * (1 - 1 / r), 1)}%`); } }
console.log('=== 15 least time, n: water 1.333, window glass 1.52, diamond 2.417');
function lg(n1, n2, h1, h2, D) { const T = x => n1 * Math.hypot(x, h1) + n2 * Math.hypot(D - x, h2); let lo = 0, hi = D; for (let i = 0; i < 200; i++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (T(a) < T(b)) hi = b; else lo = a; } const x = (lo + hi) / 2; return { x, th1: Math.atan2(x, h1) * 180 / Math.PI, th2: Math.atan2(D - x, h2) * 180 / Math.PI, s: n1 * x / Math.hypot(x, h1), slow: 100 * (T(D * h1 / (h1 + h2)) / T(x) - 1) }; }
for (const [l, a, b] of [['air→water', 1, 1.333], ['water→air', 1.333, 1], ['air→glass', 1, 1.52], ['air→diamond', 1, 2.417]]) { const r = lg(a, b, 1, 1, 1.5); console.log(`${l}: x=${f(r.x)} θ1=${f(r.th1, 1)} θ2=${f(r.th2, 1)} n·sinθ=${f(r.s, 4)} straight +${f(r.slow, 2)}%`); }
for (const n of [1.333, 1.52, 2.417]) console.log(`critical n=${n}: ${f(Math.asin(1 / n) * 180 / Math.PI, 1)}° ; v=${f(299792458 / n / 1e8, 3)}e8 m/s`);
console.log('=== 16 work functions (CRC via FACTS): Cs 1.95, K 2.29, Na 2.75, Cu 4.53–5.10 (use 4.8 示意 mid)');
const hc = 6.62607015e-34 * 299792458 / 1.602176634e-19 * 1e9;
const M = { Cs: 1.95, K: 2.29, Na: 2.75, Cu: 4.8 };
for (const [k, p] of Object.entries(M)) console.log(`${k}: threshold ${f(hc / p, 0)} nm`);
for (const lam of [650, 540, 450, 400, 250, 220]) { const E = hc / lam; console.log(`λ=${lam} E=${f(E, 3)} eV: ` + Object.entries(M).map(([k, p]) => `${k} ${E > p ? f(E - p, 2) : '—'}`).join(' ')); }
for (const lam of [650, 250, 220]) { const Eph = 6.62607015e-34 * 299792458 / (lam * 1e-9), n = 1e-3 / Eph; console.log(`1 mW @${lam}: ${f(n, 3)} photons/s; η=1e-3 current ${f(n * 1e-3 * 1.602176634e-19 * 1e9, 1)} nA (if above threshold)`); }
console.log('=== 17 anchored to Ioffe: Si n_i 1e10, Eg 1.12, μn 1400, μp 450; Ge 2.0e13/0.66; GaAs 2.1e6/1.42; diamond 1e-27/5.5');
const kev = 8.617333262e-5;
const S = { Si: [1e10, 1.12, 1400, 450], Ge: [2.0e13, 0.66, 3900, 1900], GaAs: [2.1e6, 1.42, 8500, 400], Dia: [1e-27, 5.5, 2000, 1500] };
const ni = (m, T) => m[0] * Math.pow(T / 300, 1.5) * Math.exp(-(m[1] / (2 * kev)) * (1 / T - 1 / 300));
const sig = (m, T, Nd) => { const n_i = ni(m, T), n = Nd / 2 + Math.sqrt(Nd * Nd / 4 + n_i * n_i), p = n_i * n_i / n; return 1.602176634e-19 * (n * m[2] + p * m[3]); };
const s0 = sig(S.Si, 300, 0);
console.log('Si σ_i(300)=', f(s0), 'S/cm ρ=', f(1 / s0), 'Ω·cm (Ioffe 3.2e5)');
for (const T of [250, 350, 400, 500, 600]) console.log(`Si T=${T}: n_i=${f(ni(S.Si, T))} σ×${f(sig(S.Si, T, 0) / s0, 1)}`);
for (const Nd of [5e13, 5e15, 5e16, 5e17]) console.log(`Si Nd=${f(Nd, 0)} (1 per ${f(5e22 / Nd, 0)}): σ=${f(sig(S.Si, 300, Nd))} ×${f(sig(S.Si, 300, Nd) / s0)} ; Cu σ=1/1.68e-6=${f(1 / 1.68e-6)} → Cu/Si ${f(1 / 1.68e-6 / sig(S.Si, 300, Nd))}`);
for (const T of [300, 400, 500, 600]) console.log(`Si Nd=1e15 T=${T}: σ=${f(sig(S.Si, T, 1e15))}`);
console.log('LED λ=1240/Eg: 1.9 eV →', f(hc / 1.9, 0), 'nm ; GaAs 1.42 →', f(hc / 1.424, 0), 'nm ; Si 1.12 →', f(hc / 1.12, 0), 'nm');
console.log('=== 13 drift: 1 A in 1 mm² Cu n=8.5e28:', f(1 / (8.5e28 * 1e-6 * 1.602176634e-19) * 1000, 4), 'mm/s ; 2 mm dia →', f(1 / (8.5e28 * Math.PI * 1e-6 * 1.602176634e-19) * 1e6, 1), 'µm/s');
console.log('=== 12 ratio with CODATA 2022: ', f(8.9875517862e9 * 1.602176634e-19 ** 2 / (6.67430e-11 * 1.67262192595e-27 ** 2), 4));
console.log('=== 15 c from μ0 ε0:', f(1 / Math.sqrt(1.25663706127e-6 * 8.8541878188e-12), 1), 'm/s');
