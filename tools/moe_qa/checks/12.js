// checks/12.js — every number lesson 12 quotes. Run: node tools/moe_qa/checks/12.js
// The roofline model is the page's own code (the /* core:begin */ ... /* core:end */ block), run here; the widget's
// readouts at its default setting are read back through dom_probe.
const fs = require('fs'), path = require('path');
const PAGE = path.join(__dirname, '../../../all_lessons/moe/12_serving_moe.html');
const html = fs.readFileSync(PAGE, 'utf8');
const core = html.split('/* core:begin */')[1].split('/* core:end */')[0];
const { HW, FMT, PE, layer } = new Function(core + '; return { HW, FMT, PE, layer };')();

console.log('expert weights 3*7168*2048 =', PE.toLocaleString('en-US'), '=', (PE / 1e6).toFixed(1), 'M; BF16', (PE * 2 / 1e6).toFixed(1), 'MB');
console.log('B=1, 8 experts: bytes', (8 * PE * 2 / 1e6).toFixed(1), 'MB, FLOPs', (8 * 2 * PE / 1e6).toFixed(1), 'M, intensity 1 FLOP/byte; share of ridge', (100 / (989 / 3.35)).toFixed(2) + '%');
console.log('ridge H100', (989e12 / 3.35e12).toFixed(1), 'FLOP/byte; GB200', (2.5e15 / 8e12).toFixed(1));
[['dense', 1, 1], ['Mixtral 8x7B', 8, 2], ['Qwen3-235B-A22B', 128, 8], ['DeepSeek-V3', 256, 8], ['gpt-oss-120b', 128, 4], ['Kimi K2', 384, 8]].forEach(m => {
  console.log(`  ${m[0].padEnd(16)} E/k ${String(m[1] / m[2]).padStart(2)}  B at ridge H100 BF16 ${layer(1, m[1], m[2], 1, HW.h100, FMT.bf16).bRidge.toFixed(0).padStart(6)}  GB200 ${layer(1, m[1], m[2], 1, HW.gb200, FMT.bf16).bRidge.toFixed(0)}`);
});
console.log('B at ridge, 256/8, H100: FP8', layer(1, 256, 8, 1, HW.h100, FMT.fp8).bRidge.toFixed(0), ' MXFP4 weights + BF16 math', layer(1, 256, 8, 1, HW.h100, FMT.mxfp4).bRidge.toFixed(0));
console.log('H800 roofline == H100 roofline:', HW.h800.peak === HW.h100.peak && HW.h800.bw === HW.h100.bw);

console.log('widget defaults (H800, FP8, E 256, k 8, EP 144):');
[4096, 32768].forEach(B => { const L = layer(B, 256, 8, 144, HW.h800, FMT.fp8);
  console.log(`  B ${B}: tokens/expert ${L.perExpert}  layer ${(L.t * 1e6).toFixed(1)} us  ${L.tMem >= L.tCmp ? 'memory' : 'compute'}-bound`); });
console.log('EP sweep at B = 9447 (FP8, 58 MoE layers):');
[8, 32, 144, 320].forEach(G => { const L = layer(9447, 256, 8, G, HW.h800, FMT.fp8);
  console.log(`  EP ${String(G).padStart(3)}: experts/GPU ${L.slots}  routed weights ${L.weightGB.toFixed(2)} GB  sequences/GPU ${L.seqPerGPU.toFixed(0)}`); });
console.log('slots: 256 + 32 =', 256 + 32, '= 32 x 9 =', 32 * 9, '= 144 x 2 =', 144 * 2);
const t144 = layer(4096, 256, 8, 144, HW.h800, FMT.fp8).tMem * 1e6;
console.log('DeepEP low-latency (EP8 163/318 us, EP256 194/360 us) vs', t144.toFixed(1), 'us: ratios', (163 / t144).toFixed(1), 'to', (360 / t144).toFixed(1));
console.log('gpt-oss-120b in BF16:', (116.8 * 2).toFixed(1), 'GB; checkpoint 60.8 GiB =', (60.8 * Math.pow(2, 30) / 1e9).toFixed(1), 'GB; BF16 bytes / MXFP4 bytes', (2 / (4.25 / 8)).toFixed(2));
// economics (DeepSeek inference overview, 24 h)
console.log('cost/day', (226.75 * 8 * 24 * 2).toLocaleString('en-US'), ' cache-hit share', (100 * 342 / 608).toFixed(1) + '%',
  ' margin', ((562027 - 87072) / 87072 * 100).toFixed(0) + '%', ' revenue/cost', (562027 / 87072).toFixed(2));
const perGPU = 14800 / 8;
console.log('decode tokens/s per GPU', perGPU, ' sequences per GPU at 22..20 tok/s', (perGPU / 22).toFixed(1), '..', (perGPU / 20).toFixed(1),
  ' x144 tokens per step', Math.round(144 * perGPU / 22), '..', Math.round(144 * perGPU / 20));

const { loadPage } = require('../../chain/dom_probe.js');
const page = loadPage(PAGE);
if (page.problems.length) console.log('page problems:', page.problems);
const ids = ['w12-t', 'w12-i', 'w12-bd', 'w12-r', 'w12-s', 'w12-w', 'w12-l', 'w12-u'];
console.log('widget default readouts:', ids.map(id => id.slice(4) + '=' + page.text(id)).join('  '));
page.set('w12-b', 15); console.log('widget B=32768:', page.text('w12-bd'), page.text('w12-l'), 'us');
page.set('w12-f', 'mxfp4'); console.log('widget MXFP4 B at ridge:', page.text('w12-r'));
// §3/§5: replicas at EP144 (288 slots for 256 experts) move the crossing of the two lines
{ const a = layer(1, 256, 8, 144, HW.h800, FMT.fp8), b = layer(1, 256, 8, 144, HW.h800, FMT.mxfp4);
  console.log('EP144 ridge with replicas: FP8', a.bRidge.toFixed(0), ' MXFP4+BF16 math', b.bRidge.toFixed(0), ' factor 288/256 =', (288 / 256).toFixed(3),
    ' check 9447*288/256 =', (layer(1, 256, 8, 1, HW.h100, FMT.bf16).bRidge * 288 / 256).toFixed(0));
  const x = layer(a.bRidge, 256, 8, 144, HW.h800, FMT.fp8); console.log('  at that B: tMem', (x.tMem * 1e6).toFixed(2), 'us  tCmp', (x.tCmp * 1e6).toFixed(2), 'us'); }
