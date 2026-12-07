// checks/12.js — every number lesson 12 quotes (analytic formulas + the widget's toy, read back from the page).
'use strict';
const path = require('path');
const { loadPage } = require('../../chain/dom_probe.js');
console.log('§1 KV per token Llama-3-8B BF16: 2*32*8*128*2 =', 2 * 32 * 8 * 128 * 2, 'B; 32,768 tokens ->', (32768 * 131072 / 2 ** 30).toFixed(2), 'GiB');
console.log('§1 1,953% more tokens = x', (1 + 19.53).toFixed(1));
console.log('§2 per-token weights, per-answer mean: +1/100 =', 1 / 100, ' +1/1000 =', 1 / 1000, ' ratio', (1 / 100) / (1 / 1000));
console.log('§2 token mean over the group (100+1000+100+1000 = 2200 tokens): 1/2200 =', (1 / 2200).toFixed(6));
const soft = (y, Lmax = 20480, Lc = 4096) => (y <= Lmax - Lc ? 0 : y <= Lmax ? ((Lmax - Lc) - y) / Lc : -1);
console.log('§3 DAPO soft punishment: 16,384 ->', soft(16384), ' 18,432 ->', soft(18432), ' 20,480 ->', soft(20480), ' 21,000 ->', soft(21000));
const lam = (len, mn = 1000, mx = 5000) => 0.5 - (len - mn) / (mx - mn);
for (const L of [1000, 2000, 4000, 5000]) console.log(`§4 Kimi lambda len ${L}: ${lam(L)}  correct ${lam(L)}  wrong ${Math.min(0, lam(L))}`);
const exact = (c, ng, ny) => (c ? 1 : 0) - 0.0003 * Math.abs(ng - ny);
const maxv = (c, ng, ny) => (c ? 1 : 0) * Math.min(1, Math.max(0, 0.0003 * (ng - ny) + 0.5));
console.log('§4 L1 exact (gold 1000, y 1500, correct):', exact(true, 1000, 1500).toFixed(2), '; max variant y 1500:', maxv(true, 1000, 1500).toFixed(2), ' y 500:', maxv(true, 1000, 500).toFixed(2));
const page = loadPage(path.join(__dirname, '../../../all_lessons/rl_for_llms/12_length_and_budgets.html'), { console: { log() {}, warn() {}, error() {} } });
const rd = () => ['w12-acc', 'w12-tok', 'w12-tpc', 'w12-tr'].map(id => page.text(id)).join(' | ');
const set = (b, v, m) => { page.el('w12-m').value = m; page.set('w12-v', v); page.set('w12-b', b); return rd(); };
console.log('widget acc | mean tokens | tokens per correct | hit budget   (v slider = 2*log2 verbosity)');
for (const m of ['cut', 'force']) for (const b of [5, 8]) for (let v = -2; v <= 6; v++)
  console.log(`  ${m} B ${['500','1K','2K','4K','8K','16K','32K','64K','128K'][b]} verbosity x${Math.pow(2, v / 2).toFixed(1)}: ${set(b, v, m)}`);
if (page.problems.length) { console.log('PAGE PROBLEMS', page.problems); process.exit(1); }
