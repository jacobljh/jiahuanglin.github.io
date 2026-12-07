// checks/11.js — every number lesson 11 quotes. Run: node tools/moe_qa/checks/11.js
// The flip simulation is the page's own code: the block between /* core:begin */ and /* core:end */ is extracted
// from the HTML and run here, then the widget's readouts are read back through dom_probe at the default setting.
const fs = require('fs'), path = require('path');
const MOE = require('../../../all_lessons/moe/moe_lab.js');
const PAGE = path.join(__dirname, '../../../all_lessons/moe/11_stability_at_scale.html');
const html = fs.readFileSync(PAGE, 'utf8');
const core = html.split('/* core:begin */')[1].split('/* core:end */')[0];
const C = new Function('MOE', core + '; return { makeLogits, refSets, flipFrac, median, spacing, boundaryLogit, roundTo, KEEP, T, SS };')(MOE);

console.log('relative rounding bound (half an ulp at 1): bf16 2^-8 =', (100 * Math.pow(2, -8)).toFixed(2) + '%',
  ' fp16 2^-11 =', (100 * Math.pow(2, -11)).toFixed(3) + '%', ' fp32 2^-24 =', Math.pow(2, -24).toExponential(1));
console.log('bf16 spacing in [1,2):', Math.pow(2, -7), 'max error', Math.pow(2, -8).toFixed(4),
  '| in [8,16):', Math.pow(2, 3 - 7), 'max error', (Math.pow(2, 3 - 7) / 2).toFixed(3), '| in [2,4):', Math.pow(2, 1 - 7).toFixed(4));
// power-of-two invariance of rounding
let ok = true; const r = MOE.rng(5);
for (let i = 0; i < 100000; i++) { const x = 40 * (r() - 0.5); if (C.roundTo(2 * x, 7) !== 2 * C.roundTo(x, 7)) ok = false; }
console.log('roundTo(2x) === 2*roundTo(x) for 100k random x (bf16):', ok);

function table(E, k, ss) {
  const W = C.makeLogits(E), R = C.refSets(W, k);
  console.log(`E=${E} k=${k}: median boundary gap ${C.median(R.gap).toFixed(4)}`);
  const out = {};
  ss.forEach(s => {
    const z = C.boundaryLogit(W, R, s), f = {};
    ['bf16', 'fp16', 'fp32'].forEach(p => { f[p] = C.flipFrac(W, R, s, C.KEEP[p]); });
    out[s] = f;
    console.log(`  s ${String(s).padEnd(5)} boundary logit ${z.toFixed(2).padStart(6)}  bf16 spacing ${C.spacing(z, 7)}  flipped bf16 ${(100 * f.bf16).toFixed(1)}%  fp16 ${(100 * f.fp16).toFixed(1)}%  fp32 ${(100 * f.fp32).toFixed(2)}%  bf16/fp16 ${(f.bf16 / f.fp16).toFixed(1)}x`);
  });
  return { W, R, out };
}
const D = table(256, 8, [0.25, 1, 4, 8, 16, 64]);
console.log('  bf16 spacing near the boundary at s=0.25 / median gap:', (0.015625 / C.median(D.R.gap)).toFixed(2));
let anyFp32 = 0; C.SS.forEach(s => { anyFp32 += C.flipFrac(D.W, D.R, s, 23); });
console.log('  fp32 flips summed over all 9 sizes (E=256, k=8):', anyFp32);
table(16, 2, [8]);

// the widget at its default setting (s = 8, E = 256, k = 8, bf16), read through the page itself
const { loadPage } = require('../../chain/dom_probe.js');
const page = loadPage(PAGE);
if (page.problems.length) console.log('page problems:', page.problems);
console.log('widget default readouts: flipped', page.text('w11-f'), '| boundary logit', page.text('w11-z'), '| spacing', page.text('w11-st'),
  '| gap', page.text('w11-g'), '| spacing/gap', page.text('w11-r'));
page.set('w11-p', 'fp16'); console.log('widget fp16 at s=8:', page.text('w11-f'));
page.set('w11-p', 'fp32'); console.log('widget fp32 at s=8:', page.text('w11-f'));
page.set('w11-p', 'bf16'); page.set('w11-e', 0); page.set('w11-k', 2);
console.log('widget E=16 k=2 bf16 at s=8:', page.text('w11-f'), '| gap', page.text('w11-g'));
// timing of the heaviest recompute (E = 256, k = 8: three precisions x 9 sizes)
const t0 = process.hrtime.bigint();
const W2 = C.makeLogits(256), R2 = C.refSets(W2, 8);
C.SS.forEach(s => ['bf16', 'fp16', 'fp32'].forEach(p => C.flipFrac(W2, R2, s, C.KEEP[p])));
console.log('heaviest curve recompute (node):', (Number(process.hrtime.bigint() - t0) / 1e6).toFixed(0), 'ms');
// §1: uniform scaling of the whole logit (level and spread together). Powers of two: exact. Other factors: the rate
// wobbles with where values fall inside a binade but does not trend.
[0.25, 1, 8].forEach(s => {
  const row = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 3, 5].map(c => {
    const Wc = { E: D.W.E, m: D.W.m.map(x => x * c), g: D.W.g.map(x => x * c) };
    return c + ':' + (100 * C.flipFrac(Wc, D.R, s, 7)).toFixed(1) + '%';
  });
  console.log(`whole-logit scale factor c at s=${s} (bf16, E=256 k=8): ${row.join(' ')}`);
});
