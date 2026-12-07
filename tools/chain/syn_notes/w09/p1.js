'use strict';
const root = '/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/synthetic_vision_new';
const SV = require(root + '/street.js'); const L = require(root + '/l09_factory.js');
console.log('empty', L.hash64(''), 'want cbf29ce484222325');
console.log('a', L.hash64('a'), 'want af63dc4c8601ec8c');
console.log('foobar', L.hash64('foobar'), 'want 85944171f73967e8');
const pipe = SV.hybrid(SV.SIM0, SV.REAL, {scene:'b',look:'b',sensor:'b',label:'a'});
let same = 0, n = 50;
for (let i = 0; i < n; i++) { const s = 19000000 + i, a = SV.sample(pipe, s), b = L.make(pipe, L.seedsOf(s));
  let ok = a.y === b.y && a.area === b.area && a.full === b.full;
  for (let j = 0; j < a.x.length; j++) if (a.x[j] !== b.x[j]) { ok = false; break; }
  for (let j = 0; j < a.cov.length; j++) if (a.cov[j] !== b.cov[j] || a.depth[j] !== b.depth[j] || a.range[j] !== b.range[j] || a.id[j] !== b.id[j]) { ok = false; break; }
  if (ok) same++; }
console.log('make == sample', same, '/', n);
const t0 = process.hrtime.bigint(); for (let i = 0; i < 200; i++) L.digest(L.make(pipe, L.seedsOf(19000000 + i))); console.log('make+digest ms', Number(process.hrtime.bigint() - t0) / 1e6 / 200);
const r = L.make(pipe, L.seedsOf(19000007)); console.log(JSON.stringify(L.row(r, 'train')), L.cfgHash(pipe), L.golden(pipe));
let gmin = 9, gmax = 0; for (let i = 0; i < 300; i++) { const q = L.make(pipe, L.seedsOf(19000000 + i)); gmin = Math.min(gmin, q.gain); gmax = Math.max(gmax, q.gain); } console.log('gain range', gmin, gmax);
