#!/usr/bin/env node
// w05.js — prototype of the 05_place_opportunity widget 「警力撒开用，还是集中用」 + self-check numbers.
// Same model as spec_check W05: S(x)=x^α = share of crime in the top x of places. One change: 「平均撒」 is a strategy
// (patrol places without regard to crime → covers S=k on average) instead of setting α=1, so the city keeps its
// concentration while the strategy changes. Prevented per 1000 = 1000·S·e·(1−δ+φ); displaced = 1000·S·e·δ; diffused = 1000·S·e·φ.
'use strict';
function w05(o){ var a=o.a, k=o.k, e=o.e==null?.2:o.e, d=o.d==null?.25:o.d, f=o.f==null?.25:o.f, focus=o.focus!==false;
  var S= focus? Math.pow(k,a) : k, local=1000*S*e;
  return {S:S, local:local, prevented: local*(1-d+f), displaced: local*d, diffused: local*f, net: local*(d-f), eff: S/k}; }
var AL=Math.log(0.5)/Math.log(0.04);
function show(k,o){ var r=w05(o); console.log(k.padEnd(18),'S',(100*r.S).toFixed(1)+'%','| local',r.local.toFixed(1),'| prevented',r.prevented.toFixed(1),'| displaced',r.displaced.toFixed(1),'| diffused',r.diffused.toFixed(1),'| net disp',r.net.toFixed(1),'| eff ×'+r.eff.toFixed(2)); return r; }
console.log('alpha', AL.toFixed(4), ' S(0.02)', Math.pow(.02,AL).toFixed(3), ' S(0.06)', Math.pow(.06,AL).toFixed(3), ' S(0.01)',Math.pow(.01,AL).toFixed(3));
show('spread',{a:AL,k:.05,focus:false});
show('focus 5%',{a:AL,k:.05});
show('worst',{a:AL,k:.05,d:1,f:0});
show('too wide',{a:AL,k:.5});
show('alpha1 focus',{a:1,k:.05});
console.log('-- self-check');
show('focus 2%',{a:AL,k:.02});
show('focus 10%',{a:AL,k:.10});
show('focus 5% d50 f0',{a:AL,k:.05,d:.5,f:0});
show('focus 5% e10',{a:AL,k:.05,e:.1});
show('spread 50',{a:AL,k:.5,focus:false});
show('spread 5% d50 f0',{a:AL,k:.05,d:.5,f:0,focus:false});
module.exports=w05;
