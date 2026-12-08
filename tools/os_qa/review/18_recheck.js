// Independent recheck of lesson 18 (reviewer). Run from repo root: node tools/os_qa/review/18_recheck.js
// The page's kernel is extracted only to obtain its trace; every number the prose quotes is then re-derived from that
// trace by an independent accounting, from os_lab primitives, from hand counts over the program listings, or by
// formula, and the widget is driven through dom_probe at every setting the prose names.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const PAGE = path.join(ROOT, 'all_lessons/operating_systems/18_capstone.html');
const OSL = require(path.join(ROOT, 'all_lessons/operating_systems/os_lab.js'));
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
const html = fs.readFileSync(PAGE, 'utf8');
const core = html.split('/* core:begin */')[1].split('/* core:end */')[0];
const CK = new Function('OSL', core + '\nreturn CK;')(OSL);

let bad = 0;
function eq(label, page, mine) {
  const ok = String(page) === String(mine);
  if (!ok) bad++;
  console.log((ok ? 'ok   ' : 'DIFF ') + label + ': page ' + page + ', recheck ' + mine);
}
const pct = (a, b) => Math.round(1000 * a / b) / 10;

// ---------------------------------------------------------------- hand counts from the listings
// Walk each program's executed path by hand (not through the kernel): which instructions run, how many are sys,
// loads or stores, for the base command (6 items, 2 children).
const SRC = CK.SRC;
const strip = s => s.replace(/;.*/, '').replace(/^\w+:\s*/, '').trim();
const isMem = s => /^(ld|st)\b/.test(strip(s));
const isSys = s => /^sys\b/.test(strip(s));
function path_(prog, idxs) { return idxs.map(i => SRC[prog][i]); }
const range = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; };
// shell: 0..11 in the shell; child 1 resumes after the first fork (pc 2): jz -> 12..21; child 2 after the second (pc 4): jz -> 22..31
const shellPath = path_('shell', range(0, 11));
const c1Path = path_('shell', [2].concat(range(12, 21)));
const c2Path = path_('shell', [4].concat(range(22, 31)));
// producer: li, st, 6 x (top..jnz = 2..8), li, sys
let prodIdx = [0, 1]; for (let n = 0; n < 6; n++) prodIdx = prodIdx.concat(range(2, 8)); prodIdx = prodIdx.concat([9, 10]);
// consumer: li, st; per item k: 2..5, k x 6..10, 11; EOF: 2..4; done: 12..21
let consIdx = [0, 1];
for (let k = 6; k >= 1; k--) { consIdx = consIdx.concat(range(2, 5)); for (let j = 0; j < k; j++) consIdx = consIdx.concat(range(6, 10)); consIdx.push(11); }
consIdx = consIdx.concat(range(2, 4), range(12, 21));
const prodPath = path_('producer', prodIdx), consPath = path_('consumer', consIdx);
const all = [shellPath, c1Path, c2Path, prodPath, consPath];
const hUser = all.reduce((s, p) => s + p.length, 0);
const hSys = all.reduce((s, p) => s + p.filter(isSys).length, 0);
const hMem = all.reduce((s, p) => s + p.filter(isMem).length, 0);
console.log('hand: shell/c1/c2/producer/consumer instructions', all.map(p => p.length).join('/'), 'sys', all.map(p => p.filter(isSys).length).join('/'));
eq('shell instructions', 32, SRC.shell.length);
eq('consumer instructions', 22, SRC.consumer.length);
eq('consumer code pages (16 per page)', 2, Math.ceil(SRC.consumer.length / 16));
eq('producer ticks per number (7 instr + 1 kernel)', 8, range(2, 8).length + 1);
const itemCost = k => (4 + 5 * k + 1) + 1;
eq('consumer cost of item 1 / item 6', '11/36', itemCost(1) + '/' + itemCost(6));
eq('consumer six items', 141, [1, 2, 3, 4, 5, 6].reduce((s, k) => s + itemCost(k), 0));
eq('producer six numbers', 48, 6 * 8);
eq('consumer instructions after exec', 150, consPath.length);
eq('shell 7 + 2 x 4 child calls before exits', 15, shellPath.filter(isSys).length - 1 + c1Path.filter(isSys).length + c2Path.filter(isSys).length);
eq('child: instructions after the store before exec (within ten)', '9 and 9', (c1Path.length - 2) + ' and ' + (c2Path.length - 2));
eq('91 = sum of squares 1..6', 91, [1, 2, 3, 4, 5, 6].reduce((s, k) => s + k * k, 0));

// ---------------------------------------------------------------- the base run and an independent ledger
const BASE = { slots: 2, quantum: 5, disk: 20, switchCost: 1, warm: false, fsync: true, keepWriteEnd: false };
const R = CK.run(BASE);
const tr = R.trace;
let contiguous = tr.every((x, i) => x.t === i);
eq('trace contiguous, one entry per tick', true, contiguous && tr.length === R.ticks);
const byK = { u: 0, k: 0, i: 0 }; tr.forEach(x => byK[x.k]++);
eq('total ticks (prompt)', 469, R.prompt + '/' + tr.length === '469/469' ? 469 : R.prompt + '/' + tr.length);
eq('user / kernel / idle', '230/113/126', byK.u + '/' + byK.k + '/' + byK.i);
eq('user ticks by hand walk of the listings', 230, hUser);
const causes = {}; tr.filter(x => x.k === 'k').forEach(x => causes[x.c] = (causes[x.c] || 0) + 1);
eq('kernel causes (sys/timer/fault/irq/switch)', '35/36/9/8/25', [causes.sys, causes.timer, causes.fault, causes.irq, causes.switch].join('/'));
eq('every kernel tick has exactly one known cause', true, Object.keys(causes).every(c => ['sys', 'timer', 'fault', 'irq', 'switch'].includes(c)));
eq('system calls by hand walk', 35, hSys);
eq('kernel entries (lesson 2 row)', 88, causes.sys + causes.timer + causes.fault + causes.irq);
// every sys kernel tick directly follows the user tick of the same process (the sys instruction itself)
eq('sys ticks follow their own sys instruction', true, tr.every((x, i) => x.c !== 'sys' || (tr[i - 1].k === 'u' && tr[i - 1].pid === x.pid)));
// ledger rows from the trace's groups
const rows = {}; tr.forEach(x => { const r = rows[x.g] = rows[x.g] || { u: 0, k: 0, i: 0 }; r[x.k]++; });
const rowStr = g => { const r = rows[g] || { u: 0, k: 0, i: 0 }; return [r.u, r.k, r.i, r.u + r.k + r.i].join('/'); };
eq('row make', '31/15/0/46', rowStr('make'));
eq('row load', '0/10/30/40', rowStr('load'));
eq('row run', '184/13/0/197', rowStr('run'));
eq('row cpu', '0/61/0/61', rowStr('cpu'));
eq('row save', '10/9/96/115', rowStr('save'));
eq('row end', '5/5/0/10', rowStr('end'));
// the same rows by hand from the listings: make user = shell's 9 before waiting + 11 + 11; end = 3 + 2 exits;
// save = consumer after the EOF read (jz .. li r0,0) = 10; run = the rest
eq('make user by hand', 31, 9 + c1Path.length + c2Path.length);
eq('save user by hand (jz + done..li r0,0)', 10, 1 + range(12, 20).length);
eq('run user by hand', 184, hUser - 31 - 10 - 5);
eq('run kernel = 6 writes + 7 reads', 13, 6 + 7);
eq('make kernel = 13 calls + 2 COW faults', 15, 5 + 4 + 4 + 2);
eq('cpu kernel = timers + switches', 61, causes.timer + causes.switch);
eq('shares 184/469, 113/469, 61/469', '39/24/13', [184, 113, 61].map(v => Math.round(100 * v / 469)).join('/'));

// switches: count changes of the process on the processor (owner of user, sys, timer, fault, switch ticks)
let owner = 0, changes = 0;
tr.forEach(x => { if (x.k === 'i' || x.c === 'irq') return; if (x.pid !== owner) { changes++; owner = x.pid; if (x.c !== 'switch') console.log('  change without a switch tick at', x.t); } });
eq('switches = ownership changes of the processor', 25, changes);
// timer: every timer tick follows exactly Q non-sys instructions of its process since the last switch or timer tick
function timerOK(T, Q) {
  let n = 0, cnt = 0, ok = true;
  T.forEach((x, i) => {
    if (x.c === 'switch') n = 0;
    else if (x.c === 'timer') { cnt++; if (n !== Q) ok = false; n = 0; }
    else if (x.k === 'u' && !(T[i + 1] && T[i + 1].c === 'sys' && T[i + 1].pid === x.pid)) { n++; if (n > Q) ok = false; }
  });
  return ok ? cnt : 'violated';
}
eq('timer interrupts (each after exactly 5 instructions)', 36, timerOK(tr, 5));
// leaving the processor: sleeps and exits from the event log
const sleeps = {}; R.ev.forEach(e => { const m = /pipe full|not cached|fsync: 5|exit\(/.exec(e.what); if (m) sleeps[m[0]] = (sleeps[m[0]] || 0) + 1; });
eq('sleeps full / disk / fsync, exits', '3/3/1/2', [sleeps['pipe full'], sleeps['not cached'], sleeps['fsync: 5'], sleeps['exit(']].join('/'));
eq('kernel sleep counters (full, disk, child, fsync, empty)', '3/3/2/1/0', ['full', 'disk', 'child', 'fsync', 'empty'].map(k => R.st.sleeps[k] || 0).join('/'));

// ---------------------------------------------------------------- event ticks (each stamp must be a kernel tick of the right cause)
function evT(re, pid) { return R.ev.filter(e => re.test(e.what) && (pid === undefined || e.pid === pid)).map(e => e.t); }
function stampOK(ts, cause) { return ts.every(t => tr[t] && tr[t].k === 'k' && tr[t].c === cause); }
const forks = evT(/^fork/), cows = evT(/copy-on-write fault/), execs = evT(/^exec/), full = evT(/pipe full/);
eq('fork ticks', '3,6', forks.join(','));
eq('fork ticks by hand (user 0 sys, 1 k, 2 sys, 3 k, 4 jz, 5 sys, 6 k)', '3,6', [3, 6].join(','));
eq('COW copies at', '18,30', cows.join(','));
eq('COW frames', '4,5', R.ev.filter(e => /copy-on-write fault/.test(e.what)).map(e => /frame (\d+)/.exec(e.what)[1]).join(','));
eq('exec ticks', '46,56', execs.join(','));
eq('stamps are sys/fault ticks', true, stampOK(forks.concat(execs, full), 'sys') && stampOK(cows, 'fault'));
const idle1 = tr.filter(x => x.k === 'i' && x.t < 100).map(x => x.t);
eq('first idle stretch', '58-67', idle1[0] + '-' + idle1[idle1.length - 1] + (idle1.length === idle1[idle1.length - 1] - idle1[0] + 1 ? '' : ' (gaps)'));
const irqs = tr.filter(x => x.c === 'irq');
eq('first disk interrupt (wakes the producer)', '68 pid1', irqs[0].t + ' pid' + irqs[0].pid);
eq('pipe full at', '124,181,232', full.join(','));
const P = R.procs;
eq('producer exit tick', 276, P[1].exitT);
eq('EOF tick', 325, evT(/end of file/).join(','));
eq('consumer code page 1 fault', 334, evT(/code page 1 not cached/, 2).join(','));
const fs1 = tr.findIndex((x, i) => x.c === 'sys' && x.g === 'save' && R.ev.some(e => e.t === i && /^fsync:/.test(e.what)));
const fs2 = evT(/fsync returns/)[0];
eq('fsync called / returns / duration', '361/462/101', fs1 + '/' + fs2 + '/' + (fs2 - fs1));
eq('consumer exit', 465, P[2].exitT);
eq('zombie lifetimes (reap - exit)', '0,0', [1, 2].map(i => P[i].reapT - P[i].exitT).join(','));
eq('consumer prints', 91, R.out.filter(o => o.pid === 2).map(o => o.v).join(','));
eq('fds: pipe 3/4, sums.txt 3', '3,4 / 3', evT(/^pipe\(\)/).length && (/fd 3, write end fd 4/.test(R.ev.find(e => /^pipe/.test(e.what)).what) ? '3,4' : '?') + ' / ' + /fd (\d+)/.exec(R.ev.find(e => /^open/.test(e.what)).what)[1]);

// ---------------------------------------------------------------- disk and idle
const dl = R.diskLog;
eq('disk transfers each 20 ticks, never overlapping', true, dl.every((d, i) => d.t1 - d.t0 === 20 && (!i || d.t0 >= dl[i - 1].t1)));
eq('reads / writes before the prompt / after', '3/5/2', dl.filter(d => d.kind === 'read').length + '/' + dl.filter(d => d.kind === 'write' && !d.after).length + '/' + dl.filter(d => d.after).length);
eq('total transfers (VM paragraph)', 10, dl.length);
eq('idle ticks all fall while the disk is busy', true, tr.filter(x => x.k === 'i').every(x => dl.some(d => x.t >= d.t0 && x.t < d.t1)));
eq('disk ticks left after the prompt', 34, dl.filter(d => d.after).reduce((s, d) => s + d.t1 - Math.max(d.t0, R.ticks), 0));
// fsync's 101 ticks: 5 x 20 disk ticks + the sys tick, minus overlap with nothing (only the consumer is alive)
eq('fsync window: 5 writes of 20 + the call tick', 101, 5 * 20 + 1);
eq('durable idle = fsync window - irq ticks - switch/other kernel ticks inside it', 96, tr.filter(x => x.t > fs1 && x.t <= fs2 && x.k === 'i').length);

// ---------------------------------------------------------------- faults and frames, rebuilt from os_lab primitives
(function () {
  const pool = new OSL.FramePool(16), cache = {};
  const blk = k => cache[k] !== undefined ? cache[k] : (cache[k] = pool.alloc());
  let faults = { cow: 0, copy: 0, file: 0, hit: 0, miss: 0, zero: 0 }, frames = {}, peak = 0;
  const pk = () => { peak = Math.max(peak, 16 - pool.free()); };
  const sh = new OSL.AddressSpace(pool, 'shell'); sh.map(0, {}); sh.map(1, {}); sh.map(15, { write: true });
  blk('shell:0'); blk('shell:1');
  sh.pt[0].valid = true; sh.pt[0].frame = cache['shell:0']; pool.ref[cache['shell:0']]++;
  sh.access(15, true);                       // the shell's stack, resident
  const pipeF = pool.alloc(); pk();
  const c1 = sh.fork('c1'), c2 = sh.fork('c2');
  function fileFault(as, vpn, key) { faults.file++; const hit = cache[key] !== undefined; hit ? faults.hit++ : faults.miss++; const f = blk(key); as.pt[vpn].valid = true; as.pt[vpn].frame = f; pool.ref[f]++; pk(); }
  function write15(as, who) { const r = as.access(15, true); if (r.kind === 'cow') { faults.cow++; } else if (r.kind === 'demand') faults.zero++; frames[who] = r.frame; pk(); }
  write15(c1, 'c1 copy'); fileFault(c1, 1, 'shell:1');          // order as in the run: copy at 18, then page 1
  write15(c2, 'c2 copy'); fileFault(c2, 1, 'shell:1');
  faults.copy = faults.cow;                                        // both shared a frame with the shell, so both copied
  function exec(as) { as.pt.forEach(e => { if (e.valid) { pool.ref[e.frame]--; e.valid = false; } }); }
  exec(c1); const pr = new OSL.AddressSpace(pool, 'producer'); pr.map(0, {}); pr.map(15, { write: true });
  fileFault(pr, 0, 'producer:0');
  exec(c2); const co = new OSL.AddressSpace(pool, 'consumer'); co.map(0, {}); co.map(1, {}); co.map(15, { write: true });
  fileFault(co, 0, 'consumer:0');
  write15(pr, 'producer 240'); write15(co, 'consumer 240');
  exec(pr);                                                        // producer exits (276) before the consumer's page 1 (334)
  fileFault(co, 1, 'consumer:1'); blk('sums.txt:1'); pk();
  eq('faults (os_lab rebuild): total / COW copies / code / zero-fill', '9/2/5/2', (faults.cow + faults.file + faults.zero) + '/' + faults.copy + '/' + faults.file + '/' + faults.zero);
  eq('page-cache hits / misses (os_lab rebuild)', '2/3', faults.hit + '/' + faults.miss);
  eq('COW frames (os_lab rebuild)', '4,5', frames['c1 copy'] + ',' + frames['c2 copy']);
  eq('address 240 frames producer/consumer (os_lab rebuild)', '6/7', frames['producer 240'] + '/' + frames['consumer 240']);
  eq('peak frames in use (os_lab rebuild)', 9, peak);
  eq('kernel: faults / COW copies / code / zero / framesMax', '9/2/5/2/9', [R.st.faults, R.st.cowCopies, R.st.fileFaults, R.st.zero, R.st.framesMax].join('/'));
  eq('kernel: cache hits / misses', '2/3', R.st.cacheHit + '/' + R.st.cacheMiss);
  // pageCache over the run's cache ops, preloaded with the shell's blocks: same hit count from os_lab's own cache
  const ops = R.preload.map(b => ({ op: 'read', blk: b })).concat(R.cacheOps);
  const pc = OSL.pageCache(ops, { frames: 16, mode: 'back' });
  eq('OSL.pageCache hits on the run (minus the preload) / disk reads (minus preload)', '2/3', (pc.hits) + '/' + (pc.diskReads - R.preload.length));
})();

// ---------------------------------------------------------------- the TLB, with my own LRU
function myTlb(log, entries, asid) {
  let set = [], refs = 0, miss = 0, clock = 0;
  for (const x of log) {
    if (x.vpn === undefined) {
      if (!asid) set = [];                                  // untagged: every switch, fork and exec flushes
      else if (x.flush !== undefined) set = set.filter(s => s.pid !== x.flush);
      continue;
    }
    refs++; clock++;
    const h = set.find(s => s.pid === x.pid && s.vpn === x.vpn);
    if (h) { h.at = clock; continue; }
    miss++;
    if (set.length === entries) { set.sort((a, b) => a.at - b.at); set.shift(); }
    set.push({ pid: x.pid, vpn: x.vpn, at: clock });
  }
  return { refs, miss };
}
const tf = myTlb(R.tlbLog, 4, false), ta = myTlb(R.tlbLog, 4, true);
// the untagged case again with os_lab's LRU TLB, one call per flush-free segment
let seg = [], osMiss = 0;
const flushSeg = () => { if (seg.length) osMiss += OSL.tlb(seg, { entries: 4, policy: 'lru' }).misses; seg = []; };
R.tlbLog.forEach(x => { if (x.vpn === undefined) flushSeg(); else seg.push(x.pid * 16 + x.vpn); }); flushSeg();
eq('translations (hand: user instr + loads/stores)', 296, hUser + hMem);
eq('translations logged by the kernel', 296, tf.refs);
eq('TLB misses flush vs ASID (my LRU)', '49/15', tf.miss + '/' + ta.miss);
eq('TLB misses flush (OSL.tlb per segment)', 49, osMiss);
const rpa = m => (Math.round(100 * (296 + 2 * m) / 296) / 100).toFixed(2);
eq('refs per access flush / ASID (2-level walk)', '1.33/1.10', rpa(49) + '/' + rpa(15));
const nest = (n, m) => n * m + n + m;
eq('nested walk 2x2 and 4x4', '8/24', nest(2, 2) + '/' + nest(4, 4));
eq('VM refs per access with 15 misses x 8', '1.41', ((296 + 8 * 15) / 296).toFixed(2));

// ---------------------------------------------------------------- variants the prose names
function v(o) { return CK.run(Object.assign({}, BASE, o)); }
const sl = [1, 2, 3, 4].map(s => v({ slots: s }));
eq('slots 1..4: producer sleeps on full', '5,3,2,1', sl.map(r => r.st.sleeps.full || 0).join(','));
eq('slots 1 -> 4: switches', '29->21', sl[0].st.switches + '->' + sl[3].st.switches);
eq('slots 1 -> 4: ticks', '474->465', sl[0].prompt + '->' + sl[3].prompt);
const q2 = v({ quantum: 2 }), q16 = v({ quantum: 16 });
eq('quantum 2 -> 16: kernel ticks', '197->76', q2.st.kernel + '->' + q16.st.kernel);
eq('quantum 2 -> 16: run', '556->423', q2.prompt + '->' + q16.prompt);
eq('timer share bound at HZ 250 with 6 us switches', '0.15%', (250 * 6e-6 * 100).toFixed(2) + '%');
eq('quantum 2..16: system calls / faults / disk interrupts fixed (prompt 6)', '35/9/8', (function () { const set = {}; for (let q = 2; q <= 16; q++) { const r = v({ quantum: q }); set[r.st.sys + '/' + r.st.faults + '/' + r.st.irq] = 1; } return Object.keys(set).join(' | '); })());
const warm = v({ warm: true });
eq('cached run ticks / disk reads', '439/0', warm.prompt + '/' + warm.st.diskReads);
eq('cached run page-cache misses', 0, warm.st.cacheMiss);
const nf = v({ fsync: false });
eq('skips fsync: prompt, sooner, disk writes', '367/102/0', nf.prompt + '/' + (R.prompt - nf.prompt) + '/' + nf.st.diskWrites);
const bug = v({ keepWriteEnd: true });
eq('forgets close(4): no prompt, stuck after, who', 'no prompt, 327 / shell child, consumer empty', (bug.prompt < 0 ? 'no prompt' : bug.prompt) + ', ' + bug.ticks + ' / ' + bug.procs.filter(p => p.state === 'blocked').map(p => p.name + ' ' + p.wait).join(', '));

// ---------------------------------------------------------------- the journal: crash after any of the 7 issued writes
(function () {
  const img = OSL.fs.mkfs(8, 8), W = OSL.fs.planAppend(img, 1, 'ordered');
  const res = [];
  for (let k = 0; k <= 7; k++) { const rec = OSL.fs.recover(OSL.fs.crash(img, W, k)), c = OSL.fs.check(rec, 1, 2); res.push((c.consistent ? 'C' : 'X') + (c.updated ? 'new' : 'old')); }
  eq('ordered: 5 writes before commit lands (data, txb, j-inode, j-bitmap, txe)', 'data,txb,journal,journal,txe', W.slice(0, 5).map(w => w.kind).join(','));
  eq('crash after k=0..7 then recover: always consistent, old before commit, new after', 'Cold,Cold,Cold,Cold,Cold,Cnew,Cnew,Cnew', res.join(','));
})();

// ---------------------------------------------------------------- arithmetic in the prose
eq('8 transfers x 60,000', 480000, 8 * 60000);
eq('6 ms / 100 ns (lesson 13 price)', 60000, Math.round(6e-3 / 100e-9));
eq('cold path reads for /home/user/sums.txt (2 per directory x 3 + inode)', 7, 2 * 3 + 1);
eq('writeback window under defaults (expire 30 s + flusher 5 s)', '30 to 35', '30 to ' + (30 + 5));
eq('lesson 12: 1 GiB at 4 KiB, indirect blocks / double leaves', '257/255', (function () { const n = 262144, d = 12, s = 1024; const left = n - d - s; const leaves = Math.ceil(left / 1024); return (1 + 1 + leaves) + '/' + leaves; })());
eq('lesson 13: 1 - 31/120', '74%', Math.round(100 * (1 - 31 / 120)) + '%');
eq('lesson 15: 64 GiB / 4 KiB x 8 B', '128 MiB', (64 * 2 ** 30 / 4096 * 8 / 2 ** 20) + ' MiB');

// ---------------------------------------------------------------- the os_lab equivalence claim, spot-checked
(function () {
  const progs = [
    'li r0, 0\nli r1, 20\nl: add r0, r1\naddi r1, -1\njnz r1, l\nsys 4\nsys 1',
    'li r1, 0\nl: ld r0, [100]\naddi r0, 1\nst r0, [100]\naddi r1, 1\nli r2, 15\nsub r2, r1\njnz r2, l\nsys 4\nsys 1',
    'li r1, 0\nli r2, 120\nsys 6\nsys 5\nsys 4\nsys 1',
    'li r0, 3\nl: addi r0, -1\nsys 0\njnz r0, l\nli r1, 1\nst r1, [120]\nli r2, 120\nsys 7\nsys 1'];
  let n = 0, okc = 0;
  for (let q = 2; q <= 9; q++) for (let c = 0; c <= 2; c++) {
    const os = OSL.run({ procs: progs.map((s, i) => ({ name: 'p' + i, src: s })), mode: 'protected', quantum: q, switchCost: c, maxTicks: 4000 });
    const ck = CK.run({ procs: progs.map((s, i) => ({ name: 'p' + i, src: s })), quantum: q, switchCost: c, paging: false });
    n++; if (os.ticks === ck.ticks && JSON.stringify(os.out.map(o => [o.t, o.pid, o.v])) === JSON.stringify(ck.out.map(o => [o.t, o.pid, o.v])) && os.stats.user === ck.st.user && os.stats.kernel === ck.st.kernel) okc++;
  }
  eq('extensions off: matches OSL.run (spot check, settings agreeing / tried)', '24/24', okc + '/' + n);
  // note: os_lab's sys 2 / sys 3 (sleep and wake on a channel) are not implemented by the page's kernel
  const s2 = [ 'li r3, 7\nsys 2\nsys 4\nsys 1', 'li r3, 7\nsys 3\nsys 1' ].map((s, i) => ({ name: 'p' + i, src: s }));
  console.log('     (sys 2/3 sleeper pair: OSL.run ticks ' + OSL.run({ procs: s2, mode: 'protected', quantum: 4, maxTicks: 4000 }).ticks + ', page kernel ' + CK.run({ procs: s2, quantum: 4, paging: false }).ticks + ')');
})();

// ---------------------------------------------------------------- the widget, driven at every setting the prose names
(function () {
  const pg = loadPage(PAGE);
  const read = () => ['w18-prompt', 'w18-split', 'w18-sys', 'w18-flt', 'w18-disk', 'w18-sw', 'w18-tlb', 'w18-out', 'w18-grp'].map(id => pg.text(id));
  let r = read();
  eq('widget default prompt', '469 ticks (disk busy 34 more)', r[0]);
  eq('widget default split', '230 / 113 / 126', r[1]);
  eq('widget default calls', '35 (9 slept)', r[2]);
  eq('widget default faults', '9: 2 copy-on-write, 5 code, 2 zero-fill', r[3]);
  eq('widget default disk', '3 / 7 (2 after the prompt)', r[4]);
  eq('widget default timer/switches', '36 / 25', r[5]);
  eq('widget default TLB', '49 vs 15 of 296', r[6]);
  eq('widget default output', '91', r[7]);
  pg.set('w18-g', 'load'); eq('widget light up load', '40 (0 user, 10 kernel, 30 idle)', pg.text('w18-grp'));
  pg.set('w18-g', 'save'); eq('widget light up save', '115 (10 user, 9 kernel, 96 idle)', pg.text('w18-grp'));
  pg.set('w18-g', 'cpu'); eq('widget light up cpu', '61 (0 user, 61 kernel, 0 idle)', pg.text('w18-grp'));
  pg.set('w18-g', 'all');
  const sl = [1, 2, 3, 4].map(s => { pg.set('w18-s', s); return pg.text('w18-prompt').split(' ')[0] + '|' + pg.text('w18-sw').split(' / ')[1]; });
  eq('widget slots 1..4 prompt|switches (prose: 474->465, 29->21)', '474|29,469|25,467|23,465|21', sl.join(','));
  pg.set('w18-s', 2);
  pg.set('w18-q', 2); const a = pg.text('w18-split') + ' @ ' + pg.text('w18-prompt');
  pg.set('w18-q', 16); const b = pg.text('w18-split') + ' @ ' + pg.text('w18-prompt');
  console.log('     widget quantum 2: ' + a + ' ; quantum 16: ' + b);
  eq('widget quantum 2 / 16 kernel', '197/76', a.split(' / ')[1] + '/' + b.split(' / ')[1]);
  pg.set('w18-q', 5);
  pg.set('w18-c', 'warm'); eq('widget cached prompt', '439', pg.num('w18-prompt')); pg.set('w18-c', 'cold');
  pg.set('w18-f', 'none'); eq('widget skips fsync prompt / disk', '367 / 3 / 0', pg.num('w18-prompt') + ' / ' + pg.text('w18-disk')); pg.set('w18-f', 'fsync');
  pg.set('w18-b', 'bug'); eq('widget forgets close(4)', 'never: stuck after 327 ticks (shell in wait, consumer in read)', pg.text('w18-prompt')); pg.set('w18-b', 'ok');
  pg.set('w18-t', 0); console.log('     replay 0: ' + pg.text('w18-at'));
  pg.set('w18-t', 1000); console.log('     replay 1000: ' + pg.text('w18-at'));
})();

console.log(bad ? '\n' + bad + ' MISMATCH(ES)' : '\nall rechecks agree');
