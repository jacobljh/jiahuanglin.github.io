// checks/09.js — every number lesson 09 quotes. Run: node tools/serving_qa/checks/09.js
// The widget's simulator is extracted from the page itself, so the numbers below are the widget's numbers.
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '../../../all_lessons/llm_serving/09_prefix_caching.html'), 'utf8');
const src = html.slice(html.indexOf('/*SIM*/'), html.indexOf('/*ENDSIM*/'));
const { sim09, ceiling09 } = new Function(src + '; return { sim09, ceiling09 };')();
const f = (x, d) => x.toFixed(d);

console.log('§1 shared system prompt, Llama-3.1-70B (FACTS B11: 327,680 B/token; 2N FLOPs with N = 70e9)');
const kv = 2 * 80 * 8 * 128 * 2, F = 2 * 70e9, eff = 0.5 * 989e12, P = 2500, n = 32;
console.log('  KV/token', kv, 'B; prompt KV', f(kv * P / 1e6, 1), 'MB; x32', f(kv * P * n / 1e9, 1), 'GB; saved', f(kv * P * (n - 1) / 1e9, 1), 'GB');
console.log('  prompt FLOPs', F * P, '; x32', F * P * n, '; H100-s at 50% of 989 TF:', f(F * P / eff, 2), 'per request,', f(F * P * n / eff, 1), 'for 32, saved', f(F * P * (n - 1) / eff, 1));
console.log('  attention share at 2,500 tokens (2·layers·d_q·L² / 2N·L):', f(2 * 80 * 8192 * P * P / (F * P) * 100, 1) + '%');
console.log('§3 block alignment, divergence at 1,208');
[16, 64].forEach(B => console.log(`  B=${B}: reused ${Math.floor(1208 / B) * B}, recomputed ${1208 - Math.floor(1208 / B) * B}, expected loss (B-1)/2 = ${(B - 1) / 2}`));
console.log('  56 tokens:', f(56 * F / 1e12, 2), 'TFLOPs,', f(56 * F / eff * 1e3, 1), 'ms at the assumed rate');
console.log('§4 trie nodes for 2,500 + 85 + 22 + 19 tokens:', 2500 + 85 + 22 + 19);
console.log('§5 widget (12 prefixes, 10 arrivals/step, budget 8,192):');
[2000, 4000, 8000, 16000, 32000, 64000].forEach(cap => {
  const a = sim09(12, 10, cap, 'lpm'), b = sim09(12, 10, cap, 'fcfs');
  console.log(`  cap ${cap} (${f(cap * kv / 1e9, 2)} GB): LPM ${f(a.hit * 100, 1)}% steps ${a.steps} wait ${f(a.meanWait, 1)}/${a.maxWait} | FCFS ${f(b.hit * 100, 1)}% steps ${b.steps} wait ${f(b.meanWait, 1)}/${b.maxWait}  ratio ${f(a.hit / b.hit, 2)}`);
});
console.log('  ceiling', f(ceiling09(12, 10) * 100, 1) + '%');
