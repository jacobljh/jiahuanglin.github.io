// w15.js — prototype for W15 「沿着关系网长大」. node tools/rel_qa/proto/w15.js
// N_{t+1} = N + N·k·(1−ins)·p·(1 − N/P) + cold − a·N   (示意)
'use strict';
const pc = x => (x * 100).toFixed(1) + '%';
function run(o) {
  let N = o.N0, viaTie = 0, viaCold = 0; const tr = [N];
  for (let t = 0; t < o.Y; t++) {
    const tie = Math.max(0, N * o.k * (1 - o.ins) * o.p * (1 - N / o.P));
    viaTie += tie; viaCold += o.cold;
    N = Math.max(0, N + tie + o.cold - o.a * N); tr.push(N);
  }
  return { N, tr, dec: tr[10] / tr[0] - 1, tie: viaTie / (viaTie + viaCold || 1), net: o.k * (1 - o.ins) * o.p - o.a, ceil: o.a > 0 ? o.cold / o.a : Infinity };
}
const D = { N0: 1000, k: 8, ins: 0.3, p: 0.011, cold: 5, a: 0.03, P: 6e7, Y: 260 };
const cases = [['默认', D], ['只靠陌生人 k=0', { ...D, k: 0 }], ['陌生人x10 k=0 cold=50', { ...D, k: 0, cold: 50 }], ['封闭 ins=0.8', { ...D, ins: 0.8 }],
  ['a=0.06', { ...D, a: 0.06 }], ['p 减半 0.0055', { ...D, p: 0.0055 }], ['p=0.02', { ...D, p: 0.02 }], ['ins=0.6', { ...D, ins: 0.6 }], ['ins=0.7', { ...D, ins: 0.7 }], ['默认+cold=50', { ...D, cold: 50 }]];
for (const [nm, o] of cases) {
  const r = run(o);
  console.log(nm.padEnd(24), 'yr10', Math.round(r.tr[10]), 'yr50', Math.round(r.tr[50]), 'yr100', Math.round(r.tr[100]), 'yr260', Math.round(r.N),
    '| dec1', pc(r.dec), '| net/member/yr', (r.net * 100).toFixed(2) + '%', '| ties', pc(r.tie), '| ceil', Math.round(r.ceil));
}
// critical insularity: growth iff k(1-ins)p > a
console.log('ins_c =', (1 - D.a / (D.k * D.p)).toFixed(3));
console.log('per-tie per-year 1.1% -> per member per year converts', (D.k * (1 - D.ins) * D.p).toFixed(4));
// doubling time at net 3.16%/yr
const g = D.k * (1 - D.ins) * D.p - D.a; console.log('doubling yrs', (Math.log(2) / Math.log(1 + g)).toFixed(1));
// self-check: Barker-style attrition (5% left after a year) isn't 'a'; but compute decade growth 40% ~ annual
console.log('40%/decade =', pc(Math.pow(1.4, 0.1) - 1), '/yr');
// years for default to reach 1e6
{ let N = D.N0, t = 0; while (N < 1e6 && t < 400) { N = N + Math.max(0, N * D.k * (1 - D.ins) * D.p * (1 - N / D.P)) + D.cold - D.a * N; t++; } console.log('default reaches 1M in yr', t); }
