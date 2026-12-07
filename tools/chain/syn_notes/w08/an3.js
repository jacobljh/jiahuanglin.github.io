'use strict';
const fs = require('fs'), path = require('path'); const ROOT = path.resolve(__dirname, '../../../..'), DIR = path.join(ROOT, 'all_lessons/synthetic_vision_new');
const SV = require(path.join(DIR, 'street.js')); const L = require(path.join(DIR, 'l08_blender.js'));
const HW = 2304, C = path.join(__dirname, 'cache');
const descs = JSON.parse(fs.readFileSync(path.join(__dirname, 'scenes/frames24.json'), 'utf8'));
const t0 = Date.now(); const S16 = descs.map((d) => L.streetRender(d, 16)); console.log('street16 ms', Date.now() - t0);
const S2 = descs.map((d) => L.streetRender(d, 2));
const err = (a, b) => { const e = new Float32Array(HW); for (let q = 0; q < HW; q++) e[q] = (Math.abs(a[q] - b[q]) + Math.abs(a[HW + q] - b[HW + q]) + Math.abs(a[2 * HW + q] - b[2 * HW + q])) / 3; return e; };
const stat = (es) => { let s = 0, n = 0; const all = []; es.forEach((e) => { for (let q = 0; q < HW; q++) { s += e[q]; n++; all.push(e[q]); } }); all.sort((a, b) => a - b); return { mean: +(s / n).toFixed(5), p99: +all[Math.floor(0.99 * n)].toFixed(4), max: +all[n - 1].toFixed(3), over1: +(all.filter((x) => x > 0.01).length / n).toFixed(4) }; };
const get = (tag, key) => { const B = L.readBin(path.join(C, tag)); return Array.from({ length: B.meta.n }, (_, i) => B[key].data.subarray(i * (key === 'rad' ? 3 : 1) * HW, (i + 1) * (key === 'rad' ? 3 : 1) * HW)); };
const k2 = get('cmp24_k2', 'rad'), k12 = get('cmp24_k12', 'rad'), k12b = get('cmp24_k12b', 'rad'), hi = get('cmp24_k12hi', 'rad');
console.log('k2 (defaults but pose, rows) vs S16', JSON.stringify(stat(k2.map((r, i) => err(r, S16[i].rad)))));
console.log('k12 vs S16', JSON.stringify(stat(k12.map((r, i) => err(r, S16[i].rad)))));
console.log('k12 vs S2', JSON.stringify(stat(k12.map((r, i) => err(r, S2[i].rad)))));
console.log('S2 vs S16', JSON.stringify(stat(S2.map((r, i) => err(r.rad, S16[i].rad)))));
console.log('noise k12 vs k12b', JSON.stringify(stat(k12.map((r, i) => err(r, k12b[i])))));
console.log('k12 vs hi', JSON.stringify(stat(k12.map((r, i) => err(r, hi[i])))));
console.log('hi vs S16 (systematic)', JSON.stringify(stat(hi.map((r, i) => err(r, S16[i].rad)))));
// coverage areas
const cB = get('cmp24_k12', 'cov'), am = get('cmp24_k12', 'amod'), cH = get('cmp24_k12hi', 'cov');
let rows = [];
descs.forEach((d, i) => { if (!d.ped) return; const sv = L.streetRender(d, 16), sa = L.streetRender(d, 16, { only: 'ped', maps: true }); let a = 0, b = 0, h = 0, fs_ = 0, fb = 0; for (let q = 0; q < HW; q++) { a += sv.cov[q]; b += cB[i][q]; h += cH[i][q]; fs_ += sa.cov[q]; fb += am[i][q]; } rows.push([i, +a.toFixed(2), +b.toFixed(2), +h.toFixed(2), +fs_.toFixed(2), +fb.toFixed(2)]); });
console.log('cov area: scene, street16, blender64, blender1024, silhouette street16, silhouette blender', rows.length); console.log(rows.map((r) => r.join(' ')).join(' | '));
// path
const pp = JSON.parse(fs.readFileSync(path.join(__dirname, 'jobs/path_pick.json'), 'utf8'));
for (let k = 0; k <= 12; k++) { const B = get('path_k' + k, 'rad'); console.log('path k', k, [pp.a, pp.b].map((idx, j) => JSON.stringify(stat([err(B[j], S16[idx].rad)]))).join('  ')); }
