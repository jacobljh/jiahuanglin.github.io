#!/usr/bin/env node
/* checks_cv/07.js — recomputes every computed number in 07_data_is_the_product.html and asserts the widget readouts
 * quoted by "What to try" and the prose.   node tools/vision_qa/checks_cv/07.js   (from the repo root; light, no lock)
 * Prints "label value" lines; exits 1 on any mismatch.
 */
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const DIR = path.join(ROOT, 'all_lessons/computer_vision');
const D7 = require(path.join(DIR, 'l07_data.js'));
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
let bad = 0;
function eq(label, got, want) {
  const g = String(got);
  console.log(label + ' ' + g + (g === String(want) ? '' : '   <-- MISMATCH, prose says ' + want));
  if (g !== String(want)) bad++;
}
const pct = (x) => Math.round(100 * x) + '%', f1 = (x) => x.toFixed(1), f2 = (x) => x.toFixed(2);

/* §2 frames per parcel and the leak, by hand */
eq('seconds_in_view', 0.8 / 0.5, 1.6);
eq('frames_saved_at_5fps', 1.6 * 5, 8);
eq('cm_between_frames', 0.5 / 5 * 100, 10);
eq('p_no_twin', (0.2 ** 7).toFixed(6), '0.000013');
eq('one_in_n', Math.round(1 / 0.2 ** 7 / 1000) * 1000, 78000);

/* §3 kappa worked example (each says damaged 10 of 100, agree on 90) */
const pe = 0.1 * 0.1 + 0.9 * 0.9;
eq('chance_agreement', f2(pe), '0.82');
eq('kappa_example', f2((0.90 - pe) / (1 - pe)), '0.44');

/* the simulation, independently of the page */
const S0 = D7.run({ frames: 8, split: 'frame', guide: false, night: false });
const S1 = D7.run({ frames: 1, split: 'frame', guide: false, night: false });
const SP = D7.run({ frames: 8, split: 'parcel', guide: false, night: false });
const SD = D7.run({ frames: 8, split: 'day', guide: false, night: false });
const SG = D7.run({ frames: 8, split: 'day', guide: true, night: false });
const SN = D7.run({ frames: 8, split: 'day', guide: true, night: true });
const sl = (a) => a[1] ? pct(a[0] / a[1]) : 'none';
eq('open_test_acc', f1(100 * S0.testAcc) + '%', '98.6%');
eq('open_test_day_caught', sl(S0.testSlice.day), '95%');
eq('open_test_night', sl(S0.testSlice.night), 'none');
eq('open_week_caught', S0.caught + '/' + S0.damaged, '39/100');
eq('open_week_day', pct(S0.dayShare), '60%');
eq('open_week_night', pct(S0.nightShare), '18%');
eq('open_fa_per_1000', S0.faPer1000.toFixed(0), '15');
eq('open_sib', pct(S0.sibShare), '100%');
eq('open_agree', pct(S0.agree.po), '87%');
eq('open_kappa', f2(S0.agree.kappa), '0.58');
eq('open_hard_damaged', S0.hard + ' of ' + S0.poolDamaged, '2 of 10');
eq('f1_sib', pct(S1.sibShare), '0%');
eq('f1_test_acc', f1(100 * S1.testAcc) + '%', '96.4%');
eq('f1_test_frames', S1.nTest, 83);
eq('f1_week', S1.caught, 39);
eq('parcel_test_acc', f1(100 * SP.testAcc) + '%', '93.7%');
eq('day_test_acc', f1(100 * SD.testAcc) + '%', '93.3%');
eq('day_week', SD.caught, 40);
eq('day_test_day_caught', sl(SD.testSlice.day), '83%');
eq('day_week_day', pct(SD.dayShare), '58%');
eq('guide_agree', pct(SG.agree.po), '98%');
eq('guide_kappa', f2(SG.agree.kappa), '0.93');
eq('guide_test_day', sl(SG.testSlice.day), '95%');
eq('guide_week_day', pct(SG.dayShare), '92%');
eq('guide_week_night', pct(SG.nightShare), '46%');
eq('guide_fa', SG.faPer1000.toFixed(0), '27');
eq('night_test_night', sl(SN.testSlice.night), '81%');
eq('night_test_night_parcels', SN.testSlice.night[1] / 8, 14);
eq('night_week_night', pct(SN.nightShare), '60%');
eq('night_week', SN.caught + '/' + SN.damaged, '76/100');
eq('night_fa', SN.faPer1000.toFixed(0), '47');
eq('night_hard_border', SN.hardBorder, 26);
eq('night_hard_night', SN.hardNight, 80);
eq('random_100_border', Math.round(100 * SN.poolBorder / SN.poolN), 11);
eq('hard_vs_random_more_than_2x', S0.hardBorder > 2 * 100 * S0.poolBorder / S0.poolN && SN.hardBorder > 2 * 100 * SN.poolBorder / SN.poolN, true);
eq('pool_damage_rate', SN.poolDamaged / SN.poolN, 0.005);

/* §6 the price of enrichment, per hour at 2,388 OK + 12 damaged parcels */
eq('needless_checks_per_hour', Math.round(2388 * SN.falseAlarms / SN.okCount), 112);
eq('caught_per_hour', Math.round(12 * SN.caughtShare), 9);
eq('random_400_damaged', 400 * 0.005, 2);

/* where next: accuracy on a 0.5% line */
const lineAcc = (r) => 0.995 * (1 - r.falseAlarms / r.okCount) + 0.005 * r.caughtShare;
eq('line_acc_open', f1(100 * lineAcc(S0)) + '%', '98.2%');
eq('line_acc_fixed', f1(100 * lineAcc(SN)) + '%', '95.2%');
eq('line_acc_never', f1(100 * 0.995) + '%', '99.5%');

/* check yourself */
const both = 20, aOnly = 10, bOnly = 6, none = 200 - 36;
eq('cy_both_ok', none, 164);
const po = (both + none) / 200, pA = 30 / 200, pB = 26 / 200, pe2 = pA * pB + (1 - pA) * (1 - pB);
eq('cy_po', f2(po), '0.92');
eq('cy_pe', pe2.toFixed(3), '0.759');
eq('cy_kappa', f2((po - pe2) / (1 - pe2)), '0.67');
eq('cy_test_frames', 200 * 8 * 0.2, 320);
eq('cy_expected_no_twin', (320 * 0.2 ** 7).toFixed(3), '0.004');

/* the page shows the same numbers */
const page = loadPage(path.join(DIR, '07_data_is_the_product.html'), { console: { log() {}, warn() {}, error() {} } });
eq('page_open_acc', page.text('w07-acc'), '98.6%');
eq('page_open_tc', page.text('w07-tc'), 'day 95% · night none');
eq('page_open_wk', page.text('w07-wk'), '39/100 · day 60% · night 18%');
eq('page_open_ag', page.text('w07-ag'), '87% · κ 0.58');
eq('page_open_fa', page.text('w07-fa'), '15');
eq('page_open_sib', page.text('w07-sib'), '100%');
page.set('w07-f', 1);
eq('page_f1_sib', page.text('w07-sib'), '0%');
eq('page_f1_acc', page.text('w07-acc'), '96.4%');
page.set('w07-f', 8); page.set('w07-split', 'parcel');
eq('page_parcel_acc', page.text('w07-acc'), '93.7%');
page.set('w07-split', 'day');
eq('page_day_acc', page.text('w07-acc'), '93.3%');
eq('page_day_wk', page.text('w07-wk'), '40/100 · day 58% · night 22%');
page.set('w07-guide', 'guide');
eq('page_guide_ag', page.text('w07-ag'), '98% · κ 0.93');
eq('page_guide_tc', page.text('w07-tc'), 'day 95% · night none');
page.check('w07-night', true);
eq('page_night_tc', page.text('w07-tc'), 'day 95% · night 81%');
eq('page_night_wk', page.text('w07-wk'), '76/100 · day 92% · night 60%');
eq('page_night_fa', page.text('w07-fa'), '47');
eq('page_night_hard', page.text('w07-hard'), '26 borderline · 80 night (random: 11 · 50)');

if (bad) { console.error(bad + ' mismatch(es)'); process.exit(1); }
console.log('OK — all numbers match');
