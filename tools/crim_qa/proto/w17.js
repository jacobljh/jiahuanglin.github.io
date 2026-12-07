#!/usr/bin/env node
// w17.js — prototype of the 17_rehabilitation widget 「两百个名额给谁」 (same model as spec_check W17) + self-check numbers.
// 1000 people: 400 低 (15%), 400 中 (35%), 200 高 (60%) baseline recidivism (示意). Programme cuts each treated person's risk by the
// same relative e; optional 示意 side-effect λ for low-risk (effect e−λ; default 0 — FACTS has no verified figure). S slots.
'use strict';
var G=[{n:400,b:.15},{n:400,b:.35},{n:200,b:.60}];
function w17(S,policy,e,lam){ e=e==null?.3:e; lam=lam||0; var eff=[e-lam,e,e], take=[0,0,0], left=S, i;
  if(policy==='random'){ for(i=0;i<3;i++) take[i]=S*G[i].n/1000; }
  else { var order=policy==='high'?[2,1,0]:[0,1,2]; order.forEach(function(j){ var t=Math.min(left,G[j].n); take[j]=t; left-=t; }); }
  var prev=0, base=0; for(i=0;i<3;i++){ prev+=take[i]*G[i].b*eff[i]; base+=G[i].n*G[i].b; }
  return {take:take, prev:prev, base:base, left:base-prev, per:S>0?prev/S:NaN}; }
function show(k,S,pol,e,lam){ var r=w17(S,pol,e,lam), rnd=w17(S,'random',e,lam); console.log(k.padEnd(14),'S',S,pol,'e',e==null?.3:e,'lam',lam||0,'| prevented',r.prev.toFixed(1),'| per slot',isNaN(r.per)?'—':r.per.toFixed(3),
  '| x random',Math.abs(rnd.prev)>1e-9?(r.prev/rnd.prev).toFixed(2):'—','| left',r.left.toFixed(1),'of',r.base.toFixed(0),'| take',r.take.map(function(x){return x.toFixed(0);}).join('/')); return r; }
show('先给高风险',200,'high'); show('随机分配',200,'random'); show('先给低风险',200,'low'); show('名额加倍',400,'high');
show('lam .4 low',200,'low',.3,.4); show('lam .4 random',200,'random',.3,.4); show('lam .4 high',200,'high',.3,.4);
console.log('per person absolute reduction at e=.3: low', (100*.15*.3).toFixed(1),'pts, mid',(100*.35*.3).toFixed(1),'high',(100*.6*.3).toFixed(1));
console.log('-- self-check');
show('Q1 S1000 high',1000,'high'); show('Q1 S1000 low',1000,'low'); show('Q1 S1000 rnd',1000,'random');
show('Q2 S200 high',200,'high'); show('Q2 S400 high',400,'high'); show('Q2 S600 high',600,'high');
console.log('Q3 new programme e=.2: baseline 50% ->', (100*.5*.2).toFixed(1), 'pts; baseline 10% ->', (100*.1*.2).toFixed(1),'pts; ratio', (.5/.1).toFixed(1));
module.exports = w17;
