const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js')); require(path.join(root, 'evidence.js')); const L = require(path.join(root, 'l03_camera.js'));
const R = +process.argv[2] || 30;
const ms = a => { const m = a.reduce((x, y) => x + y, 0) / a.length; const s = Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); return [m, s]; };
for (const n of [1, 2, 4, 8, 16, 32]) {
  const t0 = Date.now(), rec = { gamma: [], fw: [], read: [], kappa: [], blur: [] };
  for (let r = 0; r < R; r++) {
    const fl = L.flats(L.STOPS, n, 13300000 + r * 1000000);
    const g = L.fitGamma(fl), lv = L.levels(fl, g.gamma), law = L.fitLaw(lv);
    const ed = L.fitEdge(L.edge(n, 13310000 + r * 1000000), g.gamma);
    rec.gamma.push(g.gamma); rec.fw.push(law.fw); rec.read.push(law.read); rec.kappa.push(law.kappa); rec.blur.push(ed.sigma);
  }
  const out = Object.keys(rec).map(k => { const [m, s] = ms(rec[k]); return k + ' ' + m.toPrecision(5) + ' ±' + s.toPrecision(2); });
  console.log('n=' + n, out.join(' | '), 'sec', ((Date.now() - t0) / 1000).toFixed(1));
}
