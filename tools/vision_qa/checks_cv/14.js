#!/usr/bin/env node
/* checks_cv/14.js — recomputes every computed number in 14_learning_without_labels.html and asserts the widget
 * readouts quoted by "What to try" and the prose.   node tools/vision_qa/checks_cv/14.js   (from the repo root; light)
 * Prints "label value" lines; exits 1 on any mismatch.
 */
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const DIR = path.join(ROOT, 'all_lessons/computer_vision');
const PAGE = path.join(DIR, '14_learning_without_labels.html');
const S14 = require(path.join(DIR, 'l14_ssl.js'));
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
let bad = 0;
function eq(label, got, want) {
  const g = String(got);
  console.log(label + ' ' + g + (g === String(want) ? '' : '   <-- MISMATCH, prose says ' + want));
  if (g !== String(want)) bad++;
}
const pct = (x) => Math.round(100 * x) + '%';
const commas = (n) => Math.round(n).toLocaleString('en-US');

/* §1 a million frames at 5 fps */
eq('hours_for_1M_frames', Math.round(1e6 / 5 / 3600), 56);
eq('labelled_frames_07', 400 * 8, 3200);               // "a few thousand"
/* §2 batch bookkeeping */
eq('views_4_frames', 4 * 2, 8);
eq('positives_negatives_4', 1 + '+' + (8 - 2), '1+6');
eq('negatives_256', 256 * 2 - 2, 510);
/* §3 chance for four kinds */
eq('chance', pct(1 / 4), '25%');
/* §5 masked autoencoding */
eq('visible_224', 196 * 0.25, 49);
eq('pairs_visible', commas(49 ** 2), '2,401');
eq('pairs_all', commas(196 ** 2), '38,416');
eq('pairs_ratio', 196 ** 2 / 49 ** 2, 16);
eq('visible_full', 4800 * 0.25, 1200);
/* check yourself: curation */
const withParcel = 0.6 * 1e6, parcels = withParcel / 8, kept = parcels * 2;
eq('frames_with_parcel', commas(withParcel), '600,000');
eq('parcels', commas(parcels), '75,000');
eq('kept_frames', commas(kept), '150,000');
eq('kept_share', pct(kept / 1e6), '15%');
eq('damaged_parcels', parcels * 0.005, 375);
eq('damaged_frames', parcels * 0.005 * 2, 750);
eq('damaged_share_kept', (100 * 750 / kept).toFixed(1) + '%', '0.5%');

/* the engine, independently of the page */
const fmt = (r, p) => [r.spread.toFixed(2), r.viewGap.toFixed(2), r.agree.toFixed(3),
  pct(p.mean) + ' (' + Math.round(100 * p.min) + '–' + Math.round(100 * p.max) + ')', pct(p.stain),
  pct(r.uses[3]) + ' / ' + pct(r.uses[4])].join(' | ');
const R = {};
for (const [lam, aug] of [[0, 'jitter'], [1, 'jitter'], [1, 'bright'], [1, 'crop']]) R[lam + aug] = S14.train({ lambda: lam, aug });
eq('engine_open', fmt(R['0jitter'], S14.probe(R['0jitter'], 5)), '0.00 | 0.00 | 0.000 | 25% (25–25) | 0% | 0% / 0%');
eq('engine_jitter1', fmt(R['1jitter'], S14.probe(R['1jitter'], 5)), '0.82 | 0.10 | 0.014 | 75% (74–78) | 65% | 0% / 1%');
eq('engine_bright1', fmt(R['1bright'], S14.probe(R['1bright'], 5)), '0.91 | 0.08 | 0.011 | 98% (96–99) | 98% | 28% / 0%');
eq('engine_crop1', fmt(R['1crop'], S14.probe(R['1crop'], 5)), '1.15 | 0.07 | 0.007 | 81% (69–89) | 98% | 15% / 28%');
eq('engine_crop1_1label', pct(S14.probe(R['1crop'], 1).mean), '48%');
eq('engine_crop1_20labels', pct(S14.probe(R['1crop'], 20).mean), '98%');
eq('collapse_exact', Array.from(R['0jitter'].W).every((v) => v === 0), true);

/* the page, through the DOM probe */
const page = loadPage(PAGE);
function state(lam, aug, labIdx) {
  page.set('w14-lam', lam); page.set('w14-aug', aug); page.set('w14-lab', labIdx);
  return ['sp', 'vg', 'ag', 'acc', 'st', 'use'].map((k) => page.text('w14-' + k)).join(' | ');
}
eq('page_open', state(0, 'jitter', 2), '0.00 | 0.00 | 0.000 | 25% (25–25) | 0% | 0% / 0%');
eq('page_jitter1', state(1, 'jitter', 2), '0.82 | 0.10 | 0.014 | 75% (74–78) | 65% | 0% / 1%');
eq('page_bright1', state(1, 'bright', 2), '0.91 | 0.08 | 0.011 | 98% (96–99) | 98% | 28% / 0%');
eq('page_crop1', state(1, 'crop', 2), '1.15 | 0.07 | 0.007 | 81% (69–89) | 98% | 15% / 28%');
eq('page_crop1_1label', state(1, 'crop', 0).split(' | ')[3].split(' ')[0], '48%');
eq('page_crop1_20labels', state(1, 'crop', 4).split(' | ')[3].split(' ')[0], '98%');

if (bad) { console.log('FAIL ' + bad + ' mismatch(es)'); process.exit(1); }
console.log('OK');
