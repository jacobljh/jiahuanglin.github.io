// Independent recheck of lesson 13 (reviewer). Run from repo root: node tools/os_qa/review/13_recheck.js
'use strict';
const path = require('path');
const OSL = require(path.resolve(__dirname, '../../../all_lessons/operating_systems/os_lab.js'));
const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));

// workload exactly as the widget's inline script builds it
const r = OSL.rng(5), ops = [];
for (let i = 0; i < 400; i++) {
  const hot = r() < 0.8, blk = hot ? OSL.randint(r, 4) : 4 + OSL.randint(r, 28);
  ops.push({ op: r() < 0.3 ? 'write' : 'read', blk });
}
const nW = ops.filter(o => o.op === 'write').length, nHot = ops.filter(o => o.blk < 4).length;
console.log('reads', 400 - nW, 'writes', nW, 'hot share', (nHot / 4).toFixed(1) + '%');
function withFsync(o, every) { const x = o.slice(); for (let k = every - 1; k < x.length; k += every) x.splice(k, 0, { op: 'fsync' }); return x; }

// my own LRU block cache (Map keeps recency order); flush semantics as described on the page
function mine(list, F, mode, flushEvery) {
  const C = new Map(); const dirty = new Set(); let hits = 0, dr = 0, dw = 0, dmax = 0, sum = 0, n = 0, opIdx = 0;
  for (const o of list) {
    if (o.op === 'fsync') { dw += dirty.size; dirty.clear(); sum += 0; n++; continue; }
    if (C.has(o.blk)) { hits++; C.delete(o.blk); }
    else {
      if (o.op === 'read') dr++;
      if (C.size >= F) { const v = C.keys().next().value; C.delete(v); if (dirty.has(v)) { dw++; dirty.delete(v); } }
    }
    C.set(o.blk, 1);
    if (o.op === 'write') { if (mode === 'through') dw++; else dirty.add(o.blk); }
    opIdx++;
    if (flushEvery && opIdx % flushEvery === 0) { dw += dirty.size; dirty.clear(); }
    dmax = Math.max(dmax, dirty.size); sum += dirty.size; n++;
  }
  return { hits, hitPct: (100 * hits / 400).toFixed(1), dr, dw, dmax, mean: (sum / n).toFixed(2), endDirty: dirty.size };
}
for (const F of [1, 2, 4, 8, 16]) {
  const a = mine(ops, F, 'back', 0), b = OSL.pageCache(ops, { frames: F, mode: 'back' });
  console.log('F', F, 'mine', JSON.stringify(a), '| os_lab hits', b.hits, 'dr', b.diskReads, 'dw', b.diskWrites, 'max', b.dirtyMax);
}
const thr = mine(ops, 8, 'through', 0), bk = mine(ops, 8, 'back', 0), fs = mine(withFsync(ops, 100), 8, 'back', 0), fl = mine(ops, 8, 'back', 50);
console.log('8 frames: through', JSON.stringify(thr));
console.log('8 frames: back', JSON.stringify(bk), ' saved', (100 * (1 - bk.dw / 120)).toFixed(1) + '%', ' absorbed', 120 - bk.dw);
console.log('8 frames: fsync/100', JSON.stringify(fs));
console.log('8 frames: flush/50', JSON.stringify(fl));
console.log('avg read cost ms @8', (bk.dr / 280 * 6).toFixed(3), ' disk/memory ratio', 6e-3 / 100e-9);
// writes that reached the disk are versions; how many distinct write targets?
console.log('distinct blocks written', new Set(ops.filter(o => o.op === 'write').map(o => o.blk)).size);

const pg = loadPage(path.resolve(__dirname, '../../../all_lessons/operating_systems/13_the_page_cache.html'));
const show = () => ['w13-f-v', 'w13-hit', 'w13-dr', 'w13-dw', 'w13-max', 'w13-mean'].map(id => pg.text(id)).join(' | ');
console.log('default:', show());
pg.set('w13-f', 4); console.log('F4:', show());
pg.set('w13-f', 8); pg.set('w13-fl', 'flusher'); console.log('F8 flusher:', show());
pg.set('w13-fl', 'fsync'); console.log('F8 fsync:', show());
pg.set('w13-fl', 'none'); pg.set('w13-m', 'through'); console.log('F8 through:', show());
