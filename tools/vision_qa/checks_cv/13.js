#!/usr/bin/env node
/* checks_cv/13.js — recomputes every computed number in 13_transformers_and_pretraining.html and asserts the widget
 * readouts quoted by "What to try".   node tools/vision_qa/checks_cv/13.js   (from the repo root; light, no lock)
 * Prints "label value" lines; exits 1 on any mismatch.
 */
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const DIR = path.join(ROOT, 'all_lessons/computer_vision');
const PAGE = path.join(DIR, '13_transformers_and_pretraining.html');
const A13 = require(path.join(DIR, 'l13_attn.js'));
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
let bad = 0;
function eq(label, got, want) {
  const g = String(got);
  console.log(label + ' ' + g + (g === String(want) ? '' : '   <-- MISMATCH, prose says ' + want));
  if (g !== String(want)) bad++;
}
const f1 = (x) => x.toFixed(1), M = (x) => (x / 1e6).toFixed(1) + ' M';
const commas = (n) => Math.round(n).toLocaleString('en-US');

/* §1 receptive field: 20 cm at 1.6 px/mm, each 3x3 layer adds 2 px (RF = 1 + 2L) */
eq('px_20cm', 200 * 1.6, 320);
eq('layers_for_320px', Math.round((320 - 1) / 2), 160);
/* §2 tokens and patch sizes */
eq('patch_numbers', 16 * 16 * 3, 768);
eq('tokens_224', (224 / 16) ** 2, 196);
eq('tokens_full', (1280 / 16) * (960 / 16), 4800);
eq('mm_per_patch_full', 16 / 1.6, 10);
eq('tear_px_full', 5 * 1.6, 8);
eq('mm_per_px_224', f1(800 / 224), '3.6');
eq('patch_mm_224', Math.round(16 * 800 / 224), 57);
eq('tear_px_224', f1(5 / (800 / 224)), '1.4');
eq('tokens_224x168_about', Math.round((224 / 16) * (168 / 16)), 147);   // "about 150"
eq('tokens_640', (640 / 16) * (480 / 16), 1200);
eq('patch_mm_640', 16 * 800 / 640, 20);
eq('tear_px_640', 5 * 640 / 800, 4);
/* §3 the three-patch example */
const sc = [1 * 1 + 2 * 2, 1 * 1 + 2 * 1.5, 1 * 0 + 2 * 0.5];
eq('scores', sc.join(','), '5,4,1');
const ex = sc.map(Math.exp), Z = ex.reduce((a, b) => a + b, 0), wts = ex.map((e) => (e / Z).toFixed(2));
eq('weights', wts.join(','), '0.72,0.27,0.01');
eq('new_message', (ex[1] / Z).toFixed(2), '0.27');
eq('table_3x3', 3 * 3, 9);
/* §5 the bill */
eq('pairs_224', commas(196 ** 2), '38,416');
eq('pairs_full', M(4800 ** 2), '23.0 M');
eq('ratio_full_224', Math.round(4800 ** 2 / 196 ** 2), 600);
eq('token_ratio', Math.round(4800 / 196), 24);
eq('tokens_448', (448 / 16) ** 2, 784);
eq('pairs_448', commas(784 ** 2), '614,656');
eq('ratio_448', 784 ** 2 / 196 ** 2, 16);
eq('mem_full_MB', Math.round(4 * 4800 ** 2 / 1e6), 92);
eq('tiles', Math.ceil(1280 / 224) + 'x' + Math.ceil(960 / 224) + '=' + Math.ceil(1280 / 224) * Math.ceil(960 / 224), '6x5=30');
eq('tiles_cover', 6 * 224, 1344);
eq('tile_tokens', commas(30 * 196), '5,880');
eq('tile_pairs', (30 * 196 ** 2 / 1e6).toFixed(2) + ' M', '1.15 M');
eq('tile_saving', Math.round(4800 ** 2 / (30 * 196 ** 2)), 20);
/* §7 */
eq('ms_per_frame_30fps', Math.round(1000 / 30), 33);
eq('label_patches_256', 150 / (12800 / 256), 3);
/* check yourself: 8-px patches */
eq('tokens_8px', (1280 / 8) * (960 / 8), 19200);
eq('pairs_8px', (19200 ** 2 / 1e6).toFixed(1) + ' M', '368.6 M');
eq('ratio_8_16', 19200 ** 2 / 4800 ** 2, 16);
eq('mem_8px_GB', (4 * 19200 ** 2 / 1e9).toFixed(2), '1.47');

/* the engine, independently of the page */
const S0 = A13.SIZES[0], S4 = A13.SIZES[4];
eq('sizes', A13.SIZES.map((s) => s.w + 'x' + s.h + '/' + s.mm).join(' '), '256x192/50 320x240/40 512x384/25 640x480/20 1280x960/10');
eq('tokens_256', A13.patches(S0.ps).P.length, 192);
eq('pairs_256', commas(192 ** 2), '36,864');
eq('mem_256_KB', Math.round(4 * 192 ** 2 / 1e3), 147);
eq('tear_px_256', f1(5 * 256 / 800), '1.6');

/* the page, through the DOM probe */
const page = loadPage(PAGE);
function state(size, q, pos) {
  page.set('w13-size', size); page.set('w13-q', q); page.check('w13-pos', pos);
  return ['tok', 'pairs', 'mem', 'mm', 'tpx', 'fill', 'wt', 'wl'].map((k) => page.text('w13-' + k));
}
let r = state(0, 'tear', false);
eq('open', r.join(' | '), '192 | 36,864 | 147 KB | 50 mm | 1.6 px | 17% | 1.7% | 11.1%');
r = state(4, 'tear', false);
eq('full_nopos', r.join(' | '), '4,800 | 23.0 M | 92.2 MB | 10 mm | 8.0 px | 100% | 2.1% | 93.5%');
r = state(4, 'tear', true);
eq('full_pos_tear', r[6], '71.4%');
eq('full_pos_label', r[7], '0.3%');
r = state(0, 'tear', true);
eq('small_pos_tear', r[6], '16.4%');
r = state(4, 'label', false);
eq('label_query_on_label', r[7], '98.8%');

if (bad) { console.log('FAIL ' + bad + ' mismatch(es)'); process.exit(1); }
console.log('OK');
