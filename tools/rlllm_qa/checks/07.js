#!/usr/bin/env node
// Lesson 07 · Rewards that can be checked — recompute the prose's numbers and read the widget at the quoted settings.
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
const f = (x, d = 3) => Number(x).toFixed(d);

console.log('§3 weak tests: q^n with q 0.5, n 10 ->', Math.pow(0.5, 10), '(about one in', Math.round(1 / Math.pow(0.5, 10)) + ')');
console.log('§6 threshold: exploit (a=0.05) beats honest (a=0.30) when FP >', f((0.30 - 0.05) / 0.95));
console.log('   exploit pass rate at FP 0.35:', f(0.05 + 0.95 * 0.35, 4));
console.log('   initial exploit share, logits [0,0,-2.5]:', f(Math.exp(-2.5) / (2 + Math.exp(-2.5)), 4));

console.log('widget (dom_probe)');
const page = loadPage(path.join(ROOT, 'all_lessons/rl_for_llms/07_rewards_that_can_be_checked.html'));
if (page.problems.length) console.log('  PROBLEMS', page.problems);
const ids = ['w07-p', 'w07-t', 'w07-x', 'w07-c', 'w07-th'];
function at(fp, fn) { page.set('w07-fp', fp); page.set('w07-fn', fn); console.log('  FP', fp, 'FN', fn + ':', ids.map(id => page.text(id)).join(' | ')); }
at(0.35, 0.2); at(0.35, 0); at(0.26, 0.2); at(0.25, 0.2); at(0.2, 0); at(0.2, 0.2); at(0.27, 0); at(0.27, 0.2); at(0.3, 0.2); at(0.5, 0.2);
