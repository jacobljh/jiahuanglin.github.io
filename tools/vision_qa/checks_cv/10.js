#!/usr/bin/env node
/* checks_cv/10.js — recomputes every computed number in 10_segmentation_which_pixels.html and asserts the widget
 * readouts quoted by "What to try".   node tools/vision_qa/checks_cv/10.js   (from the repo root; light, no lock)
 * Prints "label value" lines; exits 1 on any mismatch.
 */
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const DIR = path.join(ROOT, 'all_lessons/computer_vision');
global.PL = require(path.join(DIR, 'packline.js'));
const PL = global.PL;
const SEG = require(path.join(DIR, 'l10_seg.js'));
const DET = require(path.join(DIR, 'l09_det.js'));
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
let bad = 0;
function eq(label, got, want) {
  const g = String(got);
  console.log(label + ' ' + g + (g === String(want) ? '' : '   <-- MISMATCH, prose says ' + want));
  if (g !== String(want)) bad++;
}
const f2 = (x) => x.toFixed(2), r0 = (x) => String(Math.round(x));
const m2top = SEG.mm2Top(150);

/* §1 the tear, its box and its mask */
const F = { tear: SEG.frame('tear'), short: SEG.frame('short'), stain: SEG.frame('stain') };
function bbox(f) { let b = [1e9, 1e9, -1, -1]; for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) if (f.truth[y * f.w + x]) b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; return b; }
const tb = bbox(F.tear), bw = tb[2] - tb[0] + 1, bh = tb[3] - tb[1] + 1, tearPx = F.tear.truth.reduce((a, b) => a + b, 0);
eq('tear_box_px', bw + 'x' + bh, '47x150');
eq('tear_box_mm2', String(Math.round(bw * bh * m2top / 10) * 10), '1990');
eq('tear_mask_px', tearPx, 2295);
eq('tear_mask_mm2', r0(tearPx * m2top), '648');
eq('box_over_mask', (bw * bh / tearPx).toFixed(1), '3.1');
/* lesson 9's tubes: box fill */
const PI = PL.partIds(DET.toteScene(DET.scenes.pressed.items), { w: 160, h: 120 });
const fills = PI.parts.filter((p) => p.type === 'item').map((p) => p.area / ((p.bbox[2] - p.bbox[0] + 1) * (p.bbox[3] - p.bbox[1] + 1))).filter((x) => x < 0.5);
eq('tube_box_fill', Math.round(Math.min.apply(null, fills) * 100) + '-' + Math.round(Math.max.apply(null, fills) * 100) + '%', '28-39%');

/* §3 strides */
eq('frame_at_stride16', (1280 / 16) + 'x' + (960 / 16), '80x60');
eq('cell16_mm', 16 * 0.625, 10);
eq('tear_width_px_top', r0(8 * 1.6 * 1000 / 850), '15');
eq('cells_per_halving', (16 / 8) ** 2, 4);

/* §4 Dice/IoU and boundary arithmetic */
const dice = (i) => 2 * i / (1 + i);
eq('dice_of_0.5', f2(dice(0.5)), '0.67'); eq('dice_of_0.8', f2(dice(0.8)), '0.89');
eq('iou_100_vs_102', f2(10000 / 10404), '0.96'); eq('iou_10_vs_12', f2(100 / 144), '0.69'); eq('iou_10_vs_8', f2(64 / 100), '0.64');
eq('thin_8_vs_10', f2(8 / 10), '0.80'); eq('thin_width_mm', (10 * 0.625).toFixed(2), '6.25');
eq('never_tear_pixel_acc', ((1 - tearPx / (1280 * 960)) * 100).toFixed(1) + '%', '99.8%');

/* §5 mm² per pixel */
eq('mm2_belt', SEG.MM2_BELT.toFixed(2), '0.39');
eq('tear_belt_scale_mm2', r0(tearPx * SEG.MM2_BELT), '896');
eq('k_150', (1000 / 850).toFixed(2), '1.18');
eq('mm_top_150', (0.625 * 0.85).toFixed(2), '0.53'); eq('mm2_top_150', m2top.toFixed(2), '0.28');
eq('overstate_150', ((1000 / 850) ** 2).toFixed(2), '1.38'); eq('overstate_300', ((1000 / 700) ** 2).toFixed(2), '2.04');
eq('tear_width_mm', (648 / 80).toFixed(1), '8.1');
eq('one_px_each_side_mm', (2 * 0.625 * 0.85).toFixed(2) + ' ' + Math.round(2 * 0.53125 / 8.1 * 100) + '%', '1.06 13%');

/* §6 labelling cost */
eq('coco_s_per_mask', r0(22 * 3600 / 1000), '79');
eq('h_2000_hand', r0(2000 * 80 / 3600), '44'); eq('h_2000_sam', (2000 * 14 / 3600).toFixed(1), '7.8'); eq('h_2000_box', (2000 * 7 / 3600).toFixed(1), '3.9');
eq('sam_speedup', (80 / 14).toFixed(1), '5.7');

/* road not taken: the fine rule alone on the tear crop */
(function () { const g = F.tear.grey.data, fine = new Uint8Array(g.length); for (let i = 0; i < g.length; i++) fine[i] = Math.abs(138 - g[i]) / 138 > 0.2 ? 1 : 0; eq('fine_only_iou', f2(SEG.score(F.tear.truth, fine).iou), '0.17'); })();
/* the stain's size */
const sb = bbox(F.stain); eq('stain_mm_across', r0((sb[2] - sb[0] + 1) / 1.6 / (1000 / 850)), '68');

/* the widget, recomputed */
function run(kind, s, skip) { const f = F[kind], p = SEG.predict(f, s, skip), sc = SEG.score(f.truth, p.mask); return f2(sc.iou) + ' ' + f2(sc.dice) + ' ' + r0(sc.predPx * m2top); }
eq('tear_s16', run('tear', 16, false), '0.63 0.77 461');
eq('tear_s8', run('tear', 8, false).split(' ')[0], '0.93');
eq('tear_s4', run('tear', 4, false).split(' ')[0], '0.97');
eq('tear_s1', run('tear', 1, false), '1.00 1.00 648');
eq('tear_s16_skip', run('tear', 16, true).split(' ')[0] + ' ' + run('tear', 16, true).split(' ')[2], '0.89 653');
eq('short_s16', run('short', 16, false).split(' ')[0], '0.56');
eq('stain_s16', run('stain', 16, false).split(' ')[0], '0.95');

/* the page */
const page = loadPage(path.join(DIR, '10_segmentation_which_pixels.html'));
function ro() { return ['w10-s-v', 'w10-iou', 'w10-dice', 'w10-true', 'w10-pred', 'w10-err', 'w10-scale'].map((id) => page.text(id)).join(' | '); }
eq('page_open', ro(), '16 px | 0.63 | 0.77 | 648 mm² | 461 mm² | −29% | 0.28');
page.set('w10-s', 3); eq('page_s8', page.text('w10-iou'), '0.93');
page.set('w10-s', 2); eq('page_s4', page.text('w10-iou'), '0.97');
page.set('w10-s', 0); eq('page_s1', page.text('w10-iou') + ' | ' + page.text('w10-pred'), '1.00 | 648 mm²');
page.set('w10-s', 4); page.check('w10-skip', true); eq('page_s16_skip', page.text('w10-iou') + ' | ' + page.text('w10-pred') + ' | ' + page.text('w10-err'), '0.89 | 653 mm² | +0.7%');
page.check('w10-skip', false); page.set('w10-kind', 'short'); eq('page_short_s16', page.text('w10-iou') + ' | ' + page.text('w10-err'), '0.56 | −39%');
page.set('w10-kind', 'stain'); eq('page_stain_s16', page.text('w10-iou'), '0.95');
page.set('w10-kind', 'tear'); page.set('w10-s', 0); page.check('w10-belt', true); eq('page_belt_s1', page.text('w10-pred') + ' | ' + page.text('w10-err') + ' | ' + page.text('w10-scale'), '896 mm² | +38% | 0.39');

/* check yourself */
eq('cy_a', r0(1100 * SEG.MM2_BELT), '430'); eq('cy_b', r0(1100 * SEG.mm2Top(200)), '275');
eq('cy_b_over', Math.round((SEG.MM2_BELT / SEG.mm2Top(200) - 1) * 100) + '%', '56%'); eq('cy_c', r0(1300 * SEG.mm2Top(200)), '325');

if (bad) { console.log('FAIL ' + bad); process.exit(1); }
console.log('OK');
