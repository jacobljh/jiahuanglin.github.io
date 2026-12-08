// test_os_lab.js — unit test for the shared toy. Run: node tools/os_qa/test_os_lab.js
'use strict';
const OSL = require('../../all_lessons/operating_systems/os_lab.js');
let fails = 0;
function ok(cond, msg) { if (!cond) { fails++; console.log('FAIL ' + msg); } else console.log('ok   ' + msg); }

// rng: hashed seed, consecutive seeds give different first draws, deterministic
const a = OSL.rng(1)(), b = OSL.rng(2)(), a2 = OSL.rng(1)();
ok(a === a2, 'rng deterministic');
ok(Math.abs(a - b) > 0.05, 'consecutive seeds decorrelated (' + a.toFixed(3) + ' vs ' + b.toFixed(3) + ')');

// CPU: a counting loop
const cnt = OSL.run({ procs: [{ src: 'li r0, 0\nli r1, 5\nloop: addi r0, 1\naddi r1, -1\njnz r1, loop\nst r0, [10]\nhalt' }], mode: 'bare' });
ok(cnt.mem[10] === 5, 'counting loop stores 5');

// bare metal: a stray store lands in the other program's memory
const A = 'li r0, 7\nst r0, [3]\nsys 0\nld r1, [3]\nst r1, [4]\nhalt';
const B = 'li r0, 99\nst r0, [3]\nsys 0\nhalt';
const bare = OSL.run({ procs: [{ src: A, base: 0, bound: 64 }, { src: B, base: 64, bound: 64 }], mode: 'bare', owners: true });
ok(bare.mem[4] === 99, 'bare: B overwrote A (A reads back ' + bare.mem[4] + ')');
// protected: same addresses are relative to base, so B writes its own byte
const prot = OSL.run({ procs: [{ src: A, base: 0, bound: 64 }, { src: B, base: 64, bound: 64 }], mode: 'protected', quantum: 50 });
ok(prot.mem[4] === 7 && prot.mem[67] === 99, 'protected: A keeps 7, B wrote its own byte 67');
// protected: out-of-bounds store and privileged op are killed
const bad = OSL.run({ procs: [{ src: 'li r0, 1\nst r0, [70]\nhalt', bound: 64 }, { src: 'cli\nhalt', base: 64, bound: 64 }], mode: 'protected', quantum: 10 });
ok(bad.procs[0].killed && bad.procs[1].killed, 'protected: OOB store and cli both killed');
// timer: an infinite loop cannot starve the other
const hog = OSL.run({ procs: [{ src: 'loop: jmp loop' }, { src: 'li r0, 1\nst r0, [100]\nhalt' }], mode: 'protected', quantum: 8, maxTicks: 200 });
ok(hog.procs[1].state === 'done', 'timer: second program finishes beside an infinite loop');
const hogBare = OSL.run({ procs: [{ src: 'loop: jmp loop' }, { src: 'li r0, 1\nst r0, [100]\nhalt' }], mode: 'bare', maxTicks: 200 });
ok(hogBare.procs[1].executed === 0, 'bare: infinite loop starves the second program');

// race: two threads add 1, 50 times each, with random preemption
const inc = 'li r1, 50\nloop: ld r0, [0]\naddi r0, 1\nst r0, [0]\naddi r1, -1\njnz r1, loop\nhalt';
const race = OSL.run({ procs: [{ src: inc }, { src: inc }], mode: 'protected', preempt: { seed: 4, maxRun: 7 }, maxTicks: 5000 });
ok(race.mem[0] < 100, 'race: lost updates (count ' + race.mem[0] + ' of 100)');
const incA = 'li r1, 50\nloop: li r0, 1\nfaa r0, [0]\naddi r1, -1\njnz r1, loop\nhalt';
const atom = OSL.run({ procs: [{ src: incA }, { src: incA }], mode: 'protected', preempt: { seed: 4, maxRun: 7 }, maxTicks: 5000 });
ok(atom.mem[0] === 100, 'atomic fetch-and-add: 100');

// sleep / wake and deadlock detection
const dl = OSL.run({ procs: [{ src: 'li r3, 1\nsys 2\nhalt' }, { src: 'li r3, 2\nsys 2\nhalt' }], mode: 'protected', quantum: 5 });
ok(dl.stats.deadlock, 'two sleepers nobody wakes: deadlock detected');
const wk = OSL.run({ procs: [{ src: 'li r3, 1\nsys 2\nli r0, 5\nst r0, [1]\nhalt' }, { src: 'li r3, 1\nsys 3\nhalt' }], mode: 'protected', quantum: 5 });
ok(wk.mem[1] === 5 && !wk.stats.deadlock, 'sleep then wake completes');

// address space: demand paging and COW fork
const pool = new OSL.FramePool(8), as = new OSL.AddressSpace(pool, 'parent');
[0, 1, 2, 3].forEach(v => as.map(v, { write: v >= 2 }));
ok(as.access(0, false).kind === 'demand' && as.access(0, false).kind === 'hit', 'demand then hit');
ok(as.access(9, false).kind === 'segv', 'unmapped page: segv');
ok(as.access(1, true).kind === 'prot', 'write to read-only: prot');
as.access(2, true);
const child = as.fork('child');
ok(child.access(2, true).kind === 'cow' && pool.ref.filter(x => x > 0).length === 4, 'COW copies one frame on first write');

// radix: x86-64 flat vs 4-level for a tiny process
const rx = OSL.radix([9, 9, 9, 9], 12, 8, [[0x400, 4], [0x7ffffffff, 1]]);
ok(rx.flatBytes === Math.pow(2, 36) * 8 && rx.tables.join(',') === '1,2,2,2', 'radix: 4-level tables ' + rx.tables + ', ' + rx.bytes + ' B vs flat ' + rx.flatBytes);

// TLB
const tl = OSL.tlb([1, 2, 1, 2, 3, 1], { entries: 2, policy: 'lru' });
ok(tl.hits === 2, 'TLB LRU 2 entries hits ' + tl.hits);

// replacement: Belady's anomaly
const bel = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
const f3 = OSL.replace(bel, 3, 'fifo').faults, f4 = OSL.replace(bel, 4, 'fifo').faults;
ok(f3 === 9 && f4 === 10, 'Belady: FIFO 3 frames ' + f3 + ', 4 frames ' + f4);
ok(OSL.replace(bel, 3, 'opt').faults <= OSL.replace(bel, 3, 'lru').faults, 'OPT <= LRU');

// scheduling: classic SJF vs FIFO
const jobs = [{ arrive: 0, bursts: [100] }, { arrive: 0, bursts: [10] }, { arrive: 0, bursts: [10] }];
const fifo = OSL.schedule(jobs, { policy: 'fifo' }), sjf = OSL.schedule(jobs, { policy: 'sjf' });
ok(fifo.avgTurnaround === 110 && sjf.avgTurnaround === 50, 'FIFO 110 vs SJF 50 (OSTEP convoy example)');
const rr = OSL.schedule([{ bursts: [5] }, { bursts: [5] }, { bursts: [5] }], { policy: 'rr', quantum: 1 });
ok(rr.avgResponse === 1, 'RR q=1 response ' + rr.avgResponse);
const st = OSL.schedule([{ bursts: [400], tickets: 100 }, { bursts: [400], tickets: 50 }, { bursts: [400], tickets: 250 }], { policy: 'stride', quantum: 1, horizon: 200 });
ok(st.jobs.map(j => j.cpuTime).join(',') === '50,25,125', 'stride shares at t=200: ' + st.jobs.map(j => j.cpuTime));

// page cache and fs
const pc = OSL.pageCache([{ op: 'read', blk: 1 }, { op: 'read', blk: 1 }, { op: 'write', blk: 2 }, { op: 'fsync' }], { frames: 4, mode: 'back' });
ok(pc.hits === 1 && pc.diskReads === 1 && pc.diskWrites === 1, 'page cache: one hit, one read, one write at fsync');
const img = OSL.fs.mkfs(8, 8);
const plainW = OSL.fs.planAppend(img, 1, 'none');
const half = OSL.fs.check(OSL.fs.crash(img, plainW, 2), 1, 2);
ok(!half.consistent, 'no journal, crash after bitmap+inode: inconsistent (' + half.problems.join('; ') + ')');
const jW = OSL.fs.planAppend(img, 1, 'ordered');
let allOk = true;
for (let k = 0; k <= jW.length; k++) { const c = OSL.fs.check(OSL.fs.recover(OSL.fs.crash(img, jW, k)), 1, 2); if (!c.consistent) allOk = false; }
ok(allOk, 'ordered journaling: consistent after a crash at every point');

// multiprog thrashing shape
const u = [1, 2, 3, 4, 5, 6, 7, 8].map(n => OSL.multiprog({ n, frames: 8, wss: 2, pLocal: 0.99, faultCost: 40, phaseLen: 400, ioEvery: 20, ioCost: 40, seed: 1, horizon: 8000 }).util);
ok(u[3] > u[0] && u[3] > u[7] && u[7] < u[0], 'thrashing shape: ' + u.map(x => x.toFixed(2)).join(' '));

// futex: the atomic check-and-sleep never loses a wakeup; an unconditional sleep can
const fx = 'li r3, 20\nloop: li r0, 1\nxchg r0, [1]\njz r0, got\nli r1, 1\nli r2, 1\nsys 6\njmp loop\ngot: ld r0, [0]\naddi r0, 1\nst r0, [0]\nli r0, 0\nst r0, [1]\nli r2, 1\nsys 7\naddi r3, -1\njnz r3, loop\nsys 1';
const F = OSL.run({ procs: [{ src: fx }, { src: fx }, { src: fx }], mode: 'protected', preempt: { seed: 7, maxRun: 20 }, maxTicks: 20000 });
ok(F.mem[0] === 60 && !F.stats.deadlock, 'futex lock: 60 of 60, no lost wakeup');
console.log(fails ? fails + ' FAILED' : 'all passed');
process.exit(fails ? 1 : 0);
