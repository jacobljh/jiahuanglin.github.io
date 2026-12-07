#!/usr/bin/env node
/* checks_3d/13.js — recompute every computed number in 13_imagining_the_unseen.html and assert the widget readouts that its
 * "What to try" paragraph quotes.  The sample-vs-average ratio is also re-checked with 400 exact posterior draws (independent of the
 * reverse-diffusion sampler the widget runs).  Run: node tools/vision_qa/checks_3d/13.js */
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const DIR = path.join(ROOT, 'all_lessons/computer_vision_3d');
const { loadPage } = require('../../chain/dom_probe.js');
const FL = require(path.join(DIR, 'flatland.js')); global.FL = FL;
const L13 = require(path.join(DIR, 'l13_sampling.js')); global.L13 = L13;
const H13 = require(path.join(DIR, 'l13_hidden.js'));
const SH = FL.shape;
let bad = 0;
function show(label, v, d) { console.log(label.padEnd(64) + (typeof v === 'number' ? v.toFixed(d === undefined ? 3 : d) : v)); }
function expect(label, got, want, tol) {
  const ok = typeof want === 'string' ? got === want : Math.abs(got - want) <= (tol === undefined ? 1e-9 : tol);
  if (!ok) { bad++; console.log('MISMATCH ' + label + ': got ' + got + ', want ' + want); } else show(label, got);
}
// §1: readings
expect('readings on a 50 deg arc, one every 5 deg', H13.front(25).ang.length, 11);
expect('bundle diameter (m) = 2 x 0.6', 2 * H13.SCALE / 100, 1.2, 1e-12);
expect('LiDAR noise (cm)', H13.SIG * H13.SCALE, 2, 1e-12);
// §2: the 40 / 80 toy
const toy = (g) => 0.5 * (g - 80) ** 2 + 0.5 * (g - 40) ** 2;
expect('toy: answer 80 -> mean squared error (cm2)', toy(80), 800);
expect('toy: answer 40 -> mean squared error (cm2)', toy(40), 800);
expect('toy: answer 60 -> mean squared error (cm2)', toy(60), 400);
let best = 0; for (let g = 0; g <= 100; g += 0.5) if (toy(g) < toy(best)) best = g;
expect('toy: best answer on a 0.5 cm grid', best, 60);
expect('toy: a sample, spread + own spread (cm2)', 400 + 400, 800);
expect('toy: sample typical error sqrt(800) (cm)', Math.sqrt(800), 28.28, 0.01);
expect('toy: ratio sqrt(2)', Math.sqrt(800) / 20, 1.414, 0.001);
// §3 widget: the opening state and the "What to try" numbers (engine)
const s50 = H13.stats(25, 0);
expect('50 deg: chance two-drum', s50.wOval, 0.565, 0.0005);
expect('50 deg: average hybrid score', s50.avgH, 0.68, 0.005);
expect('50 deg: average is a real bundle (0/1)', s50.avgValid ? 1 : 0, 0);
expect('50 deg: average error at back (cm)', s50.avgErr, 6.6, 0.05);
expect('50 deg batch 1: sample median error (cm)', s50.smpErrMed, 7.2, 0.05);
expect('50 deg batch 1: real samples of 8', s50.smpValid * 8, 8);
expect('50 deg batch 1: two-drum samples of 8', s50.smpOval * 8, 4);
expect('50 deg batch 1: two samples differ by (cm)', s50.spread, 8.6, 0.05);
expect('50 deg batch 3: two-drum samples of 8', H13.stats(25, 2).smpOval * 8, 6);
expect('50 deg step 1: real samples of 8', H13.stats(25, 0, 1).smpValid * 8, 0);
expect('50 deg step 10: real samples of 8', H13.stats(25, 0, 10).smpValid * 8, 4);
expect('50 deg step 20: real samples of 8', H13.stats(25, 0, 20).smpValid * 8, 8);
[50, 70, 90, 100, 110, 120, 130, 150].forEach(function (d) { show('chance two-drum at ' + d + ' deg', H13.post(d / 2).w); });
expect('<=90 deg: min two-drum chance (33%)', Math.min.apply(null, [50, 60, 70, 80, 90].map(d => H13.post(d / 2).w)), 0.33, 0.005);
expect('<=90 deg: max two-drum chance (71%)', Math.max.apply(null, [50, 60, 70, 80, 90].map(d => H13.post(d / 2).w)), 0.71, 0.005);
expect('100 deg and up: oval being ruled out (< 0.35)', [100, 110, 120, 130, 150].every(d => H13.post(d / 2).w < 0.35) ? 1 : 0, 1);
expect('150 deg: chance two-drum (rounds to 1%)', Math.round(100 * H13.post(75).w), 1);
expect('150 deg: average is a real bundle (0/1)', H13.stats(75, 0).avgValid ? 1 : 0, 1);
expect('150 deg: average error at back (cm)', H13.stats(75, 0).avgErr, 1.7, 0.05);
expect('truth is three-drum (kind 1)', H13.kind(H13.truth()), 1);
// the two kinds' explanations at 50 deg
const P = H13.post(25), m0 = P.comp[0].mean, m1 = P.comp[1].mean;
expect('two explanations apart at the back, rms (cm)', H13.err(m0, m1, 25), 11.2, 0.05);
let mx = 0; H13.probes.forEach(p => { if (!H13.seen(p, 25)) mx = Math.max(mx, Math.abs(SH.radius(m0, p.a) - SH.radius(m1, p.a)) * H13.SCALE); });
expect('two explanations apart at the widest point (cm)', mx, 22.4, 0.05);
// independent check of sqrt 2: 400 exact posterior draws
{ const rng = FL.rng(5); let se = 0, n = 400; for (let i = 0; i < n; i++) { const th = SH.sampleMixture(P.comp, rng, 1)[0]; const e = H13.err(th, H13.truth(), 25); se += e * e; }
  expect('400 exact draws: sample rms error / average error', Math.sqrt(se / n) / s50.avgErr, 1.41, 0.03); }
expect('world bundles with hybrid <= 0.5 (share of 2000)', L13.world(2000, 7).filter(z => Math.min(Math.abs(z[0]), Math.abs(z[1])) <= 0.5).length / 2000, 0.95, 0.01);
// §4: four separately drawn views agree at 50 / 50
expect('four independent views agree: 2 x 0.5^4', 2 * Math.pow(0.5, 4), 0.125, 1e-12);
// road not taken: wrong kind share when picking the likelier kind at 57 / 43
expect('likelier-kind answer wrong (share)', 1 - s50.wOval, 0.435, 0.001);
// Check yourself
const mean = 0.7 * 30 + 0.3 * 60;
expect('check: mean reach (cm)', mean, 39, 1e-12);
expect('check: average expected squared error (cm2)', 0.7 * 81 + 0.3 * 441, 189, 1e-9);
expect('check: typical error of the average (cm)', Math.sqrt(189), 13.7, 0.05);
expect('check: a sample (cm2)', 2 * 189, 378);
expect('check: typical error of a sample (cm)', Math.sqrt(378), 19.4, 0.05);
expect('check: flicker 2 x 0.7 x 0.3', 2 * 0.7 * 0.3, 0.42, 1e-12);
// the page itself: readouts at the opening state and after the moves "What to try" describes
const page = loadPage(path.join(DIR, '13_imagining_the_unseen.html'));
expect('page: opening chance two-drum', page.text('w13-w'), '57%');
expect('page: opening average valid', page.text('w13-avalid'), 'no (0.68)');
expect('page: opening average error', page.text('w13-aerr'), '6.6 cm');
expect('page: opening sample error', page.text('w13-serr'), '7.2 cm');
expect('page: opening real samples', page.text('w13-svalid'), '8 / 8');
expect('page: opening kinds', page.text('w13-kinds'), '4 · 4');
expect('page: opening spread', page.text('w13-spread'), '8.6 cm');
page.set('w13-batch', 3); expect('page: batch 3 kinds', page.text('w13-kinds'), '6 · 2'); page.set('w13-batch', 1);
page.set('w13-k', 1); expect('page: step 1 real samples', page.text('w13-svalid'), '0 / 8');
page.set('w13-k', 10); expect('page: step 10 real samples', page.text('w13-svalid'), '4 / 8');
page.set('w13-k', 20); expect('page: step 20 real samples', page.text('w13-svalid'), '8 / 8'); page.set('w13-k', 60);
page.set('w13-seen', 150); expect('page: 150 deg chance two-drum', page.text('w13-w'), '1%');
expect('page: 150 deg average valid', page.text('w13-avalid').slice(0, 3), 'yes');
expect('page: 150 deg average error', page.text('w13-aerr'), '1.7 cm');
if (bad) { console.log(bad + ' mismatch(es)'); process.exit(1); }
console.log('all numbers check');
