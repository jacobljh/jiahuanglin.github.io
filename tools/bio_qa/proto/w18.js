// w18.js — prototype of the lesson-18 widget (diffusion vs axons) + self-check arithmetic.
// Diffusion (1-D): t = L²/(2D), D = 1e-9 m²/s (small molecule in water, FACTS 02 order of magnitude).
// Model assumptions (本课的模型假设, not sourced laws): unmyelinated v = ku·√d, myelinated v = km·d (d = fibre diameter in µm).
// Calibration from FACTS 18: squid 0.5 mm ≈ 25 m/s → ku = 25/√500; Aα 13–20 µm at 80–120 m/s → km ≈ 6.
'use strict';
const D = 1e-9, ku = 25 / Math.sqrt(500), km = 6;
const fmtT = s => s < 1e-3 ? (s * 1e6).toFixed(1) + ' µs' : s < 1 ? (s * 1e3).toFixed(1) + ' ms' : s < 3600 ? s.toFixed(1) + ' s' : s < 86400 ? (s / 3600).toFixed(1) + ' h' : s < 86400 * 365.25 ? (s / 86400).toFixed(1) + ' 天' : (s / 86400 / 365.25).toFixed(1) + ' 年';
console.log('ku =', ku.toFixed(3), 'm/s/√µm ; km =', km);
console.log('calibration checks: Aα 80/13 =', (80 / 13).toFixed(2), ', 120/20 =', 120 / 20);
console.log('Aβ 6–12 µm model:', km * 6, '–', km * 12, 'm/s (table 33–75)');
console.log('Aδ 1–5 µm model:', km * 1, '–', km * 5, 'm/s (table 3–30)');
console.log('C 0.2–1.5 µm unmyelinated model:', (ku * Math.sqrt(0.2)).toFixed(2), '–', (ku * Math.sqrt(1.5)).toFixed(2), 'm/s (table 0.5–2.0)');
console.log('Aα motor 13–20 µm model:', km * 13, '–', km * 20, 'm/s (table 50–60) → model overestimates');
for (const L of [1e-6, 10e-6, 1e-3, 1e-2, 0.1, 1, 1.5, 2]) console.log(`L=${L} m: diffusion ${fmtT(L * L / (2 * D))}`);
for (const [lab, d, my] of [['unmyel 1 µm', 1, 0], ['squid 500 µm', 500, 0], ['myel 10 µm', 10, 1], ['myel 1 µm', 1, 1], ['unmyel 10 µm', 10, 0]]) {
  const v = my ? km * d : ku * Math.sqrt(d);
  console.log(`${lab}: v=${v.toFixed(2)} m/s; 1 m in ${fmtT(1 / v)}; 1.5 m in ${fmtT(1.5 / v)}; 10 µm in ${fmtT(10e-6 / v)}; equiv other-type d = ${my ? Math.pow(v / ku, 2).toFixed(0) : (v / km).toFixed(2)} µm`);
}
console.log('myel 10 µm vs squid 500 µm: speed ratio', (60 / 25).toFixed(2), '; area ratio', (500 * 500 / (10 * 10)).toFixed(0));
console.log('unmyel matching 60 m/s: d =', Math.pow(60 / ku, 2).toFixed(0), 'µm');
console.log('diffusion 1 m / myel 10 µm conduction:', (1 / (2 * D)) / (1 / 60));
// self-check
console.log('Q1: 10 cm diffusion', fmtT(0.01 / (2 * D)), '; myel 10 µm', fmtT(0.1 / 60));
console.log('Q2: 100 m/s unmyel d =', Math.pow(100 / ku, 2).toFixed(0), 'µm =', (Math.pow(100 / ku, 2) / 1000).toFixed(1), 'mm; myel d =', (100 / km).toFixed(1), 'µm');
console.log('distance x10 → diffusion time x', 100);
