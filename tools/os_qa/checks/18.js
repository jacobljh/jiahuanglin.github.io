// checks/18.js — every number lesson 18 quotes. Run: node tools/os_qa/checks/18.js
// The page's kernel (between /* core:begin */ and /* core:end */) is loaded from the page itself, so the page and this
// script cannot drift apart. Each figure is then recomputed or cross-checked independently: the CPU, timer and
// scheduler against os_lab.run; copy-on-write against OSL.AddressSpace; the page cache against OSL.pageCache; the
// journal against OSL.fs; the TLB against a separate tagged-TLB model; the ledger by summing the trace two ways.
// The run has no random input (the timer is the only preemption), so no seeds are involved: the quoted run is the
// widget's default (2 slots, quantum 5, switch cost 1, disk 20, files not cached, fsync on), fixed before writing.
'use strict';
const fs = require('fs'), path = require('path');
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
const PAGE = path.join(__dirname, '../../../all_lessons/operating_systems/18_capstone.html');
const html = fs.readFileSync(PAGE, 'utf8');
const core = html.split('/* core:begin */')[1].split('/* core:end */')[0];
const CK = new Function('OSL', core + '; return CK;')(OSL);
const DEF = { slots: 2, quantum: 5, switchCost: 1, disk: 20, warm: false, fsync: true, keepWriteEnd: false };
const run = (x) => CK.run(Object.assign({}, DEF, x || {}));
const pct = (a, b) => (100 * a / b).toFixed(0) + '%';
let bad = 0; const expect = (label, ok) => { if (!ok) { bad++; console.log('  MISMATCH:', label); } };

// ---- 1. the page's CPU, timer and switch rules equal os_lab.run (paging and the new calls off)
{
  const prod = 'li r3, 6\ntop: ld r0, [0]\naddi r0, -2\njz r0, full\nld r0, [0]\naddi r0, 1\nst r0, [0]\nli r2, 0\nsys 7\naddi r3, -1\njnz r3, top\nsys 1\nfull: li r1, 2\nli r2, 0\nsys 6\njmp top';
  const cons = 'li r3, 6\ntop: ld r0, [0]\njz r0, empty\nli r0, -1\nfaa r0, [0]\nli r2, 0\nsys 7\nld r0, [1]\naddi r0, 1\nst r0, [1]\naddi r3, -1\njnz r3, top\nsys 1\nempty: li r1, 0\nli r2, 0\nsys 6\njmp top';
  const calc = 'li r1, 12\nli r0, 0\nloop: add r0, r1\naddi r1, -1\njnz r1, loop\nsys 4\nsys 1';
  let n = 0, mism = 0;
  for (const procs of [[{ name: 'p', src: prod }, { name: 'c', src: cons }], [{ name: 'a', src: calc }, { name: 'b', src: calc }, { name: 'p', src: prod }, { name: 'c', src: cons }]])
    for (let q = 2; q <= 16; q++) for (let c = 0; c <= 3; c++) {
      const A = OSL.run({ procs, mode: 'protected', quantum: q, switchCost: c, maxTicks: 4000 });
      const B = CK.run({ procs, paging: false, quantum: q, switchCost: c });
      const ka = A.trace.map(e => e.kind === 'exec' ? 'u' + e.pid : e.kind === 'switch' ? 's' : 'k' + e.pid).join();
      const kb = B.trace.map(e => e.k === 'u' ? 'u' + e.pid : e.c === 'switch' ? 's' : 'k' + e.pid).join();
      n++;
      if (A.ticks !== B.ticks || A.stats.user !== B.st.user || A.stats.kernel !== B.st.kernel || A.stats.switches !== B.st.switches ||
          A.stats.syscalls !== B.st.sys || A.mem[1] !== B.flat[1] || JSON.stringify(A.out.map(x => x.v)) !== JSON.stringify(B.out.map(x => x.v)) || ka !== kb) mism++;
    }
  console.log('[1] os_lab oracle: page kernel vs OSL.run on', n, 'settings (2 programs sets x quantum 2-16 x switch cost 0-3), tick-for-tick mismatches:', mism);
  expect('os_lab oracle', mism === 0);
}

// ---- 2. the programs and the price of an item (from the listings, analytically)
const R = run(), S = R.st;
const code = (n) => OSL.asm(CK.SRC[n]).code;
{
  const prodLoop = 7, consFixed = 5;   // producer: ld li sys ld addi st jnz; consumer: li sys jz mov ... jmp, plus 5 per unit
  console.log('[2] program sizes: shell', code('shell').length, 'producer', code('producer').length, 'consumer', code('consumer').length, 'instructions; consumer pages', Math.ceil(code('consumer').length / 16));
  const perItemP = prodLoop + 1, perItemC = (k) => consFixed + 5 * k + 1;
  let sumC = 0, sumP = 0; for (let k = 1; k <= 6; k++) { sumC += perItemC(k); sumP += perItemP; }
  console.log('    per item: producer', perItemP, 'ticks; consumer 6 + 5k:', [1, 2, 3, 4, 5, 6].map(perItemC).join(', '), '| six items: consumer', sumC, 'producer', sumP);
  let sq = 0; for (let k = 1; k <= 6; k++) sq += k * k;
  console.log('    sum of squares 1..6 =', sq, '| consumer printed', R.out.map(x => x.v).join(', '));
  expect('printed 91', sq === 91 && R.out.length === 1 && R.out[0].v === 91);
  expect('per-item totals', sumC === 141 && sumP === 48);
}

// ---- 3. the default run: totals and the ledger
{
  console.log('[3] default run: prompt after', R.prompt, 'ticks | user', S.user, 'kernel', S.kernel, 'idle', S.idle, '| sum', S.user + S.kernel + S.idle);
  console.log('    kernel =', S.sys, 'system calls +', S.timer, 'timer +', S.faults, 'faults +', S.irq, 'disk interrupts +', S.switches, 'x', DEF.switchCost, 'switch =', S.sys + S.timer + S.faults + S.irq + S.switches * DEF.switchCost);
  expect('kernel decomposition', S.kernel === S.sys + S.timer + S.faults + S.irq + S.switches * DEF.switchCost);
  expect('ticks add up', S.user + S.kernel + S.idle === R.prompt && R.trace.length === R.prompt);
  console.log('    kernel entries (calls + timer + faults + interrupts):', S.sys + S.timer + S.faults + S.irq);
  const G = {}; R.trace.forEach(x => { (G[x.g] = G[x.g] || { u: 0, k: 0, i: 0 })[x.k]++; });
  const order = ['make', 'load', 'run', 'cpu', 'save', 'end'];
  order.forEach(g => console.log('    group', g.padEnd(5), 'user', G[g].u, 'kernel', G[g].k, 'idle', G[g].i, 'total', G[g].u + G[g].k + G[g].i));
  expect('group table equals the widget counters', JSON.stringify(G) === JSON.stringify(Object.fromEntries(Object.keys(G).map(k => [k, S.g[k]]))));
  console.log('    shares: kernel', pct(S.kernel, R.prompt), '| timer + switches', pct(S.timer + S.switches, R.prompt), '(' + (S.timer + S.switches) + ' ticks) | compute-and-pipe user', pct(G.run.u, R.prompt));
  console.log('    frames in use at most', S.framesMax, 'of 16 | system calls by number', JSON.stringify(S.calls), '| sleeps', JSON.stringify(S.sleeps), '| leave', JSON.stringify(S.leave));
  // lesson 15's count: the shell's calls other than its exit, and each child's up to and including exec
  const execT = R.ev.filter(e => /^exec/.test(e.what)).map(e => e.t);
  let shellCalls = 0, childCalls = [0, 0, 0];
  R.trace.forEach(x => { if (x.c !== 'sys') return; if (x.pid === 0) shellCalls++; else if (x.t <= execT[x.pid - 1]) childCalls[x.pid]++; });
  console.log('    lesson 15 count: shell', shellCalls - 1, '(without its exit) + child 1', childCalls[1], '+ child 2', childCalls[2], '=', shellCalls - 1 + childCalls[1] + childCalls[2]);
  const after = R.trace.filter(x => x.k === 'u' && x.pid === 2 && x.t > execT[1]).length;
  console.log('    consumer instructions after its exec:', after, '| producer after exec:', R.trace.filter(x => x.k === 'u' && x.pid === 1 && x.t > execT[0]).length);
}

// ---- 4. the events the prose times (tick index of the kernel tick that did it)
{
  R.ev.forEach(e => console.log('    t', String(e.t).padStart(3), R.procs[e.pid].name.padEnd(8), e.what));
  const idle = []; let s = -1;
  R.trace.forEach((x, i) => { if (x.k === 'i' && s < 0) s = i; if (x.k !== 'i' && s >= 0) { idle.push([s, i - 1]); s = -1; } });
  console.log('[4] idle stretches (first..last tick):', idle.map(x => x.join('..')).join(', '));
  const fs1 = R.ev.find(e => /^fsync: 5/.test(e.what)).t, fs2 = R.ev.find(e => /^fsync returns/.test(e.what)).t;
  console.log('    fsync called (trap tick)', fs1, 'returns (interrupt tick)', fs2, '=', fs2 - fs1, 'ticks later | disk still busy after the prompt for', R.diskTicksLeft, 'ticks,', R.diskLeft, 'writes');
  console.log('    producer exit at', R.procs[1].exitT, 'reaped at', R.procs[1].reapT, '| consumer exit', R.procs[2].exitT, 'reaped', R.procs[2].reapT, '| zombie ticks', R.procs[1].reapT - R.procs[1].exitT, R.procs[2].reapT - R.procs[2].exitT);
  console.log('    address 240: producer frame', R.procs[1].stackFrame, '(PA', R.procs[1].stackFrame * 16 + ')', '| consumer frame', R.procs[2].stackFrame, '(PA', R.procs[2].stackFrame * 16 + ')');
  console.log('    faults:', S.faults, '=', S.cowCopies, 'copy-on-write copies +', S.fileFaults, 'code-page faults (', S.cacheHit, 'cache hits,', S.cacheMiss, 'misses ) +', S.zero, 'zero-fill | disk reads', S.diskReads, 'writes', S.diskWrites, '| demand faults', S.fileFaults + S.zero);
  // independent recount of demand faults from the programs themselves: a demand fault is the first touch of a page
  // that the image does not already have. Children: the shell's page 1 (the child branch; pages 0 and 15 are inherited).
  // producer (11 instructions): code page 0 and stack page 15. consumer (22 instructions): code pages 0, 1 and stack 15.
  const demand = 2 * 1 + 2 + 3;
  console.log('    independent: demand faults = children {page 1} x 2 + producer {0, 15} + consumer {0, 1, 15} =', demand);
  expect('demand faults', demand === S.fileFaults + S.zero);
  const loadG = S.g.load; console.log('    load group: kernel', loadG.k, '=', S.fileFaults + S.zero, 'faults +', S.diskReads, 'interrupts; idle', loadG.i);
}

// ---- 5. copy-on-write, rebuilt from OSL.AddressSpace alone
{
  const pool = new OSL.FramePool(16), sh = new OSL.AddressSpace(pool, 'shell');
  sh.map(0, { write: false }); sh.map(1, { write: false }); sh.map(15, { write: true });
  sh.access(0, false); sh.access(15, true);
  const c1 = sh.fork('c1'), c2 = sh.fork('c2');
  const k1 = c1.access(15, true), k2 = c2.access(15, true);
  const copies = [k1, k2].filter(k => k.kind === 'cow').length;
  console.log('[5] independent COW: two forks of a shell with code page 0 and stack page 15 resident; each child writes its stack:', copies, 'copy-on-write faults, frames', k1.frame, 'and', k2.frame, '| page cache would add its frames ahead of these');
  expect('2 COW copies', copies === 2 && S.cowCopies === 2);
}

// ---- 6. the page cache against OSL.pageCache, cold and warm
for (const warm of [false, true]) {
  const X = run({ warm }), ops = X.preload.map(b => ({ op: 'read', blk: b })).concat(X.cacheOps.filter(o => o.op === 'read'));
  const C = OSL.pageCache(ops, { frames: 16, mode: 'back' });
  console.log('[6] ' + (warm ? 'warm' : 'cold') + ': page kernel hits', X.st.cacheHit, 'misses', X.st.cacheMiss, '| OSL.pageCache over the same reads: disk reads', C.diskReads - X.preload.length, 'hits', C.hits, '| prompt', X.prompt, 'idle', X.st.idle);
  expect('page cache ' + warm, C.diskReads - X.preload.length === X.st.cacheMiss && C.hits === X.st.cacheHit);
}

// ---- 7. the journal: lesson 14's ordered plan, and crash safety at every point
{
  const img = OSL.fs.mkfs(8, 8), W = OSL.fs.planAppend(img, 1, 'ordered');
  const blockWrites = W.filter(w => w.kind !== 'free');
  console.log('[7] ordered append:', W.map(w => w.kind === 'journal' ? 'j:' + w.val.kind : w.kind).join(' '), '| block writes', blockWrites.length, '| the 5th is', W[4].kind);
  const res = [];
  for (let k = 0; k <= W.length; k++) { const r = OSL.fs.recover(OSL.fs.crash(img, W, k)), c = OSL.fs.check(r, 1, 2); res.push((c.consistent ? 'ok' : 'BAD') + (c.updated ? '+new' : '+old')); }
  console.log('    crash after k = 0..' + W.length + ' writes, then recover:', res.join(' '));
  expect('journal consistent', res.every(x => x.startsWith('ok')) && res.slice(5).every(x => x.endsWith('new')) && res.slice(0, 5).every(x => x.endsWith('old')));
  const N = run({ fsync: false });
  console.log('    without fsync: prompt', N.prompt, '(' + (R.prompt - N.prompt) + ' sooner), disk writes', N.st.diskWrites, '| warm and no fsync: prompt', run({ fsync: false, warm: true }).prompt, 'idle', run({ fsync: false, warm: true }).st.idle);
}

// ---- 8. the TLB: the page's figures against an independent tagged LRU TLB with real invalidation
{
  function tagged(log, entries, asid) {
    const slots = []; let refs = 0, miss = 0, tick = 0;
    log.forEach(x => {
      if (x.vpn === undefined) {
        if (!asid) slots.length = 0;
        else if (x.flush !== undefined) for (let i = slots.length - 1; i >= 0; i--) if (slots[i].pid === x.flush) slots.splice(i, 1);
        return;
      }
      refs++; tick++;
      const k = slots.findIndex(s => s.pid === x.pid && s.vpn === x.vpn);
      if (k >= 0) { slots[k].last = tick; return; }
      miss++;
      if (slots.length >= entries) { let v = 0; slots.forEach((s, i) => { if (s.last < slots[v].last) v = i; }); slots.splice(v, 1); }
      slots.push({ pid: x.pid, vpn: x.vpn, last: tick });
    });
    return { refs, miss };
  }
  for (const E of [2, 4, 8]) {
    const f = CK.tlb(R, E, false), a = CK.tlb(R, E, true), f2 = tagged(R.tlbLog, E, false), a2 = tagged(R.tlbLog, E, true);
    console.log('[8] TLB', E, 'entries: flush on switch', f.misses, 'of', f.refs, '(independent', f2.miss + ') | ASID', a.misses, '(independent', a2.miss + ')');
    // flush case once more through os_lab's own LRU TLB, run fresh on each stretch between flushes
    let segs = [[]], os = 0; R.tlbLog.forEach(x => { if (x.vpn === undefined) segs.push([]); else segs[segs.length - 1].push(x.pid * 16 + x.vpn); });
    segs.forEach(sg => { if (sg.length) os += OSL.tlb(sg, { entries: E, policy: 'lru' }).misses; });
    console.log('    flush case through OSL.tlb per stretch:', os);
    expect('TLB flush ' + E, f.misses === f2.miss && f.misses === os); expect('TLB asid ' + E, a.misses === a2.miss);
  }
  const f = CK.tlb(R, 4, false), a = CK.tlb(R, 4, true), walk = 2, nested = 2 * 2 + 2 + 2;
  console.log('    refs per access (2-level walk = 2): flush', (1 + walk * f.misses / f.refs).toFixed(2), '| ASID', (1 + walk * a.misses / a.refs).toFixed(2),
    '| nested walk n*m+n+m for 2+2 =', nested, '-> ASID', (1 + nested * a.misses / a.refs).toFixed(2), 'flush', (1 + nested * f.misses / f.refs).toFixed(2), '| x86-64 4+4:', 4 * 4 + 4 + 4);
  console.log('    whole-address-space flushes for fork and exec:', R.tlbLog.filter(x => x.flush !== undefined).length);
}

// ---- 9. the sliders and options quoted in sections 3-6
{
  console.log('[9] pipe slots 1..4:', [1, 2, 3, 4].map(s => { const X = run({ slots: s }); return s + ': producer sleeps ' + (X.st.sleeps.full || 0) + ', empty ' + (X.st.sleeps.empty || 0) + ', switches ' + X.st.switches + ', prompt ' + X.prompt; }).join(' | '));
  console.log('    quantum:', [2, 3, 5, 8, 12, 16].map(q => { const X = run({ quantum: q }); return q + ': kernel ' + X.st.kernel + ', timer ' + X.st.timer + ', prompt ' + X.prompt; }).join(' | '));
  console.log('    disk ticks:', [5, 10, 20, 40].map(d => { const X = run({ disk: d }); return d + ': prompt ' + X.prompt + ', idle ' + X.st.idle; }).join(' | '));
  const B = run({ keepWriteEnd: true });
  console.log('    shell forgets close(4): prompt', B.prompt, '| stops after', B.ticks, 'ticks |', B.procs.map(p => p.name + ' ' + p.state + (p.wait && p.state === 'blocked' ? ' in ' + p.wait : '')).join(', '), '| last event', JSON.stringify(B.ev[B.ev.length - 1]));
}

// ---- 10. analytic figures the prose quotes from earlier lessons (recomputed here)
{
  console.log('[10] cold path lookup for /home/user/sums.txt by lesson 12\'s convention: 2 x 3 directories + 1 inode =', 2 * 3 + 1);
  console.log('     lesson 13 price of a random disk read: 6 ms / 100 ns =', 6e-3 / 100e-9, 'memory accesses; 8 waited-for transfers ->', 8 * 6e-3 / 100e-9, '| transfers waited for in the run:', S.diskReads + 5);
  console.log('     lesson 2: HZ 250 x 6 us =', (100 * 250 * 6e-6).toFixed(2) + '%');
  // lesson 11's model at 1e5 events/s (illustrative w = 2 us, i = 5 us, poll 0.5 us every 50 us, budget 64)
  const l = 0.1, w = 2, i = 5, EN = 1 + l * (i + w) / (1 - l * w);
  console.log('     lesson 11 at 100,000/s: interrupts', (100 * l * (i + w)).toFixed(0) + '%', 'polling', (100 * (0.5 / 50 + l * w)).toFixed(0) + '%', 'hybrid', (100 * l * (w + i / Math.min(64, EN))).toFixed(1) + '%');
  const blocks = (1 << 30) / 4096, leaves = Math.ceil((blocks - 12 - 1024) / 1024);
  console.log('     lesson 12: 1 GiB at 4 KiB =', blocks, 'blocks; double-indirect leaves', leaves, '; indirect blocks 1 + 1 +', leaves, '=', 2 + leaves);
  const wl = (() => { const r = OSL.rng(5), o = []; for (let k = 0; k < 400; k++) { const hot = r() < 0.8, blk = hot ? OSL.randint(r, 4) : 4 + OSL.randint(r, 28); o.push({ op: r() < 0.3 ? 'write' : 'read', blk }); } return o; })();
  const wb = OSL.pageCache(wl, { frames: 8, mode: 'back' }), wt = OSL.pageCache(wl, { frames: 8, mode: 'through' });
  const end = wb.dirtyAt[wb.dirtyAt.length - 1];
  console.log('     lesson 13: write-through', wt.diskWrites, 'writes; write-back', wb.diskWrites, '+', end, 'still dirty =', wb.diskWrites + end, '->', (100 * (1 - (wb.diskWrites + end) / wt.diskWrites)).toFixed(0) + '% fewer');
  console.log('     lesson 15: 64 GiB / 4 KiB x 8 B =', 64 * 2 ** 30 / 4096 * 8 / 2 ** 20, 'MiB of last-level tables');
  const jobs = []; for (let k = 0; k < 7; k++) jobs.push({ arrive: k * 3, bursts: [20 + 7 * k, 10, 30 - 2 * k, 10, 25] });
  const sch = (kind) => OSL.schedule(jobs, { policy: 'rr', quantum: 5, cpus: 8, migrateCost: 5, switchCost: 1, percore: true, steal: kind === 'steal' });
  const st = sch('steal'), last = {}; let mig = 0;
  st.segs.filter(s => s.id >= 0).sort((a, b) => a.t0 - b.t0).forEach(s => { if (last[s.id] !== undefined && last[s.id] !== s.cpu) mig++; last[s.id] = s.cpu; });
  console.log('     lesson 16: 8 cores, migration 5: per-core', sch('percore').makespan, 'stealing', st.makespan, 'after', mig, 'migrations');
}

// ---- 11. timing of a widget update
{
  let t0 = process.hrtime.bigint();
  for (let k = 0; k < 100; k++) { const X = run({ slots: 1 + k % 4, quantum: 2 + k % 15, disk: 5 + 5 * (k % 8), warm: k % 2 === 0, fsync: k % 3 > 0 }); CK.tlb(X, 4, false); CK.tlb(X, 4, true); }
  console.log('[11] 100 runs with both TLB counts:', (Number(process.hrtime.bigint() - t0) / 1e6).toFixed(1), 'ms');
}

// ---- 12. dom_probe: what the widget prints at the settings the prose quotes
{
  const { loadPage } = require('../../chain/dom_probe.js');
  const page = loadPage(PAGE);
  if (page.problems.length) console.log('page problems:', page.problems);
  const ids = ['prompt', 'split', 'sys', 'flt', 'disk', 'sw', 'tlb', 'out', 'grp'];
  const show = (lbl) => console.log('  widget', lbl.padEnd(18), ids.map(id => id + '=' + page.text('w18-' + id)).join(' | '));
  show('default');
  expect('widget default prompt', page.text('w18-prompt').startsWith(R.prompt + ' ticks') && R.prompt === R.ticks && R.prompt === 469);
  expect('widget default split', page.text('w18-split') === S.user + ' / ' + S.kernel + ' / ' + S.idle);
  for (const s of [1, 4]) { page.set('w18-s', s); show('slots ' + s); } page.set('w18-s', 2);
  for (const q of [2, 16]) { page.set('w18-q', q); show('quantum ' + q); } page.set('w18-q', 5);
  page.set('w18-c', 'warm'); show('cached'); page.set('w18-c', 'cold');
  page.set('w18-f', 'none'); show('skips fsync'); page.set('w18-f', 'fsync');
  page.set('w18-b', 'bug'); show('forgets close(4)'); page.set('w18-b', 'ok');
  ['make', 'load', 'run', 'cpu', 'save', 'end'].forEach(g => { page.set('w18-g', g); console.log('  widget light up', g.padEnd(5), page.text('w18-grp')); });
  page.set('w18-g', 'all');
  page.set('w18-t', 150); console.log('  widget replay 150:', page.text('w18-t-v'), '|', page.text('w18-at'));
}
console.log(bad ? 'CHECK FAILED: ' + bad + ' mismatches' : 'all cross-checks agree');
