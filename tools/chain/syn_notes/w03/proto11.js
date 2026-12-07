const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js')); require(path.join(root, 'evidence.js')); const L = require(path.join(root, 'l03_camera.js'));
const cam = L.exactCam(), W = 96, all = { noise: true, blur: true, ae: true }, rows = [];
for (let s = 13950000; s < 13950120; s++) {
  const f = SV.sample(SV.SIM0, s, { ped: true }); if (!(f.y && f.area >= 20)) continue;
  const rad = SV.render(f.scene, f.look).rad;
  const out = [];
  for (const light of [0, 1, 2, 3, 4, 5]) { const r = new Float32Array(rad.length); const sc = Math.pow(2, -light); for (let i = 0; i < r.length; i++) r[i] = rad[i] * sc; const x = L.sense(r, cam, SV.stream(s, 'cal'), all); const g = L.gainOf(r, cam); out.push(L.cnr(x, f.cov, g, { gamma: 2.2, fw: 4000, read: 3 }).toFixed(1)); }
  const ped = f.scene.ped.parts[1];
  rows.push(s + ' mode ' + f.mode + ' z ' + ped.z.toFixed(1) + ' area ' + f.area.toFixed(0) + ' CNR by stop ' + out.join(' '));
}
console.log(rows.join('\n'));
