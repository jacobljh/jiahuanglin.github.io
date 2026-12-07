const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js')); require(path.join(root, 'evidence.js')); const L = require(path.join(root, 'l03_camera.js'));
const ms = a => { const m = a.reduce((x, y) => x + y, 0) / a.length; const s = Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); return [m, s]; };
let t0 = Date.now(); const logs = SV.evidence.logs(8000, 13500000); console.log('logs ms', Date.now() - t0);
const pr = L.exposureLevels(logs, 2.1987);
for (const m of [10, 30, 100, 300, 1000]) {
  const rec = { target: [], maxGain: [], cap: [], minG: [] };
  for (let s = 0; s + m <= pr.length; s += m) { const e = L.fitExposure(pr.slice(s, s + m)); rec.target.push(e.target); rec.maxGain.push(e.maxGain); rec.cap.push(e.capShare); rec.minG.push(e.minGain); }
  console.log('logs', m, 'reps', rec.target.length, Object.keys(rec).map(k => { const [mm, s] = ms(rec[k]); return k + ' ' + mm.toPrecision(5) + ' ±' + s.toPrecision(2); }).join(' | '), 'maxGain min over reps', Math.min(...rec.maxGain));
}
const g = pr.map(p => p.gain).sort((a, b) => a - b); const q = p => g[Math.floor(p * (g.length - 1))];
console.log('8000 logs gain quantiles', [0, .05, .25, .5, .75, .95, 1].map(p => q(p).toFixed(2)).join(' '), 'cap share', g.filter(x => x > 7.999).length / g.length);
// the hyperbola: gain*level for uncapped
const mid = pr.filter(p => p.gain < 7.999); const post = mid.map(p => p.post).sort((a, b) => a - b);
console.log('post-gain level quantiles of uncapped', [0, .01, .05, .25, .5, .75, .95, 1].map(p => post[Math.floor(p * (post.length - 1))].toFixed(4)).join(' '));
const lev = pr.map(p => p.level).sort((a, b) => a - b); console.log('level (at gain 1) quantiles', [0, .05, .25, .5, .75, .95, 1].map(p => lev[Math.floor(p * (lev.length - 1))].toFixed(4)).join(' '));
