// w29.js — 一张票怎么分 (canon; 10% 代理费 is an assumption)
'use strict';
const f = (x, d = 2) => x.toFixed(d);
function split(P, fee, s = .43) { const tax = P*.033, fund = P*.05, net = P - tax - fund, cin = net*(1 - s), film = net*s, ag = film*fee; return { tax, fund, net, cin, film, ag, prod: film - ag, k: (film - ag)/P }; }
const b = split(42, .1); console.log('42元', JSON.stringify(b, (k, v) => typeof v === 'number' ? +v.toFixed(4) : v));
for (const [G, F, M] of [[5,1.5,.5],[5.04,1.5,.5],[6.9,1.5,1],[7.2,1.5,.5],[15,1.5,.5]]) console.log(`G=${G} F=${F} M=${M} net=${f(G*b.k)} P/L=${f(G*b.k-F-M)} BE=${f((F+M)/b.k)} tickets万=${f((F+M)/b.k/42*1e4,0)}`);
const c = split(42, .1, .45); console.log('45%: k', f(c.k, 4), 'BE', f(2/c.k)); const d = split(42, 0); console.log('no fee BE', f(2/d.k));
console.log('BE/F', f(2/b.k/1.5), 'BE/total', f(1/b.k), '2.5x@45%', f(2.5*.45, 3), 'full', f(1.5/.45), '1亿票房 每2个点', f(1*.917*.02*1e4, 0), '万');
console.log('AMC ticket', f(48.489-16.713-5.248, 3), 'rent share', f(100*12.752/26.528, 1), 'food margin', f(100*(1-3.27/16.713), 1), 'after rent', f(26.528-12.752), 'food after cost', f(16.713-3.27));
