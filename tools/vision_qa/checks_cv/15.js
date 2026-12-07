#!/usr/bin/env node
/* checks_cv/15.js — recomputes every computed number in 15_vision_language_models.html and asserts the widget
 * readouts quoted by "What to try".   node tools/vision_qa/checks_cv/15.js   (from the repo root; light, no lock)
 * Prints "label value" lines; exits 1 on any mismatch.
 */
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const DIR = path.join(ROOT, 'all_lessons/computer_vision');
const VL = require(path.join(DIR, 'l15_clip.js'));
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
let bad = 0;
function eq(label, got, want) {
  const g = String(got);
  console.log(label + ' ' + g + (g === String(want) ? '' : '   <-- MISMATCH, prose says ' + want));
  if (g !== String(want)) bad++;
}
const pct = (x) => Math.round(100 * x) + '%';

/* §2 the 3 x 3 batch, tau = 0.1 (softmax recomputed here, not with the engine) */
const S = [[0.30, 0.10, 0.00], [0.05, 0.25, 0.10], [0.00, 0.15, 0.20]], tau = 0.1;
const soft = (a) => { const e = a.map((x) => Math.exp(x / tau)); const z = e.reduce((p, q) => p + q, 0); return e.map((x) => x / z); };
eq('row1_logits', S[0].map((x) => Math.round(x / tau)).join(','), '3,1,0');
eq('e_pow', [Math.exp(3).toFixed(1), Math.exp(1).toFixed(2), 1].join(','), '20.1,2.72,1');
eq('row1_denominator', (Math.exp(3) + Math.exp(1) + 1).toFixed(1), '23.8');
eq('row1_p_right', pct(soft(S[0])[0]), '84%');
eq('row3_p_belt', pct(soft(S[2])[2]), '57%');
eq('row3_p_crushed', pct(soft(S[2])[1]), '35%');
eq('col2_p_right', pct(soft(S.map((r) => r[1]))[1]), '63%');
eq('clip_competitors', 32768 - 1, 32767);
/* §5 call counts */
const fps = 30, perParcel = 2400 / 3600;
eq('frame_budget_ms', Math.round(1000 / fps), 33);
eq('per_parcel_per_s', perParcel.toFixed(2), '0.67');
eq('fewer_calls', Math.round(fps / perParcel), 45);
eq('audit_1pct_per_h', 0.01 * 2400, 24);
/* §6 and check-yourself */
const r88 = 2 * Math.sqrt(0.88 * 0.12 / 200);
eq('range_88_200', (100 * r88).toFixed(1), '4.6');
eq('range_low_high', Math.round(88 - 100 * r88) + '-' + Math.round(88 + 100 * r88), '83-93');
eq('cy_acc', pct(176 / 200), '88%');
eq('cy_range', r88.toFixed(3), '0.046');
eq('cy_gpus_per_frame', fps * 0.5, 15);
eq('cy_per_parcel_load', (perParcel * 0.5).toFixed(2), '0.33');
eq('cy_audit_2pct', 0.02 * 2400, 48);
eq('cy_audit_s', 0.02 * 2400 * 0.5, 24);

/* the widget's model, called directly (What to try) */
const run = (o) => VL.run(Object.assign({ tau: 0.01 }, o));
let r = run({ q: 'bottle', k: 1 });
eq('open_acc', pct(r.acc), '75%');
eq('open_conf', pct(r.conf), '99%');
eq('open_swing', pct(r.min) + '-' + pct(r.max), '60%-90%');
r = run({ q: 'bottle', k: 8 });
eq('k8_acc', pct(r.acc), '88%');
eq('k8_swing', pct(r.min) + '-' + pct(r.max), '88%-88%');
eq('k8_tau0.2_acc', pct(run({ q: 'bottle', k: 8, tau: 0.2 }).acc), '88%');
eq('k8_tau0.2_conf', pct(run({ q: 'bottle', k: 8, tau: 0.2 }).conf), '82%');
r = run({ q: 'bottle', k: 8, printed: true });
eq('printed_fooled', r.fooled + '/' + r.nPrinted, '25/26');
eq('printed_acc', pct(r.acc), '76%');
eq('crush_k8', pct(run({ q: 'crush', k: 8 }).acc), '60%');
r = run({ q: 'crush', k: 8, shots: 8 });
eq('crush_probe8', pct(r.acc), '94%');
eq('crush_probe8_swing', pct(r.min) + '-' + pct(r.max), '91%-96%');
r = run({ q: 'count', k: 1 });
eq('count_k1', pct(r.acc) + '@' + pct(r.conf), '49%@100%');
eq('count_k8', pct(run({ q: 'count', k: 8 }).acc), '64%');
eq('count_probe32', pct(run({ q: 'count', k: 8, shots: 32 }).acc), '62%');
/* the printed word must not change any other frame */
const a = VL.testSet('bottle', false), b = VL.testSet('bottle', true);
let same = 0; for (let i = 0; i < 200; i++) if (!b[i].ex.printed && VL.dot(a[i].v, b[i].v) > 0.999999) same++;
eq('printed_only_adds_words', same, 200 - 26);

/* the page itself */
const page = loadPage(path.join(DIR, '15_vision_language_models.html'));
eq('page_open_acc', page.text('w15-acc'), '75% · zero-shot');
eq('page_open_conf', page.text('w15-conf'), '99%');
eq('page_open_swing', page.text('w15-sw'), '60%–90% · 8 windows');
page.set('w15-k', 8);
eq('page_k8_acc', page.text('w15-acc'), '88% · zero-shot');
eq('page_k8_swing', page.text('w15-sw'), '88%–88% · 8 windows');
page.set('w15-t', 0.2);
eq('page_tau_acc', page.text('w15-acc'), '88% · zero-shot');
eq('page_tau_conf', page.text('w15-conf'), '82%');
page.set('w15-t', 0.01);
page.check('w15-p', true);
eq('page_printed', page.text('w15-fool'), '25 / 26');
eq('page_printed_acc', page.text('w15-acc'), '76% · zero-shot');
page.check('w15-p', false);
page.set('w15-q', 'crush');
eq('page_crush_k8', page.text('w15-acc'), '60% · zero-shot');
page.set('w15-s', 8);
eq('page_crush_probe', page.text('w15-acc'), '94% · probe');
eq('page_crush_probe_swing', page.text('w15-sw'), '91%–96% · 8 draws');
eq('page_labels', page.text('w15-lab'), '16');
page.set('w15-s', 0); page.set('w15-q', 'count'); page.set('w15-k', 1);
eq('page_count_k1', page.text('w15-acc') + ' @ ' + page.text('w15-conf'), '49% · zero-shot @ 100%');
page.set('w15-k', 8);
eq('page_count_k8', page.text('w15-acc'), '64% · zero-shot');
page.set('w15-s', 32);
eq('page_count_probe32', page.text('w15-acc'), '62% · probe');

console.log(bad ? 'FAIL ' + bad : 'OK');
process.exit(bad ? 1 : 0);
