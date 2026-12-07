// prototype 1: flats ladder through the street's camera in manual mode; mean DN, variance of linearised DN, speed
const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js')); require(path.join(root, 'evidence.js'));
const C = SV.CAM, W = C.W, H = C.H, HW = W * H;
const cfg = SV.clone(SV.REAL.sensor); delete cfg.ae;
function flat(L, seed) { const rad = new Float32Array(3 * HW).fill(L); return SV.sense(rad, cfg, SV.stream(seed, 'flat')); }
let t0 = Date.now(); for (let i = 0; i < 100; i++) flat(0.5, 1000 + i); console.log('ms per flat frame', (Date.now() - t0) / 100);
const stops = [-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3];
for (const s of stops) {
  const L = Math.pow(2, s), fr = [];
  for (let j = 0; j < 8; j++) fr.push(flat(L, 13000000 + j + 100 * (s + 10)));
  let n = 0, m = 0, mdn = 0; const g = 2.2;
  fr.forEach(x => { for (let i = 0; i < x.length; i++) { const q = Math.pow(x[i], g); m += q; mdn += x[i]; n++; } });
  m /= n; mdn /= n; let v = 0;
  fr.forEach(x => { for (let i = 0; i < x.length; i++) { const q = Math.pow(x[i], g); v += (q - m) * (q - m); } });
  v /= n - 1;
  const q0 = 0.15 * L, th = Math.min(1, q0) / 4000 * 1 + 9 / 16e6;
  console.log('stop', s, 'q0', q0.toFixed(5), 'mean q', m.toFixed(5), 'meanDN', mdn.toFixed(4), 'var', v.toExponential(3), 'theory var', (q0 / 4000 + 9 / 16e6).toExponential(3), 'ratio', (v / (q0 / 4000 + 9 / 16e6)).toFixed(3));
}
