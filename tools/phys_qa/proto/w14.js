// w14.js — prototype + prose/self-check arithmetic for lesson 14 磁与感应（《物理的逻辑》）.
// run: node tools/phys_qa/proto/w14.js
// FACTS_heat_em.md §14: Earth's field 30–60 µT (2019 survey); MRI mostly 1.5 T, newer 3 T.
'use strict';
const f = (x, d = 3) => (Math.abs(x) >= 1e5 || (Math.abs(x) < 1e-3 && x !== 0)) ? x.toExponential(d) : x.toFixed(d);
const hr = s => console.log('\n=== ' + s);

hr('field strengths');
console.log('1.5 T / 30 µT =', f(1.5 / 30e-6, 0), ' ; 3 T / 30 µT =', f(3 / 30e-6, 0), ' ; 1.5 T / 60 µT =', f(1.5 / 60e-6, 0));

hr('force on a wire F = BIL');
console.log('0.2 T, 1 A, 1 m:', 0.2 * 1 * 1, 'N ; Earth 50 µT:', f(50e-6, 6), 'N');

hr('motional EMF: rod L = 0.1 m, v = 2 m/s, B = 0.2 T, R = 0.1 Ω');
{ const B = 0.2, L = 0.1, v = 2, R = 0.1, eps = B * L * v, I = eps / R, F = B * I * L; console.log('ε =', f(eps, 3), 'V ; I =', f(I, 3), 'A ; F =', f(F, 4), 'N ; F·v =', f(F * v, 4), 'W ; ε²/R =', f(eps * eps / R, 4), 'W'); }

hr('flux change: 100 turns, 0.01 m², 0.2 T → 0 in 0.1 s');
console.log('ε =', f(100 * 0.2 * 0.01 / 0.1, 3), 'V');

// widget model: Φ(t) = N B A cos ωt, ε = N B A ω sin ωt, i = ε/(R_load + R_coil), torque = N B A i sin ωt (= εi/ω)
function gen(B, frev, Rl) {
  const N = 100, A = 0.01, Rc = 1, w = 2 * Math.PI * frev, T = 1 / frev, M = 4000; let Pe = 0, Pm = 0, Pl = 0, tq = 0, peak = 0, tPk = 0;
  for (let k = 0; k < M; k++) { const t = (k + 0.5) / M * T, e = N * B * A * w * Math.sin(w * t), i = Rl === Infinity ? 0 : e / (Rl + Rc), tau = N * B * A * i * Math.sin(w * t);
    Pe += e * i / M; Pm += tau * w / M; Pl += (Rl === Infinity ? 0 : i * i * Rl) / M; tq += tau / M; if (e > peak) { peak = e; tPk = t; } }
  return { peak: N * B * A * w, Pe, Pm, Pl, tq, phasePk: w * tPk * 180 / Math.PI, fluxAtPk: Math.cos(w * tPk) };
}
hr('widget presets (N = 100, A = 0.01 m², R_coil = 1 Ω)');
for (const [nm, B, fr, Rl] of [['断开', 0.2, 10, Infinity], ['接上 10 Ω', 0.2, 10, 10], ['转快一倍', 0.2, 20, 10], ['几乎短路 1 Ω', 0.2, 10, 1], ['转快三倍', 0.2, 30, 10], ['10 Ω B 0.4', 0.4, 10, 10]]) {
  const r = gen(B, fr, Rl); console.log(`${nm}: peak ${f(r.peak, 2)} V, P_elec ${f(r.Pe, 2)} W, P_mech ${f(r.Pm, 2)} W, torque ${f(r.tq, 4)} N·m, load ${f(r.Pl, 2)} W ; EMF peak at ωt=${f(r.phasePk, 1)}°, cos=${f(r.fluxAtPk, 3)}`); }
{ const r = gen(0.2, 10, 10); console.log('energy over one turn (0.1 s): mech', f(r.Pm * 0.1, 4), 'J, elec', f(r.Pe * 0.1, 4), 'J'); }

hr('self-check');
{ const a = gen(0.2, 10, 10), b = gen(0.2, 30, 10); console.log('×3 speed: EMF ×', f(b.peak / a.peak, 2), ' power ×', f(b.Pe / a.Pe, 2), ' torque ×', f(b.tq / a.tq, 2)); }
console.log('coil in Earth field 50 µT at 10 rev/s: peak', f(100 * 50e-6 * 0.01 * 2 * Math.PI * 10 * 1000, 3), 'mV');
