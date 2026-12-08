// checks/14.js — every number lesson 14 quotes. Run: node tools/os_qa/checks/14.js
// Toy file system from os_lab.js: 8 inodes, 8 data blocks; inode 1 holds one block; the update appends a second block.
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
const FS = OSL.fs, img = FS.mkfs(8, 8);
const ORDERS = [['bitmap', 'inode', 'data'], ['bitmap', 'data', 'inode'], ['inode', 'bitmap', 'data'], ['inode', 'data', 'bitmap'], ['data', 'bitmap', 'inode'], ['data', 'inode', 'bitmap']];

// the plans exactly as the widget builds them; writeback is assembled inline from the data-journal plan's pieces:
// metadata goes through the journal, the data block is written in place whenever the cache gets round to it (last here)
function plan(mode, order) {
  if (mode === 'none') return FS.planAppend(img, 1, 'none', order);
  if (mode === 'writeback') {
    const D = FS.planAppend(img, 1, 'data');            // [txb, J(data), J(inode), J(bmp), txe, data, inode, bmp, free]
    return [D[0], D[2], D[3], D[4], D[6], D[7], D[8], D[5]];
  }
  return FS.planAppend(img, 1, mode);
}
function classify(c) {
  if (c.consistent) return c.updated ? 'new' : 'old';
  const structural = c.problems.filter(p => !/holds garbage/.test(p));
  return structural.length ? 'BROKEN' : 'STALE';      // STALE: metadata agrees, but the file's new block holds old bytes
}
const label = w => w.kind === 'journal' ? 'J(' + w.val.kind + ')' : w.kind;

// 1. no journal: every order, every crash point
let bad = 0, cases = 0, lostOk = 0;
const kinds = {};
ORDERS.forEach(ord => {
  const W = plan('none', ord), row = [];
  for (let k = 0; k <= 3; k++) {
    const c = FS.check(FS.crash(img, W, k), 1, 2); cases++;
    if (!c.consistent) { bad++; c.problems.forEach(p => { const t = /leak/.test(p) ? 'leak' : /calls free/.test(p) ? 'points at a free block' : 'points at garbage'; kinds[t] = (kinds[t] || 0) + 1; }); }
    else if (k > 0 && k < 3 && !c.updated) lostOk++;
    row.push(k + ':' + classify(c) + (c.problems.length ? '[' + c.problems.join('; ') + ']' : ''));
  }
  console.log('none', ord.join('>').padEnd(19), row.join('  '));
});
console.log('no journal: inconsistent', bad, 'of', cases, '(order x crash point); mid-update crash states', 6 * 2, '; consistent but update lost', lostOk);
console.log('problem kinds over the inconsistent states:', JSON.stringify(kinds));
{ let broken = 0, stale = 0; ORDERS.forEach(ord => { const W = plan('none', ord); for (let k = 0; k <= 3; k++) { const t = classify(FS.check(FS.crash(img, W, k), 1, 2)); if (t === 'BROKEN') broken++; if (t === 'STALE') stale++; } });
  console.log('of the inconsistent states: metadata contradicts itself (leak or pointer to a free block)', broken, '; metadata agrees but the new block holds garbage', stale); }

// 2. journaled modes: crash after k writes, then recover
for (const mode of ['ordered', 'data', 'writeback']) {
  const W = plan(mode), counted = W.filter(w => w.kind !== 'free').length, row = [];
  const commitAt = W.findIndex(w => w.kind === 'txe') + 1;
  for (let k = 0; k <= W.length; k++) row.push(k + ':' + classify(FS.check(FS.recover(FS.crash(img, W, k)), 1, 2)));
  console.log(mode.padEnd(9), W.length, 'writes (' + counted + ' block writes, the last "free" only clears the journal):', W.map(label).join(' '));
  console.log('          after crash + recovery:', row.join(' '), '| commit block is write #' + commitAt);
}
// without recovery: what the disk looks like right after a crash mid-checkpoint (ordered, k = 6: inode written, bitmap not)
const ordW = plan('ordered'), mid = FS.check(FS.crash(img, ordW, 6), 1, 2);
console.log('ordered, crash at 6 with no recovery:', mid.consistent ? 'consistent' : mid.problems.join('; '), '-> replay fixes it:', classify(FS.check(FS.recover(FS.crash(img, ordW, 6)), 1, 2)));
const datW = plan('data'), mid2 = FS.check(FS.crash(img, datW, 7), 1, 2);
console.log('data mode, crash at 7 with no recovery:', mid2.consistent ? 'consistent' : mid2.problems.join('; '), '-> replay fixes it:', classify(FS.check(FS.recover(FS.crash(img, datW, 7)), 1, 2)));
console.log('block writes per append: none 3, ordered', plan('ordered').filter(w => w.kind !== 'free').length, ', data', plan('data').filter(w => w.kind !== 'free').length, ', writeback', plan('writeback').filter(w => w.kind !== 'free').length);
console.log('data written twice in data=journal: once to the journal, once in place; extra writes vs no journal: ordered +' + (7 - 3) + ', data +' + (8 - 3));
// ext4 commit interval (5 s default) vs Linux dirty expiry (30 s): numbers quoted from the docs, not computed
// timing
let t0 = process.hrtime.bigint();
for (const m of ['none', 'ordered', 'data', 'writeback']) for (const o of ORDERS) { const W = plan(m, o); for (let k = 0; k <= W.length; k++) FS.check(FS.recover(FS.crash(img, W, k)), 1, 2); }
console.log('all widget states:', (Number(process.hrtime.bigint() - t0) / 1e6).toFixed(1), 'ms');
