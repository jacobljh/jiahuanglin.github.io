// w16 prototype — 「物物交换要碰多少次」
// Toy: n people, each holds ONE distinct good and wants ONE other specific good (chosen uniformly among the n-1 others).
// Every meeting = a fresh uniform draw of a counterpart (random matching; no shops, no search, no memory).
//   q = 1/(n-1)
//   Barter  : one meeting works iff counterpart holds what I want (q) AND wants what I hold (q) -> p_b = q^2
//             E[meetings] = 1/p_b = (n-1)^2
//   Money   : two trades. (1) sell my good: counterpart wants it (q) and the money is accepted (a)
//                         (2) buy the wanted good: counterpart holds it (q) and the money is accepted (a)
//             E[meetings] = 2 * 1/(q a) = 2 (n-1)/a
//   break-even a* : (n-1)^2 = 2(n-1)/a  =>  a* = 2/(n-1);   ratio barter/money = a (n-1)/2
//   fixed-wants world (lower-bound remark): P(i has a direct-swap partner) = P(w(w(i)) = i) = 1/(n-1); expected count n/(n-1)
function mulberry32(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function exact(n, a){
  var q = 1 / (n - 1), b = (n - 1) * (n - 1), m = 2 * (n - 1) / a;
  return { b: b, m: m, ratio: b / m, astar: 2 / (n - 1), ratio2: a * (n - 1) / 2 };
}
function sim(n, a, people, seed){
  var rnd = mulberry32(seed), q = 1 / (n - 1), sb = 0, sm = 0, maxb = 0, maxm = 0, i, c;
  for (i = 0; i < people; i++){
    c = 0; while (true){ c++; if (rnd() < q && rnd() < q) break; } sb += c; if (c > maxb) maxb = c;
    var d = 0;
    for (var st = 0; st < 2; st++){ c = 0; while (true){ c++; if (rnd() < q && rnd() < a) break; } d += c; }
    sm += d; if (d > maxm) maxm = d;
  }
  return { b: sb / people, m: sm / people, maxb: maxb, maxm: maxm };
}
console.log('--- closed form vs Monte Carlo (people=4000) ---');
[[3, 1], [10, 1], [10, 0.5], [30, 0.05], [100, 1], [100, 0.2], [100, 0.01]].forEach(function(c){
  var e = exact(c[0], c[1]), s = sim(c[0], c[1], 4000, 1234 + c[0]);
  console.log('n=' + c[0], 'a=' + c[1], '| barter exact', e.b.toFixed(1), 'sim', s.b.toFixed(1), '| money exact', e.m.toFixed(1), 'sim', s.m.toFixed(1),
    '| ratio', e.ratio.toFixed(3), '= a(n-1)/2', e.ratio2.toFixed(3), '| a*', (100 * e.astar).toFixed(2) + '%');
});
console.log('--- break-even check: at a = a*, barter == money ---');
[3, 10, 30, 100, 200].forEach(function(n){ var as = 2 / (n - 1), e = exact(n, as); console.log('n=' + n, 'a*=' + as.toFixed(5), 'barter', e.b, 'money', e.m.toFixed(3)); });
console.log('--- fixed-wants world: how many people can ever do a direct swap? ---');
function fixedWorld(n, trials, seed){
  var rnd = mulberry32(seed), tot = 0;
  for (var t = 0; t < trials; t++){
    var w = []; for (var i = 0; i < n; i++){ var j = Math.floor(rnd() * (n - 1)); if (j >= i) j++; w.push(j); }
    for (var k = 0; k < n; k++) if (w[w[k]] === k) tot++;
  }
  return tot / trials;
}
[3, 10, 100, 200].forEach(function(n){ console.log('n=' + n, 'simulated mean # with a direct partner', fixedWorld(n, 20000, 99 + n).toFixed(3), 'formula n/(n-1)', (n / (n - 1)).toFixed(3)); });
console.log('--- unit of account: pairwise prices vs one numeraire ---');
[10, 100].forEach(function(n){ console.log('n=' + n, 'pairs', n * (n - 1) / 2, 'with a unit', n - 1); });
console.log('--- key numbers for the prose ---');
[10, 100].forEach(function(n){ var e = exact(n, 1); console.log('n=' + n, 'barter', e.b, 'money(a=1)', e.m, 'ratio', e.ratio, 'a*', (100 * e.astar).toFixed(2) + '%'); });
console.log('growth 10->100: barter x', (99 * 99) / (9 * 9), 'money x', (2 * 99) / (2 * 9));
console.log('credit collapse n=100 a=0.01: barter', exact(100, 0.01).b, 'money', exact(100, 0.01).m, 'ratio', exact(100, 0.01).ratio.toFixed(3));
console.log('credit collapse n=30 a=0.05:  barter', exact(30, 0.05).b, 'money', exact(30, 0.05).m, 'ratio', exact(30, 0.05).ratio.toFixed(3), 'a*', (100 * 2 / 29).toFixed(2) + '%');
