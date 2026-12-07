const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js'));
const W = 96, H = 24, HW = W * H, CAM = SV.CAM;
const f = SV.sample(SV.SIM0, 13950000, { ped: true }), ped = f.scene.ped;
console.log(ped.parts.map(p => [p.role, p.x.toFixed(3), p.z.toFixed(3), p.r.toFixed(3), p.y0.toFixed(2), p.y1.toFixed(2)].join(' ')).join(' | '));
const covAt = (dx, o) => { const sc = Object.assign({}, f.scene, { parts: f.scene.parts.map((p) => (p.cls === 'ped' ? Object.assign({}, p, { x: p.x + dx }) : p)) }); return SV.render(sc, f.look, Object.assign({ only: 'ped', maps: false }, o)).cov; };
const rowCentroid = (cov) => { const out = []; for (let j = 0; j < H; j++) { let s = 0, m = 0; for (let i = 0; i < W; i++) { s += cov[j * W + i]; m += cov[j * W + i] * (i + 0.5); } if (s > 0) out.push([j, m / s, s]); } return out; };
const z = ped.parts[1].z, xp = ped.parts[1].x;
for (const dx of [0, 0.015, 0.03, 0.06, 0.12]) {
  const rc = rowCentroid(covAt(dx, { SSh: 256, SSv: 1 })); const mid = rc.find(r => r[0] === 12) || rc[0];
  console.log('dx', dx, 'rows', rc.length, 'centroid row', mid[0], mid[1].toFixed(4), 'width', mid[2].toFixed(3), ' predicted centre u', (48 + CAM.f * (xp + dx) / z).toFixed(4));
}
const c0 = rowCentroid(covAt(0, { SSh: 256, SSv: 1 })), c1 = rowCentroid(covAt(0.06, { SSh: 256, SSv: 1 }));
console.log('per-row shift for dx=0.06 (pred', (CAM.f * 0.06 / z).toFixed(4), '):', c1.map((r, i) => (r[1] - c0[i][1]).toFixed(3)).join(' '));
