// w18.js — prototype for lesson 18 「新闻解码器」 (node tools/med_qa/proto/w18.js)
'use strict';
var BASE = [0.001, 0.002, 0.003, 0.005, 0.01, 0.02, 0.03, 0.05, 0.1, 0.15, 0.2, 0.3];
function E(rr){ var r = rr >= 1 ? rr : 1/rr; return r + Math.sqrt(r*(r - 1)); }
function decode(dir, rel, p0){
  var rr = dir === 'down' ? 1 - rel : 1 + rel, p1 = Math.min(1, p0*rr), d = p1 - p0, rrEff = p1/p0;
  return {rr: rrEff, p1: p1, per1000: 1000*d, n: Math.round(1/Math.abs(d)), E: E(rrEff), before: Math.round(1000*p0), after: Math.round(1000*p1)};
}
function show(lab, dir, rel, p0){ var r = decode(dir, rel, p0); console.log(lab.padEnd(36), 'RR', r.rr.toFixed(3), 'per1000', r.per1000.toFixed(2), 'N', r.n, 'E', r.E.toFixed(2), 'before/after per 1000', r.before, r.after); }
show('halved, 2/1000', 'down', 0.5, 0.002);
show('halved, 20%', 'down', 0.5, 0.2);
show('+30% obs, 1%', 'up', 0.3, 0.01);
show('-20%, 10%', 'down', 0.2, 0.1);
show('self-check -40% obs, 5%', 'down', 0.4, 0.05);
show('self-check +300%, 0.1%', 'up', 3, 0.001);
show('+300%, 30% (cap)', 'up', 3, 0.3);
show('halved 0.1%', 'down', 0.5, 0.001);
show('-90% 30%', 'down', 0.9, 0.3);
show('+100% 0.2%', 'up', 1, 0.002);
// Sumner arithmetic: none needed beyond FACTS.
