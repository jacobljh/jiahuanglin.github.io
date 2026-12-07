#!/usr/bin/env node
/* checks_cv/17.js — recomputes every computed number quoted in 17_fitting_the_budget.html and asserts the widget
 * readouts quoted by "What to try" and "Check yourself".
 *   node tools/vision_qa/checks_cv/17.js   (from the repo root; light, no lock)
 * Prints "label value" lines; exits 1 on any mismatch.
 */
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const DIR = path.join(ROOT, 'all_lessons/computer_vision');
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
let bad = 0;
function eq(label, got, want) {
  const g = String(got);
  console.log(label + ' ' + g + (g === String(want) ? '' : '   <-- MISMATCH, prose says ' + want));
  if (g !== String(want)) bad++;
}
const f1 = (x) => x.toFixed(1), r0 = (x) => String(Math.round(x));

/* §1 budget and the tracker's step (lesson 11) */
eq('frame_budget_ms', f1(1000 / 30), '33.3');
eq('step_5fps_mm', r0(500 / 5), '100');
eq('step_5fps_px', r0(500 / 5 * 1.6), '160');
eq('step_30fps_mm', f1(500 / 30), '16.7');

/* §2 the stage table (story numbers) and the sequential loop */
const WS = { capture: 8, decode: 4, resize: 3, model: 180, post: 4 }, EB = { capture: 8, decode: 9, resize: 6, model: 453, post: 6 };
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
eq('ws_total', sum(WS), 199);
eq('edge_total', sum(EB), 482);
const wsWork = sum(WS) - WS.capture, ebWork = sum(EB) - EB.capture, T = 1000 / 30;
eq('ws_work', wsWork, 191);
eq('ws_next_frame_ms', r0(Math.ceil(wsWork / T) * T), '200');
eq('ws_fps', f1(1000 / (Math.ceil(wsWork / T) * T)), '5.0');
eq('edge_work', ebWork, 474);
eq('edge_fps', f1(1000 / (Math.ceil(ebWork / T) * T)), '2.0');
eq('edge_model_share', r0(100 * EB.model / sum(EB)) + '%', '94%');
eq('edge_cpu_stages', EB.decode + EB.resize + EB.post, 21);
eq('cpu_share_of_budget', (21 / T).toFixed(2), '0.63');
eq('edge_vs_ws', (sum(EB) / sum(WS)).toFixed(1), '2.4');

/* §3 Little's law, queue growth, the tail */
eq('little_inflight', (30 * 0.045).toFixed(2), '1.35');
eq('queue_after_1min', (30 - 15) * 60, 900);
eq('queue_wait_s', 900 / 15, 60);
eq('tail_5_stages', f1(100 * (1 - Math.pow(0.99, 5))) + '%', '4.9%');
eq('batch4_wait_ms', r0(3 * T), '100');

/* §4 the knobs */
eq('model_640_ms', r0(3 + 450 * 0.25), '116');
[[1280, '8'], [960, '6'], [640, '4'], [320, '2']].forEach(([w, px]) => eq('tear_px_' + w, String(5 * 1.6 * w / 1280), px));
eq('conv_mults', 3 * 3 * 64 * 64, 36864);
eq('dw_mults', 3 * 3 * 64, 576);
eq('pw_mults', 64 * 64, 4096);
eq('dws_total', 576 + 4096, 4672);
eq('dws_ratio', f1(36864 / 4672), '7.9');
eq('int8_weights_x', 32 / 8, 4);

/* shipped setting's accuracy cost: three points on each shift, 12 damaged per hour, $25 per miss */
eq('extra_misses_per_h', (12 * 0.03).toFixed(2), '0.36');
eq('extra_cost_per_h', r0(12 * 0.03 * 25), '9');
eq('slowest_960_ms', f1(3 + 450 * 0.16 * 0.33 * 0.5625), '16.4');
eq('slowest_960_share', r0(100 * (3 + 450 * 0.16 * 0.33 * 0.5625) / T) + '%', '49%');

/* §5 edge vs cloud */
const bytesPerS = 1280 * 960 * 3 * 30;
eq('raw_MB_per_s', r0(bytesPerS / 1e6), '111');
eq('raw_Gbit_per_s', f1(bytesPerS * 8 / 1e9), '0.9');

/* Check yourself */
eq('cy_scratch_full', f1(2 * 1.6), '3.2');
eq('cy_scratch_960', f1(2 * 1.6 * 0.75), '2.4');
eq('cy_scratch_640', f1(2 * 1.6 * 0.5), '1.6');
eq('cy_teacher_cost', 450 * 0.16, 72);
eq('cy_model_full', f1(3 + 72 * 0.33), '26.8');
eq('cy_share', r0(100 * (3 + 72 * 0.33) / T) + '%', '80%');

/* the widget, driven headlessly: every readout the prose quotes */
const page = loadPage(path.join(DIR, '17_fitting_the_budget.html'), { console: { log() {}, warn() {}, error() {} } });
const R = () => [page.text('w17-fps'), page.text('w17-drop'), page.text('w17-lat'), page.text('w17-busy'), page.text('w17-rec'), page.text('w17-tear')].join(' | ');
eq('w_open', R(), '5.0 fps | 83.4% | 200 · 214 ms | 206.1 ms | 95% · 76% | 90% (8.0 px)');
page.set('w17-dev', 'edge');
eq('w_edge', R(), '2.0 fps | 93.2% | 483 · 505 ms | 496.8 ms | 95% · 76% | 90% (8.0 px)');
page.set('w17-res', 3);
eq('w_640', R(), '6.4 fps | 78.6% | 143 · 155 ms | 146.6 ms | 94% · 75% | 85% (4.0 px)');
page.set('w17-bb', 'small');
eq('w_small_alone', page.text('w17-fps') + ' | ' + page.text('w17-rec'), '15.0 fps | 89% · 70%');
page.set('w17-bb', 'distilled');
eq('w_distilled', R(), '15.0 fps | 50.0% | 48 · 62 ms | 54.5 ms | 92% · 73% | 83% (4.0 px)');
page.set('w17-prec', 'int8day');
eq('w_int8day', R(), '28.4 fps | 5.2% | 36 · 50 ms | 41.9 ms | 91% · 64% | 81% (4.0 px)');
page.set('w17-prec', 'int8all');
eq('w_int8all', R(), '28.4 fps | 5.2% | 36 · 50 ms | 41.9 ms | 91% · 72% | 82% (4.0 px)');
const B17 = require(path.join(DIR, 'l17_budget.js'));
eq('w_int8all_mean_work', f1(B17.simulate({ device: 'edge', res: 3, backbone: 'distilled', prec: 'int8all', pipeline: false, batch: 1 }).procMean), '28.3');
page.check('w17-pipe', true);
eq('w_pipe', R(), '30.0 fps | 0.0% | 36 · 50 ms | 23.7 ms | 91% · 72% | 82% (4.0 px)');
page.set('w17-batch', 4);
eq('w_batch4', page.text('w17-fps') + ' | ' + page.text('w17-lat'), '30.0 fps | 109 · 159 ms');
page.set('w17-batch', 1);
page.set('w17-res', 1);
eq('w_960', R(), '30.0 fps | 0.0% | 45 · 58 ms | 23.7 ms | 92% · 73% | 86% (6.0 px)');
eq('w_960_slowest', f1(B17.config({ device: 'edge', res: 1, backbone: 'distilled', prec: 'int8all' }).stages.model), '16.4');
page.set('w17-res', 5);
eq('w_320_tear', page.text('w17-tear'), '49% (2.0 px)');
page.set('w17-res', 0);
eq('cy_widget_full', page.text('w17-fps') + ' | ' + page.text('w17-lat'), '30.0 fps | 57 · 70 ms');
eq('ship_recall_drop', String((95 + 76) / 2 - (92 + 73) / 2), '3');

if (bad) { console.error(bad + ' mismatch(es)'); process.exit(1); }
console.log('OK');
