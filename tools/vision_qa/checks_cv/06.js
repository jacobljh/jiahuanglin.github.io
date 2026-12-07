#!/usr/bin/env node
/* checks_cv/06.js — recomputes every computed number in 06_convolutional_networks.html and asserts the widget readouts
 * quoted by "What to try".   node tools/vision_qa/checks_cv/06.js   (from the repo root; light, no lock, ~10 s)
 * Prints "label value" lines; exits 1 on any mismatch.
 */
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const DIR = path.join(ROOT, 'all_lessons/computer_vision');
const L6 = require(path.join(DIR, 'l06_cnn.js'));
const PAGE = path.join(DIR, '06_convolutional_networks.html');
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
let bad = 0;
function eq(label, got, want) {
  const g = String(got);
  console.log(label + ' ' + g + (g === String(want) ? '' : '   <-- MISMATCH, prose says ' + want));
  if (g !== String(want)) bad++;
}
const f2 = (x) => x.toFixed(2);

/* 1. the stored knobs are what training gives (retrain from scratch, compare after packing) */
const set = L6.trainSet();
const pix = L6.trainPixel(set, 300, 0.05), cnn = L6.trainCnn(set, 300, 1, 66);
const P = L6.pack(pix, cnn);
eq('stored_pixel_knobs_reproduce', P.pixel === L6.PACKED.pixel && P.pixelBias === L6.PACKED.pixelBias, true);
eq('stored_conv_knobs_reproduce', JSON.stringify(P.conv) === JSON.stringify(L6.PACKED.conv) && P.convBias === L6.PACKED.convBias, true);
eq('knobs_pixel', L6.CW * L6.CH + 1, 3073);
eq('knobs_conv', L6.PACKED.conv.length + 1, 126);
eq('training_offsets', [...new Set(set.map((_, i) => ((i * 5) % 9) - 4))].sort((a, b) => a - b).join(','), '-4,-3,-2,-1,0,1,2,3,4');

/* stalled starts: four of eight random starts (seeds 66, 7..13 at step size 1) end with nearly the same answer for every photo */
const PP = set.map((t) => L6.pool(L6.layer1(t.g)));
function trainLoss(net) { return PP.reduce((a, Pm, k) => { const r = L6.conv(Pm, net.conv, net.convBias), p = 1 / (1 + Math.exp(-r.best)); return a - Math.log(set[k].y ? p : 1 - p); }, 0) / PP.length; }
const losses = [66, 7, 8, 9, 10, 11, 12, 13].map((seed) => trainLoss(seed === 66 ? cnn : L6.trainCnn(set, 300, 1, seed)));
eq('stalled_starts_of_8', losses.filter((l) => l > 0.6).length, 4);
eq('stalled_losses', losses.filter((l) => l > 0.6).map(f2).join(' '), '0.68 0.68 0.68 0.67');
eq('shrug_loss', f2(Math.log(2)), '0.69');

/* §1 ten new parcels per position: caught / false alarms */
function counts(off) {
  let pc = 0, pf = 0, cc = 0, cf = 0;
  for (let s = 0; s < 10; s++) {
    const gc = L6.crop(900 + s, true, off, 50 + s), gi = L6.crop(950 + s, false, off, 60 + s);
    if (L6.pixelScore(gc, L6.NET) > 0.5) pc++; if (L6.pixelScore(gi, L6.NET) > 0.5) pf++;
    if (L6.cnnScore(gc, L6.NET).p > 0.5) cc++; if (L6.cnnScore(gi, L6.NET).p > 0.5) cf++;
  }
  return [pc, pf, cc, cf].join('/');
}
eq('pixel_caught/false_cnn_caught/false_at_0', counts(0), '10/0/10/0');
eq('at_-10', counts(-10), '0/0/10/0');
eq('at_+6', counts(6), '10/10/10/0');

/* §1–2 knob counts */
eq('fc_hidden100_on_colour_160x120', 160 * 120 * 3 * 100, 5760000);
eq('conv_16_3x3_colour', 16 * (3 * 3 * 3 + 1), 448);
eq('fc_same_output_billions', (57600 * 16 * 160 * 120 / 1e9).toFixed(1), '17.7');
eq('positions_160x120', 160 * 120, 19200);

/* §3 nonlinearity, receptive field, output size */
eq('linear_pair', [-1, 2].map((x) => 3 * (2 * x)).join(','), '-6,12');
eq('relu_pair', [-1, 2].map((x) => 3 * Math.max(0, 2 * x)).join(','), '0,12');
const rf = (L) => 1 + 2 * L;
eq('rf_5_layers', rf(5), 11);
let L = 0; while (rf(L) < 28) L++; eq('layers_for_28px', L, 14);
eq('widget_rf_chain', [L6.RF.input, L6.RF.layer1, L6.RF.pooled, L6.RF.layer2].join(','), '1,3,4,12');
eq('widget_rf_layer2_check', 3 + 1 * 1 + (5 - 1) * 2, 12);
const out = (n, k, p, s) => Math.floor((n + 2 * p - k) / s) + 1;
eq('out_layer2', out(32, 5, 0, 1) + 'x' + out(24, 5, 0, 1), '28x20');
eq('out_full_s2', out(1280, 3, 1, 2) + 'x' + out(960, 3, 1, 2), '640x480');
eq('pool_64_to_32', out(64, 2, 0, 2), 32);
eq('tear_px_full_half_quarter', [8, 4, 2].join(','), [5 * 1.6, 5 * 1.6 / 2, 5 * 1.6 / 4].join(','));
/* check yourself (b): after layer 1 (3) and the pool (4, jump 2), each 3 x 3 adds 4 */
let n = 0; while (4 + 4 * n < 28) n++; eq('cy_layers_after_pool', n + 1, 7);
eq('tear_on_320x240', 5 * 1.6 * 320 / 1280, 2);

/* the widget, driven headless */
const page = loadPage(PAGE);
const rd = () => ({ pix: page.text('w06-pix'), cnn: page.text('w06-cnn'), peak: page.text('w06-peak'), rf: page.text('w06-rf'), knobs: page.text('w06-knobs') });
let r = rd();
eq('w_open_pixel', r.pix, '0.00 intact ✗'); eq('w_open_cnn', r.cnn, '1.00 damaged ✓'); eq('w_open_peak', r.peak, 'x 24.5, y 18.5');
eq('w_open_rf', r.rf, '12 px = 60 mm'); eq('w_knobs', r.knobs, '3,073 / 126');
page.set('w06-off', 0); eq('w_peak_0', rd().peak.split(',')[0], 'x 36.5');
page.set('w06-off', 10); eq('w_peak_+10', rd().peak.split(',')[0], 'x 46.5');
page.set('w06-off', -6); eq('w_pixel_-6', rd().pix.slice(0, 4), '0.82');
page.set('w06-off', -8); eq('w_pixel_-8', rd().pix.slice(0, 4), '0.01');
let lo = 1, hi = 0;
for (let o = -20; o <= 20; o++) { page.set('w06-off', o); const p = +rd().cnn.slice(0, 4); lo = Math.min(lo, p); hi = Math.max(hi, p); }
eq('w_cnn_crushed_range', f2(lo) + '-' + f2(hi), '0.99-1.00');
let pixOn = [];
for (let o = -20; o <= 20; o++) { page.set('w06-off', o); if (+rd().pix.slice(0, 4) > 0.5) pixOn.push(o); }
eq('w_pixel_crushed_positive_from', pixOn[0], -6);
eq('w_pixel_crushed_positive_contiguous_to_edge', pixOn.length === 20 - pixOn[0] + 1, true);
page.set('w06-kind', 'intact');
lo = 1; hi = 0;
for (let o = -20; o <= 20; o++) { page.set('w06-off', o); const p = +rd().cnn.slice(0, 4); lo = Math.min(lo, p); hi = Math.max(hi, p); }
eq('w_cnn_intact_range', f2(lo) + '-' + f2(hi), '0.02-0.02');
page.set('w06-off', 4); eq('w_pixel_intact_+4', rd().pix.slice(0, 4), '0.20');
page.set('w06-off', 6); eq('w_pixel_intact_+6', rd().pix.slice(0, 4), '1.00');
const rfs = ['input', 'edges', 'pooled', 'dent'].map((s) => { page.set('w06-stage', s); return rd().rf.split(' ')[0]; });
eq('w_rf_by_stage', rfs.join(','), '1,3,4,12');

if (bad) { console.log('FAIL ' + bad + ' mismatch(es)'); process.exit(1); }
console.log('OK all numbers match');
