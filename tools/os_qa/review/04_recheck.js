// Independent recheck of lesson 04 (reviewer). Run from repo root: node tools/os_qa/review/04_recheck.js
'use strict';
const path = require('path');
const OSL = require(path.resolve(__dirname, '../../../all_lessons/operating_systems/os_lab.js'));
const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));

// page tables as the widget's inline script defines them
const PT = { A: { 0: [3, 0], 1: [7, 1], 2: [1, 1], 5: [0, 1], 15: [6, 1] }, B: { 0: [3, 0], 1: [2, 1], 2: [4, 1], 5: [5, 1] } };
function tr(p, va, write) {
  const vpn = Math.floor(va / 16), off = va % 16, e = PT[p][vpn];
  if (!e) return `VPN ${vpn} off ${off}: page fault`;
  if (write && !e[1]) return `VPN ${vpn} off ${off}: protection fault`;
  return `VPN ${vpn} off ${off} -> frame ${e[0]} -> PA ${e[0] * 16 + off}`;
}
for (const va of [0x5A, 40, 0x3A, 0x05, 0xF0]) for (const p of ['A', 'B']) console.log(`VA ${va} (0x${va.toString(16)}) in ${p}: read ${tr(p, va, false)} | write ${tr(p, va, true)}`);
const frames = new Set([...Object.values(PT.A), ...Object.values(PT.B)].map(e => e[0]));
console.log('frames used', [...frames].sort(), 'count', frames.size, '| A pages', Object.keys(PT.A).length, 'B pages', Object.keys(PT.B).length);
console.log('base/bound: B 40 ->', 0 + 40, '; A 40 ->', 64 + 40);

// fragmentation race, reimplemented: same stream generator (the widget's), own allocator code
function stream(seed) { const r = OSL.rng(seed), ops = []; for (let i = 0; i < 200; i++) ops.push(r() < 0.45 ? { free: r() } : { size: 4 + OSL.randint(r, 37) }); return ops; }
function segRun(ops) {
  // memory as a byte map of owners; holes derived from the map (independent of the widget's hole list)
  const mem = new Array(128).fill(0); let id = 0; const live = []; let fails = 0, room = 0, first = null, reqs = 0;
  const holes = () => { const hs = []; let i = 0; while (i < 128) { if (mem[i] === 0) { let j = i; while (j < 128 && mem[j] === 0) j++; hs.push([i, j - i]); i = j; } else i++; } return hs; };
  ops.forEach((o, i) => {
    if (o.free !== undefined) { if (!live.length) return; const b = live.splice(Math.floor(o.free * live.length), 1)[0]; for (let k = b.at; k < b.at + b.size; k++) mem[k] = 0; return; }
    reqs++;
    const hs = holes(), h = hs.find(x => x[1] >= o.size), free = hs.reduce((a, x) => a + x[1], 0);
    if (h) { id++; for (let k = h[0]; k < h[0] + o.size; k++) mem[k] = id; live.push({ at: h[0], size: o.size }); }
    else { fails++; if (free >= o.size) { room++; if (!first) first = { i, size: o.size, free, holes: hs.map(x => x[1]) }; } }
  });
  return { reqs, fails, room, first };
}
function pageRun(ops, atOp) {
  let free = 8; const live = []; let fails = 0, room = 0, waste = 0, n = 0, freeAt = null;
  ops.forEach((o, i) => {
    if (i === atOp) freeAt = free;
    if (o.free !== undefined) { if (!live.length) return; const b = live.splice(Math.floor(o.free * live.length), 1)[0]; free += b; return; }
    const need = Math.ceil(o.size / 16);
    if (free >= need) { free -= need; live.push(need); waste += need * 16 - o.size; n++; } else { fails++; if (free * 16 >= o.size) room++; }
  });
  return { fails, room, waste: waste / n, n, freeAt };
}
let wsum = 0, nsum = 0;
for (let s = 1; s <= 5; s++) {
  const ops = stream(s), S = segRun(ops), P = pageRun(ops, S.first ? S.first.i : -1);
  const allocs = ops.filter(o => o.size).length, frees = ops.length - allocs;
  wsum += P.waste * P.n; nsum += P.n;
  console.log(`stream ${s}: ops alloc ${allocs} (${(100 * allocs / 200).toFixed(1)}%) free ${frees} | requests ${S.reqs} | seg fail ${S.fails} with room ${S.room} | first ${JSON.stringify(S.first)} | pages fail ${P.fails} with room ${P.room} | waste ${P.waste.toFixed(2)} B/alloc over ${P.n} | page free frames at that op ${P.freeAt} need ${S.first ? Math.ceil(S.first.size / 16) : '-'}`);
}
console.log('pooled waste over 5 streams', (wsum / nsum).toFixed(2));

// analytic
console.log('32-bit flat:', Math.pow(2, 20) * 4 / 2 ** 20, 'MiB; x100 =', 100 * 4, 'MiB; 48-bit flat:', Math.pow(2, 36) * 8 / 2 ** 30, 'GiB');
console.log('1 MiB allocation rounded to 4 KiB: max waste', 4095, 'B =', (100 * 4095 / 2 ** 20).toFixed(3) + '%');

// DOM probe
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/operating_systems/04_address_translation.html'));
page.set('w04-p', 'A'); page.set('w04-va', 90);
console.log('DOM A 90:', page.text('w04-split'), '|', page.text('w04-pte'), '|', page.text('w04-pa'));
page.set('w04-p', 'B');
console.log('DOM B 90:', page.text('w04-pa'));
page.set('w04-va', 40); console.log('DOM B 40:', page.text('w04-pa')); page.set('w04-p', 'A'); console.log('DOM A 40:', page.text('w04-pa'));
page.set('w04-va', 5); page.set('w04-acc', 'write'); console.log('DOM A write 5:', page.text('w04-pa'));
for (let s = 1; s <= 5; s++) { page.set('w04-s', String(s)); console.log('DOM stream', s, 'seg', page.text('w04-seg'), 'pg', page.text('w04-pg'), 'waste', page.text('w04-waste')); }
