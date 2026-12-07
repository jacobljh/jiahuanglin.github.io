#!/usr/bin/env node
/* checks_cv/02.js — recomputes every computed number in 02_light_exposure_sensor.html and asserts the widget
 * readouts quoted by "What to try".   node tools/vision_qa/checks_cv/02.js   (from the repo root; light, no lock)
 * Prints "label value" lines; exits 1 on any mismatch.
 */
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const PL = require(path.join(ROOT, 'all_lessons/computer_vision/packline.js'));
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
let bad = 0;
function show(label, v) { console.log(label + ' ' + v); }
function eq(label, got, want) {
  const g = String(got);
  console.log(label + ' ' + g + (g === String(want) ? '' : '   <-- MISMATCH, prose says ' + want));
  if (g !== String(want)) bad++;
}
function within(label, got, lo, hi) {
  console.log(label + ' ' + (+got).toFixed(3) + ((got >= lo && got <= hi) ? '' : '   <-- MISMATCH, prose needs ' + lo + '..' + hi));
  if (!(got >= lo && got <= hi)) bad++;
}
const f1 = (x) => x.toFixed(1), f2 = (x) => x.toFixed(2);

/* §2 the camera model: electrons = reflectance x light x t x 667, full = 4,000 */
const PH = 667, FULL = 4000, READ = 4;
const eLabel = 0.9 * 4 * PH, eBelt = 0.04 * 4 * PH;
eq('label_electrons_4ms', Math.round(eLabel / 100) * 100, 2400);
eq('label_share_of_full', Math.round(100 * eLabel / FULL) + '%', '60%');
eq('belt_electrons_4ms', Math.round(eBelt), 107);
within('belt_share_of_full_pct', 100 * eBelt / FULL, 2.6, 2.99);
eq('code_half_light', PL.to8(0.5), 188);
eq('code_18pct', PL.to8(0.18), 118);
eq('code_belt_2.7pct', PL.to8(eBelt / FULL), 45);
eq('code_belt_x3', PL.to8(3 * eBelt / FULL), 80);
eq('naive_x3', 3 * 45, 135);
eq('belt_code_if_linear', Math.round(255 * eBelt / FULL), 7);   /* §2: stored linearly, the belt would sit at about 7 */
eq('code_128_light_fifth', PL.srgbDecode(128 / 255).toFixed(2), '0.22');   /* §interview: 128 decodes to about a fifth of full light */
/* lesson 1's sun patch, linearised: how many times the light? (79.2 in the patch at 16:00, 47.1 in the morning) */
within('sun_light_factor', PL.srgbDecode(79.2 / 255) / PL.srgbDecode(47.1 / 255), 2.5, 3.3);

/* §3 noise and blur */
const nLabel = Math.sqrt(eLabel + READ * READ), nBelt = Math.sqrt(eBelt + READ * READ);
eq('label_noise_e', Math.round(nLabel), 49);
eq('label_rel_noise', Math.round(100 * nLabel / eLabel) + '%', '2%');
eq('belt_noise_e', Math.round(nBelt), 11);
eq('belt_rel_noise', Math.round(100 * nBelt / eBelt) + '%', '10%');
eq('smear_4ms_mm', 0.5 * 4, 2);
eq('smear_4ms_px', f1(PL.smearPx(0.5, 4, 1.6)), '3.2');
eq('bar_px', 1.25 * 1.6, 2);
eq('shutter_for_1px_ms', 0.625 / 0.5, 1.25);
eq('shutter_fraction', '1/' + Math.round(1000 / 1.25), '1/800');
eq('light_cost', 4 / 1.25, 3.2);
const eBelt125 = 0.04 * 1.25 * PH;
eq('belt_electrons_1.25ms', Math.round(eBelt125), 33);
eq('belt_rel_noise_1.25ms', Math.round(100 * Math.sqrt(eBelt125 + 16) / eBelt125) + '%', '21%');

/* §5 the fixes */
eq('enclosure_lamp_ms', 4 * 1.25, 5);
const eBox = 0.04 * 5 * PH;
eq('belt_electrons_enclosure', Math.round(eBox), 133);
eq('belt_rel_noise_enclosure', Math.round(100 * Math.sqrt(eBox + 16) / eBox) + '%', '9%');
eq('tear_px_full', 5 * 1.6, 8);
eq('tear_px_widget', 5 / (800 / 160), 1);
eq('flicker_4ms', '±' + f1(100 * PL.flickerSwing(0.2, 100, 4)) + '%', '±15.1%');
eq('flicker_1.25ms', '±' + f1(100 * PL.flickerSwing(0.2, 100, 1.25)) + '%', '±19.5%');
eq('flicker_10ms', PL.flickerSwing(0.2, 100, 10).toFixed(6), '0.000000');
eq('smear_10ms_px', PL.smearPx(0.5, 10, 1.6), 8);
eq('ae_empty_smear_px', f1(PL.smearPx(0.5, 23.4, 1.6)), '18.7');

/* the widget's scenes rebuilt independently */
const FLK = { depth: 0.2, hz: 100, phase: 0.6 };
const SUN = { strength: 2.2 * Math.sin(Math.PI * 2 / 4.5), pos: 440, width: 480, angle: 20, soft: 90 };
const LIGHTS = { sun: { sun: SUN, flicker: FLK }, shade: { flicker: FLK }, box: { overhead: 4, ambient: 0.2, falloff: 0.04 } };
const PARCEL = [{ type: 'parcel', x: 400, y: 300, angle: 0, l: 420, w: 300, h: 100, seed: 12, label: { u: 30, v: -70, module: 1.125 } }];
const ROI = { x: 40, y: 30, w: 80, h: 60 };
const R = {};
const rad = (k, L) => R[k + L] || (R[k + L] = PL.radiance(PL.scene({ objects: k === 'p' ? PARCEL : [], light: LIGHTS[L] }), { w: 160, h: 120 }));
function linMean(img) { const g = PL.gray(img); let s = 0, n = 0; for (let y = ROI.y; y < ROI.y + ROI.h; y++) for (let x = ROI.x; x < ROI.x + ROI.w; x++) { s += PL.srgbDecode(g.data[y * 160 + x] / 255); n++; } return s / n; }
const ref = (L) => linMean(PL.expose(rad('e', L === 'sun' ? 'shade' : L), { exposureMs: 4, gain: 1, seed: 9 }));
const REF = { sun: ref('sun'), shade: ref('shade'), box: ref('box') };
function frames(L, t, g, ae) {
  const s = { exposureMs: t, gain: g, beltSpeed: 0.5, ae: !!ae, seed: 3 };
  const e = PL.expose(rad('e', L), s), p = PL.expose(rad('p', L), s);
  const exp = REF[L] * t / 4 * g;
  return { e, p, gE: PL.regionMean(e, ROI.x, ROI.y, ROI.w, ROI.h, 'gray'), gP: PL.regionMean(p, ROI.x, ROI.y, ROI.w, ROI.h, 'gray'), rE: linMean(e) / exp, rP: linMean(p) / exp };
}
const o = frames('sun', 4, 1), a = frames('sun', 1.25, 1), b = frames('shade', 1.25, 1), c = frames('box', 4, 1), d = frames('shade', 4, 1, true), sh4 = frames('shade', 4, 1);
eq('open_rule1_empty', f1(o.gE), '80.4');
eq('open_ratio_empty', f2(o.rE), '2.50');
eq('t1.25_sun_rule1_empty', f1(a.gE), '44.3');
eq('t1.25_sun_ratio_empty', f2(a.rE), '2.51');
eq('shade_1.25_rule1_empty', Math.round(b.gE), 26);
eq('box_4ms_rule1_empty', f1(c.gE), '93.8');
eq('box_4ms_rule_swing_top', Math.round(c.gE), 94);
eq('ae_empty_t', f1(d.e.exposureMs), '23.4');
eq('ae_empty_rule1', f1(d.gE), '114.7');
eq('ae_parcel_t', f2(d.p.exposureMs), '6.75');
/* with auto-exposure the belt beside the parcel is darker than the empty belt: compare a belt patch away from the parcel */
const beltPatch = (img) => PL.regionMean(img, 140, 5, 18, 20, 'gray');
show('ae_belt_patch_empty', f1(beltPatch(d.e)));
show('ae_belt_patch_beside_parcel', f1(beltPatch(d.p)));
eq('ae_belt_darker_beside_parcel', beltPatch(d.p) < beltPatch(d.e), true);
within('parcel_ratio_shade_4ms', sh4.rP, 8.5, 9.5);
within('parcel_ratio_box_1.25ms', frames('box', 1.25, 1).rP, 8.5, 9.5);
/* §6 claim: with the sun blocked and the belt unclipped, the empty ratio stays within 1% of 1 under the enclosure
   light and within 0.87..1.03 under the flickering ceiling lamps */
['shade', 'box'].forEach((L) => {
  let lo = 9, hi = 0, nOK = 0;
  [0.25, 0.5, 1, 1.25, 2, 3, 4, 6, 8].forEach((t) => [1, 2, 4, 8, 16].forEach((g) => {
    const e = PL.expose(rad('e', L), { exposureMs: t, gain: g, beltSpeed: 0.5, seed: 3 });
    if (e.clipped > 0) return;
    const r = linMean(e) / (REF[L] * t / 4 * g); lo = Math.min(lo, r); hi = Math.max(hi, r); nOK++;
  }));
  show(L + '_unclipped_settings_tested', nOK);
  if (L === 'box') { within('box_empty_ratio_min', lo, 0.99, 1.01); within('box_empty_ratio_max', hi, 0.99, 1.01); }
  else { eq('shade_empty_ratio_min', f2(lo), '0.88'); eq('shade_empty_ratio_max', f2(hi), '1.03'); }
});

/* Check yourself */
eq('cy_smear_mm', 0.8 * 1.25, 1);
eq('cy_smear_px', f1(0.8 * 1.25 * 1.6), '1.6');
eq('cy_shutter_ms', f2(0.625 / 0.8), '0.78');
eq('cy_shutter_fraction', '1/' + Math.round(0.8 / 0.625 * 1000), '1/1280');
eq('cy_light_factor', f1(1.25 / (0.625 / 0.8)), '1.6');
eq('cy_bar_brightness', f1(4 * 1.6), '6.4');
eq('cy_noise_factor', f2(Math.sqrt(1.6)), '1.26');

/* the widget, driven like a reader */
const page = loadPage(path.join(ROOT, 'all_lessons/computer_vision/02_light_exposure_sensor.html'), { console: { log() {}, warn() {}, error() {} } });
if (page.problems.length) { console.log('page problems: ' + page.problems.join(' | ')); bad++; }
eq('w_open_smear', page.text('w02-smear'), '3.2 px');
eq('w_open_bars', page.text('w02-bars'), '25%');
eq('w_open_empty', page.text('w02-e'), 'rule 1 PARCEL ✗ · ratio 2.50 ✗');
eq('w_open_parcel_ok', /PARCEL ✓ · ratio [\d.]+ ✓/.test(page.text('w02-p')), true);
page.set('w02-t', 1.25);
eq('w_t1.25_smear', page.text('w02-smear'), '1.0 px');
eq('w_t1.25_bars', page.text('w02-bars'), '75%');
eq('w_t1.25_empty', page.text('w02-e'), 'rule 1 EMPTY ✓ · ratio 2.51 ✗');
page.set('w02-light', 'shade');
eq('w_shade_empty', page.text('w02-e'), 'rule 1 EMPTY ✓ · ratio 1.01 ✓');
eq('w_shade_parcel_ok', /PARCEL ✓ · ratio [\d.]+ ✓/.test(page.text('w02-p')), true);
eq('w_shade_noise_1.25', page.text('w02-noise'), '2.09');
page.set('w02-t', 4);
eq('w_shade_noise_4', page.text('w02-noise'), '1.70');
page.set('w02-t', 1.25);
page.set('w02-g', 3.2);
eq('w_gain_noise', page.text('w02-noise'), '3.40');
page.set('w02-g', 1);
page.set('w02-light', 'box');
eq('w_box_noise', page.text('w02-noise'), '1.68');
eq('w_box_flicker', page.text('w02-flk'), '±0.0%');
page.set('w02-t', 4);
eq('w_box4_clip', page.text('w02-clip'), '31.3%');
eq('w_box4_empty', page.text('w02-e'), 'rule 1 PARCEL ✗ · ratio 1.00 ✓');
page.set('w02-light', 'shade');
page.check('w02-ae', true);
eq('w_ae_exposure', page.text('w02-tu'), '6.75 ms / 23.4');
eq('w_ae_empty_false_alarm', /^rule 1 PARCEL ✗ · ratio [\d.]+ ✗$/.test(page.text('w02-e')), true);

console.log(bad ? bad + ' MISMATCH(ES)' : 'all lesson 02 numbers check out');
process.exit(bad ? 1 : 0);
