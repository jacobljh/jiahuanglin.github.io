// checks/12.js — every number lesson 12 quotes. Run: node tools/os_qa/checks/12.js
// The classic Unix/ext2 block map: 12 direct pointers, then single, double and triple indirect; 4-byte pointers.

// the exact functions the widget uses
function geometry(bs) {
  const p = bs / 4;
  return { p, direct: 12, single: p, double: p * p, triple: p * p * p, total: 12 + p + p * p + p * p * p };
}
function layout(fileBytes, bs) {
  const p = bs / 4, n = Math.max(1, Math.ceil(fileBytes / bs));
  let left = n, meta = 0;
  const used = { direct: Math.min(12, left), single: 0, double: 0, triple: 0 }, metaBy = { single: 0, double: 0, triple: 0 };
  left -= used.direct;
  if (left > 0) { used.single = Math.min(p, left); left -= used.single; metaBy.single = 1; }
  if (left > 0) { used.double = Math.min(p * p, left); left -= used.double; metaBy.double = 1 + Math.ceil(used.double / p); }
  if (left > 0) { used.triple = left; const leaves = Math.ceil(left / p); metaBy.triple = 1 + Math.ceil(leaves / p) + leaves; left = 0; }
  meta = metaBy.single + metaBy.double + metaBy.triple;
  const last = n - 1;                                    // index of the file's last block
  const levels = last < 12 ? 0 : last < 12 + p ? 1 : last < 12 + p + p * p ? 2 : 3;
  return { n, used, metaBy, meta, levels, readsLast: levels + 1, slack: n * bs - fileBytes, overhead: meta / n };
}
function pathReads(path) {                               // OSTEP's count: per directory its inode + one data block; then the file's inode
  const parts = path.split('/').filter(Boolean), dirs = parts.length;   // '/', then every component but the last is a directory
  return { dirs, reads: 2 * dirs + 1 };
}

const KiB = 1024, MiB = 1024 * KiB, GiB = 1024 * MiB, TiB = 1024 * GiB;
for (const bs of [1024, 4096]) {
  const g = geometry(bs);
  console.log('block', bs, 'B: pointers per block', g.p, '| direct', g.direct, 'single', g.single, 'double', g.double, 'triple', g.triple,
    '| total blocks', g.total.toLocaleString('en-US'), '| max bytes', (g.total * bs / GiB).toFixed(2), 'GiB =', (g.total * bs / TiB).toFixed(3), 'TiB');
  console.log('   ranges: direct 0-11, single 12-' + (11 + g.p) + ', double ' + (12 + g.p) + '-' + (11 + g.p + g.p * g.p) + ', triple from ' + (12 + g.p + g.p * g.p));
  console.log('   bytes reachable: direct', 12 * bs / KiB, 'KiB; through single', ((12 + g.p) * bs / KiB).toLocaleString('en-US'), 'KiB; through double', ((12 + g.p + g.p * g.p) * bs / GiB).toFixed(2), 'GiB');
}
const SIZES = [1 * KiB, 2 * KiB, 4 * KiB, 8 * KiB, 16 * KiB, 32 * KiB, 48 * KiB, 52 * KiB, 64 * KiB, 128 * KiB, 256 * KiB, 512 * KiB, 1 * MiB, 4 * MiB, 16 * MiB, 64 * MiB, 256 * MiB, 1 * GiB, 4 * GiB, 10 * GiB];
for (const bs of [4096, 1024]) {
  console.log('--- block size', bs);
  for (const sz of SIZES) {
    const L = layout(sz, bs);
    console.log(String(sz).padStart(12), 'B | data', String(L.n).padStart(9), '| meta', String(L.meta).padStart(6), JSON.stringify(L.metaBy),
      '| reads for last block', L.readsLast, '| overhead', (100 * L.overhead).toFixed(3) + '%', '| slack', L.slack);
  }
}
// average slack: half a block per file
console.log('expected slack per file: half a block =', 4096 / 2, 'B at 4 KiB,', 1024 / 2, 'B at 1 KiB');
// 1-byte file
console.log('a 1-byte file uses one whole block: 4096 B at 4 KiB (', ((1 - 1 / 4096) * 100).toFixed(2), '% wasted )');
// path lookup
for (const path of ['/os.txt', '/home/user/notes/os.txt', '/home/user/src/linux/fs/ext4/inode.c']) {
  const P = pathReads(path);
  console.log('open', path, ': directories', P.dirs, '-> reads to reach its inode (cold)', P.reads);
}
const P4 = pathReads('/home/user/notes/os.txt'), L1 = layout(1 * GiB, 4096);
console.log('cold read of the last block of a 1 GiB file at /home/user/notes/os.txt:', P4.reads, '+', L1.levels, 'indirect + 1 data =', P4.reads + L1.levels + 1);
console.log('at about 6 ms per random read (OSTEP Cheetah):', P4.reads, 'reads =', P4.reads * 6, 'ms to open;', P4.reads + L1.levels + 1, 'reads =', (P4.reads + L1.levels + 1) * 6, 'ms');
console.log('1 GiB at 4 KiB, indirect blocks by kind (reviewer): single 1, double 1, double leaves', Math.ceil(L1.used.double / 1024), '=', L1.meta);
console.log('second open of the same file with no cache: again', P4.reads, 'reads,', P4.reads * 6, 'ms');
// timing
let t0 = process.hrtime.bigint();
for (let r = 0; r < 1000; r++) for (const sz of SIZES) layout(sz, r % 2 ? 1024 : 4096);
console.log('1000 x all sizes:', (Number(process.hrtime.bigint() - t0) / 1e6).toFixed(1), 'ms');
module.exports = { layout, geometry, pathReads };
