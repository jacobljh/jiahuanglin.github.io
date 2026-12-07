// w02.js — prototype of the lesson-02 widget (细胞的尺寸账) and the page/self-check arithmetic.
// sphere: S/V = 3/r, diffusion to centre t = r²/(6D)
// rod (radius a = 0.5 µm, length 2r, with end caps): S/V = 2/a + 2/L, t = a²/(4D)
// big vacuole: outer radius r, living shell thickness h = 1 µm: S/V = 3r²/(r³ − (r−h)³), t = h²/(2D) (1-D across the layer)
// supply/demand = (S/V)/(3/r_max), r_max = 20/m µm (示意: a 20-µm sphere is just fed at demand ×1)
'use strict';
const RL = [0.5, 1, 2, 5, 10, 20, 50, 100, 200, 375, 500, 1000, 2000, 5000];
const A = 0.5, H = 1;
function geo(shape, r) {
  if (shape === 'rod') { const L = 2 * r; return { sv: 2 / A + 2 / L, half: A, dim: 2 }; }
  if (shape === 'shell' && r > H) return { sv: 3 * r * r / (r ** 3 - (r - H) ** 3), half: H, dim: 1 };
  return { sv: 3 / r, half: r, dim: 3 };
}
function tdiff(g, D) { return g.half * g.half / (2 * g.dim * D); }
function split(shape, r, N) {
  if (shape === 'rod') { const L = 2 * r; return (2 * Math.PI * A * L + N * 2 * Math.PI * A * A) / (2 * Math.PI * A * L + 2 * Math.PI * A * A); }
  if (shape === 'shell' && r > H) {
    const vl = (r ** 3 - (r - H) ** 3) / N; // per piece, in units of 4π/3
    let lo = 0, hi = r; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; const v = m > H ? m ** 3 - (m - H) ** 3 : m ** 3; if (v > vl) hi = m; else lo = m; }
    return N * hi * hi / (r * r);
  }
  return Math.cbrt(N);
}
const fmtT = t => t < 1 ? (t * 1000).toFixed(t < 0.01 ? 3 : 1) + ' ms' : t < 120 ? t.toFixed(1) + ' s' : t < 7200 ? (t / 60).toFixed(1) + ' min' : (t / 3600).toFixed(1) + ' h';
for (const D of [1000, 10]) for (const shape of ['sphere', 'rod', 'shell']) for (const r of [1, 10, 20, 375, 5000]) {
  const g = geo(shape, r);
  console.log(`D=${D} ${shape} r=${r}: S/V=${g.sv.toFixed(4)} t=${fmtT(tdiff(g, D))} supply/demand(m=1)=${(g.sv * 20 / 3).toFixed(3)} split8 surface ×${split(shape, r, 8).toFixed(3)}`);
}
// bionumbers check: protein D=10, x²/6D for 1 µm and 20 µm
console.log('protein 1 µm:', (1 / 60).toFixed(3), 's; 20 µm:', (400 / 60).toFixed(1), 's');
// self-check: r=20, m=2 → need S/V doubled → split into 8 (r=10) → supply/demand = 1
console.log('SC1: r=20 m=1 s/d', (3 / 20 * 20 / 3).toFixed(2), '; m=2 s/d', (3 / 20 * 10 / 3).toFixed(2), '; after splitting into 8 (r=10) s/d', (3 / 10 * 10 / 3).toFixed(2));
console.log('SC2: shell r=375 m=1 s/d', (geo('shell', 375).sv * 20 / 3).toFixed(2), ' vs solid sphere', (geo('sphere', 375).sv * 20 / 3).toFixed(3), ' ratio', (geo('shell', 375).sv / geo('sphere', 375).sv).toFixed(0));
console.log('doubling r: S/V ratio 0.5, diffusion time ×4');
// human cell count check: 3.0e13
