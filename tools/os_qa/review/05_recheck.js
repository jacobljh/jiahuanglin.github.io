// Independent recheck of lesson 05 (reviewer). Run from repo root: node tools/os_qa/review/05_recheck.js
'use strict';
const path = require('path');
const OSL = require(path.resolve(__dirname, '../../../all_lessons/operating_systems/os_lab.js'));
const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));
const KiB = 1024, MiB = 1 << 20, GiB = 2 ** 30, TiB = 2 ** 40;

// layout from the page's table
const L = [['code', 0x400000, 2 * MiB], ['heap', 0x600000, 64 * MiB], ['libs', 0x7f0000000000, 8 * MiB], ['stack', 0x7ffffffff000 - 8 * MiB, 8 * MiB]];
console.log('code end == heap start:', 0x400000 + 2 * MiB === 0x600000, '| mapped MiB', L.reduce((a, r) => a + r[2], 0) / MiB);

// first-principles table count: a table at level k exists for every distinct (address >> span_of_that_table) touched
function tablesAt(spanBits) { const s = new Set(); L.forEach(([, a, n]) => { for (let x = Math.floor(a / 2 ** spanBits); x <= Math.floor((a + n - 1) / 2 ** spanBits); x++) s.add(x); }); return s.size; }
// a PTE table covers 2 MiB (21 bits), a PMD table 1 GiB (30), a PUD table 512 GiB (39), the PGD 256 TiB
const t4 = [1, tablesAt(39), tablesAt(30), tablesAt(21)];
const per = L.map(([nm, a, n]) => nm + ' ' + (Math.floor((a + n - 1) / 2 ** 21) - Math.floor(a / 2 ** 21) + 1));
console.log('4 KiB tree tables per level', t4, 'PTE per region', per.join(', '), '| bytes', t4.reduce((a, b) => a + b) * 4, 'KiB', '| % of mapped', (100 * t4.reduce((a, b) => a + b) * 4 * KiB / (82 * MiB)).toFixed(3));
const t2 = [1, tablesAt(39), tablesAt(30)];
console.log('2 MiB tree tables', t2, t2.reduce((a, b) => a + b) * 4, 'KiB');
console.log('flat 48-bit', 2 ** 36 * 8 / GiB, 'GiB | user space ~', (0x00007fffffffefff + 1) / TiB, 'TiB | fraction used', (82 * MiB / (0x7ffffffff000)).toExponential(2));
console.log('5-level bits', 5 * 9 + 12, '-> 2^57 =', 2 ** 57 / 2 ** 50, 'PiB ; 4-level 2^48 =', 2 ** 48 / TiB, 'TiB');
// cross-check with os_lab radix as the widget calls it
function regions(page) { return L.map(r => { const a = Math.floor(r[1] / page); return [a, Math.ceil((r[1] + r[2]) / page) - a]; }); }
console.log('OSL.radix 4K', OSL.radix([9, 9, 9, 9], 12, 8, regions(4096)).tables, '2M', OSL.radix([9, 9, 9], 21, 8, regions(2 * MiB)).tables);
// M-16 two-level
const m = OSL.radix([2, 2], 4, 1, [[0, 2], [15, 1]]);
console.log('M-16 2+2 pages 0,1,15:', m.bytes, 'bytes vs flat', m.flatBytes);

// TLB: own LRU (Map-based) over the widget's trace
function trace(pattern, span, page, seed) {
  const r = OSL.rng(seed), v = [];
  for (let i = 0; i < 20000; i++) { const a = pattern === 'seq' ? (i * 4) % span : pattern === 'stride' ? (i * 4096) % span : OSL.randint(r, span / 4) * 4; v.push(Math.floor(a / page)); }
  return v;
}
function lru(v, n) { const m = new Map(); let h = 0; for (const x of v) { if (m.has(x)) { h++; m.delete(x); m.set(x, 1); } else { if (m.size >= n) m.delete(m.keys().next().value); m.set(x, 1); } } return h / v.length; }
const f = (x) => (100 * x).toFixed(2) + '%';
for (const page of [4096, 2 * MiB]) for (const span of [MiB, 256 * MiB]) for (const pat of ['seq', 'stride', 'random']) {
  const v = trace(pat, span, page, 2), lv = page === 4096 ? 4 : 3;
  const row = [8, 16, 32, 64, 128].map(n => { const h = lru(v, n); return n + ':' + f(h); });
  const h64 = lru(v, 64), o64 = OSL.tlb(v, { entries: 64, policy: 'lru' }).hitRate;
  console.log(`page ${page / KiB}K span ${span / MiB}M ${pat.padEnd(6)} | ${row.join(' ')} | refs@64 ${(1 + (1 - h64) * lv).toFixed(3)} | OSL.tlb@64 ${f(o64)} toFixed(2)=${(100 * o64).toFixed(2)}`);
}
// seed sensitivity of the random figures (the page uses seed 2)
for (const [span, page] of [[MiB, 4096], [256 * MiB, 4096], [256 * MiB, 2 * MiB]]) {
  const xs = []; for (let s = 1; s <= 20; s++) xs.push(lru(trace('random', span, page, s), 64));
  xs.sort((a, b) => a - b);
  console.log(`random span ${span / MiB}M page ${page / KiB}K @64 over seeds 1..20: min ${f(xs[0])} median ${f((xs[9] + xs[10]) / 2)} max ${f(xs[19])} | seed 2 ${f(lru(trace('random', span, page, 2), 64))}`);
}
console.log('reach 64x4K', 64 * 4, 'KiB; 64x2M', 64 * 2, 'MiB; ratio', (64 * 2 * MiB) / (64 * 4 * KiB));

// DOM probe
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/operating_systems/05_multilevel_tables_and_the_tlb.html'));
page.set('w05-pat', 'random'); page.set('w05-pg', '4096'); page.set('w05-span', '1048576');
for (const e of [8, 64, 128]) { page.set('w05-e', e); console.log('DOM random 1M e', e, page.text('w05-hit'), page.text('w05-refs'), page.text('w05-reach'), page.text('w05-tab')); }
page.set('w05-pat', 'seq'); console.log('DOM seq', page.text('w05-hit'), page.text('w05-refs'));
page.set('w05-pat', 'stride'); page.set('w05-pg', '2097152'); console.log('DOM stride 2M 1M', page.text('w05-hit'), page.text('w05-tab'), page.text('w05-reach'));
page.set('w05-pat', 'random'); page.set('w05-span', '268435456'); page.set('w05-e', 64); console.log('DOM random 2M 256M', page.text('w05-hit'), page.text('w05-refs'));
