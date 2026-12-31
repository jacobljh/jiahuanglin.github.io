// r34.js — lesson 34: 《撒哈拉》 ledger from ticket to script (FACTS_real_before A1, A3, A5), million USD.
// Independent of the page's code: used to check every number quoted in the prose.
'use strict';
const N0 = 19.03, HALF = 6.41 / 2;                       // 1.22亿 / 6.41 (推算); half a ticket to the film side (估计, lesson 29)
const INC = { 票房净额: 79.5, 录像: 68.8, 电视: 26.0, 补贴: 20.4, 其他收入: 8.2 };
const AHEAD = { 宣发: 61.0, 发行费: 20.1, 录像成本: 21.9, 其他支出: 18.2 };
const PROD = { 后期特效: 10.3 + 7.3, 片场外景: 24.1 + 20.1 + 13.6 + 13.0, 演员: 18.9, 开支其他: 24.4 + 14.3, 原著等: 14.1 - 3.8, 编剧: 3.8 };
const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
function run(o) {
  const n = o.n || N0, pa = o.pa === undefined ? 61 : o.pa, prod = (o.prod || 160) + 3.8 * ((o.w || 1) - 1);
  const inc = sum(INC) * 1 + (n - N0) * HALF + (o.inc || 0), ahead = sum(AHEAD) - 61 + pa, out = ahead + prod;
  return { n, inc, out, prod, net: inc - out, per: (inc - ahead) / prod, outT: out / n, incT: inc / n, wT: 3.8 * (o.w || 1) / n };
}
const f = r => Object.entries(r).map(([k, v]) => k + '=' + v.toFixed(3)).join(' ');
if (require.main === module) {
  console.log('sums', sum(INC).toFixed(1), sum(AHEAD).toFixed(1), sum(PROD).toFixed(1), 'viewers', (122 / 6.41).toFixed(3));
  const C = { real: {}, no46s: { prod: 158 }, freePA: { pa: 0 }, double: { n: 38.06 }, stop80: { prod: 80 }, stop80w10: { prod: 80, w: 10 }, w10: { w: 10 }, w0: { w: 0.0001 }, halfPA: { pa: 30.5 }, p120: { prod: 120 }, breakN: { n: 43.46 }, p120n: { prod: 120, n: 30.98 } };
  for (const k in C) console.log(k.padEnd(10), f(run(C[k])));
  console.log('break-even extra viewers', (78.3 / HALF).toFixed(2), 'at prod 120', (38.3 / HALF).toFixed(2));
  console.log('if all income but the subsidy scales with viewers: +' + (78.3 / 182.5 * 100).toFixed(1) + '%', 'income drop that cancels 80+w10:', (45.8 / 202.9 * 100).toFixed(1) + '%');
  console.log('net box office - PA - fee', (79.5 - 61 - 20.1).toFixed(1), 'writers % of out', (3.8 / 281.2 * 100).toFixed(2), 'of prod', (3.8 / 160 * 100).toFixed(2), '80/3.8', (80 / 3.8).toFixed(1));
  for (const [k, v] of [['overrun 80', 80], ['loss', 78.3], ['prod', 160], ['PA', 61], ['novel', 10], ['ahead', 121.2], ['46s', 2]]) console.log(k, 'per ticket', (v / N0).toFixed(3));
}
module.exports = { run };
