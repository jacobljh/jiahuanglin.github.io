#!/usr/bin/env node
// w07.js — prototype of the 07_behavioral_evidence linkage widget (same model as spec_check W07) + self-check numbers.
'use strict';
function Phi(x){ var t=1/(1+0.2316419*Math.abs(x)), d=0.3989423*Math.exp(-x*x/2);
  var p=d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274)))); return x>0?1-p:p; }
function w07(N,m,d,c){ var total=N*(N-1)/2, same=N*(m-1)/2, H=1-Phi(c-d), F=1-Phi(c), TP=same*H, FP=(total-same)*F;
  return {total:total, same:same, H:H, F:F, TP:TP, FP:FP, flagged:TP+FP, ppv:TP/(TP+FP), miss:same-TP, br:same/total}; }
function show(k,N,m,d,c){ var r=w07(N,m,d,c); console.log(k.padEnd(16), 'pairs', r.total, '| same', r.same, '| base', (100*r.br).toFixed(3)+'%',
  '| H', (100*r.H).toFixed(1)+'%', 'F', (100*r.F).toFixed(2)+'%', '| TP', r.TP.toFixed(0), 'FP', r.FP.toFixed(0), '| ppv', (100*r.ppv).toFixed(2)+'%', '| miss', r.miss.toFixed(0)); return r; }
show('城区 50', 50,5,2,1.5); show('全省 5000', 5000,5,2,1.5); show('更有区分力', 5000,5,3.5,3); show('更严的线', 5000,5,2,3.5);
console.log('-- sweep N (d2 c1.5 m5)'); [10,20,50,100,200,500,1000,2000,5000,10000].forEach(function(N){ show('N '+N, N,5,2,1.5); });
console.log('-- self-check');
show('Q1 N10000', 10000,5,2,1.5);
show('Q3 m10 N5000', 5000,10,2,1.5); show('Q3 m2 N5000', 5000,2,2,1.5);
// Q2: a feature set shared by 90% of same-offender pairs and 10% of different pairs
[50,5000].forEach(function(N){ var total=N*(N-1)/2, same=N*4/2, tp=same*0.9, fp=(total-same)*0.1; console.log('Q2 N'+N, 'same', same, 'tp', tp, 'fp', fp.toFixed(1), 'ppv', (100*tp/(tp+fp)).toFixed(1)+'%'); });
module.exports = w07;
