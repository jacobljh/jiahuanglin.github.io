#!/usr/bin/env node
/* checks_cv/08.js — recomputes every computed number in 08_metrics_and_thresholds.html, independently of the page
 * script, and asserts the widget readouts quoted by "What to try".
 *   node tools/vision_qa/checks_cv/08.js   (from the repo root; light, no lock)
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
const f1 = (x) => x.toFixed(1), pct = (x) => Math.round(100 * x) + '%';

/* the score model (same parameters as the page, separate code): raw output z ~ normal per class and shift */
const S = { day: { ok: [-3.0, 1.0], dam: [1.8, 1.4] }, night: { ok: [-2.6, 1.1], dam: [0.6, 1.5] } };
const W = { all: { day: 0.5, night: 0.5 }, day: { day: 1 }, night: { night: 1 } };
const NH = 2400, ND = 12, NO = NH - ND;
// standard normal tail by numerical integration (Simpson), so this does not reuse the page's erf
function tail(x) { if (x > 9) return 0; if (x < -9) return 1; const n = 4000, a = x, b = 9, hh = (b - a) / n; let s = 0;
  for (let i = 0; i <= n; i++) { const u = a + i * hh, f = Math.exp(-u * u / 2) / Math.sqrt(2 * Math.PI); s += f * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2); } return s * hh / 3; }
const sig = (z) => 1 / (1 + Math.exp(-z)), logit = (t) => Math.log(t / (1 - t));
const pdf = (x, m, s) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
function sf(z, sl, c) { let s = 0; for (const k in W[sl]) { const [m, sd] = S[k][c]; s += W[sl][k] * tail((z - m) / sd); } return s; }
function den(z, sl, c) { let s = 0; for (const k in W[sl]) { const [m, sd] = S[k][c]; s += W[sl][k] * pdf(z, m, sd); } return s; }
function at(t, sl = 'all') { const z = t >= 1 ? 1e9 : t <= 0 ? -1e9 : logit(t); const R = sf(z, sl, 'dam'), F = sf(z, sl, 'ok');
  const TP = ND * R, FP = NO * F; return { t, TP, FN: ND - TP, FP, TN: NO - FP, flag: TP + FP, R, P: TP + FP > 0 ? TP / (TP + FP) : null, acc: (TP + NO - FP) / NH, cost: 25 * (ND - TP) + 0.5 * FP, fpr: F }; }

/* §1-2 counts and the do-nothing model */
eq('damaged_per_hour', NH * 0.005, 12);
eq('ok_per_hour', NO, 2388);
const o1 = at(1);
eq('never_acc', f1(100 * o1.acc) + '%', '99.5%');
eq('never_cost', f1(o1.cost), '300.0');
eq('flag_all_cost', f1(at(0).cost), '1194.0');
const o5 = at(0.5);
eq('t50_tp', f1(o5.TP), '9.3'); eq('t50_fn', f1(o5.FN), '2.7'); eq('t50_fp', f1(o5.FP), '12.4'); eq('t50_tn', f1(o5.TN), '2375.6');
eq('t50_flagged', f1(o5.flag), '21.8');
eq('t50_flagged_sum', f1(9.3 + 12.4), '21.7');
eq('t50_precision', pct(o5.P), '43%'); eq('t50_recall', pct(o5.R), '78%');
eq('t50_f1', (2 * o5.P * o5.R / (o5.P + o5.R)).toFixed(2), '0.55');
eq('t50_acc', f1(100 * o5.acc) + '%', '99.4%');
eq('t50_cost', f1(o5.cost), '72.8');
eq('miss_vs_check_ratio', 25 / 0.5, 50);

/* §4 cost optimum, break-even and capacity */
let best = null; for (let i = 0; i <= 100; i++) { const r = at(i / 100); if (!best || r.cost < best.cost) best = r; }
eq('opt_t', best.t.toFixed(2), '0.39');
eq('opt_cost', f1(best.cost), '62.7');
eq('opt_recall', pct(best.R), '85%'); eq('opt_precision', pct(best.P), '22%');
eq('opt_acc', f1(100 * best.acc) + '%', '98.4%');
eq('opt_flagged', f1(best.flag), '46.7');
eq('opt_missed', f1(best.FN), '1.8');
eq('opt_share_of_nothing', (best.cost / 300).toFixed(2), '0.21');
eq('break_even', (0.5 / 25.5).toFixed(4), '0.0196');
eq('break_even_40', f1(100 * 0.5 / 40.5) + '%', '1.2%');
let feas = null; for (let i = 0; i <= 100; i++) { const r = at(i / 100); if (r.flag <= 30 && (!feas || r.cost < feas.cost)) feas = r; }
eq('cap30_t', feas.t.toFixed(2), '0.46'); eq('cap30_flag', f1(feas.flag), '28.2'); eq('cap30_recall', pct(feas.R), '81%');
eq('cap30_cost', f1(feas.cost), '67.3');
eq('capacity_price', f1(feas.cost - best.cost), '4.6');
/* §4 the shipped point: 0.39 needs 46.7 checks x 30 s = about 23 min/h, 8 more than the 15 spared; check-yourself (c) */
eq('ship_minutes', Math.round(best.flag * 0.5), 23); eq('ship_extra_minutes', Math.round(best.flag * 0.5 - 15), 8);
eq('cy_extra_checks', Math.round(60 - best.flag), 13); eq('cy_extra_minutes', Math.round((60 - best.flag) * 0.5), 7);
eq('cap30_minutes', 30 * 30 / 60, 15);

/* §5 calibration: fit sig(a z + b) by Newton on the expected log loss (grid -10..10, step 0.02) */
const G = []; for (let z = -10; z <= 10.0001; z += 0.02) G.push(z);
let a = 1, b = 0;
for (let it = 0; it < 60; it++) { let ga = 0, gb = 0, haa = 0, hab = 0, hbb = 0;
  for (const z of G) { const wd = ND * den(z, 'all', 'dam') * 0.02, wo = NO * den(z, 'all', 'ok') * 0.02, p = sig(a * z + b), g = (wd + wo) * p - wd, hh = (wd + wo) * p * (1 - p);
    ga += g * z; gb += g; haa += hh * z * z; hab += hh * z; hbb += hh; }
  const det = haa * hbb - hab * hab, da = (hbb * ga - hab * gb) / det, db = (haa * gb - hab * ga) / det; a -= da; b -= db; if (Math.abs(da) + Math.abs(db) < 1e-10) break; }
const cal = (t) => sig(a * logit(t) + b);
eq('cal_at_opt', f1(100 * cal(0.39)) + '%', '2.5%');
eq('cal_at_050_about', Math.round(100 * cal(0.5)), 8);
const post = (t) => { const z = logit(t), d = ND * den(z, 'all', 'dam'), o = NO * den(z, 'all', 'ok'); return d / (d + o); };
eq('true_post_050_about_7pct', Math.round(100 * post(0.5)), 7);
const tRule = sig((logit(0.5 / 25.5) - b) / a);
eq('rule_threshold', tRule.toFixed(2), '0.37');
eq('rule_cost', f1(at(0.37).cost), '63.0');
eq('rule_within_30_cents', at(0.37).cost - best.cost < 0.3, true);
function rel(score, sl) { const bins = []; for (let i = 0; i < 10; i++) bins.push({ n: 0, d: 0, c: 0 });
  for (const z of G) { const wd = ND * den(z, sl, 'dam') * 0.02, wo = NO * den(z, sl, 'ok') * 0.02, s = score(z), k = Math.min(9, Math.floor(s * 10)); bins[k].n += wd + wo; bins[k].d += wd; bins[k].c += (wd + wo) * s; }
  let e = 0; bins.forEach((q) => { if (q.n > 0) e += q.n / NH * Math.abs(q.d / q.n - q.c / q.n); }); return { bins, e }; }
const RR = rel(sig, 'all'), RC = rel((z) => sig(a * z + b), 'all');
eq('band_045_damaged', pct(RR.bins[4].d / RR.bins[4].n), '4%');
eq('band_055_damaged', pct(RR.bins[5].d / RR.bins[5].n), '11%');
eq('ece_raw_pts', f1(100 * RR.e), '8.4');
eq('ece_cal_below_0.1pt', 100 * RC.e < 0.1, true);
eq('enrichment_factor', 0.25 / 0.005, 50);

/* §6 ROC, slices and uncertainty */
let auc = 0, pF = 1, pR = 1; for (let z = -9; z <= 9.0001; z += 0.05) { const R = sf(z, 'all', 'dam'), F = sf(z, 'all', 'ok'); auc += (pF - F) * (pR + R) / 2; pF = F; pR = R; }
eq('auc', auc.toFixed(2), '0.98');
eq('opt_fpr', f1(100 * best.fpr) + '%', '1.5%');
eq('opt_fp_per_hour', Math.round(best.FP), 36);
eq('opt_tp_per_hour', Math.round(best.TP), 10);
const day = at(0.39, 'day'), night = at(0.39, 'night');
eq('day_recall', pct(day.R), '95%'); eq('day_precision', pct(day.P), '47%');
eq('night_recall', pct(night.R), '76%'); eq('night_precision', pct(night.P), '13%');
const pm = (r, n) => Math.round(100 * 2 * Math.sqrt(r * (1 - r) / n));
eq('pm_1h', pm(best.R, 12), 21); eq('pm_8h', pm(best.R, 96), 7); eq('pm_40h', pm(best.R, 480), 3);
eq('n_for_5pts', Math.round(4 * best.R * (1 - best.R) / 0.0025 / 10) * 10, 200);
eq('hours_for_5pts', Math.round(4 * best.R * (1 - best.R) / 0.0025 / 12), 17);
eq('pm_95_on_20', pm(0.95, 20), 10);
eq('one_hour_luck_67_or_100', (8 / 12 * 100).toFixed(0) + '% / ' + (12 / 12 * 100) + '%', '67% / 100%');

/* check yourself */
const tp = 0.9 * 12, fp = 60 - tp;
eq('cy_tp', f1(tp), '10.8'); eq('cy_fn', f1(12 - tp), '1.2'); eq('cy_fp', f1(fp), '49.2'); eq('cy_precision', pct(tp / 60), '18%');
eq('cy_cost', f1(25 * (12 - tp) + 0.5 * fp), '54.6'); eq('cy_saving', f1(62.7 - 54.6), '8.1');
eq('cy_pm_24', pm(0.9, 24), 12);

/* the page shows the same numbers */
const page = loadPage(path.join(DIR, '08_metrics_and_thresholds.html'), { console: { log() {}, warn() {}, error() {} } });
eq('page_open_acc', page.text('w08-acc'), '99.5%');
eq('page_open_cost', page.text('w08-cost'), '$300.0');
eq('page_open_cm', page.text('w08-cm'), '0.0 · 12.0');
eq('page_open_flag', page.text('w08-flag'), '0.0 (within 30)');
page.set('w08-t', 0.5);
eq('page_050_flag', page.text('w08-flag'), '21.8 (within 30)');
eq('page_050_pr', page.text('w08-pr'), '43% · 78%');
eq('page_050_acc', page.text('w08-acc'), '99.4%');
eq('page_050_cost', page.text('w08-cost'), '$72.8');
page.set('w08-t', 0.39);
eq('page_039_cost', page.text('w08-cost'), '$62.7');
eq('page_039_pr', page.text('w08-pr'), '22% · 85%');
eq('page_039_acc', page.text('w08-acc'), '98.4%');
eq('page_039_flag', page.text('w08-flag'), '46.7 (over 30)');
eq('page_039_cal', page.text('w08-cal'), '2.5%');
eq('page_039_ci_1h', page.text('w08-ci'), '85% ± 21 (12 damaged)');
page.set('w08-slice', 'night');
eq('page_night_pr', page.text('w08-pr'), '13% · 76%');
page.set('w08-slice', 'day');
eq('page_day_pr', page.text('w08-pr'), '47% · 95%');
page.set('w08-slice', 'all'); page.set('w08-audit', 40);
eq('page_039_ci_40h', page.text('w08-ci'), '85% ± 3 (480 damaged)');
page.set('w08-t', 0.46);
eq('page_046_flag', page.text('w08-flag'), '28.2 (within 30)');
eq('page_046_cost', page.text('w08-cost'), '$67.3');

if (bad) { console.error(bad + ' mismatch(es)'); process.exit(1); }
console.log('OK — all numbers match');
