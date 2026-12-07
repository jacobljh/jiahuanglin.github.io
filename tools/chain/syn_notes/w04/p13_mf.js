'use strict';
const path = require('path'); const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js')); require(path.join(root, 'evidence.js')); require(path.join(root, 'tables.js'));
const L = require(path.join(root, 'l04_light.js')); require(path.join(root, 'l04_data.js'));
const REAL = SV.REAL, W = SV.CAM.W, H = SV.CAM.H, HW = W * H;
const camera = { ideal: false, ev: 600, fw: 4000, read: 3, blur: 0.7, gamma: 2.2, bits: 8, ae: { target: 0.12, maxGain: 8 } };
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const sd = (a) => { const m = mean(a); return Math.sqrt(mean(a.map((x) => (x - m) * (x - m)))); };
function progWith(lumRange) { const p = SV.hybrid(SV.SIM0, REAL, { scene: 'a', look: 'a', sensor: 'b', label: 'a' }); if (lumRange) p.look.lum = lumRange; return p; }
const t0s = Date.now();
const cam = Object.assign({}, camera, { ae: undefined });
for (const lumv of [0.02, 0.05, 0.12, 0.5]) {
  const pipe = progWith([lumv, lumv]); let shown = 0;
  for (let i = 0; i < 60 && shown < 3; i++) {
    const f = L.relight(pipe, 880000 + i, 880000 + i, 880000 + i, { ped: true }); if (!f.y || f.area < 6) continue;
    const c = L.cnr(f, camera);
    const rest = SV.render({ parts: f.scene.parts.filter((q) => q.cls !== 'ped') }, f.look, { maps: false }).rad;
    const blurred = (img) => L.blur(img, camera.blur), sig = blurred(Float32Array.from(f.rad, (v, q) => v - rest[q])), bgb = blurred(rest);
    const wgt = new Float64Array(3 * HW); for (let q = 0; q < 3 * HW; q++) wgt[q] = sig[q] / ((camera.ev * Math.max(bgb[q], 0) + camera.read * camera.read) / (camera.ev * camera.ev));
    const stat = (rad, rng) => { const x = SV.sense(rad, cam, rng); let t = 0; for (let q = 0; q < 3 * HW; q++) t += wgt[q] * (Math.pow(x[q], camera.gamma) * camera.fw / camera.ev - bgb[q]); return t; };
    const t0 = [], t1 = []; for (let r = 0; r < 300; r++) { t0.push(stat(rest, SV.rng(5 + r))); t1.push(stat(f.rad, SV.rng(9000 + r))); }
    const dp = (mean(t1) - mean(t0)) / sd(t0);
    console.log('lum', lumv, 'seed', i, 'area', f.area, 'cnr', c.toFixed(2), 'mf d\'', dp.toFixed(2), 'ratio', (dp / c).toFixed(3), 'sd1/sd0', (sd(t1) / sd(t0)).toFixed(2));
    shown++;
  }
}
console.log('ms', Date.now() - t0s);
