#!/usr/bin/env node
// w12.js — prototype of the 12_deception_detection widget 「识谎的区分度与筛查」 (same model as spec_check W12) + self-check numbers.
// Model: honest reading x~N(0,1), liar x~N(d,1); judge「说谎」if x ≥ c. π = share of liars among the tested.
// d by method: human 0.20 (54% correct, centred; FACTS 01-C), CQT lab √2·Φ⁻¹(.86), CIT lab √2·Φ⁻¹(.88), NRC Table S-1 assumption √2·Φ⁻¹(.90).
// Countermeasure toggle halves d (示意).
'use strict';
function Phi(x){ var t=1/(1+0.2316419*Math.abs(x)), d=0.3989423*Math.exp(-x*x/2);
  var p=d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274)))); return x>0?1-p:p; }
function PhiInv(p){ var lo=-9, hi=9, i, m; for(i=0;i<80;i++){ m=(lo+hi)/2; if(Phi(m)<p) lo=m; else hi=m; } return (lo+hi)/2; }
var dA = function(a){ return Math.SQRT2*PhiInv(a); };
var D = {human: 0.20, cqt: dA(0.86), cit: dA(0.88), nrc: dA(0.90)};
function w12(d, pi, c, cm){ if(cm) d = d/2; var H=1-Phi(c-d), F=1-Phi(c), N=10000, L=N*pi, I=N-L;
  return {d:d, auc:Phi(d/Math.SQRT2), H:H, F:F, miss:1-H, ppv: pi*H/(pi*H+(1-pi)*F), acc: pi*H+(1-pi)*(1-F), caught:L*H, failedInn:I*F, liars:L, inn:I}; }
function show(k,r){ console.log(k.padEnd(22), 'd', r.d.toFixed(3), 'AUC', r.auc.toFixed(3), 'F', (100*r.F).toFixed(1)+'%', 'miss', (100*r.miss).toFixed(1)+'%',
  'PPV', (100*r.ppv).toFixed(2)+'%', 'acc', (100*r.acc).toFixed(1)+'%', '| /10000 liars', r.liars.toFixed(0), 'caught', r.caught.toFixed(1), 'innocent failed', r.failedInn.toFixed(0)); return r; }
console.log('d: human', D.human, 'CQT', D.cqt.toFixed(3), 'CIT', D.cit.toFixed(3), 'NRC', D.nrc.toFixed(3));
var cq = Math.round(D.cqt/2*100)/100, cn = Math.round((D.nrc+PhiInv(0.2))*100)/100;
console.log('slider-rounded lines: CQT mid', cq, 'NRC H=.8', cn);
show('p0 case CQT π.5', w12(D.cqt, .5, cq));
show('p1 screen CQT π.001', w12(D.cqt, .001, cq));
show('p2 human π.5 c.28', w12(D.human, .5, 0.28));
show('p3 NRC π.001', w12(D.nrc, .001, cn));
show('CIT π.5 mid', w12(D.cit, .5, Math.round(D.cit/2*100)/100));
show('CQT π.5 cm', w12(D.cqt, .5, cq, true));
show('CQT π.5 cm mid', w12(D.cqt, .5, Math.round(D.cqt/4*100)/100, true));
console.log('-- self-check');
show('Q1 CQT π.01 mid', w12(D.cqt, .01, cq));
console.log('Q2 centred correct rate at CQT d', (100*Phi(D.cqt/2)).toFixed(1)+'%', '(AUC .86 is not 86% correct)');
console.log('Q3 NRC strict row: innocents among the 41 who fail', (100*39/41).toFixed(1)+'%', '; lenient row among 1,606:', (100*1598/1606).toFixed(1)+'%');
module.exports = w12;
