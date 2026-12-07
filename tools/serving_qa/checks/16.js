// checks/16.js — every number lesson 16 quotes. Run: node tools/serving_qa/checks/16.js
// The placement simulator is the page's own code (the /* core:begin */ ... /* core:end */ block); widget via dom_probe.
const fs = require('fs'), path = require('path');
const PAGE = path.join(__dirname, '../../../all_lessons/llm_serving/16_serving_moe.html');
const html = fs.readFileSync(PAGE, 'utf8');
const core = html.split('/* core:begin */')[1].split('/* core:end */')[0];
const { scenario } = new Function(core + '; return { scenario };')();

const ridge = 989e12 / 3.35e12;
console.log('§1 ridge', ridge.toFixed(1), 'FLOP/byte; E/k', 256 / 8, '; batch at ridge', (ridge * 32).toFixed(0));
console.log('§2 slots 256+32 =', 256 + 32, '= 32x9', 32 * 9, '= 144x2', 144 * 2, '; sequences per GPU at ridge, EP144:', (ridge * 32 / 144).toFixed(1));
const PE = 3 * 7168 * 2048;
console.log('§3 expert weights', PE, '; two FP8 experts', (2 * PE / 1e6).toFixed(1), 'MB; read at 3.35 TB/s', (2 * PE / 3.35e12 * 1e6).toFixed(1), 'us');
console.log('   DeepEP 163..360 us vs that:', (163 / (2 * PE / 3.35e12 * 1e6)).toFixed(1), 'to', (360 / (2 * PE / 3.35e12 * 1e6)).toFixed(1), 'x');
const perGpu = 4096 * 8 / 144;
console.log('§4 assignments 4096 x 8 =', 4096 * 8, '; tokens per GPU at B 4096, EP144:', perGpu.toFixed(1), ' Poisson sd', Math.sqrt(perGpu).toFixed(1), '; per slot', (4096 * 8 / 288).toFixed(1));
console.log('   hot expert at 3x share with one even neighbour: GPU load / mean =', ((3 + 1) / 2).toFixed(1));

function both(o) { const a = scenario(Object.assign({ policy: 'none' }, o)), e = scenario(Object.assign({ policy: 'eplb' }, o));
  return { a: a.s.straggler, e: e.s.straggler, R: e.redundant, slots: e.slots, hot: e.hottest / e.perExpert, perExpert: e.perExpert, seqs: e.perGpuSeqs }; }
const base = { E: 256, k: 8, G: 144, B: 4096, skew: 0.6, extra: 0, seed: 11 };
const p = (l, o) => { const r = both(o); console.log(`   ${l.padEnd(16)} in order ${r.a.toFixed(2)}  balanced ${r.e.toFixed(2)}  slots ${r.slots} spare ${r.R}  hottest ${r.hot.toFixed(1)}x  tok/expert ${r.perExpert}  seq/GPU ${r.seqs.toFixed(1)}`); return r; };
console.log('§5 widget scenarios:');
const d = p('defaults', base);
console.log('   efficiency in order', (100 / d.a).toFixed(0) + '%');
p('skew 0', Object.assign({}, base, { skew: 0 }));
p('B 512', Object.assign({}, base, { B: 512 }));
p('B 32768', Object.assign({}, base, { B: 32768 }));
p('EP 32', Object.assign({}, base, { G: 32 }));
p('EP 256', Object.assign({}, base, { G: 256 }));
p('extra 1', Object.assign({}, base, { extra: 1 }));

const { loadPage } = require('../../chain/dom_probe.js');
const page = loadPage(PAGE);
if (page.problems.length) console.log('page problems:', page.problems);
console.log('widget default readouts:', ['w16-t', 'w16-s', 'w16-r', 'w16-h', 'w16-a', 'w16-e'].map(id => id.slice(4) + '=' + page.text(id)).join('  '));
