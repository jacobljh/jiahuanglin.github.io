// checks/04.js — every number lesson 04 quotes. Run: node tools/os_qa/checks/04.js
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
// the widget's two page tables: VPN -> { f: frame, w: writable } ; missing = not valid. Every entry is a user page.
const PT = {
  A: { 0: { f: 3, w: 0 }, 1: { f: 7, w: 1 }, 2: { f: 1, w: 1 }, 5: { f: 0, w: 1 }, 15: { f: 6, w: 1 } },
  B: { 0: { f: 3, w: 0 }, 1: { f: 2, w: 1 }, 2: { f: 4, w: 1 }, 5: { f: 5, w: 1 } },
};
function translate(proc, va, write) {
  const vpn = va >> 4, off = va & 15, e = PT[proc][vpn];
  if (!e) return { vpn, off, fault: 'page fault: page ' + vpn + ' is not mapped' };
  if (write && !e.w) return { vpn, off, f: e.f, fault: 'protection fault: page ' + vpn + ' is read-only' };
  return { vpn, off, f: e.f, pa: e.f * 16 + off };
}
const show = (p, va, wr) => { const r = translate(p, va, wr); return `${p} ${wr ? 'write' : 'read '} VA ${va} (0x${va.toString(16).padStart(2, '0')}) -> VPN ${r.vpn}, offset ${r.off} -> ` + (r.fault ? r.fault : `frame ${r.f} -> PA ${r.pa}`); };
console.log('--- translations');
[[0x5a, 0], [40, 0], [0x05, 0], [0x05, 1], [0x3a, 0], [0x2a, 0], [0xf3, 0], [0x1a, 1], [255, 0], [0, 0]].forEach(([va, wr]) => ['A', 'B'].forEach(p => console.log('  ' + show(p, va, wr))));
const used = p => Object.keys(PT[p]).length;
const frames = new Set([...Object.values(PT.A), ...Object.values(PT.B)].map(e => e.f));
console.log('valid pages: A', used('A'), 'B', used('B'), '| distinct frames used', frames.size, 'of 8 | shared frame(s):', Object.values(PT.A).filter(e => Object.values(PT.B).some(b => b.f === e.f)).map(e => e.f).join(','));
// readouts at the widget's slider extremes (first slider = VA, default process A, read)
console.log('slider min VA 0 ->', show('A', 0, 0), '| max VA 255 ->', show('A', 255, 0));
// --- fragmentation race, the widget's exact code: 200 ops, 45% frees, sizes 4..40, first fit in 128 bytes vs 8 frames of 16
function stream(seed) { const r = OSL.rng(seed), ops = []; for (let i = 0; i < 200; i++) ops.push(r() < 0.45 ? { free: r() } : { size: 4 + OSL.randint(r, 37) }); return ops; }
function segments(ops) {
  let holes = [[0, 128]], live = [], fails = 0, withRoom = 0, first = null, reqs = 0;
  ops.forEach((o, i) => {
    if (o.free !== undefined) {
      if (!live.length) return;
      const s = live.splice(Math.floor(o.free * live.length), 1)[0]; holes.push([s[0], s[1]]); holes.sort((x, y) => x[0] - y[0]);
      const m = []; holes.forEach(h => { const t = m[m.length - 1]; if (t && t[0] + t[1] === h[0]) t[1] += h[1]; else m.push(h.slice()); }); holes = m; return;
    }
    reqs++;
    const h = holes.find(x => x[1] >= o.size), free = holes.reduce((s, x) => s + x[1], 0);
    if (h) { live.push([h[0], o.size]); h[0] += o.size; h[1] -= o.size; holes = holes.filter(x => x[1] > 0); }
    else { fails++; if (free >= o.size) { withRoom++; if (!first) first = { i, size: o.size, free, holes: holes.map(x => x[1]) }; } }
  });
  return { fails, withRoom, first, reqs };
}
function pages(ops) {
  let free = 8, live = [], fails = 0, waste = 0, n = 0, withRoom = 0;
  ops.forEach(o => {
    if (o.free !== undefined) { if (!live.length) return; free += live.splice(Math.floor(o.free * live.length), 1)[0]; return; }
    const need = Math.ceil(o.size / 16);
    if (free >= need) { free -= need; live.push(need); waste += need * 16 - o.size; n++; } else { fails++; if (free * 16 >= o.size) withRoom++; }
  });
  return { fails, waste, n, withRoom };
}
console.log('--- fragmentation, seeds 1..5');
let W = 0, N = 0;
[1, 2, 3, 4, 5].forEach(s => {
  const ops = stream(s), S = segments(ops), Pg = pages(ops); W += Pg.waste; N += Pg.n;
  console.log(`  seed ${s}: ${S.reqs} requests | segments fail ${S.fails}, with enough free space ${S.withRoom}` +
    (S.first ? ` (first at op ${S.first.i}: ${S.first.size} bytes asked, ${S.first.free} free in holes of ${S.first.holes.join(', ')})` : '') +
    ` | pages fail ${Pg.fails} (with enough free frame bytes ${Pg.withRoom}), internal waste ${(Pg.waste / Pg.n).toFixed(1)} B per allocation`);
});
console.log('  pages: mean internal waste over all seeds', (W / N).toFixed(1), 'bytes per allocation; a page request fails only when free frames < frames needed (never "with room" in frames)');
console.log('  average request size', ((4 + 40) / 2), 'bytes; expected rounding waste with 16-byte pages if uniform', (() => { let s = 0; for (let x = 4; x <= 40; x++) s += Math.ceil(x / 16) * 16 - x; return (s / 37).toFixed(1); })());
// --- the bill: flat tables
console.log('--- flat page tables');
console.log('  M-16: 16 pages x 1 byte =', 16, 'bytes');
console.log('  32-bit, 4 KiB pages, 4-byte entries: 2^20 entries =', 2 ** 20, '->', 2 ** 20 * 4 / 2 ** 20, 'MiB per process; 100 processes:', 100 * 4, 'MiB');
console.log('  48-bit, 4 KiB pages, 8-byte entries: 2^36 entries =', 2 ** 36, '->', 2 ** 36 * 8 / 2 ** 30, 'GiB per process');
console.log('  rounding waste for a 1 MiB allocation with 4 KiB pages: at most', (100 * 4095 / 2 ** 20).toFixed(2) + '%');
console.log('  every access: 1 table read + 1 data access = 2 memory accesses (x2)');
// the widget's second panel: the page allocator's state at the op where segments first fail with room
function pagesAt(ops, stop) {
  let freeF = [0, 1, 2, 3, 4, 5, 6, 7], live = [];
  for (let i = 0; i < stop; i++) {
    const o = ops[i];
    if (o.free !== undefined) { if (!live.length) continue; const b = live.splice(Math.floor(o.free * live.length), 1)[0]; freeF = freeF.concat(b.frames).sort((x, y) => x - y); continue; }
    const need = Math.ceil(o.size / 16);
    if (freeF.length >= need) live.push({ size: o.size, frames: freeF.splice(0, need) });
  }
  return { free: freeF.length, live };
}
console.log('--- pages at the first segment failure-with-room');
[1, 2, 3, 4, 5].forEach(s => { const ops = stream(s), S = segments(ops), f = S.first, A = pagesAt(ops, f.i), need = Math.ceil(f.size / 16);
  console.log(`  seed ${s} op ${f.i}: request ${f.size} B needs ${need} frame(s); free frames ${A.free} -> ${A.free >= need ? 'fits' : 'fails'}; live allocations ${A.live.length}`); });
console.log('base and bounds: B (base 0) address 40 -> cell', 0 + 40, '; A (base 64) address 40 -> cell', 64 + 40);
