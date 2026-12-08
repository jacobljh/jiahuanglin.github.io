// proto/18.js — lesson 18: compose the toy's parts into one ledger for "producer | consumer" on M-16.
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
// 1. fork + exec: the shell (6 resident pages) forks twice; each child writes 1 page (its stack) before exec
const pool = new OSL.FramePool(8), shell = new OSL.AddressSpace(pool, 'shell');
for (let v = 0; v < 16; v++) shell.map(v, { write: v >= 4 });
for (let v of [0, 1, 4, 5, 14, 15]) shell.access(v, v >= 4);
const c1 = shell.fork('c1'), c2 = shell.fork('c2');
c1.access(15, true); c2.access(15, true);
console.log('after two forks + one stack write each: COW copies', c1.counts.cow + c2.counts.cow, 'free frames', pool.free());
// 2. exec: children drop their address spaces (frames return when refcount reaches 0) and demand-page the new program
// (toy simplification: new pool for the two programs: 2 code pages + 1 data + 1 stack each, touched on first use)
const pool2 = new OSL.FramePool(8), p = new OSL.AddressSpace(pool2, 'prod'), q = new OSL.AddressSpace(pool2, 'cons');
[0, 1, 2, 15].forEach(v => { p.map(v, { write: v >= 2 }); q.map(v, { write: v >= 2 }); });
const refsP = [0, 1, 2, 15, 0, 1, 2, 0, 1, 2], refsQ = [0, 2, 15, 0, 1, 2, 0, 2];
refsP.forEach(v => p.access(v, v >= 2)); refsQ.forEach(v => q.access(v, v >= 2));
console.log('demand faults: producer', p.counts.demand, 'consumer', q.counts.demand);
// 3. the two programs as a pipeline through a 2-slot buffer with futex waits, under a timer
const prod = 'li r3, 6\ntop: ld r0, [0]\naddi r0, -2\njz r0, full\nld r0, [0]\naddi r0, 1\nst r0, [0]\nli r2, 0\nsys 7\naddi r3, -1\njnz r3, top\nsys 1\nfull: li r1, 2\nli r2, 0\nsys 6\njmp top';
const cons = 'li r3, 6\ntop: ld r0, [0]\njz r0, empty\nli r0, -1\nfaa r0, [0]\nli r2, 0\nsys 7\nld r0, [1]\naddi r0, 1\nst r0, [1]\naddi r3, -1\njnz r3, top\nsys 1\nempty: li r1, 0\nli r2, 0\nsys 6\njmp top';
const R = OSL.run({ procs: [{ name: 'prod', src: prod }, { name: 'cons', src: cons }], mode: 'protected', quantum: 5, switchCost: 1, maxTicks: 2000 });
console.log('pipeline: consumed', R.mem[1], '| ticks', R.ticks, '| user', R.stats.user, '| kernel', R.stats.kernel, '| syscalls', R.stats.syscalls, '| switches', R.stats.switches, '| states', R.procs.map(x => x.state).join(','));
// 4. reading the program file through the page cache: 4 blocks, run twice
const ops = [0, 1, 2, 3, 0, 1, 2, 3].map(b => ({ op: 'read', blk: b }));
const C = OSL.pageCache(ops, { frames: 8, mode: 'back' });
console.log('program file read twice: disk reads', C.diskReads, 'cache hits', C.hits);
// 5. TLB over the producer's page trace
console.log('TLB (2 entries) on producer refs:', JSON.stringify(OSL.tlb(refsP, { entries: 2, policy: 'lru' })));
