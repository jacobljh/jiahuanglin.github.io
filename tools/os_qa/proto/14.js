// proto/14.js — lesson 14: append one block to a file, crash after k of the writes, recover, check.
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
const FS = OSL.fs, img = FS.mkfs(8, 8);
const orders = [['bitmap', 'inode', 'data'], ['bitmap', 'data', 'inode'], ['inode', 'bitmap', 'data'], ['inode', 'data', 'bitmap'], ['data', 'bitmap', 'inode'], ['data', 'inode', 'bitmap']];
let bad = 0, cases = 0;
orders.forEach(ord => {
  const W = FS.planAppend(img, 1, 'none', ord);
  const res = [];
  for (let k = 0; k <= 3; k++) { const c = FS.check(FS.crash(img, W, k), 1, 2); cases++; if (!c.consistent) bad++; res.push(k + ':' + (c.consistent ? (c.updated ? 'new' : 'old') : 'BROKEN(' + c.problems.length + ')')); }
  console.log('no journal, order', ord.join('>').padEnd(19), res.join(' '));
});
console.log('no journal: inconsistent crash states', bad, 'of', cases);
for (const mode of ['ordered', 'data']) {
  const W = FS.planAppend(img, 1, mode), res = [];
  for (let k = 0; k <= W.length; k++) { const c = FS.check(FS.recover(FS.crash(img, W, k)), 1, 2); res.push(k + ':' + (c.consistent ? (c.updated ? 'new' : 'old') : 'BROKEN')); }
  console.log(mode.padEnd(7), 'journal,', W.length, 'writes:', W.map(w => w.kind + (w.kind === 'journal' ? '(' + w.val.kind + ')' : '')).join(' '), '\n   after crash at k + recovery:', res.join(' '));
}
console.log('block writes per append: none 3, ordered', FS.planAppend(img, 1, 'ordered').filter(w => w.kind !== 'free').length, ', data', FS.planAppend(img, 1, 'data').filter(w => w.kind !== 'free').length, '(the free step updates the journal superblock, not counted)');
