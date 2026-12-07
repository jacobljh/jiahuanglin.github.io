// w12.js — prototype + prose/self-check arithmetic for lesson 12 电荷与场（《物理的逻辑》）.
// run: node tools/phys_qa/proto/w12.js
// Constants from FACTS_heat_em.md §12 (k_e, ε0, G, m_p, e) and §10 (u).
'use strict';
const f = (x, d = 3) => (Math.abs(x) >= 1e5 || (Math.abs(x) < 1e-3 && x !== 0)) ? x.toExponential(d) : x.toFixed(d);
const hr = s => console.log('\n=== ' + s);
const ke = 8.9875517862e9, eps0 = 8.8541878188e-12, G = 6.67430e-11, mp = 1.67262192595e-27, e = 1.602176634e-19, u = 1.66053906892e-27, g0 = 9.80665;

hr('constants');
console.log('1/(4π ε0) =', f(1 / (4 * Math.PI * eps0), 6), ' (k_e FACTS 8.98755e9)');
console.log('two protons: F_e/F_g = k e²/(G m_p²) =', f(ke * e * e / (G * mp * mp), 4));
console.log('Coulomb force two protons at 1e-15 m:', f(ke * e * e / 1e-30, 3), 'N ; gravity', f(G * mp * mp / 1e-30, 3), 'N');

hr('§三 two 1 kg balls, 1 m apart, one unbalanced charge per 1e9 nucleons');
{ const nucleons = 1 / u, q = nucleons * 1e-9 * e, F = ke * q * q, Fg = G * 1 * 1;
  console.log('nucleons per kg', f(nucleons, 3), ' q =', f(q, 4), 'C', ' F_e =', f(F, 3), 'N', ' as weight of', f(F / g0 / 1000, 0), 't', ' F_g =', f(Fg, 3), 'N', ' ratio', f(F / Fg, 3)); }

hr('§四 point-charge field and potential');
console.log('E(1 nC, 10 cm) =', f(ke * 1e-9 / 0.01, 1), 'V/m ; at 20 cm', f(ke * 1e-9 / 0.04, 1), ' ; V(1 nC, 10 cm) =', f(ke * 1e-9 / 0.1, 2), 'V');

// widget model (changed from the spec): q2 = +1 nC at the origin, q1 (variable) at x = −d; probe on the +x axis at distance r from q2,
// so the lone-charge reference (q1 = 0) is exactly 1/r² (slope −2) and the ratio to it is 1 − |q1|·(r/(r+d))² for opposite signs.
function Eaxis(q1, q2, d, r) { return ke * (q1 / ((r + d) * (r + d)) + q2 / (r * r)); }
function slope(q1, q2, d, r) { const h = 1.01; return (Math.log(Math.abs(Eaxis(q1, q2, d, r * h))) - Math.log(Math.abs(Eaxis(q1, q2, d, r / h)))) / (2 * Math.log(h)); }
function row(q1, d, r) { const E = Eaxis(q1 * 1e-9, 1e-9, d, r), E0 = Eaxis(0, 1e-9, d, r); return `|E| ${f(Math.abs(E), 4)} V/m, ratio to lone ${f(E / E0, 4)}, slope ${f(slope(q1 * 1e-9, 1e-9, d, r), 3)}`; }

hr('widget presets, d = 10 mm (ratio relative to q2 alone)');
for (const [nm, q1] of [['单个电荷', 0], ['中性偶极子', -1], ['抵消 99%', -0.99], ['同号', 1]])
  for (const r of [0.05, 0.1, 0.5, 1, 5]) console.log(`${nm} r=${r}: ${row(q1, 0.01, r)}`);

hr('§四 dipole approximation 2 k q d / r³ vs exact');
for (const r of [0.1, 0.5, 1]) { const ap = 2 * ke * 1e-9 * 0.01 / (r ** 3), ex = Eaxis(-1e-9, 1e-9, 0.01, r); console.log(`r=${r}: approx ${f(ap, 4)} exact ${f(ex, 4)} ; lone ${f(ke * 1e-9 / r / r, 4)} ; 2d/r = ${f(0.02 / r, 4)}`); }

hr('§六 potential, eV');
console.log('1.5 V: 1.5 eV =', f(1.5 * e, 4), 'J ; 9 V: 9 eV =', f(9 * e, 4), 'J');
console.log('electrons in 1 C =', f(1 / e, 4), ' ; in 15 C (lightning) =', f(15 / e, 3));

hr('self-check');
{ const d = 0.01; const a = Eaxis(-1e-9, 1e-9, d, 0.5), b = Eaxis(-1e-9, 1e-9, d, 1.0); console.log('dipole 0.5 → 1 m: factor', f(b / a, 4), ' (ideal 1/8 =', 0.125, ') ; lone charge factor 1/4'); }
{ for (const r of [0.05, 0.5, 5, 50]) console.log(`99% far: r=${r} ratio ${f(Eaxis(-0.99e-9, 1e-9, 0.01, r) / Eaxis(0, 1e-9, 0.01, r), 4)}`); }
