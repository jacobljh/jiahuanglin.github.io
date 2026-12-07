// w01.js — prototype for 01_bayesian_brain widget 「两条线索，一个后验」 + prose / self-check numbers.
// Model: Gaussian cues V (reads 55) and H (reads 50), optional prior N(45, 3); precision-weighted fusion.
'use strict';
function fuse(sV, sH, prior, s0, m0, xV, xH) {
  xV = xV === undefined ? 55 : xV; xH = xH === undefined ? 50 : xH; m0 = m0 === undefined ? 45 : m0; s0 = s0 || 3;
  var pV = 1 / (sV * sV), pH = 1 / (sH * sH), p0 = prior ? 1 / (s0 * s0) : 0, P = pV + pH + p0;
  var sd = Math.sqrt(1 / P), best = Math.min(sV, sH);
  return { wV: pV / P, wH: pH / P, w0: p0 / P, est: (pV * xV + pH * xH + p0 * m0) / P, sd: sd, ratio: sd / best, narrower: 1 - sd / best };
}
function show(lbl, o) { console.log(lbl.padEnd(14), 'wV', o.wV.toFixed(2), 'wH', o.wH.toFixed(2), 'w0', o.w0.toFixed(2), 'est', o.est.toFixed(2), 'sd', o.sd.toFixed(3), 'ratio', o.ratio.toFixed(3), 'narrower', (100 * o.narrower).toFixed(1) + '%'); }
console.log('== presets');
show('视觉清楚 2,4', fuse(2, 4));
show('一样准 4,4', fuse(4, 4));
show('视觉模糊 8,4', fuse(8, 4));
show('加先验 4,4', fuse(4, 4, true));
console.log('== 反直觉');
show('4 + 12', fuse(4, 12));
show('12 + 4', fuse(12, 4));
show('1 + 12', fuse(1, 12));
console.log('== prose: precisions for 2,4', 1 / 4, 1 / 16, 'sum', 1 / 4 + 1 / 16);
console.log('== prose: ±2σ for σ 4 around 55:', 55 - 8, 55 + 8);
console.log('== self-check 1: σV 3, σH 6');
show('3,6', fuse(3, 6));
console.log('== self-check 2: prior sd shrinks 3 -> 1 (σV=σH=4)');
show('prior sd 3', fuse(4, 4, true, 3)); show('prior sd 1', fuse(4, 4, true, 1));
console.log('== self-check 3 / prose: one cue (55, σ 4) + prior (45, σ 3): gain form');
(function () { var K = 9 / (9 + 16), est = 45 + K * (55 - 45), sd = Math.sqrt(9 * 16 / 25); console.log('K', K.toFixed(2), 'est', est.toFixed(2), 'sd', sd.toFixed(2)); })();
// Ernst & Banks style prediction: if the visual σ doubles the weight falls to ...
show('E&B like 2→8 with H 4', fuse(8, 4));
