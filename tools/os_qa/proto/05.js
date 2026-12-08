// proto/05.js — lesson 05: radix page tables for a plausible x86-64 process layout; TLB hit rates for access patterns.
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
const P = 4096, vpn = a => Math.floor(a / P);
// an illustrative layout (not a measured process): 2 MiB code at 0x400000, 64 MiB heap after it, 8 MiB of libraries
// near 0x7f0000000000, 8 MiB stack just under 0x7ffffffff000
const regions = [[vpn(0x400000), 512], [vpn(0x600000), 16384], [vpn(0x7f0000000000), 2048], [vpn(0x7ffffffff000) - 2048, 2048]];
const R4 = OSL.radix([9, 9, 9, 9], 12, 8, regions);
const mapped = regions.reduce((s, r) => s + r[1], 0);
console.log('x86-64 4-level: tables per level', R4.tables.join(','), '| bytes', R4.bytes, '(' + (R4.bytes / 1024).toFixed(0) + ' KiB)', '| flat', R4.flatBytes / 2 ** 30, 'GiB', '| mapped', mapped * 4, 'KiB', '| table/mapped', (100 * R4.bytes / (mapped * P)).toFixed(3) + '%');
const R2 = OSL.radix([2, 2], 4, 1, [[0, 2], [15, 1]]);
console.log('toy 2-level (2+2 bits, 1-byte PTE) for pages 0,1,15:', R2.tables.join(','), R2.bytes, 'bytes vs flat', R2.flatBytes);
// TLB: 64 entries, LRU, 4 KiB pages; patterns over 4-byte ints
function trace(pattern, n, span, pageBytes, seed) {
  const r = OSL.rng(seed || 2), v = [];
  for (let i = 0; i < n; i++) {
    let a;
    if (pattern === 'seq') a = (i * 4) % span; else if (pattern === 'stride') a = (i * 4096) % span; else a = OSL.randint(r, span / 4) * 4;
    v.push(Math.floor(a / pageBytes));
  }
  return v;
}
for (const pat of ['seq', 'stride', 'random']) for (const pg of [4096, 2 * 1048576]) for (const span of [1 << 20, 1 << 28]) {
  const t = OSL.tlb(trace(pat, 20000, span, pg), { entries: 64, policy: 'lru' });
  const refs = 1 + (1 - t.hitRate) * (pg === 4096 ? 4 : 3);
  console.log(pat.padEnd(6), 'page', pg === 4096 ? '4K' : '2M', 'span', span >> 20, 'MiB | hit', (100 * t.hitRate).toFixed(2) + '%', '| memory refs per access', refs.toFixed(3));
}
console.log('TLB reach 64 x 4 KiB =', 64 * 4, 'KiB; 64 x 2 MiB =', 64 * 2, 'MiB');
