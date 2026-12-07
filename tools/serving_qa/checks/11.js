// checks/11.js — every number lesson 11 quotes. Run: node tools/serving_qa/checks/11.js
// The widget's model is extracted from the page itself.
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '../../../all_lessons/llm_serving/11_the_step_loop.html'), 'utf8');
const src = html.slice(html.indexOf('/*SIM*/'), html.indexOf('/*ENDSIM*/'));
const { grid11, gridOld11, pad11, fwd11, step11, H11 } = new Function(src + '; return { grid11, gridOld11, pad11, fwd11, step11, H11 };')();
const f = (x, d) => x.toFixed(d);
console.log('§1 Llama-3.1-8B on H100: bytes at batch 1 =', f((16e9 + 1024 * 131072) / 1e9, 2), 'GB; fwd(1) =', f(fwd11(1) * 1e3, 2), 'ms; ridge batch =', f((16e9 / 3.35e12) / (2 * 8e9 / 989e12), 0));
console.log('   eager issue 400 x 15 us =', f(400 * 15e-3, 1), 'ms; avg kernel', f(fwd11(1) / 400 * 1e6, 1), 'us');
const e1 = step11(1, 'eager', 2e-3, 15e-6, false);
console.log('   sync eager step(1) =', f(e1.t * 1e3, 2), 'ms, busy', f(e1.busy * 100, 0) + '%');
const e256 = step11(256, 'eager', 2e-3, 15e-6, false);
console.log('   fwd(256) =', f(fwd11(256) * 1e3, 2), 'ms; CPU share of eager step', f(2 / (e256.t * 1e3) * 100, 1) + '%');
const g = grid11(512), o = gridOld11();
console.log('§2 v0.34.0 decode grid to 512:', g.length, 'sizes:', g.join(','));
console.log('   to 1024:', grid11(1024).length, 'sizes; old list', o.length, 'sizes');
[9, 37, 129].forEach(B => console.log(`   batch ${B}: new pads to ${pad11(B, g)}, old to ${pad11(B, o)}`));
let wn = 0, wo = 0, mn = [0, 0], mo = [0, 0];
for (let B = 1; B <= 512; B++) {
  const pn = pad11(B, g), po = pad11(B, o); wn += (pn - B) / pn; wo += (po - B) / po;
  if ((pn - B) / B > mn[0]) mn = [(pn - B) / B, B]; if ((po - B) / B > mo[0]) mo = [(po - B) / B, B];
}
console.log('   mean padded share of rows: new', f(wn / 512 * 100, 1) + '%, old', f(wo / 512 * 100, 1) + '%; worst extra rows: new', f(mn[0] * 100, 0) + '% at B=' + mn[1], ', old', f(mo[0] * 100, 0) + '% at B=' + mo[1]);
console.log('§3 block table row for 32,768 tokens at block 64:', 32768 / 64);
console.log('§4 logits row', 128256 * 4, 'B; batch 256', f(256 * 128256 * 4 / 1e6, 0), 'MB; PCIe 64 GB/s', f(256 * 128256 * 4 / 64e9 * 1e3, 2), 'ms; ids', 256 * 4, 'B');
console.log('§4 fused sampler: one unfused elementwise pass at batch 256 reads+writes', f(2 * 256 * 128256 * 4 / 1e6, 0), 'MB =', f(2 * 256 * 128256 * 4 / 3.35e12 * 1e6, 0), 'us at 3.35 TB/s');
console.log('§6 widget numbers (cpu 2 ms, 15 us/kernel):');
[1, 64, 256].forEach(B => ['eager', 'graph', 'async'].forEach(m => { const r = step11(B, m, 2e-3, 15e-6, false); console.log(`   B=${B} ${m}: ${f(r.t * 1e3, 2)} ms, ${f(r.tok, 0)} tok/s, busy ${f(r.busy * 100, 0)}%, padded ${r.Bp}`); }));
const c = step11(256, 'async', 2e-3, 15e-6, true);
console.log('   B=256 async with CPU sampling:', f(c.t * 1e3, 2), 'ms (async lost), copy', f(c.samp * 1e3, 2), 'ms');
// Gumbel-max check: empirical argmax frequencies match softmax
let s = 12345 >>> 0; const u = () => { s = (s * 1664525 + 1013904223) >>> 0; return (s + 0.5) / 4294967296; };
const z = [2.0, 1.0, 0.5, -1.0], T = 1, p = z.map(v => Math.exp(v / T)), Z = p.reduce((a, b) => a + b); const cnt = [0, 0, 0, 0], N = 200000;
for (let i = 0; i < N; i++) { let best = -1, bi = 0; z.forEach((v, j) => { const x = v / T - Math.log(-Math.log(u())); if (x > best) { best = x; bi = j; } }); cnt[bi]++; }
console.log('§4 Gumbel-max: softmax', p.map(v => f(v / Z, 3)).join(' '), '| empirical', cnt.map(c => f(c / N, 3)).join(' '));
