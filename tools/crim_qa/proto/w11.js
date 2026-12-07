#!/usr/bin/env node
// w11.js — prototype of the 11_eyewitness_memory lineup widget (same model as spec_check W11) + self-check numbers.
'use strict';
function Phi(x){ var t=1/(1+0.2316419*Math.abs(x)), d=0.3989423*Math.exp(-x*x/2);
  var p=d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274)))); return x>0?1-p:p; }
function phi(x){ return 0.3989423*Math.exp(-x*x/2); }
function w11(o){ var d=o.d==null?2:o.d, u=o.u||0, c=o.c==null?1.2:o.c, delta=o.delta||0, pi=o.pi==null?0.5:o.pi, nf=6, lo=0.6, hi=1.4;
  function bins(mu){ var out=[0,0,0], dx=0.01, x; for(x=c; x<9; x+=dx){ var xm=x+dx/2, m=phi(xm-mu)*Math.pow(Phi(xm),nf)*dx, rep=xm-c+delta, k=rep<lo?0:rep<hi?1:2; out[k]+=m; } return out; }
  var TP=bins(d), TA=bins(u), acc=TP.map(function(t,i){ var den=pi*t+(1-pi)*TA[i]; return den>1e-12? pi*t/den : NaN; });
  var hit=TP[0]+TP[1]+TP[2], inn=TA[0]+TA[1]+TA[2];
  return {TP:TP, TA:TA, acc:acc, hit:hit, inn:inn, ppvAll: pi*hit/(pi*hit+(1-pi)*inn)}; }
function show(k,o){ var r=w11(o); console.log(k.padEnd(14), 'acc', r.acc.map(function(a){return isNaN(a)?'—':(100*a).toFixed(1)+'%';}).join(' / '),
  '| hit', (100*r.hit).toFixed(1)+'%', '| innocent ID', (100*r.inn).toFixed(1)+'%', '| all suspect IDs correct', (100*r.ppvAll).toFixed(1)+'%',
  '| per1000 TP', r.TP.map(function(v){return (500*v).toFixed(0);}).join('/'), 'TA', r.TA.map(function(v){return (500*v*(1-(o.pi||.5))/.5).toFixed(0);}).join('/')); return r; }
show('pristine',{}); show('feedback',{delta:1.2}); show('unfair',{u:1.2}); show('poor',{d:1}); show('strict',{c:1.8});
console.log('-- self-check');
show('pi .2',{pi:.2}); show('pi .2 fb',{pi:.2,delta:1.2}); show('unfair+fb',{u:1.2,delta:1.2});
module.exports = w11;
