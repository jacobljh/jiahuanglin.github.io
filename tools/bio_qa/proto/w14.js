// w14.js — prototype of the lesson-14 widget (能量金字塔) and the self-check arithmetic.
// Model: energy reaching trophic level n: E_n = NPP · e^(n−1) (level 1 = plants).
// Per-individual need of the top animal: a·M^b, a = 70 (示意), b = 0.75 (Kleiber 1932, FACTS 14 架构师补核; exponent debated).
// Individuals supported = E_n / need. Longest chain for body mass M: max n with E_n/need ≥ 1.
'use strict';
const A = 70, B = 0.75;
const need = M => A * Math.pow(M, B);
const count = (NPP, e, n, M) => NPP * Math.pow(e, n - 1) / need(M);
const longest = (NPP, e, M) => { let n = 1; while (n < 12 && count(NPP, e, n + 1, M) >= 1) n++; return n; };
for (const e of [0.05, 0.1, 0.2]) console.log(`e=${e}: level 1..6 shares = ${[1,2,3,4,5,6].map(n => (Math.pow(e, n - 1) * 100).toPrecision(2) + '%').join(' / ')}; 1/e=${(1/e).toFixed(0)}`);
for (const [lab, NPP, e, n, M] of [['一成定律', 1e6, 0.1, 3, 50], ['高效', 1e6, 0.2, 3, 50], ['低效', 1e6, 0.05, 3, 50], ['大猫', 1e6, 0.1, 3, 200], ['n4 M200', 1e6, 0.1, 4, 200], ['n4 M50', 1e6, 0.1, 4, 50], ['n2 M50', 1e6, 0.1, 2, 50], ['n2 M200', 1e6, 0.1, 2, 200]]) {
  console.log(`${lab}: need=${need(M).toFixed(0)} count=${count(NPP, e, n, M).toFixed(2)} longest=${longest(NPP, e, M)}`);
}
console.log('Kleiber: 2^0.75 =', Math.pow(2, 0.75).toFixed(3), '; 4^0.75 =', Math.pow(4, 0.75).toFixed(3), '; per-kg need 200 vs 50 kg:', (Math.pow(4, -0.25)).toFixed(3));
console.log('Bar-On 2018: plants share', (450 / 550 * 100).toFixed(1) + '%', 'animals', (2 / 550 * 100).toFixed(2) + '%', '; humans+livestock / wild mammals', (0.16 / 0.007).toFixed(1), '; humans / wild mammals', (0.06 / 0.007).toFixed(1));
console.log('Field 1998: 104.9 Pg C = ', 104.9 * 1e15 / 1e6 / 1e8, '亿吨');
// self-check
console.log('Q1: level 2 vs level 4 at e=10%: ratio', (1 / (0.1 * 0.1)).toFixed(0));
console.log('Q2: n=3,e=10%, M 50→100: count', count(1e6, 0.1, 3, 100).toFixed(2), 'vs', count(1e6, 0.1, 3, 50).toFixed(2), 'ratio', (count(1e6,0.1,3,50)/count(1e6,0.1,3,100)).toFixed(3));
console.log('cat preset at e=20%:', count(1e6, 0.2, 3, 200).toFixed(2), '; at e=5%:', count(1e6, 0.05, 3, 200).toFixed(2));
console.log('NPP x10 at n=4,M=200:', count(1e7, 0.1, 4, 200).toFixed(2), 'longest', longest(1e7, 0.1, 200));
console.log('area for one at n=4 M=200 (1/count):', (1 / count(1e6, 0.1, 4, 200)).toFixed(1));
