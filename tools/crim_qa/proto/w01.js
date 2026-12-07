#!/usr/bin/env node
// w01.js — prototype of the 01_base_rates_thresholds widget (same model as spec_check W01) + self-check numbers.
// innocent x~N(0,1), true x~N(d,1); say 是 if x>=c; base rate pi; k = C_FP/C_FN (放过 = 1).
'use strict';
function Phi(x){ var t=1/(1+0.2316419*Math.abs(x)), d=0.3989423*Math.exp(-x*x/2);
  var p=d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274)))); return x>0?1-p:p; }
function PhiInv(p){ var lo=-9,hi=9; for(var i=0;i<80;i++){ var m=(lo+hi)/2; if(Phi(m)<p) lo=m; else hi=m; } return (lo+hi)/2; }
var PIS=[0.001,0.005,0.01,0.02,0.05,0.1,0.2,0.5];
function snap(c){ return Math.max(-1, Math.min(5, Math.round(c/0.05)*0.05)); }
function w01(pi,d,c,k){ k=k||1; var H=1-Phi(c-d), F=1-Phi(c), TP=1000*pi*H, FP=1000*(1-pi)*F, FN=1000*pi*(1-H), TN=1000*(1-pi)*(1-F);
  var beta=(1-pi)/pi*k, cstar=d>0? Math.log(beta)/d+d/2 : Infinity;
  return {H:H,F:F,TP:TP,FP:FP,FN:FN,TN:TN,ppv:(TP+FP)>1e-9?TP/(TP+FP):NaN,perTrue:TP>1e-9?FP/TP:NaN,cost:k*FP+FN,beta:beta,cstar:cstar,auc:Phi(d/Math.SQRT2)}; }
function show(lbl,pi,d,c,k){ var r=w01(pi,d,c,k); console.log(lbl.padEnd(18),'c',c.toFixed(2),'H',(100*r.H).toFixed(1)+'%','F',(100*r.F).toFixed(1)+'%','PPV',(100*r.ppv).toFixed(1)+'%',
  'FP/TP',r.perTrue.toFixed(1),'cost',r.cost.toFixed(1),'| TP',r.TP.toFixed(1),'FP',r.FP.toFixed(1),'FN',r.FN.toFixed(1),'TN',r.TN.toFixed(1),'| beta',r.beta.toFixed(2),'c*',r.cstar.toFixed(3),'snap',snap(r.cstar).toFixed(2),'AUC',r.auc.toFixed(3)); return r; }
console.log('-- presets');
show('一半有罪',0.5,1.5,0.75,1);
show('全员筛查',0.01,1.5,0.75,1);
var a=w01(0.5,1.5,0,10); show('冤枉贵十倍',0.5,1.5,snap(a.cstar),10);
show('更好的检验',0.01,3,1.5,1);
console.log('-- best line button');
var b=w01(0.01,1.5,0,1); show('筛查+最省处',0.01,1.5,snap(b.cstar),1);
show('一半+最省处',0.5,1.5,snap(w01(0.5,1.5,0,1).cstar),1);
console.log('-- d/AUC: AUC .86 -> d', (Math.SQRT2*PhiInv(0.86)).toFixed(2), '; 54% correct at midpoint -> d', (2*PhiInv(0.54)).toFixed(2), '; d1.5 -> AUC', Phi(1.5/Math.SQRT2).toFixed(3));
console.log('-- self-check');
show('Q1 pi10%',0.1,1.5,0.75,1);
var q2=w01(0.01,3,0,1); show('Q2 d3 c*',0.01,3,snap(q2.cstar),1); show('Q2 d3 c* exact',0.01,3,q2.cstar,1);
var q3a=w01(0.5,1.5,0,10), q3b=w01(0.2,1.5,0,10); console.log('Q3 c*(pi.5,k10)',q3a.cstar.toFixed(2),'c*(pi.2,k10)',q3b.cstar.toFixed(2)); show('Q3 pi.2 k10 c*',0.2,1.5,snap(q3b.cstar),10);
module.exports=w01;
