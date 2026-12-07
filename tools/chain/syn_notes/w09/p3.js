'use strict';
const root = '/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/synthetic_vision_new';
const SV = require(root + '/street.js'); const L = require(root + '/l09_factory.js');
const pipe = SV.hybrid(SV.SIM0, SV.REAL, {scene:'a',look:'a',sensor:'a',label:'a'}), decl = L.declOf(pipe);
let shown = 0;
for (let i = 0; i < 1500 && shown < 3; i++) {
  const rec = L.make(pipe, L.seedsOf(19000000 + i)), r = L.stats(rec, decl).mask;
  if (r.fail) { shown++;
    const cov = rec.cov, id = rec.id; let a = 0, su = 0, sv = 0, np = 0, pu = 0, pv = 0;
    for (let v = 0; v < 24; v++) for (let u = 0; u < 96; u++) { const q = v*96+u; if (cov[q] > 0) { a += cov[q]; su += cov[q]*(u+.5); sv += cov[q]*(v+.5); } if (id[q] === rec.pedId) { np++; pu += u+.5; pv += v+.5; } }
    console.log('seed', 19000000 + i, 'd', r.v.toFixed(3), 'area', a, 'np', np, 'du', (su/a - pu/np).toFixed(2), 'dv', (sv/a - pv/np).toFixed(2));
    const lines = [];
    for (let v = 0; v < 24; v++) { let s = ''; for (let u = 0; u < 96; u++) { const q = v*96+u; const c = cov[q], p = id[q] === rec.pedId; s += c > 0 ? (p ? (c >= 1 ? '#' : (c>=.5?'+':'-')) : 'c') : (p ? 'p' : '.'); } if (/[#cp+-]/.test(s)) lines.push(String(v).padStart(2) + ' ' + s); }
    const c0 = Math.min(...lines.map(l => l.slice(3).search(/[#cp+-]/))); console.log(lines.map(l => l.slice(0, 3) + l.slice(3 + c0, 3 + c0 + 24)).join('\n'));
  }
}
