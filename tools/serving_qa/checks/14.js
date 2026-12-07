// checks/14.js — every number lesson 14 quotes. Run: node tools/serving_qa/checks/14.js
// The decode-step model is the page's own code (the /* core:begin */ ... /* core:end */ block); widget readouts via dom_probe.
const fs = require('fs'), path = require('path');
const PAGE = path.join(__dirname, '../../../all_lessons/llm_serving/14_parallel_inference.html');
const html = fs.readFileSync(PAGE, 'utf8');
const core = html.split('/* core:begin */')[1].split('/* core:end */')[0];
const { GPU, MODELS, replica, pool } = new Function(core + '; return { GPU, MODELS, replica, pool };')();
const ms = x => (x * 1e3).toFixed(2) + ' ms';

// §1
console.log('§1 weight floor 140 GB / 3.35 TB/s =', ms(140e9 / 3.35e12), ' tokens/s', (3.35e12 / 140e9).toFixed(1));
console.log('   KV per token 2*80*8*128*2 =', 2 * 80 * 8 * 128 * 2, 'B; 4096 tokens =', (327680 * 4096 / 1e9).toFixed(2), 'GB');
console.log('   ridge 989/3.35 =', (989 / 3.35).toFixed(0), 'FLOP/byte; decode intensity ~ B FLOP/byte (2 FLOP per weight per token / 2 bytes)');
// §2
console.log('§2 all-reduces per step 2*80 =', 2 * 80, '; message per token 8192*2 =', 8192 * 2, 'B =', 8192 * 2 / 1024, 'KiB');
const msg32 = 32 * 8192 * 2, perRank = msg32 * 2 * 7 / 8;
console.log('   batch 32 message', msg32 / 1024, 'KiB; per rank at N=8', (perRank / 1048576).toFixed(2), 'MiB; time at 450 GB/s', (perRank / 450e9 * 1e6).toFixed(2), 'us');
console.log('   160 calls at 10 us =', (160 * 10e-6 * 1e3).toFixed(1), 'ms');
[2, 4, 8].forEach(N => console.log(`   weight-read floor at N=${N}:`, ms(140e9 / N / 3.35e12)));
console.log('   KV per GPU per token at TP8:', 327680 / 8 / 1024, 'KiB');
const pf = 2 * 70e9 * 2048;
console.log('   prefill 2048 tok on 70B:', pf.toExponential(2), 'FLOP;', ms(pf / 989e12), 'at one GPU peak;', ms(pf / 8 / 989e12), 'over 8');
// §3 batch-1 table, 8B
const a = 10e-6, L = 4096;
[1, 8].forEach(N => { const r = pool(MODELS.l8, 8, N, 1, L, a);
  console.log(`§3 8B TP${N} x${8 / N} B=1: t ${ms(r.t)} (read ${ms(r.tMem)}, AR ${ms(r.tAR)}, ${r.nAR} calls) agg ${r.aggTokPerS.toFixed(0)} tok/s`); });
console.log('   latency ratio', (pool(MODELS.l8, 8, 1, 1, L, a).t / pool(MODELS.l8, 8, 8, 1, L, a).t).toFixed(1));
const r0a = pool(MODELS.l8, 8, 1, 1, L, 0), r0b = pool(MODELS.l8, 8, 8, 1, L, 0);
console.log('   with zero AR cost: TP1x8', r0a.aggTokPerS.toFixed(0), 'TP8', r0b.aggTokPerS.toFixed(0));
// §4 memory and batch
['l70', 'l8', 'l70f'].forEach(k => {
  const m = MODELS[k];
  console.log(`§4 ${m.name}, L=${L}, alpha 10 us:`);
  [1, 2, 4, 8].forEach(N => { const mx = replica(m, N, 1, L, a).maxB;
    const room = (GPU.hbm * GPU.usable - m.wBytes / N) / 1e9;
    if (mx < 1) { console.log(`   TP${N}: weights ${(m.wBytes / N / 1e9).toFixed(1)} GB per GPU, room ${room.toFixed(1)} GB -> does not fit`); return; }
    const p = pool(m, 8, N, mx, L, a), p32 = pool(m, 8, N, 32, L, a);
    console.log(`   TP${N}: weights/GPU ${(m.wBytes / N / 1e9).toFixed(1)} GB, room ${room.toFixed(1)} GB, max B ${mx}, at max: t ${ms(p.t)} agg ${p.aggTokPerS.toFixed(0)}; at B=32: ${p32.fits ? ms(p32.t) + ' (AR ' + ms(p32.tAR) + ')' : 'no fit'}`); });
});
console.log('   full GPU read 72 GB / 3.35 TB/s =', ms(72e9 / 3.35e12));
console.log('   8B weights: 8 copies', 8 * 16, 'GB vs 1 copy 16 GB');
// §5, §6
console.log('§5 405B BF16', 405 * 2, 'GB vs 8x80 =', 640, 'GB; FP8', 405, 'GB; TP8+PP2 holds', 16 * 80, 'GB');
console.log('§6 MHA-equivalent per layer 2*128*128 =', 2 * 128 * 128, '; /576 =', (32768 / 576).toFixed(1), '; V3 FP8 671 GB vs 640 GB');

const { loadPage } = require('../../chain/dom_probe.js');
const page = loadPage(PAGE);
if (page.problems.length) console.log('page problems:', page.problems);
const ids = ['w14-r1', 'w14-r2', 'w14-r4', 'w14-r8', 'w14-mx', 'w14-ar'];
console.log('widget default readouts:', ids.map(id => id.slice(4) + '=' + page.text(id)).join('  '));
page.set('w14-m', 'l8'); page.set('w14-b', 0);
console.log('widget 8B, batch 1:', ids.map(id => id.slice(4) + '=' + page.text(id)).join('  '));
