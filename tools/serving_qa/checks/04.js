#!/usr/bin/env node
// checks/04.js — every number lesson 04 (Paged attention) quotes. Run from the repo root.
'use strict';
const path = require('path');
const f = (x, d = 2) => Number(x).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const b70 = 327680, b8 = 131072;
console.log('§1 paper: used 20.4–38.2% -> wasted', f(100 - 38.2, 1) + '–' + f(100 - 20.4, 1) + '%;  vLLM 96.3% used -> waste', f(100 - 96.3, 1) + '%');
console.log('§1 70B reserve 8,192 for 1,000 tokens: empty slots', 8192 - 1000, ' GB', f((8192 - 1000) * b70 / 1e9));
console.log('§2 tail waste at B=16 on 70B: max MB', f(15 * b70 / 1e6, 1), ' at B=64:', f(63 * b70 / 1e6, 1));
console.log('§2 block table entries for 2,048 tokens: B=16', 2048 / 16, ' B=64', 2048 / 64);
console.log('§1 300-token answer in a 2,048 slot: empty', 2048 - 300);
console.log('§4 beams: 64-token prompt, B=16 -> prompt blocks', 64 / 16, '; 4 beams +10 tokens: private', 4 * Math.ceil(74 / 16), ' shared', 4 + 4 * Math.ceil(10 / 16), ' (prompt only private', 4 * 4, ')');
console.log('§6 8B one block of keys per layer (KiB): B=1', 8 * 128 * 2 / 1024, ' B=16', 16 * 8 * 128 * 2 / 1024);
console.log('§6 pool for 8B, 58 GB: blocks of 16', Math.floor(58e9 / (16 * b8)), ' of 64', Math.floor(58e9 / (64 * b8)));

const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/llm_serving/04_paged_attention.html'));
const ids = ['w04-r', 'w04-al', 'w04-u', 'w04-w', 'w04-sh', 'w04-bt'];
const show = (l) => console.log('  widget', l.padEnd(28), ids.map(i => i.slice(4) + '=' + page.text(i)).join('  '));
console.log('widget');
const BS = [1, 2, 4, 8, 16, 32, 64, 128, 256];
for (const a of ['paged', 'contig']) {
  page.set('w04-a', a); page.set('w04-n', 1);
  for (const p of [100, 30]) { page.set('w04-p', p); for (const bi of [0, 4, 6, 8]) { page.set('w04-bs', bi); show(a + ' B=' + BS[bi] + ' p=' + p); } }
  page.set('w04-p', 100); page.set('w04-bs', 4); page.set('w04-n', 4); show(a + ' B=16 p=100 n=4');
}
if (page.problems.length) { console.log('PROBLEMS', page.problems); process.exit(1); }
