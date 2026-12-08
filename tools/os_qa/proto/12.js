// proto/12.js — lesson 12: ext2/ext4-style block map (12 direct, 1 single, 1 double, 1 triple indirect) and path lookup cost.
function maxBlocks(bs) { const p = bs / 4; return { direct: 12, single: p, double: p * p, triple: p * p * p, total: 12 + p + p * p + p * p * p }; }
for (const bs of [1024, 4096]) { const m = maxBlocks(bs); console.log('block', bs, '| pointers per block', bs / 4, '| max blocks', m.total, '| max bytes', (m.total * bs / 2 ** 40).toFixed(2), 'TiB'); }
function metaBlocks(fileBytes, bs) { // indirect blocks needed for a file of this size
  const p = bs / 4, n = Math.ceil(fileBytes / bs); let meta = 0, left = n - 12;
  if (left > 0) { meta += 1; left -= p; }
  if (left > 0) { const k = Math.min(Math.ceil(left / p), p); meta += 1 + k; left -= p * p; }
  if (left > 0) { const k2 = Math.ceil(left / p); meta += 1 + Math.ceil(k2 / p) + k2; }
  return { data: n, meta, reads: n <= 12 ? 1 : n <= 12 + p ? 2 : n <= 12 + p + p * p ? 3 : 4 };
}
for (const sz of [4096, 48 * 1024, 49 * 1024, 4 * 2 ** 20, 1 * 2 ** 30, 10 * 2 ** 30]) console.log('file', sz, 'bytes, 4 KiB blocks ->', JSON.stringify(metaBlocks(sz, 4096)));
// path lookup: each component costs reading the directory's inode and its data block(s); root inode is known
const path = '/home/user/notes/os.txt'.split('/').filter(Boolean);
console.log('open', '/' + path.join('/'), ': components', path.length, '| block reads with a cold cache (inode + one dir block per directory, then the file inode):', 2 * path.length + 1 - 2 + 1);
