// explore4.js — §1 table: miss rates of the abba and bbba detectors (table models, seed 1) on three groups of exam pedestrians, and on close step-outs
const path = require('path');
const dir = path.join(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(dir, 'street.js')); require(path.join(dir, 'tables.js')); const L = require(path.join(dir, 'l05_cases.js'));
const T = SV.TABLES, test = SV.real.test(3000);
const groups = (fr) => fr.mode === 'emerge' ? 'step' : (fr.scene.ped.parts[0].z <= 16 ? 'near' : 'far');
for (const key of ['swap@abba', 'swap@bbba']) {
  const m = T.models[key], model = { dim: 110, w: m.w, mu: m.mu, sd: m.sd }, thr = m.thrReal;
  const sc = test.map((fr) => SV.score(model, fr.x).s); const g = { near: [0, 0], far: [0, 0], step: [0, 0] };
  test.forEach((fr, i) => { if (fr.y && fr.area >= 6) { const k = groups(fr); g[k][0]++; if (sc[i] <= thr) g[k][1]++; } });
  console.log(key, 'miss near(open<=16)', (100 * g.near[1] / g.near[0]).toFixed(1), 'n', g.near[0], '| far(open>16)', (100 * g.far[1] / g.far[0]).toFixed(1), 'n', g.far[0], '| step', (100 * g.step[1] / g.step[0]).toFixed(1), 'n', g.step[0]);
  // by band of true z, open only
  const edges = [8, 12, 16, 20, 24.1]; const row = [];
  for (let b = 0; b < 4; b++) { let n = 0, k = 0; test.forEach((fr, i) => { if (fr.y && fr.area >= 6 && fr.mode === 'open') { const z = fr.scene.ped.parts[0].z; if (z >= edges[b] && z < edges[b + 1]) { n++; if (sc[i] <= thr) k++; } } }); row.push((100 * k / n).toFixed(0) + '(' + n + ')'); }
  console.log('   open by 4-m band', row.join(' '));
  // close step-outs and open at same distance, stratified
  const cs = L.realCase('closeStepOut', 500, 15300000), co = L.realCase('closeOpen', 500, 15400000);
  function miss(set) { let n = 0, k = 0; set.forEach((fr) => { if (fr.y && fr.area >= 6) { n++; if (SV.score(model, fr.x).s <= thr) k++; } }); return [n, k / n]; }
  const a = miss(cs.frames), b = miss(co.frames);
  console.log('   close step-outs: counted', a[0], 'of 500 (tries', cs.tries + ') miss', (100 * a[1]).toFixed(1), '| close open: counted', b[0], 'miss', (100 * b[1]).toFixed(1));
}
