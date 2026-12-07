// w00 self-check arithmetic (lesson 00). node tools/med_qa/proto/w00.js
const n = Math.ceil((1.96 + 0.8416) ** 2 * (0.2 * 0.8 + 0.25 * 0.75) / 0.05 ** 2);
console.log('n per group (20% vs 25%):', n, '; years at 100/yr:', (2 * n / 100).toFixed(1), '; at 400/yr:', (2 * n / 400).toFixed(1));
