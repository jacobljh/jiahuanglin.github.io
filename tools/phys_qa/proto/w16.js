// w16.js — prototype + prose/self-check arithmetic for 16_photons (光电效应：频率、亮度与金属)
// FACTS_light_solids_noether 课 16: h, e exact; c exact (课 15); work functions (CRC via Wikipedia) Cs 1.95, K 2.29, Na 2.75, Cu 4.53–5.10 (4.8 示意 mid);
// Balmer Hα 656.279, Hβ 486.135, Hγ 434.0472, Hδ 410.1734 nm.
'use strict';
const f = (x, d = 3) => (Math.abs(x) >= 1e5 || (Math.abs(x) < 1e-3 && x !== 0)) ? x.toExponential(d) : x.toFixed(d);
const h = 6.62607015e-34, c = 299792458, e = 1.602176634e-19;
const hc = h * c / e * 1e9; // eV·nm
console.log('--- §二 hc ---');
console.log('hc =', (h * c).toExponential(5), 'J·m ; /e =', f(hc, 3), 'eV·nm ; h/e =', (h / e).toExponential(4), 'eV·s');
for (const lam of [656.279, 486.135, 434.0472, 410.1734, 650, 540, 450, 400, 250, 220, 589]) console.log('λ', lam, 'E', f(hc / lam, 4), 'eV', 'f', f(c / (lam * 1e-9), 4));
console.log('--- §一 wave-picture delay (示意): 2 eV collected by 0.1 nm × 0.1 nm square at 1e-6 W/m² ---');
for (const I of [1e-6, 1e-3, 1]) { const t = 2 * e / (I * 1e-20); console.log('I', I, 'W/m² →', f(t, 3), 's =', f(t / 86400, 2), 'd =', f(t / 3.156e7, 2), 'yr'); }
console.log('--- model ---');
const MET = { Cs: 1.95, K: 2.29, Na: 2.75, Cu: 4.8 };
const ETA = 1e-3;
function run(lam, PmW, phi) { const E = hc / lam, rate = PmW * 1e-3 / (E * e); const above = E > phi; const KE = above ? E - phi : 0; return { E, KE, V: KE, rate, I_nA: above ? ETA * rate * e * 1e9 : 0, lam0: hc / phi }; }
function show(lbl, lam, P, m) { const r = run(lam, P, MET[m]); console.log(lbl, 'E', f(r.E, 3), 'KE', f(r.KE, 3), 'V', f(r.V, 3), 'rate', f(r.rate, 3), 'I', f(r.I_nA, 4), 'nA', 'λ0', f(r.lam0, 0)); }
show('p0 很亮红光照钠 650/1000 Na', 650, 1000, 'Na');
show('p1 暗紫外照铜 220/0.01 Cu  ', 220, 0.01, 'Cu');
show('p2 绿光照铯 540/1 Cs       ', 540, 1, 'Cs');
show('p3 蓝光正好够钠 450/1 Na   ', 450, 1, 'Na');
show('   1 mW 220 Cu             ', 220, 1, 'Cu');
show('   1 mW 250 Cu             ', 250, 1, 'Cu');
show('   650 1 mW Na             ', 650, 1, 'Na');
show('   650 1000 Cs             ', 650, 1000, 'Cs');
show('   630 1 Cs                ', 630, 1, 'Cs');
for (const [k, p] of Object.entries(MET)) console.log(k, 'threshold', f(hc / p, 1), 'nm ; f0', f(p / (h / e), 4), 'Hz');
console.log('Cu range 4.53–5.10 thresholds:', f(hc / 4.53, 0), '–', f(hc / 5.10, 0), 'nm');
console.log('--- §五 photons per second ---');
for (const [lam, P] of [[650, 1e-3], [650, 1], [220, 1e-5], [450, 1e-3]]) console.log(lam, 'nm', P, 'W →', f(P / (h * c / (lam * 1e-9)), 3), 'photons/s');
console.log('--- §六 lines and gaps ---');
const Ea = hc / 656.279, Eb = hc / 486.135, Eg = hc / 434.0472, Ed = hc / 410.1734;
console.log('Hα', f(Ea, 4), 'Hβ', f(Eb, 4), 'Hγ', f(Eg, 4), 'Hδ', f(Ed, 4));
console.log('Hβ−Hα', f(Eb - Ea, 4), 'eV →', f(hc / (Eb - Ea), 1), 'nm');
console.log('Hγ−Hβ', f(Eg - Eb, 4), 'eV →', f(hc / (Eg - Eb), 1), 'nm');
console.log('--- self-check ---');
console.log('Q1 400 nm on Na: E', f(hc / 400, 3), 'KE', f(hc / 400 - 2.75, 3), 'V stop', f(hc / 400 - 2.75, 3));
console.log('Q1b 400 nm on Cs: KE', f(hc / 400 - 1.95, 3));
console.log('Q2 doubling power: rate ×2, KE same (UV 250 on Cu 1 vs 2 mW):', f(run(250, 1, 4.8).I_nA, 1), f(run(250, 2, 4.8).I_nA, 1), 'nA; KE', f(run(250, 2, 4.8).KE, 3));
console.log('Q3 Hβ−Hα line: λ', f(hc / (Eb - Ea), 0), 'nm (infrared, longer than 656)');
