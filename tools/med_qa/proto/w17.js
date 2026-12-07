// w17.js — prototype for lesson 17 「一笔预算」 (node tools/med_qa/proto/w17.js)
// Fictional menu (示意, 万元): per-person cost, per-person QALY, eligible people. Same menu as spec_check3.js.
'use strict';
var MENU = [
  {k: 'A', name: '便宜的预防针', cost: 0.05, q: 0.02, n: 100000},
  {k: 'B', name: '常见手术', cost: 3, q: 1.5, n: 2000},
  {k: 'C', name: '慢病药（一年）', cost: 1, q: 0.15, n: 20000},
  {k: 'D', name: '昂贵的新药', cost: 60, q: 1.2, n: 100},
  {k: 'E', name: '筛查项目', cost: 0.2, q: 0.01, n: 50000},
  {k: 'F', name: '罕见病基因疗法', cost: 1500, q: 8, n: 5}
];
MENU.forEach(function(m){ m.icer = m.cost/m.q; });
function order(strategy){
  var byIcer = MENU.slice().sort(function(a, b){ return a.icer - b.icer; });
  if(strategy === 'greedy') return byIcer;
  return [MENU[5], MENU[3]].concat(byIcer.filter(function(m){ return m !== MENU[5] && m !== MENU[3]; }));
}
function allocate(budget, strategy){
  var left = budget, Q = 0, people = 0, maxIcer = 0, funded = {}, last = null;
  order(strategy).forEach(function(m){ var can = Math.min(m.n, Math.floor(left/m.cost + 1e-9)); funded[m.k] = Math.max(0, can); if(can <= 0) return; left -= can*m.cost; Q += can*m.q; people += can; if(m.icer > maxIcer) maxIcer = m.icer; last = m; });
  return {Q: Q, people: people, left: left, maxIcer: maxIcer, lastIcer: last ? last.icer : null, funded: funded};
}
MENU.forEach(function(m){ console.log(m.k, m.name, 'ICER', m.icer.toFixed(2), 'total cost', m.cost*m.n, 'total QALY', m.q*m.n); });
[5000, 10000, 13500, 20000, 30000, 40000, 50000, 54500, 60000].forEach(function(B){
  var g = allocate(B, 'greedy'), r = allocate(B, 'rescue');
  console.log('budget', B, '| greedy Q', g.Q.toFixed(0), 'people', g.people, 'maxICER', g.maxIcer.toFixed(2), 'left', g.left.toFixed(0), JSON.stringify(g.funded), '| rescue Q', r.Q.toFixed(0), 'people', r.people, 'maxICER', r.maxIcer.toFixed(2), 'left', r.left.toFixed(0), JSON.stringify(r.funded), '| diff', (g.Q - r.Q).toFixed(0));
});
console.log('ratio QALY 2亿 rescue/greedy', (3360/6350).toFixed(3), 'people', (12105/111000).toFixed(3));
console.log('total all', MENU.reduce(function(s, m){ return s + m.cost*m.n; }, 0), 'QALY all', MENU.reduce(function(s, m){ return s + m.q*m.n; }, 0));
// F+D cost and QALY
console.log('F+D cost', 1500*5 + 60*100, 'QALY', 8*5 + 1.2*100, '; same money on greedy front (B then A then C) buys', allocate(13500, 'greedy').Q.toFixed(0));
// Claxton arithmetic
console.log('Claxton 30000/12936', (30000/12936).toFixed(2), '; 20000/12936', (20000/12936).toFixed(2));
console.log('opp cost 10/1.3', (10/1.3).toFixed(1));
// self-check Q1
console.log('self-check ICER 6/0.4', 6/0.4, ' lost elsewhere 15/2', 15/2);
// QALY example: 2 years at 0.5
console.log('2y × 0.5 =', 2*0.5);
// ICER worked example in prose: new drug +6万 for +0.2 QALY → 30万/QALY
console.log('prose ICER 6/0.2', 6/0.2);
