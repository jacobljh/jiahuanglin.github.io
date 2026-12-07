'use strict';
const root = '/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/synthetic_vision_new';
const SV = require(root + '/street.js'); const L = require(root + '/l09_factory.js');
const pname = process.argv[2] || 'bbba';
const pipe = SV.hybrid(SV.SIM0, SV.REAL, pname === 'aaaa' ? {scene:'a',look:'a',sensor:'a',label:'a'} : {scene:'b',look:'b',sensor:'b',label:'a'}), decl = L.declOf(pipe);
const NC = +process.argv[3] || 600, SEED0 = 19200000;
const ids = L.INV.map(x => x.id);
console.log('program', pname, 'per-frame invariant flag rates over', NC, 'faulted frames (fault applied to all)');
console.log('fault'.padEnd(9) + ids.map(i => i.padStart(7)).join('') + '   any');
for (const F of L.FAULTS) {
  if (!F.gen) { continue; }
  const cnt = {}; let any = 0;
  for (let i = 0; i < NC; i++) { const rec = F.gen(pipe, L.seedsOf(SEED0 + i)); const fl = L.check(rec, decl); fl.forEach(k => { cnt[k] = (cnt[k] || 0) + 1; }); if (fl.length) any++; }
  console.log(F.id.padEnd(9) + ids.map(i => ((cnt[i] || 0) / NC).toFixed(3).padStart(7)).join('') + '  ' + (any / NC).toFixed(3));
}
console.log('--- run-level (1000 frames) ---');
for (const F of L.FAULTS.concat([null])) {
  const t0 = Date.now(); const run = L.run(pipe, 1000, SEED0 + 100000, F ? F.id : null); const b = L.batch(run.rows, decl);
  const integ = L.integrity(run.rows, run.recs).length; const genNow = (sd) => L.make(run.codeNow, sd); const rb = L.replay(run.rows, genNow, 1000, SV.rng(5));
  const nhit = run.hit.filter(Boolean).length;
  const frameFlags = run.recs.map(r => L.check(r, decl)); const flagged = frameFlags.filter(a => a.length).length;
  console.log((F ? F.id : 'clean').padEnd(8), 'hit', String(nhit).padStart(4), '| dup', String(b.dup).padStart(3), 'lineage', String(b.lineage).padStart(3), 'rate', b.ped + '[' + b.lo.toFixed(0) + ',' + b.hi.toFixed(0) + ']' + (b.fail.rate ? '!' : ''), '| integrity bad', String(integ).padStart(4), 'replay mismatches', String(rb.length).padStart(4), '| frames flagged by per-frame invariants', flagged, '(' + (Date.now() - t0) + ' ms)');
}
