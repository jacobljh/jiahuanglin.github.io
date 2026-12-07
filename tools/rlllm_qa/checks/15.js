// checks/15.js — every number lesson 15 quotes. Run: node tools/rlllm_qa/checks/15.js
'use strict';
const path = require('path');
const f = (x, d) => x.toFixed(d === undefined ? 1 : d);
// achieved training throughput per H100 at 400 TFLOPs (Llama 3: 380-430)
const ACH = 400e12;
console.log('train tok/s per H100 at 400 TFLOPs: 8B', f(ACH / (6 * 8.03e9), 0), ' 8B full recompute', f(ACH / (8 * 8.03e9), 0), ' 70B', f(ACH / (6 * 70e9), 0));
console.log('Llama 3 MFU 380/989 =', f(380 / 989 * 100, 0) + '%', '430/989 =', f(430 / 989 * 100, 0) + '%');
// impossible examples
console.log('1M tok in 5 s, 7B, 4 GPUs:', f(6 * 7e9 * 2e5 / 4 / 1e12, 0), 'TFLOPs/GPU');
console.log('1,048,576 tok in 8 s, 7B, 4 GPUs:', f(6 * 7e9 * 1048576 / 8 / 4 / 1e12, 0), 'TFLOPs/GPU; at 400 takes', f(6 * 7e9 * 1048576 / (4 * ACH), 1), 's');
console.log('sync 16.06 GB over NVLink 450 GB/s:', f(16.06e9 / 450e9, 3), 's');
console.log('sqrt(2) =', f(Math.SQRT2, 2));
// widget readouts
const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));
const pg = loadPage(path.resolve(__dirname, '../../../all_lessons/rl_for_llms/15_the_throughput_equation.html'));
const ids = ['w15-step', 'w15-sph', 'w15-dom', 'w15-tail', 'w15-mfu', 'w15-x'];
const show = tag => console.log(tag.padEnd(34), ids.map(id => pg.text(id)).join(' | '));
show('default colocated (1024, K16, c1)');
['split', 'off1', 'stream'].forEach(t => { pg.set('w15-topo', t); show(t + ' g=4'); });
pg.set('w15-g', 2); show('stream g=2'); pg.set('w15-topo', 'split'); show('split g=2'); pg.set('w15-g', 4);
pg.set('w15-topo', 'colo'); pg.set('w15-c', '0.5'); show('colo c=0.5'); pg.set('w15-c', '1');
pg.set('w15-mu', 4096); show('colo L=4096'); pg.set('w15-topo', 'stream'); show('stream L=4096 g=4'); pg.set('w15-g', 5); show('stream L=4096 g=5'); pg.set('w15-g', 4); pg.set('w15-topo', 'colo'); pg.set('w15-mu', 1024);
pg.set('w15-k', 1); show('colo K=8'); pg.set('w15-k', 2);
// term detail from the page's own model (same code)
const src = require('fs').readFileSync(path.resolve(__dirname, '../../../all_lessons/rl_for_llms/15_the_throughput_equation.html'), 'utf8');
const core = src.slice(src.indexOf('var BW = 3.35e12'), src.indexOf('function $(id)'));
const M = new Function(core + '; return { loop: loop };')();
const det = (mu, K, c, g, t) => { const r = M.loop(mu, K, c, g, t); console.log(`  ${t} g=${g} L=${mu} K=${K} c=${c}: N ${r.N} tokR ${r.tokR} tokT ${r.tokT} R ${f(r.tauR)} t90 ${f(r.t90)} ref ${f(r.tauRef)} T ${f(r.tauT)} S ${f(r.tauS, 3)} step ${f(r.step)} mfu ${f(100 * r.mfu)}%`); };
det(1024, 16, 1, 4, 'colo'); det(1024, 16, 1, 4, 'split'); det(1024, 16, 1, 4, 'off1'); det(1024, 16, 1, 4, 'stream'); det(1024, 16, 1, 2, 'stream');
det(1024, 16, 0.5, 4, 'colo'); det(4096, 16, 1, 4, 'colo'); det(1024, 8, 1, 4, 'colo');
