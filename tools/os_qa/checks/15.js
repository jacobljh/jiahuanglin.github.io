// checks/15.js — every number lesson 15 quotes. Run: node tools/os_qa/checks/15.js
// The widget's fork model and pipe model are copied here verbatim (same pool size, same tick order).
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
const POOL = 32; // frames in the lesson's pool (M-16's 8 would not hold an eager copy of 12 pages)

// ---- fork: eager copy vs copy-on-write, then exec ----
function forkRun(resident, writes, mode) {
  const pool = new OSL.FramePool(POOL), par = new OSL.AddressSpace(pool, 'shell');
  for (let v = 0; v < 16; v++) par.map(v, { write: true });
  for (let v = 0; v < resident; v++) par.access(v, true);
  const w = Math.min(writes, resident);
  let child, copied = 0;
  if (mode === 'eager') { // built inline: os_lab's fork is always COW
    child = new OSL.AddressSpace(pool, 'child');
    for (let v = 0; v < 16; v++) {
      const e = par.pt[v], d = child.pt[v];
      d.legal = e.legal; d.write = e.write;
      if (e.valid) { d.valid = true; d.frame = pool.alloc(); copied++; }
    }
    for (let v = 0; v < w; v++) child.access(v, true); // private already: plain hits
  } else {
    child = par.fork('child');
    for (let v = 0; v < w; v++) if (child.access(v, true).kind === 'cow') copied++;
  }
  const usedAtExec = POOL - pool.free();
  let shared = 0; for (let v = 0; v < 16; v++) if (par.pt[v].valid && child.pt[v].valid && par.pt[v].frame === child.pt[v].frame) shared++;
  // exec: the child's old image is released (built inline: os_lab has no unmap)
  for (let v = 0; v < 16; v++) { const d = child.pt[v]; if (d.valid) { pool.ref[d.frame]--; d.valid = false; } }
  const usedAfterExec = POOL - pool.free();
  // after exec the parent writes every page it has: how many copies now?
  let parentCopies = 0; for (let v = 0; v < resident; v++) { const before = POOL - pool.free(); par.access(v, true); if (POOL - pool.free() > before) parentCopies++; }
  return { copied, shared, usedAtExec, usedAfterExec, parentCopies, w };
}
console.log('fork, 12 resident pages (pool of', POOL, 'frames):');
for (const w of [0, 1, 4, 12]) {
  const E = forkRun(12, w, 'eager'), C = forkRun(12, w, 'cow');
  console.log('  child writes', w, '| eager: copied', E.copied, 'frames in use at exec', E.usedAtExec, '| COW: copied', C.copied, 'shared', C.shared, 'in use at exec', C.usedAtExec, '| after exec in use', C.usedAfterExec, '| parent writes after exec -> copies', C.parentCopies);
}
console.log('  widget default (12 resident, 1 write): eager', forkRun(12, 1, 'eager').copied, 'vs COW', forkRun(12, 1, 'cow').copied);

// ---- what a real COW fork still copies: the page tables (lesson 05's illustrative layout) ----
const KiB = 1024, MiB = 1024 * KiB, GiB = 1024 * MiB;
const LAYOUT = [['code', 0x400000, 2 * MiB], ['heap', 0x600000, 64 * MiB], ['libraries', 0x7f0000000000, 8 * MiB], ['stack', 0x7ffffffff000 - 8 * MiB, 8 * MiB]];
const regions = LAYOUT.map(([, s, l]) => [Math.floor(s / (4 * KiB)), Math.ceil((s + l) / (4 * KiB)) - Math.floor(s / (4 * KiB))]);
const R4 = OSL.radix([9, 9, 9, 9], 12, 8, regions);
const mapped = LAYOUT.reduce((s, x) => s + x[2], 0);
console.log('lesson 05 layout: mapped', mapped / MiB, 'MiB; page tables', R4.bytes / KiB, 'KiB =', (100 * R4.bytes / mapped).toFixed(2) + '% of the mapped bytes');
// a process with 64 GiB mapped: leaf tables alone
const big = 64 * GiB;
console.log('64 GiB mapped with 4 KiB pages:', big / (4 * KiB), 'PTEs x 8 B =', big / (4 * KiB) * 8 / MiB, 'MiB of last-level tables to copy at fork');

// ---- the pipe: 16 slots of 4 KiB (65,536 B), writer one 4 KiB chunk per tick, reader R KiB per tick ----
function pipe(readKiB, ticks) {
  const CAP = 65536, CHUNK = 4096, R = readKiB * 1024;
  let buf = 0, written = 0, read = 0, blocked = 0, firstBlocked = -1, maxBuf = 0;
  for (let t = 0; t < ticks; t++) {
    if (buf + CHUNK <= CAP) { buf += CHUNK; written += CHUNK; } else { blocked++; if (firstBlocked < 0) firstBlocked = t; }
    maxBuf = Math.max(maxBuf, buf);
    const r = Math.min(buf, R); buf -= r; read += r;
  }
  return { written, read, blocked, blockedPct: 100 * blocked / ticks, readerIdlePct: 100 * (1 - read / (R * ticks)), firstBlocked, maxBuf, kibPerTick: read / ticks / 1024 };
}
for (const r of [1, 2, 3, 4, 8]) {
  const P = pipe(r, 1000);
  console.log('pipe, reader', r, 'KiB/tick, 1000 ticks: writer blocked', P.blocked, 'ticks =', P.blockedPct.toFixed(1) + '%', '| first blocked at tick', P.firstBlocked, '| bytes through', P.read, '=', P.kibPerTick.toFixed(2), 'KiB/tick | reader idle', P.readerIdlePct.toFixed(1) + '% | max buffered', P.maxBuf);
}
console.log('steady-state writer blocked fraction 1 - R/W at R=1, W=4:', (100 * (1 - 1 / 4)).toFixed(0) + '%');
console.log('fill time at net 3 KiB/tick into 64 KiB: about', (64 / 3).toFixed(1), 'ticks');
console.log('pipe capacity in 4 KiB slots:', 65536 / 4096, '; PIPE_BUF chunks per capacity:', 65536 / 4096);
// timing of the widget work
let t0 = process.hrtime.bigint(); for (let i = 0; i < 100; i++) { forkRun(12, i % 13, i % 2 ? 'cow' : 'eager'); pipe(1 + i % 8, 1000); }
console.log('100 widget updates (fork + pipe):', (Number(process.hrtime.bigint() - t0) / 1e6).toFixed(1), 'ms');
// ---- the shell running `a | b`: system calls in the page's listing ----
const shell = ['pipe', 'fork', 'fork', 'close', 'close', 'wait', 'wait'];
const childA = ['dup2', 'close', 'close', 'execvp'], childB = ['dup2', 'close', 'close', 'execvp'];
console.log('`a | b` system calls: shell', shell.length, '+ child a', childA.length, '+ child b', childB.length, '=', shell.length + childA.length + childB.length,
  '| closes', [...shell, ...childA, ...childB].filter(x => x === 'close').length, '| forks 2, pipes 1, execs 2, waits 2');
// ---- extra figures quoted in the prose ----
console.log('mapped / page tables for lesson 05 layout:', (82 * 1024 / 196).toFixed(1), 'x  (exact', (mapped / R4.bytes).toFixed(1) + ')');
{ const pool = new OSL.FramePool(POOL), par = new OSL.AddressSpace(pool, 'shell');
  for (let v = 0; v < 16; v++) par.map(v, { write: true });
  for (let v = 0; v < 12; v++) par.access(v, true);
  const ch = par.fork('child'); ch.access(0, true);
  for (let v = 0; v < 16; v++) { const d = ch.pt[v]; if (d.valid) { pool.ref[d.frame]--; d.valid = false; } }
  const c0 = par.counts.cow, used0 = POOL - pool.free();
  for (let v = 0; v < 12; v++) par.access(v, true);
  console.log('after exec, parent writes 12 pages: protection (COW) faults', par.counts.cow - c0, '| frames allocated', POOL - pool.free() - used0); }
console.log('eager copy of 12 pages needs', 24, 'frames =', 24 / 8, 'x M-16\'s 8 frames');
// reviewer addition: the tables above the last level for 64 GiB mapped (aligned start), from OSL.radix
{ const R = OSL.radix([9, 9, 9, 9], 12, 8, [[0, 64 * GiB / 4096]]);
  console.log('64 GiB, all four levels:', R.tables, '=', (R.bytes / MiB).toFixed(3), 'MiB; above the last level', (R.bytes - R.tables[3] * 4096) / KiB, 'KiB'); }
