// CNR with bias correction, matched-filter bound
const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js')); require(path.join(root, 'evidence.js')); require(path.join(root, 'tables.js')); const L = require(path.join(root, 'l03_camera.js'));
const T = SV.TABLES, C = SV.CAM, W = C.W, H = C.H, HW = W * H;
const cam = { ev: 600, fw: 4000, read: 3, blur: 0.7, gamma: 2.2, bits: 8, ae: { target: 0.12, maxGain: 8 } };
const test = SV.real.test(3000);
const fw = 4000, rd = 3, gam = 2.1987;
const erf = x => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); };
const Phi = x => 0.5 * (1 + erf(x / Math.SQRT2));
function cnr(f, gain, rr) {
  const m = f.cov, q = new Float64Array(3 * HW); for (let i = 0; i < 3 * HW; i++) q[i] = Math.pow(f.x[i], gam);
  const P = [], R = [], inP = new Uint8Array(HW), ring = new Uint8Array(HW);
  for (let i = 0; i < HW; i++) if (m[i] >= 0.5) { inP[i] = 1; P.push(i); }
  for (const p of P) { const u = p % W, v = (p / W) | 0; for (let dv = -rr; dv <= rr; dv++) for (let du = -rr; du <= rr; du++) { const uu = u + du, vv = v + dv; if (uu < 0 || uu >= W || vv < 0 || vv >= H) continue; const k = vv * W + uu; if (!inP[k] && m[k] === 0) ring[k] = 1; } }
  for (let i = 0; i < HW; i++) if (ring[i]) R.push(i);
  if (!P.length || R.length < 3) return null;
  const mean = (idx, c) => { let s = 0; for (const i of idx) s += q[c * HW + i]; return s / idx.length; };
  const A = P.length; let d2 = 0;
  for (let c = 0; c < 3; c++) { const mp = mean(P, c), mr = mean(R, c), s2 = (gain / fw) * Math.max(mp, 1e-6) + (gain * rd / fw) ** 2, dl = mp - mr; d2 += A * dl * dl / s2 - 1 - A / R.length; }
  return { A, d: Math.sqrt(Math.max(d2, 0)), R: R.length };
}
const rows = [];
test.forEach((f, i) => { if (!(f.y && f.area >= 6)) return; const gain = L.gainOf(SV.render(f.scene, f.look, { maps: false }).rad, cam); const s = cnr(f, gain, 2); if (s) rows.push(Object.assign({ i, gain, mode: f.mode, area: f.area }, s)); });
for (const key of ['aaba', 'bbbb', 'bbba']) { const m = T.models['swap@' + key]; const model = { dim: 110, w: m.w, mu: m.mu, sd: m.sd }; rows.forEach(r => { r['miss_' + key] = SV.score(model, test[r.i].x).s > m.thrReal ? 0 : 1; }); }
const z = 3.57; const bins = [0, 2, 4, 6, 8, 12, 20, 40, 1e9];
console.log('rows', rows.length);
for (let b = 0; b + 1 < bins.length; b++) {
  const sel = rows.filter(r => r.d >= bins[b] && r.d < bins[b + 1]); if (!sel.length) continue;
  const mm = k => (100 * sel.reduce((s, r) => s + r['miss_' + k], 0) / sel.length).toFixed(0);
  const bound = 100 * sel.reduce((s, r) => s + (1 - Phi(r.d - z)), 0) / sel.length;
  console.log(`CNR [${bins[b]}, ${bins[b + 1]}) n=${String(sel.length).padStart(4)} bound-miss ${bound.toFixed(0).padStart(3)}%  aaba ${mm('aaba')}%  bbba ${mm('bbba')}%  bbbb ${mm('bbbb')}%  gain ${(sel.reduce((s, r) => s + r.gain, 0) / sel.length).toFixed(2)} area ${(sel.reduce((s, r) => s + r.area, 0) / sel.length).toFixed(0)}`);
}
const tot = k => 100 * rows.reduce((s, r) => s + r['miss_' + k], 0) / rows.length;
console.log('overall miss aaba', tot('aaba').toFixed(1), 'bbba', tot('bbba').toFixed(1), 'bbbb', tot('bbbb').toFixed(1), 'bound', (100 * rows.reduce((s, r) => s + (1 - Phi(r.d - z)), 0) / rows.length).toFixed(1));
const share = (th) => (100 * rows.filter(r => r.d < th).length / rows.length).toFixed(1);
console.log('share CNR<3', share(3), '<4', share(4), '<5', share(5), '<6', share(6), '<8', share(8));
