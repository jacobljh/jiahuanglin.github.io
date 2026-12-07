#!/usr/bin/env node
/* checks_cv/16.js — recomputes every computed number in 16_making_and_repairing_images.html and asserts the widget
 * readouts quoted by "What to try".   node tools/vision_qa/checks_cv/16.js   (from the repo root; light, no lock)
 * Prints "label value" lines; exits 1 on any mismatch.
 */
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const DIR = path.join(ROOT, 'all_lessons/computer_vision');
const PL = require(path.join(DIR, 'packline.js'));
const R16 = require(path.join(DIR, 'l16_restore.js'));
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
let bad = 0;
function eq(label, got, want) {
  const g = String(got);
  console.log(label + ' ' + g + (g === String(want) ? '' : '   <-- MISMATCH, prose says ' + want));
  if (g !== String(want)) bad++;
}

/* §2 the noising step, beta = 0.02 */
eq('keep_per_step', Math.sqrt(0.98).toFixed(2), '0.99');
eq('noise_per_step', Math.sqrt(0.02).toFixed(2), '0.14');
eq('left_after_100', Math.pow(Math.sqrt(0.98), 100).toFixed(2), '0.36');
eq('left_after_500', Math.pow(Math.sqrt(0.98), 500).toFixed(3), '0.006');
/* §3 Azizi et al. 2023 as quoted (rounded from 76.39 / 78.17 / 69.24 / -2.69) */
eq('azizi_rounded', [76.39, 78.17, 69.24, 2.69].map((x) => x.toFixed(1)).join(','), '76.4,78.2,69.2,2.7');
eq('azizi_gain', (78.17 - 76.39).toFixed(1), '1.8');
/* §4 the tiny blur example */
const k = [0.25, 0.5, 0.25];
const blur = (a) => a.map((_, i) => k[0] * a[(i + a.length - 1) % a.length] + k[1] * a[i] + k[2] * a[(i + 1) % a.length]);
eq('blur_bars', blur([1, 0, 1, 0, 1, 0]).join(','), '0.5,0.5,0.5,0.5,0.5,0.5');
eq('blur_grey', blur([0.5, 0.5, 0.5, 0.5, 0.5, 0.5]).join(','), '0.5,0.5,0.5,0.5,0.5,0.5');
/* §5 the scan line: 100 mm at 1.6 px/mm, 1.25 mm modules */
eq('line_px', 100 * 1.6, 160);
eq('modules', 100 / 1.25, 80);
eq('module_px', 1.25 * 1.6, 2);
const T = R16.truth();
/* the re-derived printer pattern must agree with the rendered line, module by module */
const mid = (T.levels.w + T.levels.b) / 2;
let agree = 0; for (let m = 0; m < 80; m++) if (((T.clean[2 * m] + T.clean[2 * m + 1]) / 2 < mid) === (T.mods[m] === 1)) agree++;
eq('pattern_agrees_with_render', agree, 80);
eq('guard', Array.from(T.mods.slice(0, 10)).join(''), '1010101010');
let maxRun = 0; R16.runs(T.mods).forEach((r) => { maxRun = Math.max(maxRun, r.n); });
eq('printed_runs_at_most_4', maxRun <= 4, true);
eq('printed_bars', R16.score(T.mods).nTrue, 23);
/* §6 PSNR: 6 dB = half the error */
eq('db_per_halving', (20 * Math.log10(2)).toFixed(2), '6.02');

/* the widget's numbers */
const show = (o) => R16.run(o);
let r = show({ sigma: 60, f: 1 });
eq('open_unsure', r.unsureSmooth, 18);
eq('open_right', r.scoreSnap.right + '/' + r.scoreSnap.nTrue, '16/23');
eq('open_invented', r.scoreSnap.invented, 3);
eq('open_psnr', [r.psnrCam, r.psnrSmooth, r.psnrSnap].map((x) => x.toFixed(1)).join(','), '14.5,16.7,16.2');
r = show({ sigma: 40, f: 1 });
eq('s40', r.scoreSnap.right + '/' + r.scoreSnap.invented, '23/0');
/* frame 1 is perfect up to sigma 40; across all eight frames the first slip comes earlier (not quoted as a promise) */
eq('snap_perfect_up_to_40_frame1', show({ sigma: 40, f: 1 }).scoreSnap.wrong, 0);
let first = -1; for (let s = 0; s <= 100 && first < 0; s += 2) for (let f = 1; f <= 8; f++) if (show({ sigma: s, f }).scoreSnap.wrong) { first = s; break; }
console.log('first_sigma_any_frame_wrong ' + first);
r = show({ sigma: 100, f: 1 });
eq('s100', r.scoreSnap.right + '/' + r.scoreSnap.invented, '11/7');
r = show({ sigma: 60, f: 6 });
eq('f6', r.scoreSnap.right + '/' + r.scoreSnap.invented, '22/0');
r = show({ sigma: 60, f: 7 });
eq('f7', r.scoreSnap.right + '/' + r.scoreSnap.invented, '14/7');
r = show({ sigma: 60, avg: true });
eq('avg_eff', Math.round(r.eff), 21);
eq('avg_snap', r.scoreSnap.right + '/' + r.scoreSnap.invented, '23/0');

/* §5 the station's real label noise, for contrast with the widget's sigma 60: the same line rendered with sensor noise
 * at the locked station (8 seeded frames), rms difference from the noise-free line, in grey levels */
{
  const sc = PL.scene({ objects: [R16.PARCEL], light: PL.STATION.light });
  let s2 = 0, n2 = 0;
  for (let seed = 1; seed <= 8; seed++) {
    const sensor = Object.assign({}, PL.STATION.sensor, { seed: seed, beltSpeed: 0.5 });
    const g = PL.gray(PL.render(sc, { w: 160, h: 4, view: T.view, sensor: sensor }));
    for (let x = 0; x < 160; x++) { const d = g.data[2 * 160 + x] - T.clean[x]; s2 += d * d; n2++; }
  }
  eq('station_label_noise', Math.sqrt(s2 / n2).toFixed(1), '1.4');
}

/* the page itself */
const page = loadPage(path.join(DIR, '16_making_and_repairing_images.html'));
eq('page_open_right', page.text('w16-right'), '16 / 23');
eq('page_open_inv', page.text('w16-inv'), '3');
eq('page_open_uns', page.text('w16-uns'), '18 / 80');
eq('page_open_ps', page.text('w16-ps'), '16.7 dB');
eq('page_open_pn', page.text('w16-pn'), '16.2 dB');
page.set('w16-n', 40);
eq('page_40', page.text('w16-right') + ' ' + page.text('w16-inv'), '23 / 23 0');
page.set('w16-n', 100);
eq('page_100', page.text('w16-right') + ' ' + page.text('w16-inv'), '11 / 23 7');
page.set('w16-n', 60); page.set('w16-f', 6);
eq('page_f6', page.text('w16-right') + ' ' + page.text('w16-inv'), '22 / 23 0');
page.set('w16-f', 7);
eq('page_f7', page.text('w16-right') + ' ' + page.text('w16-inv'), '14 / 23 7');
page.check('w16-avg', true);
eq('page_avg', page.text('w16-eff') + ' | ' + page.text('w16-right') + ' ' + page.text('w16-inv'), 'σ 21 (60/√8) | 23 / 23 0');

console.log(bad ? 'FAIL ' + bad : 'OK');
process.exit(bad ? 1 : 0);
