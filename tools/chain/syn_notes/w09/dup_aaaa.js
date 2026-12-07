// which two aaaa frames of the builder's exit run share a pixel digest, and why
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../..'), DIR = path.join(ROOT, 'all_lessons/synthetic_vision_new');
const SV = require(path.join(DIR, 'street.js')); require(path.join(DIR, 'tables.js'));
const L = require(path.join(DIR, 'l09_factory.js'));
const pipe = L.program('aaaa'), decl = L.declOf(pipe), run = L.run(pipe, 1000, 19680000, null);
const seen = new Map(); const pairs = [];
run.rows.forEach((r, i) => { if (seen.has(r.hx)) pairs.push([seen.get(r.hx), i]); else seen.set(r.hx, i); });
console.log('dup pairs', JSON.stringify(pairs), 'batch dup', L.batch(run.rows, decl).dup);
pairs.forEach(([a, b]) => { const ra = run.recs[a], rb = run.recs[b]; console.log(JSON.stringify(Object.keys(ra).slice(0, 30))); console.log('seeds', JSON.stringify(run.rows[a].seeds || run.rows[a]), JSON.stringify(run.rows[b].seeds || run.rows[b])); let same = 0; for (let i = 0; i < ra.x.length; i++) if (ra.x[i] === rb.x[i]) same++; console.log('pixels equal', same, '/', ra.x.length, 'ped a,b', ra.y, rb.y, 'scene', JSON.stringify(ra.scene && ra.scene.objs ? ra.scene.objs.length : ''), JSON.stringify(rb.scene && rb.scene.objs ? rb.scene.objs.length : '')); });
pairs.forEach(([a, b]) => { const ra = run.recs[a], rb = run.recs[b]; ['cov', 'depth', 'range', 'id'].forEach((k) => { let d = 0, mx = 0; for (let i = 0; i < ra[k].length; i++) if (ra[k][i] !== rb[k][i]) { d++; mx = Math.max(mx, Math.abs(ra[k][i] - rb[k][i])); } console.log(k, 'differs at', d, 'of', ra[k].length, 'max |diff|', mx); }); console.log('y', ra.y, rb.y, 'area', ra.area, rb.area, 'full', ra.full, rb.full, 'pedId', ra.pedId, rb.pedId, 'gain', ra.gain, rb.gain); });
