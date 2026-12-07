// w13.js — prototype + prose/self-check arithmetic for lesson 13 电流与电路（《物理的逻辑》）.
// run: node tools/phys_qa/proto/w13.js
// FACTS_heat_em.md §13: copper n = 8.5e28 m⁻³, resistivities (Cu 1.68e-8, glass 1e11–1e15 Ω·m), mains 220 V / 120 V.
'use strict';
const f = (x, d = 3) => (Math.abs(x) >= 1e5 || (Math.abs(x) < 1e-3 && x !== 0)) ? x.toExponential(d) : x.toFixed(d);
const hr = s => console.log('\n=== ' + s);
const e = 1.602176634e-19;

hr('current, drift');
console.log('1 A = electrons/s', f(1 / e, 4));
{ const n = 8.5e28, A2 = Math.PI * 1e-6, v = 1 / (n * e * A2); console.log('2 mm wire, 1 A: v =', f(v * 1e6, 2), 'µm/s ; 1 m takes', f(1 / v, 0), 's =', f(1 / v / 3600, 2), 'h');
  const A1 = Math.PI * 0.25e-6, v1 = 1 / (n * e * A1); console.log('1 mm wire, 1 A: v =', f(v1 * 1e6, 2), 'µm/s (×' + f(v1 / v, 2) + ')'); }

hr('resistance');
{ const R = 1.68e-8 * 10 / (Math.PI * 1e-6); console.log('10 m of 2 mm Cu: R =', f(R, 4), 'Ω ; 10 A → I²R =', f(100 * R, 3), 'W ; voltage drop', f(10 * R, 3), 'V'); }
console.log('glass/copper resistivity:', f(1e11 / 1.68e-8, 2), 'to', f(1e15 / 1.68e-8, 2));

hr('power');
for (const [P, V] of [[1000, 220], [2000, 220]]) console.log(`${P} W on ${V} V: I = ${f(P / V, 3)} A, R = ${f(V * V / P, 2)} Ω`);
console.log('2 kW kettle (R 24.2 Ω) on 120 V: P =', f(120 * 120 / (220 * 220 / 2000), 1), 'W');

hr('capacitor');
{ const C = 1e-3, V = 10; console.log('Q =', C * V, 'C ; stored ½CV² =', 0.5 * C * V * V, 'J ; battery QV =', C * V * V, 'J'); }
console.log('V_C after 1τ', f(100 * (1 - Math.exp(-1)), 1) + '%', ' 5τ', f(100 * (1 - Math.exp(-5)), 1) + '%');

// widget model: N equal voltage steps, each held 12τ; steps of dt = τ/2000
function rc(R, C, V, N) {
  const tau = R * C, dt = tau / 2000; let q = 0, Eb = 0, heat = 0;
  // each dt: q relaxes exactly toward C·Vs (q ← C·Vs + (q − C·Vs)·e^(−dt/τ)); battery += Vs·Δq; heat += trapezoid of i²R
  const dec = Math.exp(-dt / tau);
  for (let k = 1; k <= N; k++) { const Vs = V * k / N; for (let s = 0; s < 24000; s++) { const i0 = (Vs - q / C) / R, q1 = C * Vs + (q - C * Vs) * dec, i1 = (Vs - q1 / C) / R; Eb += Vs * (q1 - q); heat += 0.5 * (i0 * i0 + i1 * i1) * R * dt; q = q1; } }
  const st = q * q / (2 * C); return { tau, Eb, st, heat, eff: st / Eb };
}
hr('widget presets');
for (const [nm, R, C, V, N] of [['一次充满', 1000, 1e-3, 10, 1], ['电阻小 100 倍', 10, 1e-3, 10, 1], ['分 10 步', 1000, 1e-3, 10, 10], ['电阻大 100 倍', 1e5, 1e-3, 10, 1], ['N=2', 1000, 1e-3, 10, 2], ['N=3', 1000, 1e-3, 10, 3], ['N=4', 1000, 1e-3, 10, 4], ['N=20', 1000, 1e-3, 10, 20]]) {
  const r = rc(R, C, V, N); console.log(`${nm}: τ ${f(r.tau, 4)} s, battery ${f(r.Eb, 5)} J, stored ${f(r.st, 5)} J, heat ${f(r.heat, 5)} J, eff ${f(100 * r.eff, 2)}% ; theory heat ½CV²/N = ${f(0.5 * C * V * V / N, 5)}, battery ½CV²(1+1/N) = ${f(0.5 * C * V * V * (1 + 1 / N), 5)}`); }

hr('self-check');
{ const N = 4, half = 0.5 * 1e-3 * 100; console.log('N=4: heat', f(half / N, 4), 'battery', f(half * (1 + 1 / N), 4), 'heat/battery', f(100 * (1 / N) / (1 + 1 / N), 1) + '%', 'eff', f(100 / (1 + 1 / N), 1) + '%'); }
