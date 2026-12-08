// Independent recheck of lesson 12 (reviewer). Run from repo root: node tools/os_qa/review/12_recheck.js
'use strict';
const path = require('path');
const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));

// Count indirect blocks by enumerating which pointer blocks the file's block indexes touch (no closed form).
function count(bytes, bs) {
  const p = bs / 4, n = Math.max(1, Math.ceil(bytes / bs));
  const D = 12, S = D + p, Dd = S + p * p;            // first index of each region
  let meta = 0, single = 0, dbl = 0, dblLeaves = 0, tri = 0, triMid = 0, triLeaves = 0;
  if (n > D) single = 1;
  if (n > S) { dbl = 1; dblLeaves = Math.floor((Math.min(n, Dd) - 1 - S) / p) + 1; }
  if (n > Dd) { tri = 1; const last = n - 1 - Dd; triLeaves = Math.floor(last / p) + 1; triMid = Math.floor(last / (p * p)) + 1; }
  meta = single + dbl + dblLeaves + tri + triMid + triLeaves;
  const li = n - 1, depth = li < D ? 0 : li < S ? 1 : li < Dd ? 2 : 3;
  return { n, meta, single, dbl, dblLeaves, tri, triMid, triLeaves, depth, readsLast: depth + 1, ovh: 100 * meta / n, slack: n * bs - bytes };
}
const KiB = 1024, MiB = KiB * KiB, GiB = MiB * KiB;
for (const [lab, b, bs] of [['48 KiB', 48 * KiB, 4096], ['52 KiB', 52 * KiB, 4096], ['1 GiB', GiB, 4096], ['10 GiB', 10 * GiB, 4096], ['1 GiB @1K', GiB, 1024], ['1 B', 1, 4096]]) {
  console.log(lab, JSON.stringify(count(b, bs)));
}
for (const bs of [4096, 1024]) {
  const p = bs / 4, tot = 12 + p + p * p + p ** 3;
  console.log('bs', bs, 'p', p, 'max blocks', tot, 'bytes', tot * bs, '=', (tot * bs / 2 ** 40).toFixed(3), 'TiB', (tot * bs / GiB).toFixed(2), 'GiB',
    ' single ends at file block', 12 + p - 1, '(', (12 + p) * bs / KiB, 'KiB)', ' double ends at', 12 + p + p * p - 1, '(', ((12 + p + p * p) * bs / GiB).toFixed(4), 'GiB)');
}
function pathReads(pth) { const comps = pth.split('/').filter(Boolean); const dirs = comps.length; return { dirs, reads: 2 * dirs + 1 }; }
for (const pth of ['/os.txt', '/home/user/notes/os.txt', '/home/user/src/linux/fs/ext4/inode.c']) console.log(pth, JSON.stringify(pathReads(pth)));
const r1g = count(GiB, 4096);
console.log('1 GiB os.txt: total cold reads', 9 + r1g.depth + 1, 'ms@6', 9 * 6, (9 + r1g.depth + 1) * 6);

const pg = loadPage(path.resolve(__dirname, '../../../all_lessons/operating_systems/12_files_and_directories.html'));
const show = () => ['w12-size-v', 'w12-data', 'w12-meta', 'w12-ovh', 'w12-reads', 'w12-cold', 'w12-slack', 'w12-max'].map(id => pg.text(id)).join(' | ');
console.log('default:', show());
pg.set('w12-size', 7); console.log('52 KiB:', show());
pg.set('w12-size', 19); console.log('10 GiB:', show());
pg.set('w12-size', 17); pg.set('w12-bs', '1024'); console.log('1 GiB @1K:', show());
pg.set('w12-bs', '4096'); pg.set('w12-path', '/home/user/src/linux/fs/ext4/inode.c'); console.log('long path:', show());
