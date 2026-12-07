'use strict';
const root = '/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/synthetic_vision_new';
const SV = require(root + '/street.js'); const L = require(root + '/l09_factory.js');
const pipe = SV.hybrid(SV.SIM0, SV.REAL, {scene:'a',look:'a',sensor:'a',label:'a'});
let worst = null;
for (let i = 0; i < 3000; i++) { const rec = L.make(pipe, L.seedsOf(19000000 + i)); if (rec.pedId < 0) continue;
  let nm = 0, mu = 0, mv = 0, np = 0, pu = 0, pv = 0; const cov = rec.cov, id = rec.id;
  for (let v = 0; v < 24; v++) for (let u = 0; u < 96; u++) { const q = v*96+u; if (cov[q] >= .5) { nm++; mu += u+.5; mv += v+.5; } if (id[q] === rec.pedId) { np++; pu += u+.5; pv += v+.5; } }
  if (!nm || !np) continue; const du = mu/nm - pu/np, dv = mv/nm - pv/np; const d = Math.max(Math.abs(du), Math.abs(dv)); if (!worst || d > worst.d) worst = { d, du, dv, i, rec }; }
const rec = worst.rec; console.log('worst', worst.d.toFixed(2), 'du', worst.du.toFixed(2), 'dv', worst.dv.toFixed(2), 'seed', 19000000 + worst.i, 'area', rec.area, 'full', rec.full);
const lines = []; for (let v = 0; v < 24; v++) { let s = ''; for (let u = 0; u < 96; u++) { const q = v*96+u, c = rec.cov[q], p = rec.id[q] === rec.pedId; s += c >= .5 ? (p ? '#' : 'M') : (p ? 'P' : (c > 0 ? 'c' : (rec.id[q] >= 0 ? 'o' : '.'))); } lines.push(String(v).padStart(2) + ' ' + s); }
console.log(lines.join('\n').replace(/\.{20,}/g, '…'));
