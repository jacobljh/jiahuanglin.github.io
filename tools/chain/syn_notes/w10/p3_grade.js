// prototype: grading arithmetic from stored models: paired vs unpaired, threshold error
const path = require('path'); const D = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(D + '/street.js'); require(D + '/tables.js'); require(D + '/evidence.js');
const T = SV.TABLES;
const mod = (k) => ({ dim: 110, w: T.models[k].w, mu: T.models[k].mu, sd: T.models[k].sd });
const test = SV.real.test(3000), val = SV.real.val(1500);
const ex = test.map((f, i) => f.y && f.area >= 6 ? i : -1).filter(i => i >= 0);
console.log('exam pedestrians', ex.length, 'of', test.length, 'val negatives', val.filter(f => !f.y).length);
const sc = {}; for (const k of ['swap@aaba', 'swap@abba', 'swap@bbba', 'real@1600']) { const m = mod(k); sc[k] = { t: test.map(f => SV.score(m, f.x).s), v: val.map(f => SV.score(m, f.x).s), thr: T.models[k].thrReal }; }
const hits = (k) => ex.map(i => sc[k].t[i] > sc[k].thr ? 1 : 0);
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
for (const [a, b] of [['swap@aaba', 'swap@abba'], ['swap@abba', 'swap@bbba'], ['swap@bbba', 'real@1600']]) {
  const ha = hits(a), hb = hits(b), n = ha.length, pa = 1 - mean(ha), pb = 1 - mean(hb);
  let bb = 0, cc = 0; for (let i = 0; i < n; i++) { if (ha[i] && !hb[i]) bb++; if (!ha[i] && hb[i]) cc++; }
  const sdP = Math.sqrt((bb + cc) / (n * n) - Math.pow(bb - cc, 2) / (n * n * n)), sdU = Math.sqrt(pa * (1 - pa) / n + pb * (1 - pb) / n);
  console.log(a, b, 'miss', pa.toFixed(4), pb.toFixed(4), 'diff', (pa - pb).toFixed(4), 'sd paired', sdP.toFixed(4), 'unpaired', sdU.toFixed(4), 'discordant', bb, cc, 'ratio of variances', (sdU * sdU / (sdP * sdP)).toFixed(2));
}
// threshold: miss versus false alarm rate for bbba
const k = 'swap@bbba'; const negV = sc[k].v.filter((_, i) => !val[i].y).sort((a, b) => a - b);
const missAt = (thr) => 1 - mean(ex.map(i => sc[k].t[i] > thr ? 1 : 0));
for (const fa of [0.05, 0.08, 0.1, 0.12, 0.15]) { const thr = SV.thrAtFPR(negV, fa); console.log('fa', fa, 'thr', thr.toFixed(3), 'miss', missAt(thr).toFixed(4)); }
// pool of pedestrian-free frames
const mk = (seed0, n) => { const o = []; for (let i = 0; i < n; i++) o.push(SV.sample(SV.REAL, seed0 + i, { ped: false })); return o; };
const pool = mk(20400000, 6000), mm = mod(k), ps = pool.map(f => SV.score(mm, f.x).s);
const rng = SV.rng(77);
for (const M0 of [50, 150, 500, 1500]) {
  const miss = [], fa = []; 
  for (let r = 0; r < 400; r++) { const s = []; for (let i = 0; i < M0; i++) s.push(ps[Math.floor(rng() * ps.length)]); const thr = SV.thrAtFPR(s, 0.1); miss.push(missAt(thr)); fa.push(ps.filter(v => v > thr).length / ps.length); }
  const sd = a => { const m = mean(a); return Math.sqrt(mean(a.map(x => (x - m) ** 2))); };
  console.log('M0', M0, 'sd miss', sd(miss).toFixed(4), 'mean miss', mean(miss).toFixed(4), 'sd FA', sd(fa).toFixed(4), 'mean FA', mean(fa).toFixed(4));
}
console.log('pool FA at the val threshold', (ps.filter(v => v > sc[k].thr).length / ps.length).toFixed(4));
