// w04.js — numbers for 04_expertise (prose, widget presets, self-check). node tools/taste_qa/proto/w04.js
// Model (BIBLE §5 W04 v2): 25-piece board. Real board = a sequence of familiar templates of 2–5 pieces (size uniform on 2..5,
// last one truncated); the viewer knows a template of size s with probability e^((s−1)/2) (e = 熟练度). Random board = 12 pairs + 1
// single, a pair is a recognisable chance pattern with probability 0.02·√e. Store holds C units (示意). Greedy recall: known templates,
// largest first, 1 unit each, carrying s pieces; remaining units each place one lone piece, right with probability 0.9.
// KPIs averaged over 2,000 seeded boards (seed 3, as spec_check_c) so they match the BIBLE numbers exactly.
// CHANGE: the spec KPI 「用掉几个记忆格」 always equals C (lone pieces always fill the remaining units), so the widget shows
// 「其中靠块摆对」 (pieces placed via recognised templates) instead and states C in the canvas.
function lcg(seed){ var s = seed >>> 0; return function(){ s = (1664525*s + 1013904223) >>> 0; return s/4294967296; }; }
function erf(x){ var s = x < 0 ? -1 : 1; x = Math.abs(x); var t = 1/(1 + 0.3275911*x);
  return s*(1 - (((((1.061405429*t - 1.453152027)*t) + 1.421413741)*t - 0.284496736)*t + 0.254829592)*t*Math.exp(-x*x)); }
function Phi(z){ return 0.5*(1 + erf(z/Math.SQRT2)); }
function sim(e, real, C, seed, boards){
  var R = lcg(seed), tot = 0, viaChunk = 0;
  for(var b = 0; b < boards; b++){
    var ch = [], left = 25, i;
    if(real){ while(left > 0){ var sz = Math.min(left, 2 + Math.floor(R()*4)); ch.push(R() < (e > 0 ? Math.pow(e, (sz - 1)/2) : 0) ? sz : -sz); left -= sz; } }
    else { for(i = 0; i < 12; i++) ch.push(R() < 0.02*Math.sqrt(e) ? 2 : -2); ch.push(-1); }
    var known = ch.filter(function(x){ return x > 0; }).sort(function(a, c){ return c - a; }), units = C, got = 0, gc = 0;
    for(i = 0; i < known.length; i++){ if(units <= 0) break; got += known[i]; gc += known[i]; units--; }
    for(var u = 0; u < units; u++) if(R() < 0.9) got++;
    tot += Math.min(25, got); viaChunk += Math.min(25, gc);
  }
  return {mean: tot/boards, chunk: viaChunk/boards};
}
var f2 = function(x){ return x.toFixed(2); }, f1 = function(x){ return x.toFixed(1); };
var LV = [['初学者', 0.02], ['A 级棋手', 0.33], ['大师', 0.97]];
console.log('--- C = 4, 2,000 boards, seed 3 (spec_check_c: real 4.05 / 7.83 / 16.49, random 3.66 / 3.77 / 3.89)');
LV.forEach(function(l){ var r = sim(l[1], true, 4, 3, 2000), q = sim(l[1], false, 4, 3, 2000);
  console.log(l[0] + ' e=' + l[1] + ': 真实 ' + f2(r.mean) + ' (靠块 ' + f2(r.chunk) + ', 一格 ' + f2(r.mean/4) + ')  乱摆 ' + f2(q.mean) + ' (靠块 ' + f2(q.chunk) + ', 一格 ' + f2(q.mean/4) + ')'); });
var mr = sim(0.97, true, 4, 3, 2000).mean, nr = sim(0.02, true, 4, 3, 2000).mean, mq = sim(0.97, false, 4, 3, 2000).mean, nq = sim(0.02, false, 4, 3, 2000).mean;
console.log('ratio master/novice real', f2(mr/nr), ' random', f2(mq/nq));
console.log('--- 400 boards for comparison (seed 3):', LV.map(function(l){ return f2(sim(l[1], true, 4, 3, 400).mean); }).join(' / '));
console.log('--- capacity sweep (real)');
[3, 4, 5, 6, 7].forEach(function(C){ console.log('C=' + C + ': ' + LV.map(function(l){ return l[0] + ' ' + f2(sim(l[1], true, C, 3, 2000).mean); }).join('  ') + ' | 乱摆大师 ' + f2(sim(0.97, false, C, 3, 2000).mean)); });
console.log('--- Chase & Simon (real data, for prose): first try M≈16, A≈8, B≈4; new positions 81% / 49% / 33% of pieces');
console.log('--- Evans 2013 d′ converted with lesson 02 2-AFC formula Φ(d′/√2)');
[[1, '放射科'], [1.2, '细胞学'], [0.25, '非专家 ≈0.25'], [0.23, '非专家 ≈0.23']].forEach(function(x){ console.log(x[1] + ' d′=' + x[0] + ' → ' + (100*Phi(x[0]/Math.SQRT2)).toFixed(1) + '%'); });
console.log('--- self-check');
var n4 = sim(0.02, true, 4, 3, 2000).mean, n5 = sim(0.02, true, 5, 3, 2000).mean, m4 = mr, m5 = sim(0.97, true, 5, 3, 2000).mean;
console.log('SC1 C 4→5: 初学者 ' + f1(n4) + ' → ' + f1(n5) + ' (+' + f1(n5 - n4) + ')  大师 ' + f1(m4) + ' → ' + f1(m5) + ' (+' + f1(m5 - m4) + ')');
console.log('SC2 radiologist d′=1 → 2-AFC', (100*Phi(1/Math.SQRT2)).toFixed(1) + '%; 10 pairs, P(≥9 right) =', (function(p){ var s = 0; for(var k = 9; k <= 10; k++){ var c = 1; for(var j = 0; j < k; j++) c = c*(10 - j)/(j + 1); s += c*Math.pow(p, k)*Math.pow(1 - p, 10 - k); } return (100*s).toFixed(1) + '%'; })(Phi(1/Math.SQRT2)));
