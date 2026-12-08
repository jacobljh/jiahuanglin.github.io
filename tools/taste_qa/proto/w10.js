// w10.js — prototype for W10 「一个标志说明了什么」 (lesson 10). Run: node tools/taste_qa/proto/w10.js
// Bayes for a marker X: P(圈内 | 有 X) = b·a_in / (b·a_in + (1 − b)·a_out); likelihood ratio LR = a_in / a_out.
// Odds form (lesson 03's 先验 × 证据): posterior odds = prior odds × LR, prior odds = b/(1 − b).
'use strict';
function w10(b, ai, ao){
  var hin = b*ai, hout = (1 - b)*ao, H = hin + hout;
  return {p: H > 0 ? hin/H : null, lr: ao > 0 ? ai/ao : null, outShare: H > 0 ? hout/H : null, base: b, holders: H};
}
module.exports = {w10: w10};
if(require.main === module){
  var pct = function(x){ return x === null ? '—' : (100*x).toFixed(1) + '%'; };
  [['p0 小圈子的标志', 0.1, 0.6, 0.02], ['p1 外人学去一些', 0.1, 0.6, 0.1], ['p2 外人学去很多', 0.1, 0.6, 0.3], ['p3 人人都有', 0.1, 0.9, 0.9]].forEach(function(p){
    var o = w10(p[1], p[2], p[3]); console.log(p[0] + ': P(圈内|X) ' + pct(o.p) + ' | LR ' + (o.lr === null ? '—' : o.lr.toFixed(1)) + ' | 外人占 ' + pct(o.outShare) + ' | 基率 ' + pct(o.base) +
      ' | odds check ' + ((p[1]/(1 - p[1]))*(p[2]/p[3])).toFixed(3) + ' → ' + pct(((p[1]/(1 - p[1]))*(p[2]/p[3]))/(1 + (p[1]/(1 - p[1]))*(p[2]/p[3])))); });
  console.log('\nsweep a_out (b=0.1, a_in=0.6):'); [0.02, 0.05, 0.1, 0.2, 0.3, 0.6].forEach(function(ao){ var o = w10(0.1, 0.6, ao); console.log('  a_out=' + ao + ' P=' + pct(o.p) + ' LR=' + o.lr.toFixed(1)); });
  console.log('\nself-check:');
  var s1 = w10(0.3, 0.6, 0.1); console.log('  circle 10% → 30% (a_in .6, a_out .1): P', pct(s1.p), 'LR', s1.lr.toFixed(1));
  var s2 = w10(0.1, 0.3, 0.02); console.log('  insiders drop to a_in 0.3 (a_out .02): P', pct(s2.p), 'LR', s2.lr.toFixed(1));
  var s3 = w10(0.1, 0.6, 0.05); console.log('  a_out .05: P', pct(s3.p));
  var s4 = w10(0.02, 0.6, 0.02); console.log('  tiny circle b=.02 a_in .6 a_out .02: P', pct(s4.p), 'LR', s4.lr.toFixed(1));
  // dot grid counts at 400 people for the presets
  [[0.1, 0.6, 0.02], [0.1, 0.6, 0.1], [0.1, 0.6, 0.3], [0.1, 0.9, 0.9]].forEach(function(p){ var nin = Math.round(400*p[0]), hin = Math.round(nin*p[1]), hout = Math.round((400 - nin)*p[2]);
    console.log('  grid b=' + p[0] + ': insiders ' + nin + ', insider holders ' + hin + ', outsider holders ' + hout + ' → ' + pct(hin/(hin + hout))); });
}
if(require.main === module){
  var p2 = function(x){ return (100*x).toFixed(1) + '%'; };
  var a = w10(0.1, 0.3, 0.1); console.log('  outsiders at 10%, insiders drop 60% → 30%: P', p2(a.p), 'LR', a.lr.toFixed(1));
  console.log('  odds example: prior odds 0.1/0.9 =', (0.1/0.9).toFixed(3), '× LR 30 =', (30*0.1/0.9).toFixed(3), '→ P =', p2((30*0.1/0.9)/(1 + 30*0.1/0.9)));
}
