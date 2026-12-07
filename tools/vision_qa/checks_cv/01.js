#!/usr/bin/env node
/* checks_cv/01.js — recomputes every computed number in 01_a_photo_is_numbers.html and asserts the widget readouts
 * that "What to try" quotes.   node tools/vision_qa/checks_cv/01.js   (from the repo root; light, no lock)
 * Prints "label value" lines; exits 1 on any mismatch.
 */
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const PL = require(path.join(ROOT, 'all_lessons/computer_vision/packline.js'));
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
let bad = 0;
function show(label, v) { console.log(label + ' ' + v); }
function eq(label, got, want) {           // want: the string the prose prints
  const g = String(got);
  console.log(label + ' ' + g + (g === String(want) ? '' : '   <-- MISMATCH, prose says ' + want));
  if (g !== String(want)) bad++;
}
function within(label, got, lo, hi) {
  console.log(label + ' ' + (+got).toFixed(2) + ((got >= lo && got <= hi) ? '' : '   <-- MISMATCH, prose needs ' + lo + '..' + hi));
  if (!(got >= lo && got <= hi)) bad++;
}
const f1 = (x) => x.toFixed(1);

/* §2 the grid */
eq('full_frame_numbers', (1280 * 960 * 3).toLocaleString('en-US'), '3,686,400');
eq('widget_frame_numbers', (160 * 120 * 3).toLocaleString('en-US'), '57,600');
eq('mm_per_px', 800 / 1280, 0.625);
eq('px_per_mm', 1280 / 800, 1.6);
eq('uint8_values', Math.pow(2, 8), 256);
eq('widget_px_mm', 800 / 160, 5);
eq('widget_block', 1280 / 160, 8);
const grey = (p) => 0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2];
eq('grey_cardboard', f1(grey([146, 126, 97])), '128.7');
eq('grey_cardboard_terms', [0.299 * 146, 0.587 * 126, 0.114 * 97].map(f1).join(' + '), '43.7 + 74.0 + 11.1');
eq('grey_label', Math.round(grey([204, 204, 205])), 204);
eq('grey_belt', Math.round(grey([46, 42, 45])), 44);
eq('weights_sum', +(0.299 + 0.587 + 0.114).toFixed(9), 1);

/* the scenes, rebuilt independently of the page */
function sunAt(h) { if (h <= 14 || h >= 18.5) return null; return { strength: 2.2 * Math.sin(Math.PI * (h - 14) / 4.5), pos: 220 * (h - 14), width: 480, angle: 20, soft: 90 }; }
const BELTS = { empty: [], small: [{ type: 'parcel', x: 420, y: 290, angle: 8, l: 180, w: 150, h: 100, seed: 21 }],
  large: [{ type: 'parcel', x: 400, y: 300, angle: -6, l: 480, w: 340, h: 300, seed: 7 }] };
const ROI = { x: 40, y: 30, w: 80, h: 60 }, XY = { x: 30, y: 40, w: 60, h: 80 };
const cam = (k, h, seed) => PL.render(PL.scene({ objects: BELTS[k], light: { sun: sunAt(h) } }), { w: 160, h: 120, sensor: { exposureMs: 4, gain: 1, seed: seed || 1 } });
const mean = (img, r) => PL.regionMean(img, r.x, r.y, r.w, r.h, 'gray');

/* camera pixels quoted in §2 */
const s10 = cam('small', 10), e16 = cam('empty', 16);
eq('pixel_cardboard_80_70', PL.pixel(s10, 80, 70).join(', '), '146, 126, 97');
eq('pixel_label_85_50', PL.pixel(s10, 85, 50).join(', '), '204, 204, 205');
eq('pixel_belt_10_60_at_16', PL.pixel(e16, 10, 60).join(', '), '46, 42, 45');

/* §3 tiny example and the real region */
const six = [45, 47, 44, 46, 129, 131];
eq('six_sum', six.reduce((a, b) => a + b, 0), 442);
eq('six_mean', f1(442 / 6), '73.7');
eq('roi_pixels', (80 * 60).toLocaleString('en-US'), '4,800');
const m = {};
['empty', 'small', 'large'].forEach((k) => [10, 16].forEach((h) => { m[k + h] = mean(cam(k, h), ROI); }));
eq('empty_10', f1(m.empty10), '47.0');
eq('small_10', f1(m.small10), '77.5');
eq('threshold_mid', Math.round((m.empty10 + m.small10) / 2), 62);
eq('margin_low', Math.round(62 - m.empty10), 15);
eq('margin_high', Math.round(m.small10 - 62), 15);
eq('empty_16', f1(m.empty16), '78.4');
show('small_16', f1(m.small16));
show('large_10', f1(m.large10));
/* the hump: when is the empty belt above 62, on the widget's 15-minute grid? */
const hours = []; for (let h = 8; h <= 20.001; h += 0.25) hours.push(Math.round(h * 4) / 4);
const curve = hours.map((h) => mean(cam('empty', h), ROI));
const wrong = hours.filter((h, i) => curve[i] > 62);
const clock = (h) => Math.floor(h) + ':' + String(Math.round((h % 1) * 60)).padStart(2, '0');
eq('false_alarm_from', clock(wrong[0]), '15:15');
eq('false_alarm_to', clock(wrong[wrong.length - 1]), '17:00');
eq('empty_curve_peak', Math.round(Math.max.apply(null, curve)), 79);
eq('empty16_beats_small10', m.empty16 > m.small10, true);
/* the sun patch: belt inside it vs the same pixels in the morning */
const e10 = cam('empty', 10), g16 = PL.gray(e16), g10 = PL.gray(e10);
let inS = 0, inM = 0, n = 0, cov = 0;
for (let y = ROI.y; y < ROI.y + ROI.h; y++) for (let x = ROI.x; x < ROI.x + ROI.w; x++) {
  const i = y * 160 + x;
  if (g16.data[i] - g10.data[i] > 15) { cov++; if (x >= 50 && x < 110) { inS += g16.data[i]; inM += g10.data[i]; n++; } }
}
within('belt_in_sun_patch', inS / n, 75, 85);
within('belt_same_px_morning', inM / n, 43, 48);
within('patch_share_of_roi_at_16', cov / 4800, 0.9, 1);
/* zoom window at (16, 60): 9 columns, x 12..20 */
const zrow = []; for (let x = 12; x <= 20; x++) zrow.push(Math.round(grey(PL.pixel(e16, x, 60))));
show('zoom_row_grey_x12_20', zrow.join(' '));
within('zoom_left_px', zrow[0], 43, 48);
within('zoom_right_px', zrow[8], 62, 68);
let full = 0; for (let x = 60; x <= 100; x++) full += grey(PL.pixel(e16, x, 60)); full /= 41;
within('full_sun_row60', full, 75, 80);

/* §4 bugs */
const bgrGrey = 0.299 * 97 + 0.587 * 126 + 0.114 * 146;
eq('bgr_grey_cardboard', f1(bgrGrey), '119.6');
eq('bgr_terms', [0.299 * 97, 0.587 * 126, 0.114 * 146].map(f1).join(' + '), '29.0 + 74.0 + 16.6');
function bgr(img) { const d = new Uint8ClampedArray(img.data); for (let i = 0; i < d.length; i += 4) { d[i] = img.data[i + 2]; d[i + 2] = img.data[i]; } return { w: img.w, h: img.h, data: d }; }
function wrap(a, b) { const d = new Uint8ClampedArray(a.data.length); for (let i = 0; i < d.length; i++) d[i] = i % 4 === 3 ? 255 : ((a.data[i] + b.data[i]) & 255) >> 1; return { w: a.w, h: a.h, data: d }; }
eq('small10_bgr', f1(mean(bgr(s10), ROI)), '76.4');
eq('small10_xy', f1(mean(s10, XY)), '65.5');
eq('xy_margin', (mean(s10, XY) - 62).toFixed(1), '3.5');
eq('small10_wrap', f1(mean(wrap(s10, cam('small', 10, 2)), ROI)), '53.3');
const wr10 = wrap(s10, cam('small', 10, 2));
within('wrap_label_px_85_50_grey', grey(PL.pixel(wr10, 85, 50)), 70, 82);
const cb = PL.pixel(wr10, 80, 70);
eq('wrap_cardboard_teal', cb[0] < cb[1] && cb[0] < cb[2] && cb[1] > 100, true);
show('wrap_cardboard_80_70', cb.join(', '));
show('empty10_wrap', f1(mean(wrap(e10, cam('empty', 10, 2)), ROI)));
eq('uint8_200_plus_100', (200 + 100) & 255, 44);
eq('uint8_avg_204_206', ((204 + 206) & 255) >> 1, 77);
eq('uint8_sum_wrapped', 410 - 256, 154);

/* §5 region share of the small parcel */
let par = 0; for (let y = ROI.y; y < ROI.y + ROI.h; y++) for (let x = ROI.x; x < ROI.x + ROI.w; x++) if (s10.ids[y * 160 + x]) par++;
within('small_parcel_share_of_roi', par / 4800, 0.25, 0.33);

/* Check yourself */
eq('cy_pixels', (100 * 50).toLocaleString('en-US'), '5,000');
eq('cy_mean', (4000 * 45 + 1000 * 150) / 5000, 66);
eq('cy_threshold', (45 + 66) / 2, 55.5);
eq('cy_sun_X', 2 * 55.5 - 45, 66);

/* the widget, driven like a reader */
const page = loadPage(path.join(ROOT, 'all_lessons/computer_vision/01_a_photo_is_numbers.html'), { console: { log() {}, warn() {}, error() {} } });
if (page.problems.length) { console.log('page problems: ' + page.problems.join(' | ')); bad++; }
eq('w_open_time', page.text('w01-t-v'), '16:00');
eq('w_open_mean', page.text('w01-mean'), '78.4');
eq('w_open_decision', page.text('w01-dec'), 'PARCEL');
eq('w_open_right', page.text('w01-ok'), '✗ wrong');
eq('w_shape', page.text('w01-shape'), '120 × 160 × 3');
eq('w_zoom_px', page.text('w01-px'), '(16, 60)');
page.set('w01-t', 10);
eq('w_10_mean', page.text('w01-mean'), '47.0');
eq('w_10_right', page.text('w01-ok'), '✓ right');
page.set('w01-belt', 'small');
eq('w_small10_mean', page.text('w01-mean'), '77.5');
page.set('w01-bug', 'wrap');
eq('w_small10_wrap_mean', page.text('w01-mean'), '53.3');
eq('w_small10_wrap_dec', page.text('w01-dec'), 'EMPTY');
page.set('w01-bug', 'xy');
eq('w_small10_xy_mean', page.text('w01-mean'), '65.5');
page.set('w01-bug', 'bgr');
eq('w_small10_bgr_mean', page.text('w01-mean'), '76.4');

console.log(bad ? bad + ' MISMATCH(ES)' : 'all lesson 01 numbers check out');
process.exit(bad ? 1 : 0);
