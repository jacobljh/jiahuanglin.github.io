// checks/10.js — every number lesson 10 quotes. Run: node tools/serving_qa/checks/10.js
// The widget's model is extracted from the page itself.
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '../../../all_lessons/llm_serving/10_kv_beyond_hbm.html'), 'utf8');
const src = html.slice(html.indexOf('/*SIM*/'), html.indexOf('/*ENDSIM*/'));
const { MODELS10, flops10, recompute10, load10, breakeven10 } = new Function(src + '; return { MODELS10, flops10, recompute10, load10, breakeven10 };')();
const f = (x, d) => x.toFixed(d), E = 0.5;
const m70 = MODELS10['70b'];
console.log('§1 8xH100, 70B BF16: cache space', 640 - 140, 'GB ->', f(500e9 / m70.kv / 1e6, 2), 'M tokens =', f(500e9 / m70.kv / 32768, 1), 'conversations of 32,768');
console.log('   per TB:', f(1e12 / m70.kv / 1e6, 2), 'M tokens; ratio to HBM', f((1e12 / m70.kv) / (500e9 / m70.kv), 2));
console.log('   DeepSeek on-disk hits 342/608 =', f(342 / 608 * 100, 1) + '%');
console.log('§2 break-even table (e = 50%, F = 989 TFLOPS):');
for (const k of ['8b', '70b', 'v3']) {
  const m = MODELS10[k];
  console.log(`  ${m.name}: KiB/token ${f(m.kv / 1024, 1)}, 2N ${m.lin / 1e9} GFLOP, bytes/FLOP ${f(m.kv / m.lin * 1e6, 2)} µB, BW* @512 ${f(breakeven10(m, 512, E) / 1e9, 2)} @1000 ${f(breakeven10(m, 1000, E) / 1e9, 2)} @32768 ${f(breakeven10(m, 32768, E) / 1e9, 2)} @131072 ${f(breakeven10(m, 131072, E) / 1e9, 2)} GB/s`);
}
const L = 32768;
console.log('§2 worked case 70B, 32,768 tokens: KV', f(m70.kv * L / 1e9, 1), 'GB; FLOPs', flops10(m70, L).toExponential(2), '; attention adds', f(m70.attn * L / m70.lin * 100, 0) + '%');
console.log('   recompute on 8 GPUs', f(recompute10(m70, L, E) / 8, 2), 's; 8x PCIe', f(load10(m70, L, 8 * 64e9) * 1e3, 1), 'ms; one NIC', f(load10(m70, L, 50e9) * 1e3, 0), 'ms; ratio vs one NIC', f(recompute10(m70, L, E) / 8 / load10(m70, L, 50e9), 2));
console.log('widget default (70B, 32,768, 50%, your link 1 GB/s): recompute', f(recompute10(m70, L, E), 2), 's; PCIe', f(load10(m70, L, 64e9) * 1e3, 0), 'ms; ratio', f(recompute10(m70, L, E) / load10(m70, L, 64e9), 0),
  '; at 1 GB/s', f(load10(m70, L, 1e9), 2), 's ratio', f(recompute10(m70, L, E) / load10(m70, L, 1e9), 2), '; attention share of recompute', f(m70.attn * L * L / flops10(m70, L) * 100, 0) + '%');
console.log('   NVMe 5 GB/s beats recompute at every length 512..262144? 70B', [512, 1024, 262144].every(l => load10(m70, l, 5e9) < recompute10(m70, l, E)), 'V3', [512].every(l => load10(MODELS10.v3, l, 5e9) < recompute10(MODELS10.v3, l, E)), '8B@512', load10(MODELS10['8b'], 512, 5e9) < recompute10(MODELS10['8b'], 512, E));
console.log('§4 round-robin hit share with R = 8:', f(100 / 8, 1) + '%');
