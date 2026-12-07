'use strict';
/* w04 prototype 5: why does the program's own miss rate jump at s >= 1.5?  Re-grade the seed-1 detector of width s with the threshold chosen on bright frames only. */
const fs = require('fs'), path = require('path');
const dir = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(dir, 'street.js')); require(path.join(dir, 'evidence.js')); require(path.join(dir, 'tables.js')); const L = require(path.join(dir, 'l04_light.js'));
const s = +process.argv[2] || 1.5;
const res = s === 1 ? null : JSON.parse(fs.readFileSync(path.join(__dirname, 'results', 'width-' + s + '-1.json'), 'utf8'));
const M = s === 1 ? SV.TABLES.models['swap@abba'] : res.model, model = { dim: 110, w: M.w, mu: M.mu, sd: M.sd }, thrOwn = s === 1 ? M.thrOwn : res.thrOwn;
const pipe = L.program(L.scaleLook(SV.REAL.look, s));
function frames(seed0, n) { const out = []; for (let i = 0; i < n; i++) { const f = L.relight(pipe, seed0 + i, seed0 + i, seed0 + i); out.push({ lum: f.look.lum, y: f.y, area: f.area, sc: SV.score(model, f.x).s }); } return out; }
const val = frames(SV.SEEDS.simVal, 800), test = frames(SV.SEEDS.simTest, 1500);
const thrOf = (set) => SV.thrAtFPR(set.filter((r) => !r.y).map((r) => r.sc), 0.1);
const missOf = (set, thr) => { const p = set.filter((r) => r.y && r.area >= 6); return p.filter((r) => r.sc <= thr).length / p.length; };
const bright = (set) => set.filter((r) => r.lum >= 0.2), dim = (set) => set.filter((r) => r.lum < 0.2);
console.log('s', s, 'thrOwn(table)', thrOwn, 'thr(all val)', thrOf(val).toFixed(3), 'thr(bright val)', thrOf(bright(val)).toFixed(3), 'n bright/dim val', bright(val).length, dim(val).length);
console.log('own miss, pooled threshold      : all', (100 * missOf(test, thrOf(val))).toFixed(1), ' bright', (100 * missOf(bright(test), thrOf(val))).toFixed(1), ' dim', (100 * missOf(dim(test), thrOf(val))).toFixed(1));
console.log('own miss, bright-only threshold : all', (100 * missOf(test, thrOf(bright(val)))).toFixed(1), ' bright', (100 * missOf(bright(test), thrOf(bright(val)))).toFixed(1), ' dim', (100 * missOf(dim(test), thrOf(bright(val)))).toFixed(1));
console.log('false alarms at the pooled threshold: bright', (100 * SV.rate(bright(val).filter((r) => !r.y).map((r) => r.sc), thrOf(val))).toFixed(1), ' dim', (100 * SV.rate(dim(val).filter((r) => !r.y).map((r) => r.sc), thrOf(val))).toFixed(1));
