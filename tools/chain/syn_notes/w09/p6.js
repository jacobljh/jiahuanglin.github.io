'use strict';
const root = '/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/synthetic_vision_new';
const SV = require(root + '/street.js'); const L = require(root + '/l09_factory.js');
const pipe = SV.hybrid(SV.SIM0, SV.REAL, {scene:'b',look:'b',sensor:'b',label:'a'}), decl = L.declOf(pipe);
const N = +process.argv[2] || 5000; let nf = 0, zs = [], ns = [];
for (let i = 0; i < N; i++) { const rec = L.make(pipe, L.seedsOf(19000000 + i)); const r = L.INV.find(x => x.id === 'noise').run(rec, decl); if (r.tol > 0) { zs.push((r.v - 1) / (r.tol / L.TOL.z)); ns.push(2 / Math.pow(r.tol / L.TOL.z, 2)); } if (r.fail) { nf++; console.log('fail seed', 19000000 + i, 'ratio', r.v.toFixed(3), 'tol', r.tol.toFixed(3), 'gain', rec.gain.toFixed(2)); } }
zs.sort((a, b) => a - b); console.log('N', N, 'checked', zs.length, 'z min', zs[0].toFixed(2), 'p1', zs[Math.floor(.01*zs.length)].toFixed(2), 'median', zs[Math.floor(.5*zs.length)].toFixed(2), 'p99', zs[Math.floor(.99*zs.length)].toFixed(2), 'max', zs[zs.length-1].toFixed(2), 'mean n', (ns.reduce((a, b) => a + b, 0) / ns.length).toFixed(0), 'fails', nf);
