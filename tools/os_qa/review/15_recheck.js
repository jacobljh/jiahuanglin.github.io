// Independent recheck of lesson 15 (reviewer). Run from repo root: node tools/os_qa/review/15_recheck.js
'use strict';
const path = require('path');
const OSL = require(path.resolve(__dirname, '../../../all_lessons/operating_systems/os_lab.js'));
const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));
const KiB = 1024, MiB = 1024 * KiB, GiB = 1024 * MiB;

// ---- fork: rebuilt from os_lab primitives, my own eager copy (32-frame pool as the widget uses)
function fork(resident, writes, mode) {
  const pool = new OSL.FramePool(32), par = new OSL.AddressSpace(pool, 'p');
  for (let v = 0; v < 16; v++) par.map(v, { write: true });
  for (let v = 0; v < resident; v++) par.access(v, true);
  let child, copied = 0;
  if (mode === 'eager') {
    child = new OSL.AddressSpace(pool, 'c');
    for (let v = 0; v < 16; v++) { child.pt[v].legal = true; child.pt[v].write = true;
      if (par.pt[v].valid) { child.pt[v].valid = true; child.pt[v].frame = pool.alloc(); copied++; } }
  } else child = par.fork('c');
  for (let v = 0; v < Math.min(writes, resident); v++) { const a = child.access(v, true); if (a.kind === 'cow' && mode !== 'eager') copied++; }
  let shared = 0;
  for (let v = 0; v < 16; v++) if (par.pt[v].valid && child.pt[v].valid && par.pt[v].frame === child.pt[v].frame) shared++;
  const used = 32 - pool.free();
  // exec: release the child's image
  for (let v = 0; v < 16; v++) if (child.pt[v].valid) { pool.ref[child.pt[v].frame]--; child.pt[v].valid = false; }
  const after = 32 - pool.free();
  // the parent then writes all its pages
  let faults = 0, allocs0 = 32 - pool.free();
  for (let v = 0; v < resident; v++) { const a = par.access(v, true); if (a.kind === 'cow') faults++; }
  return { copied, shared, used, after, parentCowFaults: faults, parentCopies: (32 - pool.free()) - allocs0 };
}
for (const [r, w, m] of [[12, 1, 'cow'], [12, 1, 'eager'], [12, 0, 'cow'], [12, 12, 'cow'], [12, 12, 'eager'], [16, 16, 'eager'], [1, 0, 'cow']])
  console.log(`fork r=${r} w=${w} ${m}:`, JSON.stringify(fork(r, w, m)));

// ---- page-table cost, lesson 5 layout, from my own radix count
function tablesFor(regions) { // regions in bytes [start, len], 4 KiB pages, 9-bit levels
  let total = 0; const per = [];
  for (const shift of [39, 30, 21, 12]) {
    const span = 2 ** (shift + 9), seen = new Set();
    for (const [s, l] of regions) for (let x = Math.floor(s / span); x <= Math.floor((s + l - 1) / span); x++) seen.add(x);
    per.push(seen.size); total += seen.size * 4096;
  }
  return { per, total };
}
const lay = [[0x400000, 2 * MiB], [0x400000 + 2 * MiB, 64 * MiB], [0x7f0000000000, 8 * MiB], [0x7ffffffff000 - 8 * MiB, 8 * MiB]];
const T = tablesFor(lay), mapped = 82 * MiB;
console.log('layout tables', T.per, T.total / KiB, 'KiB; share of 82 MiB', (100 * T.total / mapped).toFixed(2) + '%; ratio', (mapped / T.total).toFixed(1));
const big = tablesFor([[0x10000000, 64 * GiB]]);
console.log('64 GiB: leaf entries', 64 * GiB / 4096, '; leaf tables', 64 * GiB / 4096 * 8 / MiB, 'MiB; all tables', big.per, (big.total / MiB).toFixed(3), 'MiB');
const r5 = OSL.radix([9, 9, 9, 9], 12, 8, [[0x400000 / 4096, 512], [0x600000 / 4096, 16384], [0x7f0000000000 / 4096, 2048], [(0x7ffffffff000 - 8 * MiB) / 4096, 2048]]);
console.log('OSL.radix same layout:', r5.tables, r5.bytes / KiB, 'KiB');

// ---- pipe, my own loop with the widget's order (write, then read)
function pipe(rk, ticks) {
  let buf = 0, got = 0, blocked = 0, first = -1, maxBuf = 0, idle = 0;
  for (let t = 0; t < ticks; t++) {
    if (buf + 4096 <= 65536) buf += 4096; else { blocked++; if (first < 0) first = t; }
    maxBuf = Math.max(maxBuf, buf);
    const r = Math.min(buf, rk * 1024); if (r < rk * 1024) idle += 1 - r / (rk * 1024); buf -= r; got += r;
  }
  return { blocked, pct: (100 * blocked / ticks).toFixed(1), firstBlocked: first, thrKiB: (got / ticks / 1024).toFixed(2), got, maxBuf, idlePct: (100 * idle / ticks).toFixed(1) };
}
for (const rk of [1, 2, 3, 4, 8]) console.log('pipe reader', rk, 'KiB/tick:', JSON.stringify(pipe(rk, 1000)));

// ---- shell call count from the listing
const shell = ['pipe', 'fork', 'fork', 'close', 'close', 'wait', 'wait'], child = ['dup2', 'close', 'close', 'execvp'];
console.log('calls: shell', shell.length, 'each child', child.length, 'total', shell.length + 2 * child.length,
  'closes', shell.filter(c => c === 'close').length + 2 * child.filter(c => c === 'close').length);

// ---- the page's own readouts
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/operating_systems/15_fork_exec_pipes.html'));
const show = l => console.log(l, '| copied', page.text('w15-copied'), '| shared', page.text('w15-shared'), '| used', page.text('w15-used'), '| blocked', page.text('w15-blk'), '| thr', page.text('w15-thr'), '| idle', page.text('w15-idle'));
show('default');
page.set('w15-m', 'eager'); show('eager w=1');
page.set('w15-m', 'cow'); page.set('w15-w', 12); show('cow w=12');
page.set('w15-w', 0); show('cow w=0');
page.set('w15-p', 4); show('reader 4');
page.set('w15-p', 8); show('reader 8');
