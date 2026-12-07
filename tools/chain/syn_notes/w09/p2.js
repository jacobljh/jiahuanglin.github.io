'use strict';
const root = '/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/synthetic_vision_new';
const SV = require(root + '/street.js'); const L = require(root + '/l09_factory.js');
const prog = { bbba: SV.hybrid(SV.SIM0, SV.REAL, {scene:'b',look:'b',sensor:'b',label:'a'}), aaaa: SV.hybrid(SV.SIM0, SV.REAL, {scene:'a',look:'a',sensor:'a',label:'a'}) };
for (const name of ['bbba', 'aaaa']) {
  const pipe = prog[name], decl = L.declOf(pipe), N = +process.argv[2] || 600; const t0 = Date.now();
  const st = {}, fails = {};
  for (let i = 0; i < N; i++) { const rec = L.make(pipe, L.seedsOf(19000000 + i)); const s = L.stats(rec, decl);
    for (const k in s) { (st[k] = st[k] || []).push(s[k].v); if (s[k].fail) fails[k] = (fails[k] || 0) + 1; } }
  console.log(name, 'N', N, 'ms/frame', ((Date.now() - t0) / N).toFixed(1), 'fails', JSON.stringify(fails));
  for (const k in st) { const a = st[k].slice().sort((x, y) => x - y); const q = (p) => a[Math.min(a.length - 1, Math.floor(p * a.length))]; console.log('  ', k, 'min', q(0).toPrecision(4), 'p50', q(0.5).toPrecision(4), 'p99', q(0.99).toPrecision(4), 'max', q(1).toPrecision(4)); }
}
