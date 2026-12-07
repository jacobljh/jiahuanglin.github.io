const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js')); require(path.join(root, 'evidence.js')); const L = require(path.join(root, 'l03_camera.js'));
const ms = a => { const m = a.reduce((x, y) => x + y, 0) / a.length; const s = Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); return [m, s]; };
const R = 30, n = 16;
const variants = {
  'gamma fitted': (fl, g) => g.gamma,
  'gamma true 2.2': () => 2.2,
  'gamma fitted from dn>0.15': (fl, g) => { const lv = L.levels(fl).filter(o => o.usable && o.dn > 0.15); let sx = 0, sy = 0, sxx = 0, sxy = 0; lv.forEach(o => { const y = Math.log(o.dn) / Math.LN2; sx += o.stop; sy += y; sxx += o.stop * o.stop; sxy += o.stop * y; }); const k = lv.length; return (k * sxx - sx * sx) / (k * sxy - sx * sy); },
};
for (const [name, gf] of Object.entries(variants)) {
  const rec = { gamma: [], fw: [], read: [], kappa: [] };
  for (let r = 0; r < R; r++) {
    const fl = L.flats(L.STOPS, n, 13300000 + r * 1000000); const g = L.fitGamma(fl), gm = gf(fl, g);
    const law = L.fitLaw(L.levels(fl, gm)); rec.gamma.push(gm); rec.fw.push(law.fw); rec.read.push(law.read); rec.kappa.push(law.kappa);
  }
  console.log(name.padEnd(28), Object.keys(rec).map(k => { const [m, s] = ms(rec[k]); return k + ' ' + m.toPrecision(5) + ' ±' + s.toPrecision(2); }).join(' | '));
}
