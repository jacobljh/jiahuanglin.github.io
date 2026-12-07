#!/usr/bin/env node
// Lesson 05 · Fixing GRPO — recompute every number the prose quotes, and read the widget at the quoted settings.
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
const f = (x, d = 3) => Number(x).toFixed(d);
const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
const std = a => { const m = mean(a); return Math.sqrt(mean(a.map(x => (x - m) * (x - m)))); };
function adv(r, divStd) { const m = mean(r), s = std(r); return r.map(x => divStd ? (x - m) / s : x - m); }

console.log('§2 length bias');
console.log('  GRPO per-token weight, 8,000 vs 1,000 tokens:', f(1000 / 8000), '(one eighth)');
console.log('  DAPO token step in a group of 7×1,000 + 1×8,000 vs 8×1,000:', f(8000 / 15000, 2), '(total tokens 15,000)');

console.log('§3 difficulty bias (derivation in lesson 03; 05 quotes only these)');
console.log('  half-solved [1,0,1,0] GRPO A', adv([1, 0, 1, 0], true).map(x => f(x, 2)).join(', '), '(lesson 3 table)');
console.log('  Y [1,1,1,0]: GRPO A', adv([1, 1, 1, 0], true).map(x => f(x, 2)).join(', '), '| no std', adv([1, 1, 1, 0], false).map(x => f(x, 2)).join(', '));
console.log('  widget pull vs half-solved, G=8, k=1 or 7: GRPO', f(Math.sqrt(7 / 64) / 0.5, 2), '| Dr. GRPO', f((7 / 64) / 0.25, 2));

console.log('§4 clip-higher');
console.log('  caps at eps 0.2: 0.01 ->', f(0.01 * 1.2, 4), ' 0.9 ->', f(0.9 * 1.2, 2), '| eps_high 0.28: 0.01 ->', f(0.01 * 1.28, 4));
console.log('  max growth over ten rounds: x1.2^10 =', f(Math.pow(1.2, 10), 1), ' x1.28^10 =', f(Math.pow(1.28, 10), 1));

console.log('§5 no-signal groups p^G + (1-p)^G at DAPO\'s G = 16 (formula and K = 4 case in lesson 03)');
[[0.9, 16], [0.99, 16]].forEach(([p, g]) => console.log('  p', p, 'G', g, '->', f(Math.pow(p, g) + Math.pow(1 - p, g))));

console.log('§6 soft overlong punishment (L_max 20,480, L_cache 4,096)');
const soft = (y, Lmax = 20480, Lc = 4096) => y <= Lmax - Lc ? 0 : y <= Lmax ? ((Lmax - Lc) - y) / Lc : -1;
[16384, 18432, 20480, 21000].forEach(y => console.log('  |y|', y, '->', f(soft(y), 2)));

console.log('§7 DAPO ablation steps');
const ab = [30, 36, 38, 41, 42, 50];
console.log('  increments', ab.slice(1).map((v, i) => '+' + (v - ab[i])).join(' '), 'total', ab[5] - ab[0]);

console.log('widget (dom_probe)');
const page = loadPage(path.join(ROOT, 'all_lessons/rl_for_llms/05_fixing_grpo.html'));
if (page.problems.length) console.log('  PROBLEMS', page.problems);
function show(label) { console.log('  ' + label + ':', ['w05-tok', 'w05-tot', 'w05-pr', 'w05-sc', 'w05-sig'].map(id => page.text(id)).join(' | ')); }
page.set('w05-L', 8000); page.set('w05-k', 4);
['grpo', 'dapo', 'dr'].forEach(m => { page.set('w05-agg', m); show('L 8000 k 4 ' + m); });
page.set('w05-agg', 'grpo');
[1, 7, 0, 8].forEach(k => { page.set('w05-k', k); show('grpo k ' + k); });
page.set('w05-agg', 'dr'); [1, 7].forEach(k => { page.set('w05-k', k); show('dr k ' + k); });
