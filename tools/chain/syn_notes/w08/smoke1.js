'use strict';
// smoke test: describe a few scenes, render them in Blender with every clause set, compare with the Street renderer
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const ROOT = path.resolve(__dirname, '../../../..'), DIR = path.join(ROOT, 'all_lessons/synthetic_vision_new');
const SV = require(path.join(DIR, 'street.js')); const L = require(path.join(DIR, 'l08_blender.js'));
const BLENDER = '/Applications/Blender.app/Contents/MacOS/Blender';
const seeds = (process.argv[2] || '100001,100002,100003,100004,100005,100006').split(',').map(Number), k = +(process.argv[3] || 12), over = process.argv[4] || '{}', tag = process.argv[5] || 'smoke';
const descs = seeds.map((s) => L.describe(s));
const sf = path.join(__dirname, 'scenes', tag + '.json'); fs.writeFileSync(sf, JSON.stringify(descs));
const out = path.join(__dirname, 'cache', tag);
const t0 = Date.now();
const r = spawnSync(BLENDER, ['--background', '--factory-startup', '--python', path.join(ROOT, 'tools/syn_blender/render_frames.py'), '--', '--desc', sf, '--out', out, '--k', String(k), '--over', over, '--want', 'rad,cov,amod'], { encoding: 'utf8' });
if (r.status !== 0 || !fs.existsSync(out + '.bin')) { console.log((r.stdout + r.stderr).split('\n').filter((l) => /Error|Traceback|File|rror/.test(l)).slice(0, 20).join('\n')); process.exit(1); }
console.log('blender seconds', ((Date.now() - t0) / 1000).toFixed(1));
const B = L.readBin(out), HW = 24 * 96;
const stat = (e) => { const a = Array.from(e).sort((x, y) => x - y); return { mean: +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(5), p99: +a[Math.floor(0.99 * a.length)].toFixed(4), max: +a[a.length - 1].toFixed(4) }; };
descs.forEach((d, i) => {
  const b = B.rad.data.subarray(i * 3 * HW, (i + 1) * 3 * HW);
  const s2 = L.streetRender(d, 2).rad, s8 = L.streetRender(d, 8).rad;
  const e = (a, c) => { const o = new Float32Array(3 * HW); for (let q = 0; q < 3 * HW; q++) o[q] = Math.abs(a[q] - c[q]); return o; };
  const cv = L.streetRender(d, 8).cov, bc = B.cov.data.subarray(i * HW, (i + 1) * HW);
  let ca = 0, cb = 0; for (let q = 0; q < HW; q++) { ca += cv[q]; cb += bc[q]; }
  console.log(seeds[i], 'ped', d.ped, 'blender-vs-street8', JSON.stringify(stat(e(b, s8))), 'blender-vs-street2', JSON.stringify(stat(e(b, s2))), 'street2-vs-street8', JSON.stringify(stat(e(s2, s8))), 'cov area street8', ca.toFixed(2), 'blender', cb.toFixed(2));
});
