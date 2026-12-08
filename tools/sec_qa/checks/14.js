// checks/14.js — every number lesson 14 quotes, plus a widget oracle. Run: node tools/sec_qa/checks/14.js
// Seeds: attempt i runs SEC.machine.run(input, opt, 14 * 1000003 + i), the same seeds as SEC.machine.attempts(kind, opt, n, 14).
'use strict';
const path = require('path');
const SEC = require('../../../all_lessons/security/sec_lab.js');
const M = SEC.machine, SEED = 14, N = 51200;
const fmt = n => n.toLocaleString('en-US');
function one(kind, opt, leak, seed) { // exactly the widget's model
  let inp = M.input(kind);
  if (leak && (kind === 'reuse' || kind === 'inject')) {
    const p = M.run(new Uint8Array(0), opt, seed); inp = inp.slice();
    if (opt.canary) { inp[8] = p.canary & 255; inp[9] = p.canary >>> 8; }
    if (kind === 'reuse') { const t = p.base + 0x80; inp[12] = t & 255; inp[13] = t >>> 8; }
  }
  return M.run(inp, opt, seed);
}
function predict(kind, opt, leak) {
  if (opt.boundsCheck || kind === 'long') return 0;
  const pc = opt.canary && !leak ? 1 / 65536 : 1;
  if (kind === 'reuse') return opt.cfi ? 0 : pc * (leak ? 1 : Math.pow(2, -(opt.aslrBits || 0)));
  return opt.nx ? 0 : pc;
}
function run(kind, opt, leak, n) {
  const tally = {}; let take = 0;
  for (let i = 0; i < n; i++) { const o = one(kind, opt, leak, SEED * 1000003 + i).outcome; tally[o] = (tally[o] || 0) + 1; if (o === 'hijack' || o === 'runs-stack-bytes') take++; }
  return { tally, take, p: predict(kind, opt, leak) };
}
// the no-leak model is the lab's own attempts()
const lab = M.attempts('reuse', { aslrBits: 4 }, N, SEED), mine = run('reuse', { aslrBits: 4 }, false, N).tally;
if (JSON.stringify(lab) !== JSON.stringify(mine)) throw new Error('model differs from SEC.machine.attempts');
const rows = [['none', 'reuse', {}, false], ['canary', 'reuse', { canary: true }, false], ['NX only', 'reuse', { nx: true }, false],
  ['ASLR 4', 'reuse', { aslrBits: 4 }, false], ['ASLR 8', 'reuse', { aslrBits: 8 }, false], ['canary + ASLR 8', 'reuse', { canary: true, aslrBits: 8 }, false],
  ['CFI', 'reuse', { cfi: true }, false], ['bounds', 'reuse', { boundsCheck: true }, false],
  ['inject none', 'inject', {}, false], ['inject NX', 'inject', { nx: true }, false],
  ['LEAK canary + ASLR 8', 'reuse', { canary: true, aslrBits: 8 }, true], ['LEAK canary + ASLR 8 + CFI', 'reuse', { canary: true, aslrBits: 8, cfi: true }, true],
  ['LEAK inject canary + NX', 'inject', { canary: true, aslrBits: 8, nx: true }, true], ['LEAK bounds', 'reuse', { canary: true, aslrBits: 8, boundsCheck: true }, true]];
const R = {};
rows.forEach(([l, k, o, lk]) => {
  const r = run(k, o, lk, N); R[l] = r;
  console.log(`§2-6 ${l.padEnd(27)} ${fmt(N)} attempts: ${JSON.stringify(r.tally)}; takeovers ${fmt(r.take)}; predicted odds ${r.p === 0 ? 0 : '1 in ' + fmt(Math.round(1 / r.p))}; predicted count ${(r.p * N).toFixed(r.p * N < 1 ? 3 : 2)}; expected attempts ${r.p ? fmt(Math.round(1 / r.p)) : 'never'}`);
});
console.log('§2 canary values 2^16 =', fmt(65536), '; 51,200/65,536 =', (N / 65536).toFixed(2));
[4, 8].forEach(b => console.log(`§4 ASLR ${b} bits: 2^b = ${Math.pow(2, b)} layouts; fresh layout expected attempts ${Math.pow(2, b)}; fixed layout enumerated (2^b+1)/2 = ${(Math.pow(2, b) + 1) / 2}; predicted count ${N / Math.pow(2, b)}`));
console.log('§4 ASLR 8 bits: crashes', fmt(R['ASLR 8'].tally.crash), 'of', fmt(N));
console.log('§4 canary + ASLR 8: 2^-16 * 2^-8 = 2^-24 = 1 in', fmt(Math.pow(2, 24)), '; predicted count', (N / Math.pow(2, 24)).toFixed(3));
console.log('§6 half-life illustration (assumed 2-year half-life): six-year-old code ->', Math.pow(0.5, 6 / 2), 'of the new-bug rate');
// timing of the slowest widget setting
const t0 = process.hrtime.bigint(); run('reuse', { canary: true, aslrBits: 8 }, true, N); console.log('slowest setting (leak, 51,200 attempts):', (Number(process.hrtime.bigint() - t0) / 1e6).toFixed(0), 'ms');
// widget oracle
const { loadPage } = require('../../chain/dom_probe.js');
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/security/14_mitigations.html'));
if (page.problems.length) { console.log('page problems:', page.problems); process.exit(1); }
const W = () => ({ tk: page.text('w14-tk'), p: page.text('w14-p'), exp: page.text('w14-exp'), one: page.text('w14-one') });
const got = {};
got.none = W();
page.check('w14-canary', true); got.canary = W();
page.set('w14-aslr', 8); got.both = W();
page.check('w14-leak', true); got.leak = W();
page.check('w14-cfi', true); got.leakCfi = W(); page.check('w14-cfi', false); page.check('w14-leak', false);
page.check('w14-canary', false); got.a8 = W();
page.set('w14-aslr', 4); got.a4 = W();
page.set('w14-aslr', 0); page.check('w14-nx', true); got.nx = W();
page.set('w14-in', 'inject'); got.injNx = W(); page.check('w14-nx', false); got.inj = W();
page.set('w14-in', 'reuse'); page.check('w14-bounds', true); got.bounds = W();
Object.keys(got).forEach(k => console.log('widget', k.padEnd(8), JSON.stringify(got[k])));
const tk = l => fmt(R[l].take) + ' of ' + fmt(N);
const ok = got.none.tk === tk('none') && got.canary.tk === tk('canary') && got.canary.p === '1 in 65,536' && got.both.tk === tk('canary + ASLR 8')
  && got.both.exp === fmt(Math.pow(2, 24)) && got.leak.tk === tk('LEAK canary + ASLR 8') && got.leakCfi.tk === tk('LEAK canary + ASLR 8 + CFI')
  && got.a8.tk === tk('ASLR 8') && got.a8.exp === '256' && got.a4.tk === tk('ASLR 4') && got.a4.exp === '16'
  && got.nx.tk === tk('NX only') && got.injNx.tk === tk('inject NX') && got.inj.tk === tk('inject none') && got.bounds.tk === tk('bounds') && got.bounds.exp === 'never';
console.log(ok ? 'widget oracle: OK' : 'widget oracle: MISMATCH'); process.exit(ok ? 0 : 1);
