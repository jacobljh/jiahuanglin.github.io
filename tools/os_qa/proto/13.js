// proto/13.js — lesson 13: a block cache over a seeded file workload; write-through vs write-back; data at risk.
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
function workload(seed, n, blocks, pWrite) {
  const r = OSL.rng(seed), ops = [];
  for (let i = 0; i < n; i++) {
    const hot = r() < 0.8, blk = hot ? OSL.randint(r, 4) : 4 + OSL.randint(r, blocks - 4); // 80% of accesses to 4 hot blocks
    ops.push({ op: r() < pWrite ? 'write' : 'read', blk });
  }
  return ops;
}
const ops = workload(5, 400, 32, 0.3);
for (const frames of [1, 2, 4, 8, 16]) for (const mode of ['through', 'back']) for (const every of [0, 50]) {
  if (mode === 'through' && every) continue;
  const R = OSL.pageCache(ops, { frames, mode, flushEvery: every });
  console.log('frames', String(frames).padEnd(2), mode.padEnd(7), every ? 'flush/50' : '        ', '| hit', (100 * R.hits / ops.length).toFixed(1) + '%', '| disk reads', R.diskReads, '| disk writes', R.diskWrites, '| most dirty blocks at once', R.dirtyMax);
}
const withSync = ops.slice(); for (let i = 99; i < withSync.length; i += 100) withSync.splice(i, 0, { op: 'fsync' });
const S = OSL.pageCache(withSync, { frames: 8, mode: 'back' });
console.log('write-back, 8 frames, fsync every 100 ops: disk writes', S.diskWrites, 'max dirty', S.dirtyMax);
console.log('Linux defaults (mm/page-writeback.c): dirty data eligible after 3000 cs = 30 s; flusher wakes every 500 cs = 5 s');
