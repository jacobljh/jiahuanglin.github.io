// w08.js — prototype for W08 「被颠倒的排行榜」 (lesson 08). Run: node tools/taste_qa/proto/w08.js
// Model (BIBLE §5 W08, re-derived; changes documented in the writer's reply):
//  - 48 fictional songs, appeal a_i = 0.1 + 0.5·mean(3 uniforms), seeded LCG (seed 15: the three best songs, 0.55/0.54/0.53, are a little
//    ahead of the rest, so "the best few" is a visible group).
//  - A world: L listeners arrive one by one; each picks one song with probability ∝ (1 + d_i)^γ (d_i = downloads on the chart);
//    after listening, downloads it with probability a_i. 8 influence worlds (LCG seeds 1000+w) + 1 independent reference world (γ = 0, seed 999).
//  - 颠倒 (Salganik & Watts 2008 idea): a settled chart (the counts of a fixed 1,000-listener independent run, seed 777, sorted) is shown
//    exactly upside down: the song with the highest appeal starts with the smallest count, the lowest-appeal song with the largest.
//    The start is fixed (it does not grow with the listeners slider), so the slider reads as "time since the flip".
//  - KPIs: rank correlation (Spearman, average ranks for ties) between appeal and NEW downloads (start excluded, BIBLE note),
//    Gini of NEW downloads, number of distinct #1 songs on the 8 charts (chart = start + new), mean chart rank of the 3 best songs.
'use strict';
function lcg(seed){ var s = seed >>> 0; return function(){ s = (1664525*s + 1013904223) >>> 0; return s/4294967296; }; }
var NS = 48, ASEED = 15, START_L = 1000;
function appeals(){ var R = lcg(ASEED), a = [], i; for(i = 0; i < NS; i++) a.push(0.1 + 0.5*(R() + R() + R())/3); return a; }
function rankOf(v, i){ var c = 1, j; for(j = 0; j < v.length; j++){ if(j === i) continue; if(v[j] > v[i]) c++; else if(v[j] === v[i]) c += 0.5; } return c; } // ties share the average place
function runWorld(a, gamma, L, seed, init, top3){
  var R = lcg(seed), d = [], add = [], w = [], tot = 0, i, l, tr = [];
  for(i = 0; i < NS; i++){ d.push(init ? init[i] : 0); add.push(0); w.push(Math.pow(1 + d[i], gamma)); tot += w[i]; }
  function b3(){ return (rankOf(d, top3[0]) + rankOf(d, top3[1]) + rankOf(d, top3[2]))/3; }
  tr.push(b3());
  for(l = 0; l < L; l++){
    var u = R()*tot; i = 0; while(i < NS - 1 && u > w[i]){ u -= w[i]; i++; }
    if(R() < a[i]){ d[i]++; add[i]++; tot -= w[i]; w[i] = Math.pow(1 + d[i], gamma); tot += w[i]; }
    if((l + 1) % 250 === 0) tr.push(b3());
  }
  return {d: d, add: add, tr: tr};
}
function gini(x){ var s = x.slice().sort(function(p, q){ return p - q; }), n = s.length, num = 0, tot = 0, i; for(i = 0; i < n; i++){ num += (2*(i + 1) - n - 1)*s[i]; tot += s[i]; } return tot ? num/(n*tot) : 0; }
function ranks(v){ var idx = v.map(function(x, i){ return [x, i]; }).sort(function(p, q){ return p[0] - q[0]; }), r = new Array(v.length), k = 0, j, m;
  while(k < idx.length){ j = k; while(j + 1 < idx.length && idx[j + 1][0] === idx[k][0]) j++; for(m = k; m <= j; m++) r[idx[m][1]] = (k + j)/2; k = j + 1; } return r; }
function pearson(x, y){ var n = x.length, mx = 0, my = 0, i, sxy = 0, sxx = 0, syy = 0; for(i = 0; i < n; i++){ mx += x[i]; my += y[i]; } mx /= n; my /= n;
  for(i = 0; i < n; i++){ sxy += (x[i] - mx)*(y[i] - my); sxx += (x[i] - mx)*(x[i] - mx); syy += (y[i] - my)*(y[i] - my); } return sxx > 0 && syy > 0 ? sxy/Math.sqrt(sxx*syy) : 0; }
function spearman(x, y){ return pearson(ranks(x), ranks(y)); }
var A = appeals();
var BYA = A.map(function(x, i){ return [x, i]; }).sort(function(p, q){ return q[0] - p[0]; }).map(function(p){ return p[1]; });
var TOP3 = BYA.slice(0, 3);
var INIT = (function(){ var ind = runWorld(A, 0, START_L, 777, null, TOP3).d.slice().sort(function(p, q){ return q - p; }), init = new Array(NS), r;
  for(r = 0; r < NS; r++) init[BYA[r]] = ind[NS - 1 - r]; return init; })();
function model(gamma, L, inverted){
  var init = inverted ? INIT : null, worlds = [], w, g = 0, rho = 0, tops = {}, ntop = 0, b3 = 0, tot = 0;
  for(w = 0; w < 8; w++) worlds.push(runWorld(A, gamma, L, 1000 + w, init, TOP3));
  var indep = runWorld(A, 0, L, 999, null, TOP3);
  for(w = 0; w < 8; w++){ var o = worlds[w]; g += gini(o.add); rho += spearman(A, o.add);
    var t = o.d.indexOf(Math.max.apply(null, o.d)); if(!tops[t]){ tops[t] = 1; ntop++; }
    b3 += o.tr[o.tr.length - 1]; tot += o.add.reduce(function(p, q){ return p + q; }, 0); }
  var rc = 0; for(w = 0; w < 8; w++) rc += spearman(A, worlds[w].d);
  return {g: g/8, rho: rho/8, rchart: rc/8, ntop: ntop, b3: b3/8, b3start: worlds[0].tr[0], tot: tot/8, rhoInd: spearman(A, indep.add), worlds: worlds, indep: indep};
}
module.exports = {model: model, A: A, INIT: INIT, TOP3: TOP3, spearman: spearman};
if(require.main === module){
  var f2 = function(x){ return x.toFixed(2); };
  console.log('appeal top 5:', BYA.slice(0, 5).map(function(i){ return A[i].toFixed(3); }).join(', '), '| min', Math.min.apply(null, A).toFixed(3),
    '| start chart counts (best song → worst):', INIT[BYA[0]], INIT[BYA[1]], INIT[BYA[2]], '…', INIT[BYA[47]], '| start chart rank corr', f2(spearman(A, INIT)));
  var P = [['p0 各听各的 γ=0', 0, 2000, false], ['p1 看得见下载数 γ=1', 1, 2000, false], ['p2 影响更强 γ=1.5', 1.5, 2000, false], ['p3 把排行榜倒过来 γ=1', 1, 2000, true]];
  P.forEach(function(p){ var o = model(p[1], p[2], p[3]);
    console.log(p[0] + ': 新下载与歌本身的相关 ' + f2(o.rho) + ' | 排行榜与歌本身的相关 ' + f2(o.rchart) + ' | 基尼 ' + f2(o.g) + ' | 不同的第一名 ' + o.ntop + '/8 | 最好的 3 首平均名次 ' + o.b3.toFixed(1) +
      ' (start ' + o.b3start.toFixed(1) + ') | new downloads/world ' + o.tot.toFixed(0) + ' | reference world rho ' + f2(o.rhoInd)); });
  console.log('\n颠倒, γ = 1, by listeners per world (the slider = time since the flip):');
  [500, 1000, 2000, 3000, 4000].forEach(function(L){ var o = model(1, L, true);
    console.log('  L=' + L + ': rho(new) ' + f2(o.rho) + ' | 最好 3 首 ' + o.b3.toFixed(1) + ' | 基尼 ' + f2(o.g) + ' | #1 ' + o.ntop + ' | chart rho ' + f2(o.worlds.reduce(function(p, w){ return p + spearman(A, w.d); }, 0)/8)); });
  console.log('\n颠倒 by γ (L = 2000):');
  [0, 0.5, 1, 1.5].forEach(function(g){ var o = model(g, 2000, true); console.log('  γ=' + g + ': rho(new) ' + f2(o.rho) + ' | 最好 3 首 ' + o.b3.toFixed(1)); });
  [0, 0.5].forEach(function(g){ var o = model(g, 2000, true); console.log('  颠倒 γ=' + g + ' chart rho ' + f2(o.rchart) + ' rho(new) ' + f2(o.rho) + ' 最好 3 首 ' + o.b3.toFixed(1)); });
  console.log('\nnot inverted, γ = 1 by L:');
  [500, 4000].forEach(function(L){ var o = model(1, L, false); console.log('  L=' + L + ': rho ' + f2(o.rho) + ' 基尼 ' + f2(o.g) + ' #1 ' + o.ntop + ' 最好 3 首 ' + o.b3.toFixed(1)); });
  console.log('γ = 0 by L:');
  [500, 4000].forEach(function(L){ var o = model(0, L, false); console.log('  L=' + L + ': rho ' + f2(o.rho) + ' 基尼 ' + f2(o.g) + ' #1 ' + o.ntop + ' 最好 3 首 ' + o.b3.toFixed(1)); });
}
if(require.main === module){
  console.log('\nKPI 每次试听后下载的比例 = new downloads / L:');
  [[0, false], [1, false], [1.5, false], [1, true], [0, true]].forEach(function(p){ var o = model(p[0], 2000, p[1]); console.log('  γ=' + p[0] + (p[1] ? ' 颠倒' : '') + ': ' + (100*o.tot/2000).toFixed(1) + '%'); });
  console.log('\nworked example in §三 (γ = 1): best song appeal', A[TOP3[0]].toFixed(2), 'start', INIT[TOP3[0]], '→ weight×appeal', ((1 + INIT[TOP3[0]])*A[TOP3[0]]).toFixed(2));
  var worst = A.indexOf(Math.min.apply(null, A)); console.log('  worst song appeal', A[worst].toFixed(2), 'start', INIT[worst], '→', ((1 + INIT[worst])*A[worst]).toFixed(2), ' ratio', (((1 + INIT[worst])*A[worst])/((1 + INIT[TOP3[0]])*A[TOP3[0]])).toFixed(2));
  console.log('self-check Q3: 甲 19 downloads appeal 0.25 → ', (20*0.25).toFixed(2), '; 乙 4 downloads appeal 0.5 →', (5*0.5).toFixed(2), '; per-own-weight growth 甲 0.25, 乙 0.5');
}
