#!/usr/bin/env node
/* checks_cv/04.js — recomputes every computed number in 04_features_that_survive_change.html and asserts the widget
 * readouts quoted by "What to try".   node tools/vision_qa/checks_cv/04.js   (from the repo root; light, no lock)
 * Prints "label value" lines; exits 1 on any mismatch.
 */
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const DIR = path.join(ROOT, 'all_lessons/computer_vision');
const PL = require(path.join(DIR, 'packline.js'));
const FT = require(path.join(DIR, 'l04_features.js'));
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
let bad = 0;
function eq(label, got, want) {
  const g = String(got);
  console.log(label + ' ' + g + (g === String(want) ? '' : '   <-- MISMATCH, prose says ' + want));
  if (g !== String(want)) bad++;
}
function ok(label, cond, info) { console.log(label + ' ' + (info !== undefined ? info : '') + (cond ? '' : '   <-- FAILED')); if (!cond) bad++; }
const f0 = (x) => x.toFixed(0), f1 = (x) => x.toFixed(1), f2 = (x) => x.toFixed(2);
const ST = PL.STATION;

/* §2 the window-shift example: 4 x 4 images, 3 x 3 window at the top-left, slide right / down by one pixel */
function change(img, dx, dy) { let s = 0; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { const d = img[y + dy][x + dx] - img[y][x]; s += d * d; } return s; }
const FLAT = [[50, 50, 50, 50], [50, 50, 50, 50], [50, 50, 50, 50], [50, 50, 50, 50]];
const EDGE = [[50, 50, 150, 150], [50, 50, 150, 150], [50, 50, 150, 150], [50, 50, 150, 150]];
const CORN = [[50, 50, 50, 50], [50, 50, 50, 50], [50, 50, 150, 150], [50, 50, 150, 150]];
eq('flat_right_down', change(FLAT, 1, 0) + ' ' + change(FLAT, 0, 1), '0 0');
eq('edge_right_down', change(EDGE, 1, 0) + ' ' + change(EDGE, 0, 1), '30000 0');
eq('corner_right_down', change(CORN, 1, 0) + ' ' + change(CORN, 0, 1), '10000 10000');
eq('corner_scores', [FLAT, EDGE, CORN].map((m) => Math.min(change(m, 1, 0), change(m, 0, 1))).join(' '), '0 0 10000');

/* §3 the descriptor arithmetic: 4 x 4 cells x 8 bins; a 90° turn shifts the 8 counts by two places */
eq('descriptor_length', 4 * 4 * 8, 128);
const cell = [0, 5, 0, 0, 0, 1, 0, 0], turned = cell.map((_, k) => cell[(k + 6) % 8]);
eq('turned_cell', turned.join(' '), '0 0 0 5 0 0 0 1');
const dom = turned.indexOf(Math.max.apply(null, turned)), rel = turned.map((_, k) => turned[(k + dom) % 8]);
eq('relative_to_dominant', rel.join(' '), '5 0 0 0 1 0 0 0');
eq('relative_to_dominant_unturned', cell.map((_, k) => cell[(k + 1) % 8]).join(' '), '5 0 0 0 1 0 0 0');
eq('pyramid_steps', [1, 0.8, 0.64].map((s) => Math.round(100 * s)).join(' ') + ' ' + f2(1 / 0.8), '100 80 64 1.25');

/* the widget's world, rebuilt independently */
const PXMM = 0.7, WIN = 360, N = Math.round(WIN * PXMM), LAB = { u: -30, v: -20, seed: 5 };
const OPT = { min: 0.02, blur: 5, step: 1.5, orientR: 12, border: 16 };
const parcel = (rot, h) => ({ type: 'parcel', x: 400, y: 300, angle: rot, l: 380, w: 300, h: h, seed: 31, label: LAB });
const sc0 = PL.scene({ objects: [parcel(0, 150)], light: ST.light }), L0 = PL.labelInfo(sc0, 0);
const RWmm = L0.l + 12, RHmm = L0.w + 12, RW = Math.round(RWmm * PXMM), RH = Math.round(RHmm * PXMM);
const refG = PL.gray(PL.render(sc0, { w: RW, h: RH, view: { x0: L0.cx - RWmm / 2, y0: L0.cy - RHmm / 2, w: RWmm, h: RHmm }, sensor: Object.assign({}, ST.sensor, { noise: false }) }));
const FR = FT.features(refG, Object.assign({ scales: [1], max: 80 }, OPT));
eq('view_px', N, 252); eq('ref_px', RW + 'x' + RH, '132x91');
function viewG(rot, h) {
  return PL.gray(PL.render(PL.scene({ objects: [parcel(rot, h)], light: ST.light }), { w: N, h: N, view: { x0: 400 - WIN / 2, y0: 300 - WIN / 2, w: WIN, h: WIN }, sensor: Object.assign({}, ST.sensor, { seed: 1 }) }));
}
function shrink(G, f) { const B = PL.blurSep(G, PL.gaussRow(2 * f - 1)), w = Math.floor(G.w / f), h = Math.floor(G.h / f), d = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[y * w + x] = B.data[(y * f + (f >> 1)) * G.w + x * f + (f >> 1)]; return { w, h, data: d, gray: true }; }
const REF4 = shrink(refG, 4);
const cache = {};
function run(rot, h, ratio, thr, ransac) {
  const key = rot + '|' + h;
  if (!cache[key]) { const g = viewG(rot, h); cache[key] = { feats: FT.features(g, Object.assign({ scales: [1, 0.8, 0.64], max: 70 }, OPT)), ncc: PL.matchTemplate(shrink(g, 4), REF4).best }; }
  const V = cache[key], M = FT.match(FR, V.feats, ratio), pairs = M.map((m) => ({ p: FR[m.a], q: V.feats[m.b] }));
  const fit = ransac ? FT.ransac(pairs, { thr: thr, tries: 200, seed: 3 }) : { sim: FT.fitLS(pairs), inliers: [] };
  return { V, M, pairs, fit, ang: fit.sim ? ((FT.angleDeg(fit.sim) % 360) + 360) % 360 : NaN, scl: fit.sim ? FT.scaleOf(fit.sim) : NaN };
}
const trueScale = (h) => (1000 / (1000 - h)) / (1000 / 850);

/* §1 the exact-label template */
eq('ncc_rot0', f2(run(0, 150, 0.8, 2, true).V.ncc), '0.96');
eq('ncc_rot5', f2(run(5, 150, 0.8, 2, true).V.ncc), '0.74');
eq('ncc_rot40', f2(run(40, 150, 0.8, 2, true).V.ncc), '0.30');
let maxN = 0; [90, 135, 180].forEach((r) => { maxN = Math.max(maxN, run(r, 150, 0.8, 2, true).V.ncc); });
eq('ncc_max_90_135_180', f2(maxN), '0.47');

/* §2, §4 corner counts and the ratio test at 40° */
const A = run(40, 150, 0.8, 2, true), B = run(40, 150, 1.01, 2, true);
eq('corners_ref', FR.length, 27); eq('corners_view_40', A.V.feats.length, 108);
eq('matches_ratio08', A.M.length, 14); eq('inliers_ratio08', A.fit.inliers.length, 13);
eq('angle_40', f1(A.ang), '40.1'); eq('size_40', f2(A.scl), '0.99');
eq('matches_ratio_off', B.M.length, 27); eq('inliers_ratio_off', B.fit.inliers.length, 15);
eq('share_ratio_off_pct', f0(100 * 15 / 27), '56');
eq('wrong_removed', (27 - 15) - (14 - 13) + ' of ' + (27 - 15), '11 of 12');
eq('right_removed', (15 - 13) + ' of 15', '2 of 15');
eq('angle_ratio_off', f1(B.ang), '40.1');
eq('tries_ratio08', Math.ceil(FT.tries(13 / 14, 2, 0.99)), 3);
eq('tries_ratio_off', Math.ceil(FT.tries(15 / 27, 2, 0.99)), 13);
/* Lowe's ratio-test numbers are quoted from the paper (0.8, ~90% / <5%), not computed */

/* §5 what to try */
eq('turn_90', f1(run(90, 150, 0.8, 2, true).ang), '90.2');
eq('turn_135', f1(run(135, 150, 0.8, 2, true).ang), '135.0');
eq('turn_180', f1(run(180, 150, 0.8, 2, true).ang), '180.1');
const H3 = run(40, 300, 0.8, 2, true);
eq('size_h300', f2(H3.scl), '1.22'); eq('true_size_h300', f2(trueScale(300)), '1.21'); eq('h300_matches_inliers', H3.M.length + ' ' + H3.fit.inliers.length, '7 7');
const LS1 = run(40, 150, 1.01, 2, false), LS8 = run(40, 150, 0.8, 2, false);
eq('ls_all_angle', f1(LS1.ang), '46.8'); eq('ls_all_size', f2(LS1.scl), '0.74');
eq('ls_ratio08_angle', f1(LS8.ang), '40.5'); eq('ls_ratio08_size', f2(LS8.scl), '1.05');
const T3 = run(40, 150, 1.01, 3, true), T8 = run(40, 150, 1.01, 8, true), T1 = run(40, 150, 1.01, 1, true);
eq('thr3_angle', f1(T3.ang), '38.9'); eq('thr3_inliers', T3.fit.inliers.length, 16);
eq('thr8_angle', f1(T8.ang), '44.2'); eq('thr8_inliers', T8.fit.inliers.length, 17);
eq('thr1_inliers', T1.fit.inliers.length, 12); eq('thr1_tries', Math.ceil(FT.tries(12 / 27, 2, 0.99)), 21);
(function () {   // the near-miss: residuals of all 27 pairs under the clean (ratio 0.8, 1 px) movement
  const good = FT.ransac(A.pairs, { thr: 1, tries: 500, seed: 1 }).sim;
  const res = B.pairs.map((pr) => { const r = FT.apply(good, pr.p); return Math.hypot(r.x - pr.q.x, r.y - pr.q.y); }).sort((a, b) => a - b);
  eq('right_matches_under_2px', res.filter((r) => r < 2).length, 15);
  ok('near_miss_just_over_4px', res[15] > 4 && res[15] < 4.5, f2(res[15]));
})();
/* robustness claim (prose: the angle is found within about a degree at every turn and height tried) */
(function () {
  let worst = 0;
  [[150, 0], [150, 20], [150, 60], [150, 100], [150, 140], [150, 160], [100, 40], [200, 40], [250, 40], [300, 40]].forEach((c) => {
    const r = run(c[1], c[0], 0.8, 2, true); const e = Math.abs(((r.ang - c[1] + 540) % 360) - 180); worst = Math.max(worst, e);
  });
  ok('worst_angle_error_deg', worst < 1, f2(worst));
})();

/* §6 RANSAC tries */
eq('N_w05_s2', f1(FT.tries(0.5, 2, 0.99)), '16.0');
eq('N_w05_s4', Math.ceil(FT.tries(0.5, 4, 0.99)), 72);
eq('N_w03_s4', Math.round(FT.tries(0.3, 4, 0.99)), 566);
/* Check yourself */
eq('cy_w025_s2', f1(FT.tries(0.25, 2, 0.99)) + ' -> ' + Math.ceil(FT.tries(0.25, 2, 0.99)), '71.4 -> 72');
eq('cy_w025_s4', Math.ceil(FT.tries(0.25, 4, 0.99)), 1177);
eq('cy_w025_pow4', Math.pow(0.25, 4).toFixed(4), '0.0039');
eq('cy_ratio', f0(1177 / 72), '16');
eq('cy_w05_s2_ceil', Math.ceil(FT.tries(0.5, 2, 0.99)), 17);

/* the widget itself */
const page = loadPage(path.join(DIR, '04_features_that_survive_change.html'));
eq('w_open_ncc', page.text('w04-ncc'), '0.30 not found');
eq('w_open_kp', page.text('w04-kp'), '27 / 108');
eq('w_open_m', page.text('w04-m'), '14 of 27');
eq('w_open_inl', page.text('w04-inl'), '13 (93%)');
eq('w_open_tries', page.text('w04-tries'), '3');
eq('w_open_ang', page.text('w04-ang'), '40.1° / 40°');
eq('w_open_scl', page.text('w04-scl'), '0.99 / 1.00');
page.set('w04-rot', 90); eq('w_rot90', page.text('w04-ang'), '90.2° / 90°');
page.set('w04-rot', 135); eq('w_rot135', page.text('w04-ang'), '135.0° / 135°');
page.set('w04-rot', 180); eq('w_rot180', page.text('w04-ang'), '180.1° / 180°'); eq('w_rot180_ncc', page.text('w04-ncc'), '0.47 not found');
page.set('w04-rot', 40); page.set('w04-h', 300); eq('w_h300', page.text('w04-scl'), '1.22 / 1.21'); eq('w_h300_m', page.text('w04-m') + ' ' + page.text('w04-inl'), '7 of 27 7 (100%)');
page.set('w04-h', 150); page.set('w04-ratio', 1);
eq('w_ratio_off', page.text('w04-m') + ' | ' + page.text('w04-inl') + ' | ' + page.text('w04-ang') + ' | ' + page.text('w04-tries'), '27 of 27 | 15 (56%) | 40.1° / 40° | 13');
page.check('w04-ransac', false); eq('w_ls_all', page.text('w04-ang') + ' ' + page.text('w04-scl'), '46.8° / 40° 0.74 / 1.00');
page.set('w04-ratio', 0.8); eq('w_ls_ratio08', page.text('w04-ang') + ' ' + page.text('w04-scl'), '40.5° / 40° 1.05 / 1.00');
page.check('w04-ransac', true); page.set('w04-ratio', 1);
page.set('w04-thr', 3); eq('w_thr3', page.text('w04-ang') + ' ' + page.text('w04-inl'), '38.9° / 40° 16 (59%)');
page.set('w04-thr', 8); eq('w_thr8', page.text('w04-ang') + ' ' + page.text('w04-inl'), '44.2° / 40° 17 (63%)');
page.set('w04-thr', 1); eq('w_thr1', page.text('w04-inl') + ' ' + page.text('w04-tries'), '12 (44%) 21');

console.log(bad ? 'FAIL ' + bad : 'ALL OK');
process.exit(bad ? 1 : 0);
