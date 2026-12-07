#!/usr/bin/env node
/* checks_cv/11.js — recomputes every computed number in 11_tracking_over_time.html and asserts the widget readouts
 * quoted by "What to try" and the later sections.
 *   node tools/vision_qa/checks_cv/11.js   (from the repo root; light, no lock)
 * Prints "label value" lines; exits 1 on any mismatch.
 */
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const DIR = path.join(ROOT, 'all_lessons/computer_vision');
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
const PL = require(path.join(DIR, 'packline.js'));
const TRK = require(path.join(DIR, 'l11_track.js'));
let bad = 0;
function eq(label, got, want) {
  const g = String(got);
  console.log(label + ' ' + g + (g === String(want) ? '' : '   <-- MISMATCH, prose says ' + want));
  if (g !== String(want)) bad++;
}
const f1 = (x) => x.toFixed(1), f2 = (x) => x.toFixed(2);
function C(n, k) { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; }
function atLeast(n, k, p) { let s = 0; for (let j = k; j <= n; j++) s += C(n, j) * p ** j * (1 - p) ** (n - j); return s; }

/* §1 frames per parcel */
eq('step_5fps_mm', 500 / 5, 100);
eq('frames_400mm_5fps', (800 + 400) / 100, 12);
eq('frames_400mm_30fps', (800 + 400) / (500 / 30), 72);
eq('centre_frames_5fps', 800 / 100, 8);
/* §2 step per frame, overlap without a motion model */
eq('frame_time_30_ms', f1(1000 / 30), '33.3');
eq('step_30_mm', f1(500 / 30), '16.7');
eq('step_30_px', f1(500 / 30 * 1.6), '26.7');
eq('step_5_px', 100 * 1.6, 160);
eq('top_speedup_150', Math.round(100 * (1000 / 850 - 1)) + '%', '18%');
eq('iou_150_5fps', (150 - 100) / (150 + 100), 0.2);
eq('iou_300_5fps', (300 - 100) / (300 + 100), 0.5);
eq('iou_150_30fps', f1((150 - 500 / 30) / (150 + 500 / 30)), '0.8');
// greedy vs Hungarian on the 2 x 2 example
const cost = [[0.1, 0.3], [0.2, 0.9]];
eq('greedy_total', f1(0.1 + 0.9), '1.0');
const asg = TRK.hungarian(cost);
eq('hungarian_pairs', 'A-' + (asg[0] + 1) + ' B-' + (asg[1] + 1), 'A-2 B-1');
eq('hungarian_total', f1(cost[0][asg[0]] + cost[1][asg[1]]), '0.5');
/* §4 lag */
eq('lag_k3_30fps_ms', Math.round(2 / 30 * 1000), 67);
eq('lag_k3_5fps_s', f1(2 / 5), '0.4');
eq('lag_k3_5fps_mm', 2 / 5 * 500, 200);
eq('patience_8_at_5', f1(8 / 5), '1.6');
eq('patience_8_at_30', f2(8 / 30), '0.27');
eq('hand_frames_30', Math.round(0.4 * 30), 12);
eq('hand_len_s', f1(TRK.HAND.t1 - TRK.HAND.t0), '0.4');
/* §5 votes */
const p = 0.015, NO = 2388;
eq('fa_one_frame_per_h', Math.round(p * NO), 36);
const any8 = 1 - (1 - p) ** 8;
eq('fa_any_of_8', f1(100 * any8) + '%', '11.4%');
eq('fa_any_of_8_per_h', Math.round(any8 * NO), 272);
eq('times_capacity', Math.round(any8 * NO / 30), 9);
const ind = atLeast(8, 3, p);
eq('vote_3of8_indep_per_10000', f1(ind * 1e4), '1.8');
eq('vote_3of8_indep_per_h', f1(ind * NO), '0.4');
const x = (p - 0.01 * 0.8) / 0.99;
const corr = 0.01 * atLeast(8, 3, 0.8) + 0.99 * atLeast(8, 3, x);
eq('vote_3of8_corr', f1(100 * corr) + '%', '1.0%');
eq('vote_3of8_corr_per_h', Math.round(corr * NO), 24);
eq('recall_3_visible', Math.round(100 * 0.85 ** 3) + '%', '61%');
eq('prompt_indep_pct', f2(100 * ind) + '%', '0.02%');
/* §6 Kalman example and SORT */
const K = 9 / (9 + 16);
eq('kalman_K', f2(K), '0.36');
eq('kalman_est', f1(400 + K * 5), '401.8');
eq('kalman_sd', f1(Math.sqrt((1 - K) * 9)), '2.4');
eq('sort_ms', f1(1000 / 260), '3.8');
eq('sort_share', Math.round(100 * (1000 / 260) / (1000 / 30)) + '%', '12%');
/* check yourself */
eq('cy_step_mm', 0.8 * 100, 80);
eq('cy_step_px', 80 * 1.6, 128);
eq('cy_iou', f2((150 - 80) / (150 + 80)), '0.30');
eq('cy_hand_frames', 0.4 * 10, 4);
eq('cy_lag_mm', 0.8 * 200, 160);

/* the geometric truth boxes agree with packline's own render (160 x 120, so 8 full-res px per widget px) */
let worst = 0;
[3.0, 7.6, 9.8, 12.4].forEach(function (t) {
  const fr = PL.render(TRK.sceneAt(t), { w: 160, h: 120, sensor: PL.STATION.sensor, view: { x0: 0, y0: 0, w: 800, h: 600 } });
  fr.objects.forEach(function (o) {
    const p = TRK.PARCELS[o.id - 1], b = TRK.truthBox(p, t);
    if (!o.bbox || !b) return;
    const full = TRK.truthBox(Object.assign({}, p), t);
    // compare only boxes fully inside the view (partly visible ones are clipped differently by the 30% rule)
    if (b[0] <= 0 || b[2] >= 1280) return;
    const r = [o.bbox[0] * 8, o.bbox[1] * 8, (o.bbox[2] + 1) * 8, (o.bbox[3] + 1) * 8];
    for (let i = 0; i < 4; i++) worst = Math.max(worst, Math.abs(r[i] - full[i]));
  });
});
console.log('truthbox_vs_render_worst_px ' + worst.toFixed(1));
if (worst > 12) { console.log('   <-- MISMATCH: geometric boxes disagree with the render by more than 1.5 widget px'); bad++; }

/* the widget readouts quoted by the prose */
const page = loadPage(path.join(DIR, '11_tracking_over_time.html'));
function state(o) { for (const k in o) page.set(k, o[k]); }
function rd() { return { count: page.text('w11-count'), idsw: page.text('w11-idsw'), ghost: page.text('w11-ghost'), lag: page.text('w11-lag'), step: page.text('w11-step') }; }
let r = rd();
eq('open_count', r.count, '109 / 13');
eq('open_step', r.step, '100.0 mm = 160.0 px');
state({ 'w11-fps': 30 }); eq('frame_30_count', rd().count, '647 / 13');
eq('step_30_readout', rd().step, '16.7 mm = 26.7 px');
state({ 'w11-fps': 5, 'w11-method': 'line' }); r = rd();
eq('line_last_5_count', r.count, '10 / 13'); eq('line_last_5_idsw', r.idsw, '11');
state({ 'w11-fps': 15 }); r = rd();
eq('line_last_15_count', r.count, '13 / 13'); eq('line_last_15_idsw', r.idsw, '1');
state({ 'w11-fps': 30 }); eq('line_last_30_count', rd().count, '12 / 13');
eq('patience_readout_30', page.text('w11-pat'), '8 frames = 0.27 s');
state({ 'w11-m': 15 }); eq('line_last_30_m15_count', rd().count, '13 / 13');
state({ 'w11-motion': 'belt', 'w11-fps': 5 }); r = rd();
eq('line_belt_5_m15_count', r.count, '13 / 13'); eq('line_belt_5_m15_idsw', r.idsw, '2');
eq('line_belt_5_lag', r.lag.split(' ')[0], '0.48');
state({ 'w11-fps': 30, 'w11-method': 'tracks', 'w11-k': 1 }); r = rd();
eq('tracks_belt_30_k1_count', r.count, '24 / 13'); eq('tracks_belt_30_k1_ghosts', r.ghost, '11');
state({ 'w11-k': 3 }); eq('tracks_belt_30_k3_ghosts', rd().ghost, '0');
// §4: "stays where it was" with 15 misses of patience at 5 fps counts only 9
state({ 'w11-method': 'line', 'w11-motion': 'last', 'w11-fps': 5, 'w11-m': 15, 'w11-k': 3 }); eq('line_last_5_m15_count', rd().count, '9 / 13');
// §1: 13 parcels cross the line inside the clip
eq('truth_crossings', TRK.PARCELS.filter((q) => { const tc = (400 - q.x) / 500; return tc > 0 && tc < 20; }).length, 13);

console.log(bad ? 'FAIL ' + bad : 'OK');
process.exit(bad ? 1 : 0);
