#!/usr/bin/env node
/* checks_cv/18.js — recomputes every computed number quoted in 18_keeping_it_right.html and asserts the widget
 * readouts quoted by "What to try".
 *   node tools/vision_qa/checks_cv/18.js   (from the repo root; light, no lock)
 * The score arithmetic is recomputed here with Simpson tails (not the page's erfc); the image monitors are read from
 * l18_monitor.js (they are packline renders) and through the page.
 * Prints "label value" lines; exits 1 on any mismatch.
 */
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const DIR = path.join(ROOT, 'all_lessons/computer_vision');
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
const PL = require(path.join(DIR, 'packline.js'));
const M18 = require(path.join(DIR, 'l18_monitor.js'));
let bad = 0;
function eq(label, got, want) {
  const g = String(got);
  console.log(label + ' ' + g + (g === String(want) ? '' : '   <-- MISMATCH, prose says ' + want));
  if (g !== String(want)) bad++;
}
const f1 = (x) => x.toFixed(1), pc = (x) => Math.round(100 * x) + '%';

/* lesson 8's score model, independently: raw z normal per shift and class, threshold 0.39 */
const S8 = { day: { ok: [-3.0, 1.0], dam: [1.8, 1.4] }, night: { ok: [-2.6, 1.1], dam: [0.6, 1.5] } };
function tail(x) { if (x > 12) return 0; if (x < -12) return 1; const n = 6000, b = 12, hh = (b - x) / n; let s = 0;
  for (let i = 0; i <= n; i++) { const u = x + i * hh, f = Math.exp(-u * u / 2) / Math.sqrt(2 * Math.PI); s += f * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2); } return s * hh / 3; }
const T = Math.log(0.39 / 0.61);
const above = (x, m, s) => tail((x - m) / s);
function outcomes(sh) {   // sh: shifts {dayOk, nightOk, dayDam, nightDam}
  const fa = 0.5 * above(T, S8.day.ok[0] + sh.dayOk, 1.0) + 0.5 * above(T, S8.night.ok[0] + sh.nightOk, 1.1);
  const rd = above(T, S8.day.dam[0] + sh.dayDam, 1.4), rn = above(T, S8.night.dam[0] + sh.nightDam, 1.5), rec = (rd + rn) / 2;
  const tp = 12 * rec, fp = 2388 * fa;
  return { fa: fp, rec, rd, rn, prec: tp / (tp + fp), cost: 25 * (12 - tp) + 0.5 * fp, flags: tp + fp, miss: 12 - tp };
}
/* the story shifts at week w with no maintenance and no retrain: dust 0.06/wk, LED -0.8%/wk, boxes from week 4 */
function shiftsAt(w, o) {
  o = o || {};
  const per = (rate, m) => (w === 0 ? 0 : rate * (m ? ((w - 1) % 2) + 1 : w));
  const dust = per(0.06, o.lens), dim = per(0.008, o.light), boxes = w < 4 ? 0 : w === 4 ? 0.5 : w === 5 ? 0.85 : 1;
  const knows = o.retrain >= 5 && w >= o.retrain, dk = o.retrain >= 0 && w >= o.retrain ? 0.5 : 1, box = knows ? 0 : boxes;
  const c = 0.25 * dk * dust + 1.0 * dim, cd = -0.6 * dust - 2.0 * dim;
  return { dayOk: c + 0.6 * box, nightOk: c, dayDam: cd - 0.5 * box, nightDam: cd };
}
const w0 = outcomes(shiftsAt(0)), w12 = outcomes(shiftsAt(12));
eq('acc_fa', f1(w0.fa), '36.4');
eq('acc_recall', pc(w0.rec), '85%');
eq('acc_precision', pc(w0.prec), '22%');
eq('acc_cost', f1(w0.cost), '62.7');
eq('wk12_fa', f1(w12.fa), '108.4');
eq('wk12_ratio', f1(w12.fa / w0.fa), '3.0');
eq('wk12_precision', pc(w12.prec), '7%');
eq('wk12_recall', pc(w12.rec) + ' ' + pc(w12.rd) + ' ' + pc(w12.rn), '70% 79% 61%');
eq('wk12_cost', f1(w12.cost), '144.2');
eq('wk12_checks_per_h', String(Math.round(w12.fa / (1 - w12.prec))), '117');
eq('wk0_checks_per_h', f1(w0.fa / (1 - w0.prec)), '46.7');
eq('wk0_packer_min', String(Math.round(w0.fa / (1 - w0.prec) * 0.5)), '23');
eq('led_lost_wk12', (0.008 * 12).toFixed(3), '0.096');
const w3 = outcomes(shiftsAt(3));
eq('wk3_fa', f1(w3.fa), '42.5');
eq('wk3_fa_rise', pc(w3.fa / w0.fa - 1), '17%');
eq('wk3_recall', pc(w3.rec), '83%');
eq('wk4_fa', f1(outcomes(shiftsAt(4)).fa), '54.8');
const m12 = outcomes(shiftsAt(12, { lens: true, light: true }));
eq('maint_wk12', f1(m12.fa) + ' ' + f1(m12.fa / w0.fa) + ' ' + pc(m12.rec), '66.9 1.8 81%');
const r6 = outcomes(shiftsAt(12, { lens: true, light: true, retrain: 6 }));
eq('maint_retrain6_wk12', f1(r6.fa) + ' ' + f1(r6.fa / w0.fa) + ' ' + pc(r6.rec) + ' ' + f1(r6.cost), '39.1 1.1 84% 68.7');
eq('maint_retrain3_wk12', f1(outcomes(shiftsAt(12, { lens: true, light: true, retrain: 3 })).fa), '64.7');
const n6 = outcomes(shiftsAt(12, { retrain: 6 }));
eq('none_retrain6_wk12', f1(n6.fa) + ' night ' + pc(n6.rn), '54.8 night 61%');

/* §2 prior shift: damage rate 1% with the same model and threshold */
const rain = (() => { const tp = 24 * w0.rec, fp = 2376 * (w0.fa / 2388); return tp / (tp + fp); })();
eq('rain_precision', pc(rain), '36%');

/* §3 PSI worked example */
const psi3 = (0.4 - 0.5) * Math.log(0.4 / 0.5) + 0 + (0.3 - 0.2) * Math.log(0.3 / 0.2);
eq('psi_term1', ((0.4 - 0.5) * Math.log(0.8)).toFixed(3), '0.022');
eq('psi_term3', (0.1 * Math.log(1.5)).toFixed(3), '0.041');
eq('psi_example', psi3.toFixed(3), '0.063');

/* §4 audit arithmetic at acceptance */
const unflagged = 2400 - w0.flags;
eq('unflagged_per_h', String(Math.round(unflagged)), '2353');
eq('misses_per_h', w0.miss.toFixed(2), '1.78');
eq('random_checks_per_miss', String(Math.round(unflagged / w0.miss)), '1322');
const zb = Math.log(0.25 / 0.75);
let missIn = 0, okIn = 0;
for (const sh of ['day', 'night']) { missIn += 0.5 * (above(zb, ...S8[sh].dam) - above(T, ...S8[sh].dam)); okIn += 0.5 * (above(zb, ...S8[sh].ok) - above(T, ...S8[sh].ok)); }
const bandMiss = 12 * missIn, bandAll = 2388 * okIn + bandMiss;
eq('band_parcels_per_h', String(Math.round(bandAll)), '101');
eq('band_misses_per_h', bandMiss.toFixed(2), '0.89');
eq('band_share_of_misses', pc(bandMiss / w0.miss), '50%');
eq('band_checks_per_miss', String(Math.round(bandAll / bandMiss)), '114');
eq('band_vs_random', String(Math.round((unflagged / w0.miss) / (bandAll / bandMiss))), '12');
eq('cy_random_checks', String(Math.round(unflagged / w0.miss) * 10), '13220');
eq('cy_random_cost', String(Math.round(unflagged / w0.miss) * 10 * 0.5), '6610');
eq('cy_band_checks', String(Math.round(bandAll / bandMiss) * 10), '1140');
eq('cy_band_cost', String(Math.round(bandAll / bandMiss) * 10 * 0.5), '570');

/* image monitors (packline renders) quoted in What to try */
const none = M18.run(PL, { maint: 'none', retrain: -1, level: 'normal' });
eq('wk3_card_bright', pc(none.weeks[3].bright - 1).replace('%', '') , '-4');
eq('wk3_card_bright_1dp', f1(100 * (none.weeks[3].bright - 1)) + '%', '-4.4%');
eq('wk3_card_contrast', f1(100 * (none.weeks[3].contrast - 1)) + '%', '-6.4%');
eq('wk3_psi', none.weeks[3].psi.toFixed(3), '0.004');
eq('wk6_psi', none.weeks[6].psi.toFixed(3), '0.145');
eq('wk3_fired', none.weeks[3].fired.join(','), 'bright,contrast');
eq('wk4_fired_fa', String(none.weeks[4].fired.indexOf('falseAlarms') >= 0), 'true');

/* the widget, driven headlessly */
const page = loadPage(path.join(DIR, '18_keeping_it_right.html'), { console: { log() {}, warn() {}, error() {} } });
const Rd = () => ['w18-fa', 'w18-prec', 'w18-rec', 'w18-cost', 'w18-now', 'w18-first'].map((id) => page.text(id)).join(' | ');
eq('w_open', Rd(), '108.4 (×3.0) | 7% | 70% (79 · 61) | $144.2 | 5 of 6 | week 3 · card brightness');
page.set('w18-week', 0);
eq('w_wk0', Rd(), '36.4 (×1.0) | 22% | 85% (95 · 76) | $62.7 | 0 of 6 | week 3 · card brightness');
page.set('w18-week', 3);
eq('w_wk3', page.text('w18-fa') + ' | ' + page.text('w18-rec') + ' | ' + page.text('w18-now'), '42.5 (×1.2) | 83% (93 · 72) | 2 of 6');
page.set('w18-week', 4);
eq('w_wk4', page.text('w18-fa'), '54.8 (×1.5)');
page.set('w18-week', 12);
page.set('w18-maint', 'all');
eq('w_maint', page.text('w18-fa') + ' | ' + page.text('w18-rec') + ' | ' + page.text('w18-first'), '66.9 (×1.8) | 81% (88 · 74) | week 4 · parcel tops');
page.set('w18-retrain', 6);
eq('w_retrain6', Rd(), '39.1 (×1.1) | 20% | 84% (94 · 74) | $68.7 | 0 of 6 | week 4 · parcel tops');
page.set('w18-retrain', 3);
eq('w_retrain3', page.text('w18-fa'), '64.7 (×1.8)');
page.set('w18-maint', 'none'); page.set('w18-retrain', 6);
eq('w_none_retrain6', page.text('w18-fa') + ' | ' + page.text('w18-rec'), '54.8 (×1.5) | 74% (88 · 61)');
page.set('w18-maint', 'all'); page.set('w18-level', 'tight');
eq('w_tight_first', page.text('w18-first'), 'week 2 · card brightness');
const tight = M18.run(PL, { maint: 'all', retrain: 6, level: 'tight' });
eq('tight_even_weeks', tight.weeks.filter((r) => r.week >= 2 && r.week % 2 === 0).every((r) => r.fired.indexOf('bright') >= 0 && r.fired.indexOf('contrast') >= 0), true);
eq('tight_odd_weeks', tight.weeks.filter((r) => r.week >= 3 && r.week % 2 === 1).every((r) => r.fired.indexOf('bright') < 0), true);

if (bad) { console.error(bad + ' mismatch(es)'); process.exit(1); }
console.log('OK');
