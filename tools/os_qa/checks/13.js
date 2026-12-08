// checks/13.js — every number lesson 13 quotes. Run: node tools/os_qa/checks/13.js
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
// the widget's workload, exactly: seed 5, 400 operations on 32 blocks, 80% to the 4 hot blocks 0-3, 30% writes
function workload(seed, n, blocks, pWrite) {
  const r = OSL.rng(seed), ops = [];
  for (let i = 0; i < n; i++) {
    const hot = r() < 0.8, blk = hot ? OSL.randint(r, 4) : 4 + OSL.randint(r, blocks - 4);
    ops.push({ op: r() < pWrite ? 'write' : 'read', blk });
  }
  return ops;
}
const ops = workload(5, 400, 32, 0.3);
const nW = ops.filter(o => o.op === 'write').length, nR = ops.length - nW;
const hotShare = ops.filter(o => o.blk < 4).length / ops.length;
console.log('workload: ops', ops.length, 'reads', nR, 'writes', nW, '| share to hot blocks 0-3', (100 * hotShare).toFixed(1) + '%', '| distinct blocks', new Set(ops.map(o => o.blk)).size);
// the three flush policies, as the widget builds them
function withFsync(o, every) { const x = o.slice(); for (let i = every - 1; i < x.length; i += every) x.splice(i, 0, { op: 'fsync' }); return x; }
function run(frames, mode, flush) {
  if (flush === 'fsync') return OSL.pageCache(withFsync(ops, 100), { frames, mode });
  return OSL.pageCache(ops, { frames, mode, flushEvery: flush === 'flusher' ? 50 : 0 });
}
const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
console.log('hit rate by frames (of 400 ops):');
console.log('  ' + Array.from({ length: 16 }, (_, k) => (k + 1) + ':' + (100 * run(k + 1, 'back', 'none').hits / 400).toFixed(1) + '%').join(' '));
console.log('disk reads by frames:', Array.from({ length: 16 }, (_, k) => run(k + 1, 'back', 'none').diskReads).join(' '));
for (const frames of [1, 2, 4, 8, 16]) for (const mode of ['through', 'back']) for (const flush of ['none', 'flusher', 'fsync']) {
  if (mode === 'through' && flush !== 'none') continue;
  const R = run(frames, mode, flush);
  console.log('frames', String(frames).padEnd(2), mode.padEnd(7), flush.padEnd(7), '| hit', (100 * R.hits / 400).toFixed(1) + '%', '| disk reads', R.diskReads, '| disk writes', R.diskWrites, '| max dirty', R.dirtyMax, '| mean dirty', mean(R.dirtyAt).toFixed(2));
}
const b8 = run(8, 'back', 'none');
console.log('8 frames write-back: writes saved vs write-through', nW - b8.diskWrites, '=', (100 * (1 - b8.diskWrites / nW)).toFixed(0) + '%');
{ const endD = b8.dirtyAt[b8.dirtyAt.length - 1]; console.log('8 frames write-back (reviewer): still dirty at the end of the run', endD, '-> writes once flushed', b8.diskWrites + endD, '=', (100 * (1 - (b8.diskWrites + endD) / nW)).toFixed(0) + '% fewer than write-through'); }
console.log('8 frames: disk reads', b8.diskReads, 'of', nR, 'reads ->', (100 * (1 - b8.diskReads / nR)).toFixed(0) + '% of reads served from memory');
// costs: textbook memory 100 ns (OSTEP ch. 22) vs a 6 ms random disk read (OSTEP ch. 37)
console.log('disk read / memory access = 6 ms / 100 ns =', 6e-3 / 100e-9);
const avgRead = f => { const R = run(f, 'back', 'none'); return R.diskReads / nR * 6; };
[1, 4, 8, 16].forEach(f => console.log('average read cost at', f, 'frames ~', avgRead(f).toFixed(2), 'ms (disk reads / reads x 6 ms; memory time negligible)'));
// Linux defaults (mm/page-writeback.c): eligible after 30 s, flusher every 5 s
console.log('Linux defaults: dirty data eligible after', 3000 / 100, 's; flusher wakes every', 500 / 100, 's -> written roughly', 30, 'to', 30 + 5, 's after dirtying unless forced sooner');
// timing: the widget computes 16 frames x 2 modes x 3 flush policies once
let t0 = process.hrtime.bigint();
for (let f = 1; f <= 16; f++) for (const m of ['through', 'back']) for (const fl of ['none', 'flusher', 'fsync']) run(f, m, fl);
console.log('all 96 widget runs:', (Number(process.hrtime.bigint() - t0) / 1e6).toFixed(1), 'ms');
module.exports = { workload, run };
