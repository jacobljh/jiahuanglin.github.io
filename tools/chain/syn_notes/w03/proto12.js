const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js')); require(path.join(root, 'evidence.js')); const L = require(path.join(root, 'l03_camera.js'));
const W = 96, H = 24, HW = W * H, g = 2.1987;
const frames = L.edge(32, 13750000), widths = [], fits = L.fitEdge(frames, g);
frames.forEach(x => {
  const t = new Float64Array(W); for (let i = 0; i < W; i++) { let s = 0; for (let c = 0; c < 3; c++) for (let v = 0; v < H; v++) s += Math.pow(x[c * HW + v * W + i], g); t[i] = s / (3 * H); }
  let lo = 0, hi = 0; for (let i = 0; i < 20; i++) { lo += t[i] / 20; hi += t[W - 1 - i] / 20; } for (let i = 0; i < W; i++) t[i] = (t[i] - lo) / (hi - lo);
  const cross = lvl => { for (let i = 1; i < W; i++) if (t[i - 1] < lvl && t[i] >= lvl) return (i - 1 + 0.5) + (lvl - t[i - 1]) / (t[i] - t[i - 1]); return NaN; };
  widths.push(cross(0.9) - cross(0.1));
});
const m = a => a.reduce((x, y) => x + y, 0) / a.length, sd = a => Math.sqrt(a.reduce((x, y) => x + (y - m(a)) ** 2, 0) / (a.length - 1));
console.log('10-90 widths: mean', m(widths).toFixed(3), 'sd', sd(widths).toFixed(3), 'min', Math.min(...widths).toFixed(2), 'max', Math.max(...widths).toFixed(2), ' naive sigma mean', (m(widths) / 2.5631).toFixed(3), 'sd', (sd(widths) / 2.5631).toFixed(3));
console.log('fit sigma mean', fits.sigma.toFixed(4), 'sd of per-frame', sd(fits.per).toFixed(4));
// width predicted for sigma=0.7 gaussian + pixel footprint: Gaussian cdf difference
const phiInv = p => { let lo = -8, hi = 8; for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (L.Phi(mid) < p) lo = mid; else hi = mid; } return (lo + hi) / 2; };
console.log('Phi^-1(0.9)', phiInv(0.9).toFixed(4), '2*', (2 * phiInv(0.9)).toFixed(4));
console.log('widths for sigma .7 (gaussian alone)', (2.5631 * 0.7).toFixed(3), 'with box footprint sqrt(.49+1/12)', (2.5631 * Math.sqrt(0.49 + 1 / 12)).toFixed(3));
