'use strict';
const root = '/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/synthetic_vision_new';
const SV = require(root + '/street.js'); const L = require(root + '/l09_factory.js');
const pipe = L.program('bbba'), decl = L.declOf(pipe); const NC = +process.argv[2] || 400, SEED0 = 19200000;
const ids = L.INV.map(x => x.id);
console.log('fault'.padEnd(9) + 'f'.padStart(6) + ids.map(i => i.padStart(7)).join('') + '   any | run-level: dup lin rate noisePool(ratio) integ replay/100');
for (const F of L.FAULTS) {
  let any = 0; const cnt = {};
  if (F.gen) for (let i = 0; i < NC; i++) { const rec = F.gen(pipe, L.seedsOf(SEED0 + i)); const fl = L.check(rec, decl); fl.forEach(k => { cnt[k] = (cnt[k] || 0) + 1; }); if (fl.length) any++; }
  const run = L.run(pipe, 1000, SEED0 + 100000, F.id), b = L.batch(run.rows, decl);
  const shard = run.recs.slice(400, 500), np = L.noisePool(shard, decl), npAll = L.noisePool(run.recs, decl);
  const au = L.audit(run, 100, SV.rng(11));
  const per = F.gen ? ids.map(i => ((cnt[i] || 0) / NC).toFixed(3).padStart(7)).join('') + '  ' + (any / NC).toFixed(3) : ' '.repeat(7 * ids.length) + '       ';
  console.log(F.id.padEnd(9) + String(F.f).padStart(6) + per + ' | ' + String(b.dup).padStart(3) + String(b.lineage).padStart(4) + (b.fail.rate ? ' RATE!' : '  ok  ') + ' pool(shard)=' + np.v.toFixed(3) + (np.fail ? '!' : ' ') + ' pool(all)=' + npAll.v.toFixed(3) + (npAll.fail ? '!' : ' ') + ' integ ' + au.integrity.length + ' replay ' + au.replay.length);
}
