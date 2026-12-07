'use strict';
const path = require('path'); const ROOT = path.resolve(__dirname, '../../../..'), DIR = path.join(ROOT, 'all_lessons/synthetic_vision_new');
const SV = require(path.join(DIR, 'street.js')); const L = require(path.join(DIR, 'l08_blender.js'));
const tag = process.argv[2] || 'smoke', idx = +(process.argv[3] || 3);
const B = L.readBin(path.join(__dirname, 'cache', tag)), descs = JSON.parse(require('fs').readFileSync(path.join(__dirname, 'scenes', tag + '.json')));
const HW = 2304, d = descs[idx], S8 = L.streetRender(d, 8), b = B.rad.data.subarray(idx * 3 * HW, (idx + 1) * 3 * HW), bc = B.cov.data.subarray(idx * HW, (idx + 1) * HW);
const rows = [];
for (let q = 0; q < HW; q++) { const dc = bc[q] - S8.cov[q]; if (Math.abs(dc) > 0.08) rows.push(['cov', q % 96, Math.floor(q / 96), +S8.cov[q].toFixed(2), +bc[q].toFixed(2)]); }
console.log('cov diffs', JSON.stringify(rows.slice(0, 40)));
const big = [];
for (let q = 0; q < HW; q++) { let m = 0; for (let c = 0; c < 3; c++) m = Math.max(m, Math.abs(b[c * HW + q] - S8.rad[c * HW + q])); if (m > 0.012) big.push([q % 96, Math.floor(q / 96), +m.toFixed(3), +S8.rad[q].toFixed(3), +b[q].toFixed(3), S8.id[q]]); }
console.log('rad diffs > 0.012', big.length, JSON.stringify(big.slice(0, 25)));
console.log(d.parts.map((p) => [p.cls, p.role, p.kind, +p.x.toFixed(2), +p.z.toFixed(2), +(p.r || p.hx).toFixed(2), +p.y0.toFixed(2), +p.y1.toFixed(2)].join(' ')).join(' | '));
{
  let u0 = 96, u1 = -1, v0 = 24, v1 = -1;
  for (let q = 0; q < HW; q++) if (S8.cov[q] > 0 || bc[q] > 0) { u0 = Math.min(u0, q % 96); u1 = Math.max(u1, q % 96); v0 = Math.min(v0, Math.floor(q / 96)); v1 = Math.max(v1, Math.floor(q / 96)); }
  console.log('ped box', u0, u1, v0, v1);
  let sd = 0, nn = 0;
  for (let v = v0; v <= v1; v++) { let a = '', c = ''; for (let u = u0; u <= u1; u++) { const q = v * 96 + u; a += S8.cov[q].toFixed(2).slice(1) + ' '; c += bc[q].toFixed(2).slice(1) + ' '; sd += bc[q] - S8.cov[q]; } console.log('v' + v, 'S8', a, '| B', c); }
  console.log('sum diff', sd.toFixed(3));
}
