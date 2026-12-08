// Independent recheck of lesson 14 (reviewer). Run from repo root: node tools/os_qa/review/14_recheck.js
'use strict';
const path = require('path');
const OSL = require(path.resolve(__dirname, '../../../all_lessons/operating_systems/os_lab.js'));
const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));

// 1. my own three-flag model of the no-journal append: which of {bitmap, inode, data} reached the disk
function classify(set) {
  const B = set.has('bitmap'), I = set.has('inode'), D = set.has('data');
  const probs = [];
  if (I && !B) probs.push('free');          // inode points to a block the bitmap calls free
  if (I && !D) probs.push('garbage');       // inode points to a block never written
  if (B && !I) probs.push('leak');          // block used, nobody points at it
  return probs;
}
const perms = [['bitmap', 'inode', 'data'], ['bitmap', 'data', 'inode'], ['inode', 'bitmap', 'data'], ['inode', 'data', 'bitmap'], ['data', 'bitmap', 'inode'], ['data', 'inode', 'bitmap']];
let bad = 0, garbageOnly = 0, harmlessMid = 0, mine = [];
for (const o of perms) for (let k = 0; k <= 3; k++) {
  const p = classify(new Set(o.slice(0, k)));
  if (p.length) bad++;
  if (p.length === 1 && p[0] === 'garbage') garbageOnly++;
  if (k > 0 && k < 3 && !p.length) harmlessMid++;
  if (k === 1 || k === 2) mine.push(o.join(',') + ' k' + k + ': ' + (p.join('+') || 'ok'));
}
console.log('no journal: bad', bad, 'of 24; garbage-only', garbageOnly, '; harmless mid-update', harmlessMid);
mine.forEach(s => console.log('  ', s));

// 2. cross-check with os_lab and the widget's plans
const FS = OSL.fs, img = FS.mkfs(8, 8);
function plan(mode, order) {
  if (mode === 'none') return FS.planAppend(img, 1, 'none', order);
  if (mode === 'writeback') { const D = FS.planAppend(img, 1, 'data'); return [D[0], D[2], D[3], D[4], D[6], D[7], D[8], D[5]]; }
  return FS.planAppend(img, 1, mode);
}
let labBad = 0;
for (const o of perms) for (let k = 0; k <= 3; k++) { const c = FS.check(FS.recover(FS.crash(img, plan('none', o), k)), 1, 2); if (!c.consistent) labBad++; }
console.log('os_lab no-journal bad:', labBad);
for (const mode of ['ordered', 'data', 'writeback']) {
  const W = plan(mode), counted = W.filter(w => w.kind !== 'free').length, commit = W.findIndex(w => w.kind === 'txe') + 1;
  const row = [];
  for (let k = 0; k <= W.length; k++) {
    const c = FS.check(FS.recover(FS.crash(img, W, k)), 1, 2);
    row.push(k + ':' + (c.consistent ? (c.updated ? 'new' : 'old') : (c.problems.every(p => /garbage/.test(p)) ? 'STALE' : 'BROKEN')));
  }
  console.log(mode, 'entries', W.length, 'block writes', counted, 'commit #' + commit, '|', row.join(' '));
}

// 3. widget probe
const pg = loadPage(path.resolve(__dirname, '../../../all_lessons/operating_systems/14_crashes_and_journaling.html'));
const show = () => ['w14-k-v', 'w14-ok', 'w14-upd', 'w14-n', 'w14-c'].map(id => pg.text(id)).join(' | ');
console.log('default:', show());
pg.set('w14-ord', '0'); pg.set('w14-k', 2); console.log('none order0 k2:', show());
pg.set('w14-ord', '2'); pg.set('w14-k', 1); console.log('none order2 k1:', show());
pg.set('w14-mode', 'data'); pg.set('w14-k', 4); console.log('data k4:', show());
pg.set('w14-k', 5); console.log('data k5:', show());
pg.set('w14-mode', 'ordered'); pg.set('w14-k', 6); console.log('ordered k6:', show());
pg.set('w14-mode', 'writeback'); pg.set('w14-k', 5); console.log('writeback k5:', show());
pg.set('w14-k', 8); console.log('writeback k8:', show());
