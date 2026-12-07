// exploration 1: caster equivalence, population stats of the real test set under the rules, baseline detector per rule
const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js')); require(path.join(root, 'tables.js')); require(path.join(root, 'l07_labels.js'));
const L = SV.l07, T = SV.TABLES;
let t0 = Date.now();
// 1. caster equivalence on 30 street frames
let maxd = 0, maxd8 = 0, maxdA = 0;
for (let s = 0; s < 40; s++) {
  const fr = SV.sample(SV.REAL, 800000 + s);
  if (!fr.scene.ped) continue;
  const c = L.cover(fr.scene); for (let i = 0; i < c.length; i++) maxd = Math.max(maxd, Math.abs(c[i] - fr.cov[i]));
  const r8 = SV.render(fr.scene, fr.look, { SSh: 8, SSv: 8, maps: false }).cov, c8 = L.cover(fr.scene, { SSh: 8, SSv: 8 });
  for (let i = 0; i < c.length; i++) maxd8 = Math.max(maxd8, Math.abs(c8[i] - r8[i]));
  const rA = SV.render(fr.scene, fr.look, { only: 'ped', maps: false }).cov, cA = L.cover(fr.scene, { only: 'ped' });
  for (let i = 0; i < c.length; i++) maxdA = Math.max(maxdA, Math.abs(cA[i] - rA[i]));
}
console.log('caster vs stock render: max |diff| modal', maxd, ' 8x8', maxd8, ' amodal', maxdA, (Date.now() - t0) + 'ms');
// 2. test set rows
t0 = Date.now();
const test = SV.real.test(3000); console.log('test set built', Date.now() - t0, 'ms');
const rows = [];
test.forEach((f, i) => { if (f.scene.ped) rows.push({ i, area: f.area, full: f.full, y: f.y, mode: f.mode, z: f.scene.ped.parts[0].z, x: f.scene.ped.parts[0].x }); });
console.log('pedestrian frames', rows.length, 'of', test.length);
const m = T.models['swap@bbba'], model = { dim: SV.DIM, w: m.w, mu: m.mu, sd: m.sd }; t0 = Date.now();
const sc = test.map((f) => SV.score(model, f.x).s); console.log('scored', Date.now() - t0, 'ms');
const rs = rows.map((r) => sc[r.i]);
const thr = m.thrReal;
for (const rule of L.RULES) { const r = L.miss(rows, rs, thr, rule); console.log(rule.padEnd(7), 'n', r.n, 'miss', (100 * r.miss).toFixed(1)); }
// y == frame label check vs frac15
let bad = 0; rows.forEach((r) => { if ((L.counts(r, 'frac15') ? 1 : 0) !== r.y) bad++; }); console.log('frac15 vs y mismatches', bad);
// area distribution
const bins = [0, 1e-9, 1, 3, 6, 10, 20, 40, 1e9]; const cnt = new Array(bins.length - 1).fill(0);
rows.forEach((r) => { for (let b = 0; b < bins.length - 1; b++) if (r.area >= bins[b] && r.area < bins[b + 1]) { cnt[b]++; break; } });
console.log('area bins', bins.join(','), cnt.join(','));
console.log('hidden (area 0):', rows.filter((r) => r.area === 0).length, ' mode emerge', rows.filter((r) => r.mode === 'emerge').length);
