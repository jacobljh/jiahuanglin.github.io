// checks/05.js — every number lesson 05 quotes. Run: node tools/os_qa/checks/05.js
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
const KiB = 1024, MiB = 1024 * KiB, GiB = 1024 * MiB;
// --- the toy: M-16's 4-bit VPN as a two-level tree (2 + 2 bits), 1-byte entries, pages 0, 1 and 15 mapped
const T2 = OSL.radix([2, 2], 4, 1, [[0, 2], [15, 1]]);
console.log('toy two-level: tables per level', T2.tables.join(','), '| bytes', T2.bytes, 'vs flat', T2.flatBytes, '| walk refs', T2.walkRefs);
// --- the illustrative x86-64 layout (not a measured process), as byte ranges
const LAYOUT = [['code', 0x400000, 2 * MiB], ['heap', 0x600000, 64 * MiB], ['libraries', 0x7f0000000000, 8 * MiB], ['stack', 0x7ffffffff000 - 8 * MiB, 8 * MiB]];
function regions(page) { return LAYOUT.map(([, s, l]) => [Math.floor(s / page), Math.ceil((s + l) / page) - Math.floor(s / page)]); }
const mapped = LAYOUT.reduce((a, r) => a + r[2], 0);
const R4 = OSL.radix([9, 9, 9, 9], 12, 8, regions(4 * KiB));
const R3 = OSL.radix([9, 9, 9], 21, 8, regions(2 * MiB));
console.log('mapped', mapped / MiB, 'MiB');
console.log('4 KiB pages, 4 levels: tables per level', R4.tables.join(','), '=', R4.tables.reduce((a, b) => a + b, 0), 'tables x 4 KiB =', R4.bytes / KiB, 'KiB | flat', R4.flatBytes / GiB, 'GiB | table/mapped', (100 * R4.bytes / mapped).toFixed(2) + '% | VA bits', R4.vaBits);
console.log('2 MiB pages, 3 levels: tables per level', R3.tables.join(','), '=', R3.bytes / KiB, 'KiB | flat', R3.flatBytes / GiB, 'GiB | table/mapped', (100 * R3.bytes / mapped).toFixed(3) + '%');
console.log('PTE tables per region (4 KiB pages):', regions(4 * KiB).map(([v, n], i) => LAYOUT[i][0] + ' ' + (Math.floor((v + n - 1) / 512) - Math.floor(v / 512) + 1)).join(', '));
console.log('stack start 0x' + (0x7ffffffff000 - 8 * MiB).toString(16), '2 MiB aligned?', (0x7ffffffff000 - 8 * MiB) % (2 * MiB) === 0);
console.log('one table = 512 x 8 B =', 512 * 8, 'B; 4 x 9 + 12 =', 4 * 9 + 12, 'bits; 5 x 9 + 12 =', 5 * 9 + 12, 'bits; 2^48 =', 2 ** 48 / 2 ** 40, 'TiB; 2^57 =', 2 ** 57 / 2 ** 50, 'PiB');
console.log('one PTE table maps 512 x 4 KiB =', 512 * 4, 'KiB; one PMD entry = 2^21 =', 2 ** 21 / MiB, 'MiB; one PUD entry = 2^30 =', 2 ** 30 / GiB, 'GiB');
// --- TLB: the widget's traces (20,000 accesses to 4-byte ints; random draws use seed 2, fixed in advance)
function trace(pattern, n, span, page) {
  const r = OSL.rng(2), v = [];
  for (let i = 0; i < n; i++) {
    let a;
    if (pattern === 'seq') a = (i * 4) % span; else if (pattern === 'stride') a = (i * 4096) % span; else a = OSL.randint(r, span / 4) * 4;
    v.push(Math.floor(a / page));
  }
  return v;
}
const walk = page => (page === 4 * KiB ? 4 : 3);
console.log('--- TLB hit rate (LRU) and memory references per access = 1 + miss rate x walk levels');
let worst = 0;
for (const pat of ['seq', 'stride', 'random']) for (const page of [4 * KiB, 2 * MiB]) for (const span of [1 * MiB, 256 * MiB]) {
  const tr = trace(pat, 20000, span, page), pts = [];
  const t0 = process.hrtime.bigint();
  for (const e of [8, 16, 32, 64, 128]) { const t = OSL.tlb(tr, { entries: e, policy: 'lru' }); pts.push(`${e}:${(100 * t.hitRate).toFixed(2)}%/${(1 + (1 - t.hitRate) * walk(page)).toFixed(3)}`); }
  const ms = Number(process.hrtime.bigint() - t0) / 1e6; worst = Math.max(worst, ms);
  console.log(`  ${pat.padEnd(6)} page ${page === 4 * KiB ? '4 KiB' : '2 MiB'} span ${String(span / MiB).padStart(3)} MiB | distinct pages ${new Set(tr).size} | ${pts.join('  ')}`);
}
console.log('  slowest setting, 5 TLB sizes:', worst.toFixed(0), 'ms');
// the slider's own range at the default (random, 1 MiB, 4 KiB): every step of 8
{ const tr = trace('random', 20000, MiB, 4 * KiB); const v = []; for (let e = 8; e <= 128; e += 8) v.push(e + ':' + (100 * OSL.tlb(tr, { entries: e, policy: 'lru' }).hitRate).toFixed(1)); console.log('  default setting, entries 8..128:', v.join(' ')); }
console.log('--- reach = entries x page size');
[8, 32, 64, 128].forEach(e => console.log(`  ${e} entries: ${e * 4} KiB with 4 KiB pages, ${e * 2} MiB with 2 MiB pages, ${e} GiB with 1 GiB pages`));
console.log('sequential: one miss per page of 4-byte ints =', 4096 / 4, 'accesses -> hit rate', (100 * (1 - 4 / 4096)).toFixed(2) + '%');
console.log('random over 1 MiB with 64 entries, expected about 64/256 =', (100 * 64 / 256).toFixed(0) + '%; over 256 MiB 64/65536 =', (100 * 64 / 65536).toFixed(2) + '%; 2 MiB pages over 256 MiB 64/128 =', (100 * 64 / 128).toFixed(0) + '%');
console.log('walk refs: 4-level', R4.walkRefs, '; with 2 MiB pages', R3.walkRefs, '; flat table 1');
console.log('mapped / user space (2^47 bytes, "about 128 TB"):', (mapped / 2 ** 47).toExponential(2), '; 2^47 =', (2 ** 47 / 1e12).toFixed(1), 'TB');
console.log('huge page reach factor 2 MiB / 4 KiB =', (2 * MiB) / (4 * KiB));
