#!/usr/bin/env node
// w16.js — prototype of the 16_risk_assessment widget 「被标『高危』的一千个人」 (same model as spec_check W16)
// + the fairness table derived on the page + self-check numbers.
'use strict';
function Phi(x){ var t=1/(1+0.2316419*Math.abs(x)), d=0.3989423*Math.exp(-x*x/2);
  var p=d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274)))); return x>0?1-p:p; }
function PhiInv(p){ var lo=-8, hi=8, i; for(i=0;i<100;i++){ var m=(lo+hi)/2; if(Phi(m)<p) lo=m; else hi=m; } return (lo+hi)/2; }
function dFromAUC(a){ return Math.SQRT2*PhiInv(a); }
function atCut(pi,d,c){ var H=1-Phi(c-d), F=1-Phi(c); var TP=1000*pi*H, FP=1000*(1-pi)*F, TN=1000*(1-pi)*(1-F), FN=1000*pi*(1-H);
  return {c:c,TP:TP,FP:FP,TN:TN,FN:FN,ppv:TP/(TP+FP),npv:TN/(TN+FN),per:FP/TP,fpr:F,fnr:1-H,flag:(TP+FP)/1000}; }
function w16(pi,auc,q){ var d=dFromAUC(auc), lo=-6, hi=8, i; for(i=0;i<80;i++){ var c=(lo+hi)/2, fl=pi*(1-Phi(c-d))+(1-pi)*(1-Phi(c)); if(fl>q) lo=c; else hi=c; }
  var r=atCut(pi,d,(lo+hi)/2); r.d=d; return r; }
function show(k,r){ console.log(k.padEnd(18),'PPV',(100*r.ppv).toFixed(1)+'%','NPV',(100*r.npv).toFixed(1)+'%','per',r.per.toFixed(1),'missed',r.FN.toFixed(1),
  'FPR',(100*r.fpr).toFixed(1)+'%','FNR',(100*r.fnr).toFixed(1)+'%','| TP',r.TP.toFixed(1),'FP',r.FP.toFixed(1),'FN',r.FN.toFixed(1),'TN',r.TN.toFixed(1),'c',r.c.toFixed(3),'flag',(100*r.flag).toFixed(1)+'%'); return r; }
var p0=show('典型工具',w16(.05,.72,.2)); show('更好的工具',w16(.05,.85,.2)); show('基率更高',w16(.3,.72,.3)); show('只标前5%',w16(.05,.72,.05));
console.log('d′ for AUC .72 =',dFromAUC(.72).toFixed(3),' .85 =',dFromAUC(.85).toFixed(3));
console.log('-- fairness table (AUC .72 in both groups; 甲 π=10%, 乙 π=30%)');
var d=dFromAUC(.72);
// option 1: same cut for both groups: use the cut that flags the top 20% of 甲∪乙 mixed 50/50? simpler: fixed cut c=1.0
var c1=1.0; show('同一条线 甲',atCut(.10,d,c1)); show('同一条线 乙',atCut(.30,d,c1));
// option 2: cuts tuned so both groups have the same PPV as 乙 at c1
var target=atCut(.30,d,c1).ppv; var lo=-6,hi=8,i; for(i=0;i<100;i++){ var m=(lo+hi)/2; if(atCut(.10,d,m).ppv<target) lo=m; else hi=m; }
show('同样的 PPV 甲',atCut(.10,d,(lo+hi)/2)); show('同样的 PPV 乙',atCut(.30,d,c1));
console.log('-- self-check');
show('Q1 典型 vs 30%',w16(.3,.72,.2));
show('Q2 只标前5%',w16(.05,.72,.05));
console.log('everyone low-risk NPV at pi 5% =', '95.0%');
module.exports = w16;
console.log('-- fairness option 2b: both groups tuned to the same PPV = 35%');
function cutForPPV(pi,d,t){ var lo=-6,hi=8,i; for(i=0;i<100;i++){ var m=(lo+hi)/2; if(atCut(pi,d,m).ppv<t) lo=m; else hi=m; } return (lo+hi)/2; }
(function(){ var d=dFromAUC(.72); show('PPV35 甲',atCut(.10,d,cutForPPV(.10,d,.35))); show('PPV35 乙',atCut(.30,d,cutForPPV(.30,d,.35))); })();
