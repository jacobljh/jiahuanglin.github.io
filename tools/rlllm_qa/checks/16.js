// checks/16.js — every number lesson 16 quotes. Run: node tools/rlllm_qa/checks/16.js
'use strict';
const path = require('path'), fs = require('fs');
const f = (x, d) => x.toFixed(d === undefined ? 1 : d);
const FILE = path.resolve(__dirname, '../../../all_lessons/rl_for_llms/16_going_async.html');
const src = fs.readFileSync(FILE, 'utf8');
const core = src.slice(src.indexOf('var NB = 60'), src.indexOf('function $(id)'));
const M = new Function(core + '; return { pipeline: pipeline };')();
console.log('pipeline model (mean generation 60 s, sync 2 s, steps 10-59):');
[[40, 0.5], [80, 0.5], [40, 0], [40, 1]].forEach(([T, j]) => {
  const r0 = M.pipeline(0, T, j);
  console.log(`  T=${T} jitter=${j}: ` + [0, 1, 2, 4, 8].map(e => { const r = M.pipeline(e, T, j);
    return `eta${e} ${f(r.period)}s x${f(r0.period / r.period, 2)} stale ${f(r.stale, 2)} idle T/R ${Math.max(0, Math.round(100 * r.trainerIdle))}/${Math.max(0, Math.round(100 * r.rolloutIdle))}%`; }).join(' | '));
});
// importance-weight spread (illustrative random-walk model)
[[0.02, 1], [0.02, 4], [0.05, 4]].forEach(([d, k]) => { const v = k * d * d;
  console.log(`delta ${d} staleness ${k}: token std ${f(Math.sqrt(Math.exp(v) - 1), 2)}  1000-token seq std ${f(Math.sqrt(Math.exp(1000 * v) - 1), 2)}`); });
function Phi(x) { const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989423 * Math.exp(-x * x / 2); const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; }
const s = 0.5, mu = -s * s / 2, a = (Math.log(2) - mu) / s;
console.log('log-normal ratio, log-spread 0.5: P(rho>2)', f(100 * (1 - Phi(a)), 1) + '%', ' E[min(rho,2)]', f(Phi(a - s) + 2 * (1 - Phi(a)), 3));
// AReaL table deltas
console.log('AReaL: eta2 without', f(42.0 - 40.0, 1), 'pts lost; eta4 without', f(42.0 - 23.3, 1), 'pts lost; with eta8', f(42.0 - 41.0, 1));
// recompute after interruption, 8B, 4000 tokens
const pre = 2 * 8.03e9 * 4000;
console.log('recompute prefill per answer', f(pre / 1e12, 0), 'TFLOP ->', f(pre / 400e12, 2), 's at 400 TFLOP/s');
{ const nb = 100, W = 2 * 8.03e9, KV = 131072, BW = 3.35e12, L = 4000;
  const cacheGB = nb * L * KV / 1e9, rebuild = nb * pre / 400e12, decode = L * W / BW + nb * KV * (L * (L + 1) / 2) / BW;
  console.log(`batch of ${nb} answers x ${L} tokens: cache ${f(cacheGB, 1)} GB; rebuild ${f(rebuild, 1)} s; original decode (bandwidth floor) ${f(decode, 1)} s; ratio ${f(rebuild / decode, 2)}`); }
// weight-sync constants, 70B
console.log('all-gather 7/8 x 140 GB at 450 GB/s:', f(140 * 7 / 8 / 450, 2), 's; cast 210 GB at 3.35 TB/s:', f(210 / 3350, 3), 's; send 70 GB at 25 / 50 GB/s:', f(70 / 25, 1), '/', f(70 / 50, 1), 's');
// widget readouts
const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));
const pg = loadPage(FILE);
const ids = ['w16-p', 'w16-x', 'w16-s', 'w16-i', 'w16-w1', 'w16-w2'];
const show = tag => console.log(tag.padEnd(22), ids.map(id => pg.text(id)).join(' | '));
[0, 1, 2, 4].forEach(e => { pg.set('w16-eta', e); show('eta ' + e + ' T 40'); });
pg.set('w16-t', 80); [1, 2, 4].forEach(e => { pg.set('w16-eta', e); show('eta ' + e + ' T 80'); });
