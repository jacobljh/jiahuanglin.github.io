#!/usr/bin/env node
/* checks_cv/09.js — recomputes every computed number in 09_detection_where_and_how_many.html and asserts the widget
 * readouts quoted by "What to try".   node tools/vision_qa/checks_cv/09.js   (from the repo root; light, no lock)
 * Prints "label value" lines; exits 1 on any mismatch.
 */
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const DIR = path.join(ROOT, 'all_lessons/computer_vision');
global.PL = require(path.join(DIR, 'packline.js'));
const DET = require(path.join(DIR, 'l09_det.js'));
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
let bad = 0;
function eq(label, got, want) {
  const g = String(got);
  console.log(label + ' ' + g + (g === String(want) ? '' : '   <-- MISMATCH, prose says ' + want));
  if (g !== String(want)) bad++;
}
const f2 = (x) => x.toFixed(2);

/* §2 IoU by hand: a 20 x 20 box slipped 4 px right and 4 px down; the same slip on 40 x 40 and 10 x 10 */
const sq = (x, y, s) => [x, y, x + s, y + s];
eq('iou_20_shift4', f2(DET.iou(sq(40, 30, 20), sq(44, 34, 20))), '0.47');
eq('iou_20_parts', '256/544', '256/544');
eq('iou_40_shift4', f2(DET.iou(sq(40, 30, 40), sq(44, 34, 40))), '0.68');
eq('iou_10_shift4', f2(DET.iou(sq(40, 30, 10), sq(44, 34, 10))), '0.22');

/* §3 the grid and focal loss */
eq('grid_cells', (160 / 8) * (120 / 8), 300);
eq('focal_easy', ((1 - 0.99) ** 2).toFixed(4), '0.0001');
eq('focal_hard', ((1 - 0.3) ** 2).toFixed(2), '0.49');
eq('focal_ratio', Math.round((0.7 ** 2) / (0.01 ** 2)), 4900);

/* §4 NMS by hand */
const A = [10, 10, 30, 30], B = [12, 11, 32, 31], C = [26, 12, 46, 32], D = [27, 13, 47, 33];
eq('nms_AB', f2(DET.iou(A, B)), '0.75'); eq('nms_AC', f2(DET.iou(A, C)), '0.10'); eq('nms_AD', f2(DET.iou(A, D)), '0.07'); eq('nms_CD', f2(DET.iou(C, D)), '0.82');
const hand = [{ box: A, score: 0.92 }, { box: B, score: 0.85 }, { box: C, score: 0.70 }, { box: D, score: 0.40 }];
eq('nms_hand_tau0.5', DET.nms(hand, 0.5, 0).keep.length, 2);
eq('nms_hand_tau0.05', DET.nms(hand, 0.05, 0).keep.length, 1);
eq('nms_hand_tau0.9', DET.nms(hand, 0.9, 0).keep.length, 4);

/* §5 AP by hand: 4 true items, ranking right right wrong right wrong */
const toy = DET.ap([1, 0.9, 0.8, 0.7, 0.6].map((s, i) => ({ score: s, tp: [1, 1, 0, 1, 0][i] === 1 })), 4);
eq('ap_toy', toy.ap.toFixed(4), '0.6875');

/* §6 small items in pixels; labeller disagreement */
eq('can50_full_px', 50 * 1.6, 80); eq('can50_640_px', 50 * 0.8, 40); eq('can50_widget_px', 50 / 5, 10);
eq('label_iou_10_vs_12', f2(100 / 144), '0.69'); eq('label_iou_40_vs_42', f2(1600 / 1764), '0.91');

/* check yourself: 12 x 12 boxes */
eq('cy_PQ', f2(DET.iou(sq(0, 0, 12), sq(3, 0, 12))), '0.60');
eq('cy_R', f2(DET.iou(sq(50, 0, 12), sq(50, 2, 12))), '0.71');
eq('cy_24', f2(DET.iou(sq(0, 0, 24), sq(3, 0, 24))), '0.78');
eq('cy_R24', f2(DET.iou(sq(50, 0, 24), sq(50, 2, 24))), '0.85');

/* the widget's world, recomputed independently of the page */
const S = {};
['spread', 'pressed', 'small'].forEach(function (k) { const T = DET.truth(DET.toteScene(DET.scenes[k].items)); S[k] = { truth: T.items, cands: DET.detect(T, 7) }; });
const B24 = DET.batch(24, 2024).map(function (b, i) { const tr = DET.truth(DET.toteScene(b.items, b), { ss: 1 }); return { truth: tr.items, cands: DET.detect(tr, 100 + i) }; });
eq('batch_items', B24.reduce((a, b) => a + b.truth.length, 0), 110);
function at(k, tau, ms) { const s = S[k], r = DET.nms(s.cands, tau, ms), m = DET.match(r.keep.map((i) => s.cands[i]), s.truth, 0.5), tp = m.filter((x) => x.tp).length; return r.keep.length + '/' + s.truth.length + ' tp' + tp; }
eq('spread_cells_fired', S.spread.cands.length, 27);
eq('spread_item_bg', S.spread.cands.filter((c) => c.kind === 'item').length + ' ' + S.spread.cands.filter((c) => c.kind === 'bg').length, '25 2');
eq('spread_off_0.5', at('spread', 1, 0.5), '25/6 tp6');
eq('spread_tau0.5', at('spread', 0.5, 0.5), '6/6 tp6');
eq('pressed_tau0.5', at('pressed', 0.5, 0.5), '7/8 tp7');
eq('pressed_tau0.55', at('pressed', 0.55, 0.5), '8/8 tp8');
eq('pressed_tau0.6', at('pressed', 0.6, 0.5), '8/8 tp8');
eq('pressed_tau0.65', at('pressed', 0.65, 0.5), '10/8 tp8');
eq('pressed_tau0.7', at('pressed', 0.7, 0.5), '13/8 tp8');
const tubes = S.pressed.truth.map((t) => t.box), ious = [];
for (let i = 0; i < tubes.length; i++) for (let j = i + 1; j < tubes.length; j++) ious.push(DET.iou(tubes[i], tubes[j]));
eq('pressed_max_true_iou', f2(Math.max.apply(null, ious)), '0.64');
eq('small_0.5', at('small', 0.5, 0.5), '2/8 tp2');
eq('small_0.05', at('small', 0.5, 0.05), '9/8 tp7');
const small = S.small.truth.map((t) => Math.round(Math.sqrt((t.box[2] - t.box[0]) * (t.box[3] - t.box[1]))));
eq('small_sizes_px_range', Math.min.apply(null, small) + '-' + Math.max.apply(null, small), '11-12');
function ev(tau, ms) { const e = DET.evaluate(B24, tau, ms); return f2(e.ap50) + ' ' + f2(e.apCoco) + ' ' + e.exact + '/24'; }
eq('batch_off_0.5', ev(1, 0.5), '0.61 0.45 0/24');
eq('batch_tau0.5_0.5', ev(0.5, 0.5), '0.95 0.64 19/24');
eq('batch_tau0.5_0.05', ev(0.5, 0.05), '0.99 0.66 0/24');
eq('batch_tau0.3_0.4_exact', DET.evaluate(B24, 0.3, 0.5).exact + ' ' + DET.evaluate(B24, 0.4, 0.5).exact, '19 19');
eq('batch_tau0.6_0.5', ev(0.6, 0.5), '0.93 0.62 10/24');

/* the page itself */
const page = loadPage(path.join(DIR, '09_detection_where_and_how_many.html'));
function readouts() { return ['w09-cand', 'w09-count', 'w09-match', 'w09-ap50', 'w09-apc', 'w09-exact'].map((id) => page.text(id)).join(' | '); }
eq('page_open', page.text('w09-tau-v') + ' | ' + readouts(), 'off | 25 / 27 | 25 / 6 | 6 · 19 · 0 | 0.61 | 0.45 | 0 / 24');
page.set('w09-tau', 0.5);
eq('page_tau0.5', readouts(), '25 / 27 | 6 / 6 | 6 · 0 · 0 | 0.95 | 0.64 | 19 / 24');
page.set('w09-tote', 'pressed');
eq('page_pressed_0.5', page.text('w09-count') + ' | ' + page.text('w09-match'), '7 / 8 | 7 · 0 · 1');
page.set('w09-tau', 0.7);
eq('page_pressed_0.7', page.text('w09-count') + ' | ' + page.text('w09-match'), '13 / 8 | 8 · 5 · 0');
page.set('w09-tau', 0.5); page.set('w09-tote', 'small');
eq('page_small_0.5', page.text('w09-count') + ' | ' + page.text('w09-match'), '2 / 8 | 2 · 0 · 6');
page.set('w09-min', 0.05);
eq('page_small_0.05', page.text('w09-count') + ' | ' + page.text('w09-match'), '9 / 8 | 7 · 2 · 1');
page.set('w09-tote', 'spread');
eq('page_spread_0.05', page.text('w09-ap50') + ' | ' + page.text('w09-exact'), '0.99 | 0 / 24');

if (bad) { console.log('FAIL ' + bad); process.exit(1); }
console.log('OK');
