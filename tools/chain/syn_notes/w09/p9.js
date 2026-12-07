'use strict';
const root = '/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/synthetic_vision_new';
const SV = require(root + '/street.js'); const L = require(root + '/l09_factory.js');
const pipe = SV.hybrid(SV.SIM0, SV.REAL, {scene:'b',look:'b',sensor:'b',label:'a'}), decl = L.declOf(pipe), NZ = L.INV.find(x => x.id === 'noise');
// per-frame (ratio, n) pairs: the invariant returns v=ratio and tol=z*sqrt(2/n) -> n = 2*(z/tol)^2
function pairs(gen, N, s0) { const out = []; for (let i = 0; i < N; i++) { const r = NZ.run(gen(L.seedsOf(s0 + i)), decl); if (r.tol > 0) out.push([r.v, 2 * Math.pow(L.TOL.z / r.tol, 2)]); } return out; }
const clean = pairs(sd => L.make(pipe, sd), 4000, 19400000), fault = pairs(sd => L.make(SV.clone(pipe) && (function(){const q = SV.clone(pipe); q.sensor.read = 0; return q;})(), sd), 1000, 19500000);
function pool(a) { let s = 0, n = 0; a.forEach(([r, w]) => { s += r * w; n += w; }); return [s / n, n]; }
for (const B of [50, 100, 200]) { const ms = []; for (let i = 0; i + B <= clean.length; i += B) ms.push(pool(clean.slice(i, i + B))[0]); const m = ms.reduce((a, b) => a + b, 0) / ms.length, sd = Math.sqrt(ms.reduce((a, b) => a + (b - m) ** 2, 0) / ms.length);
  const fm = []; for (let i = 0; i + B <= fault.length; i += B) fm.push(pool(fault.slice(i, i + B))[0]);
  console.log('batch', B, 'clean pooled ratio mean', m.toFixed(4), 'sd', sd.toFixed(4), 'min', Math.min(...ms).toFixed(4), 'max', Math.max(...ms).toFixed(4), '| read-missing pooled ratios', fm.map(x => x.toFixed(3)).join(' ')); }
console.log('frames with noise check', clean.length / 4000, 'mean n', (clean.reduce((a, b) => a + b[1], 0) / clean.length).toFixed(0));
