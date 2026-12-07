#!/usr/bin/env node
// Lesson 06 · Sequence-level ratios — recompute the prose's numbers and read the widget at the quoted settings.
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
const f = (x, d = 3) => Number(x).toFixed(d);
const ratio = (p, d) => Math.exp(d) / (1 - p + p * Math.exp(d));

console.log('§2 ratio after a logit shift d = 0.25');
[0.01, 0.1, 0.5, 0.9].forEach(p => console.log('  p', p, '-> rho', f(ratio(p, 0.25))));
console.log('  widget: 12 updates x 0.02 =', f(12 * 0.02, 2), '-> rare p=0.01 rho', f(ratio(0.01, 0.24)), '; 16 updates ->', f(ratio(0.01, 0.32)));

console.log('§3 sequence averaging sigma/sqrt(T)');
console.log('  sigma 0.1, T 1024 ->', f(0.1 / Math.sqrt(1024), 4));
console.log('  sqrt(4096/16) =', Math.sqrt(4096 / 16));
console.log('  GSPO clip fraction vs GRPO (Figure 2 labels 0.15 vs 0.0013): factor', f(0.15 / 0.0013, 0));
console.log('  GSPO band 3e-4/4e-4 vs GRPO 0.2/0.27: factor', f(0.2 / 3e-4, 0), '/', f(0.27 / 4e-4, 0));

console.log('widget (dom_probe)');
const page = loadPage(path.join(ROOT, 'all_lessons/rl_for_llms/06_sequence_level_ratios.html'));
if (page.problems.length) console.log('  PROBLEMS', page.problems);
const ids = ['w06-keep', 'w06-rare', 'w06-max', 'w06-st', 'w06-ss'];
function show(label) { console.log('  ' + label + ':', ids.map(id => page.text(id)).join(' | ')); }
function at(s, k, Ti, m) { page.set('w06-s', s); page.set('w06-k', k); page.set('w06-T', Ti); page.set('w06-m', m); }
['grpo', 'cispo', 'gspo'].forEach(m => { at(0.1, 12, 2, m); show('default sigma .10 k 12 T 256 ' + m); });
at(0.2, 0, 2, 'grpo'); show('sigma .20 k 0 T 256 grpo');
at(0.1, 0, 2, 'grpo'); show('sigma .10 k 0 T 256 grpo');
at(0, 16, 2, 'grpo'); show('sigma 0 k 16 T 256 grpo');
[0, 1, 2, 3, 4].forEach(Ti => { at(0.1, 12, Ti, 'gspo'); show('T idx ' + Ti + ' gspo'); });
at(0.1, 0, 0, 'gspo'); show('sigma .1 k 0 T16'); at(0.1, 0, 4, 'gspo'); show('sigma .1 k 0 T4096');
