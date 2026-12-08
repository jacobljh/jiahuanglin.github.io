// Independent recheck of lesson 14 (reviewer). Analytic numbers derived here; toy runs via SEC.machine.run with my own
// attempt loop and my own leak logic (not the page's or checks/14.js).
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const SEC = require(path.join(ROOT, 'all_lessons/security/sec_lab.js'));
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
const PAGE = path.join(ROOT, 'all_lessons/security/14_mitigations.html');
let bad = 0;
function eq(label, got, want) { const ok = String(got) === String(want); if (!ok) bad++; console.log((ok ? 'agree   ' : 'DISAGREE') + ' ' + label + ': got ' + got + ' / page ' + want); }
const f = n => n.toLocaleString('en-US');
const N = 100 * 2 ** 9;
eq('attempts', f(N), '51,200');
// analytic
eq('canary values', f(2 ** 16), '65,536');
eq('canary predicted count', (N / 65536).toFixed(2), '0.78');
eq('ASLR4 predicted', N / 16, 3200); eq('ASLR8 predicted', N / 256, 200);
eq('canary+ASLR8 odds', f(2 ** 24), '16,777,216'); eq('canary+ASLR8 predicted', (N / 2 ** 24).toFixed(3), '0.003');
eq('fresh layout expectation b=8', 1 / 2 ** -8, 256);
eq('fixed layout enumerated b=8', (2 ** 8 + 1) / 2, 128.5);
// sanity of both expectations by my own simulation (LCG, no sec_lab)
{ let x = 12345; const rnd = () => (x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296;
  const L = 256, T = 200000; let s1 = 0, s2 = 0;
  for (let t = 0; t < T; t++) { let k = 1; while (Math.floor(rnd() * L) !== 0) k++; s1 += k; s2 += Math.floor(rnd() * L) + 1; }
  console.log('sim fresh mean', (s1 / T).toFixed(1), '(expect 256); sim fixed-enumerated mean', (s2 / T).toFixed(1), '(expect 128.5)'); }
eq('half-life 2y at 6y', 1 / 2 ** (6 / 2), 1 / 8);
eq('android 76 -> 24', '76/24', '76/24');
// toy runs: seed rule as stated in the hint (14·1000003 + i)
const SEED = 14;
function tally(kind, opt, leak) {
  const t = {}; let take = 0;
  for (let i = 0; i < N; i++) {
    const seed = SEED * 1000003 + i; let inp = SEC.machine.input(kind);
    if (leak) { // read this process (same seed => same canary and base), then craft
      const peek = SEC.machine.run(new Uint8Array(0), opt, seed); inp = Uint8Array.from(inp);
      if (opt.canary) { inp[8] = peek.canary & 0xff; inp[9] = peek.canary >> 8; }
      if (kind === 'reuse') { const tg = peek.base + 0x80; inp[12] = tg & 0xff; inp[13] = tg >> 8; }
    }
    const o = SEC.machine.run(inp, opt, seed).outcome; t[o] = (t[o] || 0) + 1; if (o === 'hijack' || o === 'runs-stack-bytes') take++;
  }
  return { t, take };
}
eq('none', tally('reuse', {}).take, 51200);
eq('canary', tally('reuse', { canary: true }).take, 1);
eq('ASLR4', tally('reuse', { aslrBits: 4 }).take, 3136);
const a8 = tally('reuse', { aslrBits: 8 }); eq('ASLR8', a8.take, 193); eq('ASLR8 crashes', a8.t.crash, 51007);
eq('canary+ASLR8', tally('reuse', { canary: true, aslrBits: 8 }).take, 0);
eq('NX + reuse hijacks', tally('reuse', { nx: true }).take, 51200);
eq('NX + inject faults', tally('inject', { nx: true }).t['fault-nx'], 51200);
eq('CFI + reuse aborts', tally('reuse', { cfi: true }).t['abort-cfi'], 51200);
{ const c8 = tally('reuse', { cfi: true, aslrBits: 8 }); eq('CFI + ASLR8: hits abort, misses crash, no takeover', [c8.t['abort-cfi'], c8.t.crash, c8.take].join('/'), '193/51007/0'); }
eq('leak canary+ASLR8', tally('reuse', { canary: true, aslrBits: 8 }, true).take, 51200);
eq('leak + NX inject faults', tally('inject', { nx: true, canary: true }, true).t['fault-nx'], 51200);
eq('leak + CFI reuse aborts', tally('reuse', { cfi: true, canary: true, aslrBits: 8 }, true).t['abort-cfi'], 51200);
eq('leak + bounds rejects', tally('reuse', { boundsCheck: true, canary: true, aslrBits: 8 }, true).t.rejected, 51200);
// widget
const pg = loadPage(PAGE);
eq('w default takeovers', pg.text('w14-tk'), '51,200 of 51,200'); eq('w default odds', pg.text('w14-p'), '1 (every attempt)'); eq('w default exp', pg.text('w14-exp'), '1');
pg.check('w14-canary', true); eq('w canary tk', pg.text('w14-tk'), '1 of 51,200'); eq('w canary odds', pg.text('w14-p'), '1 in 65,536'); eq('w canary exp', pg.text('w14-exp'), '65,536');
pg.check('w14-canary', false); pg.set('w14-aslr', 4); eq('w aslr4', pg.text('w14-tk'), '3,136 of 51,200'); eq('w aslr4 exp', pg.text('w14-exp'), '16');
pg.set('w14-aslr', 8); eq('w aslr8', pg.text('w14-tk'), '193 of 51,200'); eq('w aslr8 exp', pg.text('w14-exp'), '256');
pg.check('w14-canary', true); eq('w canary+aslr8', pg.text('w14-tk'), '0 of 51,200'); eq('w canary+aslr8 odds', pg.text('w14-p'), '1 in 16,777,216');
pg.check('w14-leak', true); eq('w leak', pg.text('w14-tk'), '51,200 of 51,200');
pg.check('w14-cfi', true); eq('w leak+cfi', pg.text('w14-tk'), '0 of 51,200'); pg.check('w14-cfi', false);
pg.check('w14-bounds', true); eq('w leak+bounds', pg.text('w14-tk'), '0 of 51,200'); eq('w leak+bounds one', pg.text('w14-one'), 'rejected'); pg.check('w14-bounds', false);
pg.set('w14-in', 'inject'); pg.check('w14-nx', true); eq('w leak+nx inject', pg.text('w14-tk'), '0 of 51,200'); eq('w leak+nx inject one', pg.text('w14-one'), 'NX fault');
pg.check('w14-leak', false); pg.check('w14-canary', false); pg.set('w14-aslr', 0); eq('w nx inject', pg.text('w14-one'), 'NX fault');
pg.set('w14-in', 'reuse'); eq('w nx reuse', pg.text('w14-tk'), '51,200 of 51,200'); pg.check('w14-nx', false);
pg.check('w14-cfi', true); eq('w cfi reuse', pg.text('w14-tk'), '0 of 51,200'); eq('w cfi one', pg.text('w14-one'), 'CFI abort');
pg.set('w14-aslr', 8); console.log('  (CFI + ASLR8 attempt 0 outcome: ' + pg.text('w14-one') + ')'); pg.check('w14-cfi', false);
const t0 = process.hrtime.bigint(); pg.set('w14-aslr', 7); pg.set('w14-aslr', 6); console.log('two fresh interactions ms', Number(process.hrtime.bigint() - t0) / 1e6);
console.log(pg.problems.length ? 'page problems: ' + pg.problems.join('; ') : 'page problems: none');
console.log(bad ? bad + ' DISAGREE' : 'ALL AGREE');
