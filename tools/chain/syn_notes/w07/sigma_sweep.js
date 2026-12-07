// does the 'soft mask helps' result depend on the blur width?  seeds 1..3, exam miss, sigma in a few values (own assurance, not shipped)
const path = require('path'); const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(root + '/street.js'); require(root + '/tables.js'); const L = require(root + '/l07_labels.js');
const PIPE = SV.hybrid(SV.SIM0, SV.REAL, { scene: 'b', look: 'b', sensor: 'b', label: 'a' });
const test = SV.real.test(3000), val = SV.real.val(1500);
const r5 = (x) => +Number(x).toPrecision(5);
const sigmas = process.argv.slice(2).map(Number);
for (const sg of sigmas) {
  const out = [];
  for (const seed of [1, 2, 3]) {
    const frames = SV.makeSet(PIPE, 1600, SV.SEEDS.train + seed * 100000), strips = frames.map((f) => (sg > 0 ? L.strip(f, { blur: sg }) : f));
    const m0 = SV.train(strips, { seed }), m = { dim: m0.dim, w: Array.from(m0.w, r5), mu: Array.from(m0.mu, r5), sd: Array.from(m0.sd, r5) };
    const sV = SV.scoreSet(m, val), neg = sV.filter((_, i) => !val[i].y), thr = SV.thrAtFPR(neg, 0.1), sT = SV.scoreSet(m, test), ex = SV.exam(test, sT, { thr });
    out.push(+(100 * ex.miss).toFixed(1));
  }
  console.log('sigma', sg, 'exam miss seeds 1-3', out.join(' '), 'mean', (out.reduce((a, b) => a + b, 0) / 3).toFixed(1));
}
