// CNR of the exam pedestrians vs the detector's miss
const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js')); require(path.join(root, 'evidence.js')); require(path.join(root, 'tables.js')); const L = require(path.join(root, 'l03_camera.js'));
const T = SV.TABLES, C = SV.CAM, W = C.W, H = C.H, HW = W * H;
const cam = { ev: 600, fw: 4000, read: 3, blur: 0.7, gamma: 2.2, bits: 8, ae: { target: 0.12, maxGain: 8 } };
let t0 = Date.now(); const test = SV.real.test(3000); console.log('test ms', Date.now() - t0);
const fw = 4000, rd = 3, gam = 2.1987;
function stats(f, gain) {
  const m = f.cov, q = new Float64Array(3 * HW); for (let i = 0; i < 3 * HW; i++) q[i] = Math.pow(f.x[i], gam);
  const P = [], R = [];
  const inP = new Uint8Array(HW); for (let i = 0; i < HW; i++) if (m[i] >= 0.5) { inP[i] = 1; P.push(i); }
  const ring = new Uint8Array(HW);
  for (const p of P) { const u = p % W, v = (p / W) | 0; for (let dv = -2; dv <= 2; dv++) for (let du = -2; du <= 2; du++) { const uu = u + du, vv = v + dv; if (uu < 0 || uu >= W || vv < 0 || vv >= H) continue; const k = vv * W + uu; if (!inP[k] && m[k] === 0) ring[k] = 1; } }
  for (let i = 0; i < HW; i++) if (ring[i]) R.push(i);
  if (!P.length || R.length < 3) return null;
  const mean = (idx, c) => { let s = 0; for (const i of idx) s += q[c * HW + i]; return s / idx.length; };
  let d2 = 0, lumC = 0, sig2L = 0; const A = P.length;
  const mp = [0, 1, 2].map(c => mean(P, c)), mr = [0, 1, 2].map(c => mean(R, c));
  for (let c = 0; c < 3; c++) { const s2 = (gain / fw) * Math.max(mp[c], 1e-6) + (gain * rd / fw) ** 2; const dl = mp[c] - mr[c]; d2 += A * dl * dl / s2; }
  const lp = (mp[0] + mp[1] + mp[2]) / 3, lr = (mr[0] + mr[1] + mr[2]) / 3;
  const sL2 = [0, 1, 2].reduce((s, c) => s + (gain / fw) * Math.max(mp[c], 1e-6) + (gain * rd / fw) ** 2, 0) / 9;
  return { A, d: Math.sqrt(d2), cnrL: Math.abs(lp - lr) * Math.sqrt(A) / Math.sqrt(sL2), contrast: Math.abs(lp - lr), lp, lr, sigma: Math.sqrt(sL2) };
}
const rows = [];
t0 = Date.now();
test.forEach((f, i) => {
  if (!(f.y && f.area >= 6)) return;
  const ren = SV.render(f.scene, f.look, { maps: false }); const gain = L.gainOf(ren.rad, cam);
  const s = stats(f, gain); if (!s) return;
  rows.push(Object.assign({ i, gain, mode: f.mode, area: f.area }, s));
});
console.log('rows', rows.length, 'ms', Date.now() - t0);
for (const key of ['aaba', 'bbbb']) {
  const m = T.models['swap@' + key]; const model = { dim: 110, w: m.w, mu: m.mu, sd: m.sd };
  rows.forEach(r => { r['s_' + key] = SV.score(model, test[r.i].x).s; r['miss_' + key] = r['s_' + key] > m.thrReal ? 0 : 1; });
}
const bins = [0, 1, 2, 3, 4, 6, 8, 12, 20, 1e9];
for (const stat of ['cnrL', 'd']) {
  console.log('--- binned by', stat);
  for (let b = 0; b + 1 < bins.length; b++) {
    const sel = rows.filter(r => r[stat] >= bins[b] && r[stat] < bins[b + 1]); if (!sel.length) continue;
    const mm = k => (100 * sel.reduce((s, r) => s + r['miss_' + k], 0) / sel.length).toFixed(0);
    console.log(`${stat} [${bins[b]}, ${bins[b + 1]}) n=${sel.length}  miss aaba ${mm('aaba')}%  bbbb ${mm('bbbb')}%  mean gain ${(sel.reduce((s, r) => s + r.gain, 0) / sel.length).toFixed(2)}`);
  }
}
// overall AUC of each predictor for "found"
function aucOf(key, stat) { const pos = rows.filter(r => !r['miss_' + key]).map(r => r[stat]), neg = rows.filter(r => r['miss_' + key]).map(r => r[stat]); return SV.auc(pos, neg); }
for (const key of ['aaba', 'bbbb']) console.log(key, 'AUC(found ~ cnrL)', aucOf(key, 'cnrL').toFixed(3), '~d', aucOf(key, 'd').toFixed(3), '~area', aucOf(key, 'A').toFixed(3), '~-gain', aucOf(key, 'gain') .toFixed(3), '~contrast', aucOf(key, 'contrast').toFixed(3));
