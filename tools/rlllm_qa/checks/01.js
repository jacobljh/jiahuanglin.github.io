#!/usr/bin/env node
// checks/01.js — every number lesson 01 quotes: the toy's scores and the widget's readouts at the quoted settings.
'use strict';
const path = require('path');
const { loadPage } = require('../../chain/dom_probe.js');
const ROOT = path.resolve(__dirname, '../../..');
const R = [0.1, 0.3, 0.9, 0.4, 0.2], D = [0.10, 0.35, 0.05, 0.40, 0.10], B = [0.40, 0.25, 0.02, 0.13, 0.20];
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
console.log('analytic');
console.log('  demonstrations score Σ d·r =', dot(D, R).toFixed(3), '(prose 0.34)');
console.log('  base model score Σ π0·r =', dot(B, R).toFixed(3), '(prose 0.225)');
console.log('  base P(C) =', B[2], ' data P(C) =', D[2], '(prose 2%, one time in twenty)');
console.log('  SFT optimum: cross-entropy −Σ d log π minimised at π = d (KL(d‖π) ≥ 0)');
const page = loadPage(path.join(ROOT, 'all_lessons/rl_for_llms/01_what_post_training_rl_is.html'), { console: { log() {}, warn() {}, error() {} } });
function read(step, etaIdx, run) {
  page.set('w01-eta', etaIdx); page.set('w01-run', run); page.set('w01-step', step);
  return ['w01-d', 'w01-s', 'w01-r', 'w01-sc', 'w01-rc', 'w01-n'].map(id => id.slice(4) + '=' + page.text(id)).join('  ');
}
console.log('widget (eta index 0..3 = 0.25, 0.5, 1, 2)');
console.log('  default eta 1, run 2, step 300:', read(300, 2, 2));
console.log('  eta 1, run 1, step 300:        ', read(300, 2, 1), '(prose: run 1 locks onto D, score 0.4)');
for (let e = 0; e < 4; e++) console.log('  eta idx', e, 'runs that find C:', (page.set('w01-eta', e), page.text('w01-n')));
console.log('  step 0:', read(0, 2, 2), '(should equal base 0.225)');
if (page.problems.length) { console.log('PROBLEMS', page.problems); process.exit(1); }
