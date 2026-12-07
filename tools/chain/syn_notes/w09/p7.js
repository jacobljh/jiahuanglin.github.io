'use strict';
const root = '/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/synthetic_vision_new';
const SV = require(root + '/street.js'); const L = require(root + '/l09_factory.js');
const pipe = SV.hybrid(SV.SIM0, SV.REAL, {scene:'b',look:'b',sensor:'b',label:'a'}), decl = L.declOf(pipe);
const M = L.INV.find(x => x.id === 'mask');
for (let i = 0; i < 5000; i++) { const rec = L.make(pipe, L.seedsOf(19000000 + i)); const r = M.run(rec, decl); if (r.fail) { console.log('seed', 19000000 + i, 'bad', r.v, 'area', rec.area, 'full', rec.full);
  const lines = []; for (let v = 0; v < 24; v++) { let s = ''; for (let u = 0; u < 96; u++) { const q = v*96+u, c = rec.cov[q], p = rec.id[q] === rec.pedId; s += c > 0 ? (p ? '#' : 'c') : (p ? 'P' : (rec.id[q] >= 0 ? 'o' : '.')); } if (/[#cP]/.test(s)) lines.push(String(v).padStart(2) + ' ' + s); }
  const c1 = Math.min(...lines.map(l => l.slice(3).search(/[#cP]/))); console.log(lines.map(l => l.slice(0, 3) + l.slice(3 + Math.max(0, c1 - 6), 3 + Math.max(0, c1 - 6) + 34)).join('\n')); } }
