// proto/04.js — lesson 04: translation on the toy (8-bit VA = 4-bit VPN + 4-bit offset), fragmentation of
// variable-size segments vs fixed pages, and flat page-table sizes.
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
const pt = [3, 7, -1, 1, -1, 0, -1, -1, -1, -1, -1, -1, -1, -1, -1, 6]; // VPN -> PFN for process A
function tr(va) { const vpn = va >> 4, off = va & 15, f = pt[vpn]; return f < 0 ? { vpn, off, fault: true } : { vpn, off, pfn: f, pa: f * 16 + off }; }
[0x00, 0x1a, 0x2a, 0x5a, 0xf3].forEach(v => console.log('VA 0x' + v.toString(16).padStart(2, '0'), JSON.stringify(tr(v))));
// external fragmentation: the same seeded request stream (alloc 4..40 bytes or free a random live block) served by
// (a) variable-size segments, first fit, in 128 bytes; (b) 16-byte pages from 8 frames (no contiguity needed).
function stream(seed) { const r = OSL.rng(seed), ops = []; for (let i = 0; i < 200; i++) ops.push(r() < 0.45 ? { free: r() } : { size: 4 + OSL.randint(r, 37) }); return ops; }
function segments(ops) {
  let holes = [[0, 128]], live = [], fails = 0, failsWithRoom = 0;
  ops.forEach(o => {
    if (o.free !== undefined) { if (!live.length) return; const s = live.splice(Math.floor(o.free * live.length), 1)[0]; holes.push(s); holes.sort((x, y) => x[0] - y[0]);
      const m = []; holes.forEach(h => { const t = m[m.length - 1]; if (t && t[0] + t[1] === h[0]) t[1] += h[1]; else m.push(h.slice()); }); holes = m; return; }
    const h = holes.find(h => h[1] >= o.size), free = holes.reduce((s, h) => s + h[1], 0);
    if (h) { live.push([h[0], o.size]); h[0] += o.size; h[1] -= o.size; holes = holes.filter(x => x[1] > 0); } else { fails++; if (free >= o.size) failsWithRoom++; }
  });
  return { fails, failsWithRoom };
}
function pages(ops) {
  let free = 8, live = [], fails = 0, waste = 0, n = 0;
  ops.forEach(o => {
    if (o.free !== undefined) { if (!live.length) return; free += live.splice(Math.floor(o.free * live.length), 1)[0]; return; }
    const need = Math.ceil(o.size / 16);
    if (free >= need) { free -= need; live.push(need); waste += need * 16 - o.size; n++; } else fails++;
  });
  return { fails, avgInternalWaste: +(waste / n).toFixed(1) };
}
[1, 2, 3, 4, 5].forEach(s => { const ops = stream(s); console.log('seed', s, 'segments', JSON.stringify(segments(ops)), 'pages', JSON.stringify(pages(ops))); });
// flat table sizes
console.log('32-bit, 4 KiB pages, 4-byte PTE:', Math.pow(2, 20) * 4 / 1048576, 'MiB per process');
console.log('48-bit, 4 KiB pages, 8-byte PTE:', Math.pow(2, 36) * 8 / Math.pow(2, 30), 'GiB per process');
console.log('toy 8-bit, 16-byte pages, 1-byte PTE:', 16, 'bytes');
