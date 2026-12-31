// w34.js — 收官: joins 28 (gross) → 29 (split) → 23 (queue) → 24 (who pays slips). 亿元 unless noted. All 示意.
// Left out on purpose: 21/22 lottery (units are 「份」, random outcome), 30 window (its 1200 万 tickets assume "never at home";
// 28's 5.04 亿 has no home layer, 30 rounds 14.90 to 15 元), 31–33 (other markets).
'use strict';
const P = 42, POT = 950e4*42/1e8, NET = 1 - .033 - .05, FILM = NET*.43, FEE = .1, K = FILM*(1 - FEE);
const MAKE = 1.5, LOAN = .5, EQ = 1, f = (x, d = 4) => x.toFixed(d);
function run(M, r, days) {
  const G = POT*(1 - Math.exp(-M/.5))/(1 - r), N = G*1e8/P;        // 28
  const got = G*K, pl = got - MAKE - M;                             // 29
  let x = got; const q = {}; const t = (k, a) => { q[k] = Math.min(Math.max(x, 0), a); x -= q[k]; };
  t('pa', M); t('loan', LOAN*1.1); t('eq', EQ); t('prem', EQ*.2); q.rest = Math.max(x, 0); // 23
  q.inv = q.eq + q.prem + q.rest/2; q.maker = q.rest/2;
  const slip = days*120, res = Math.min(slip, 1000), bond = slip - res; // 24, 万元
  return { G, N, got, pl, q, slip, res, bond };
}
module.exports = { run, K };
const show = (n, a) => { const o = run(...a), u = v => f(v*1e8/o.N, 3);
  console.log(`${n} M=${a[0]} r=${a[1]} d=${a[2]} G=${f(o.G)} N万=${f(o.N/1e4,1)} 片方=${f(o.got)} pl=${f(o.pl)} 投资人/元=${f(o.q.inv/EQ,3)} 本金缺=${f(EQ-o.q.eq)} 制片方=${f(o.q.maker)} slip=${o.slip} 预备=${o.res} 担保=${o.bond}`);
  console.log(`   每张票: 税金=${f(P*.083,3)} 影院=${f(P*NET*.57,3)} 发行费=${f(P*FILM*FEE,3)} 宣发=${u(o.q.pa)} 贷款=${u(o.q.loan)} 投资人=${u(o.q.inv)} 制片=${u(o.q.maker)} | 总投入/票=${u(1.5+a[0])} 开发150万/票=${f(150e4/o.N,3)}`); };
if (require.main === module) {
  console.log('k', f(K, 6), '回本', f(2/K), '亿', f(2/K/P*1e4, 0), '万张; 150万/1342万 =', f(150/1342, 3));
  show('基准', [.5, .5, 6]); show('宣发翻倍', [1, .5, 6]); show('口碑更好', [.5, .65, 6]); show('拖15天', [.5, .5, 15]);
  // 反直觉: at r=.5 no marketing budget breaks even
  let b = [-9]; for (let M = .01; M <= 3; M += .001) { const p = run(M, .5, 6).pl; if (p > b[0]) b = [p, M]; }
  console.log('best M at r=.5', f(b[1], 3), 'pl', f(b[0]), 'closed M*', f(.5*Math.log(POT*K/.5/.5), 4));
  for (let i = 1; i <= 20; i++) { const o = run(i/10, .5, 6); process.stdout.write(`${i/10}:${f(o.pl,3)}/${f(o.q.inv,3)} `); } console.log();
  for (const r of [.5,.51,.52,.53,.54,.55,.56,.57,.58,.6]) { const o = run(.5, r, 6); process.stdout.write(`r${r}:${f(o.pl,3)}/${f(o.q.inv,3)} `); } console.log();
  console.log('r* outlay', f(1 - POT*(1-Math.exp(-1))*K/2), 'r* equity whole', f(1 - POT*(1-Math.exp(-1))*K/2.05), '(23: R', f(2.05/.9), 'G', f(2.05/K), ')');
  for (const r of [.4,.45,.5,.52,.55]) { let m = -9; for (let M=.1;M<=2.001;M+=.1) m=Math.max(m, run(M,r,6).pl); process.stdout.write(`max pl r${r}: ${f(m,3)} `); } console.log();
  const n = 1201; console.log('每张票成本(元): 线上', f(3500/n,2), '现场', f(7200/n,2), '后期', f(2500/n,2), '其他', f(1800/n,2), '宣发', f(5000/n,2), '合', f(20000/n,2));
  show('r.3', [.5,.3,6]); show('low', [.1,.3,20]); show('hi', [2,.8,0]); show('自测 r.6', [.5,.6,6]); show('M.9', [.9,.5,6]);
}
