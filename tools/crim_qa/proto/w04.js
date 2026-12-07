#!/usr/bin/env node
// w04.js — prototype of the 04_roots_of_crime widget 「风险因素是一次很弱的检验」 + self-check numbers.
// Same model as spec_check W04, written as an enumeration over the 16 cells (3 risk factors × 1 protective factor),
// so that a cell whose multiplicative risk would exceed 100% is capped and the baseline b0 re-solved (bisection)
// to keep the population rate = b. With the spec defaults no cell is capped and the numbers equal spec_check's.
'use strict';
function w04(o){
  var b=o.b, p=o.p, rr=o.rr, on=o.on, prot=!!o.prot, PP=0.3, PR=0.5;
  var cells=[], m, i;
  for(m=0;m<16;m++){
    var pr=1, mult=1, inFlag=true;
    for(i=0;i<3;i++){ var has=(m>>i)&1; pr*= has? p:(1-p); if(has) mult*=rr; if(on[i] && !has) inFlag=false; }
    var hp=(m>>3)&1; pr*= hp? PP:(1-PP); if(hp) mult*=PR; if(prot && !hp) inFlag=false;
    cells.push({pr:pr, mult:mult, flag:inFlag});
  }
  function mean(b0){ var s=0; cells.forEach(function(c){ s+=c.pr*Math.min(1,b0*c.mult); }); return s; }
  var lo=0, hi=1/Math.min.apply(null,cells.map(function(c){return c.mult;})), k;
  for(k=0;k<80;k++){ var mid=(lo+hi)/2; if(mean(mid)<b) lo=mid; else hi=mid; }
  var b0=(lo+hi)/2, share=0, off=0, capped=false;
  cells.forEach(function(c){ var r=Math.min(1,b0*c.mult); if(b0*c.mult>1) capped=true; if(c.flag){ share+=c.pr; off+=c.pr*r; } });
  var risk= share>0? off/share : NaN;
  return {share:share, risk:risk, never:1-risk, sens: off/b, capped:capped, b0:b0};
}
function show(k,o){ var r=w04(o); console.log(k.padEnd(22),'share',(100*r.share).toFixed(2)+'%','| risk',(100*r.risk).toFixed(1)+'%','| never',(100*r.never).toFixed(1)+'%','| sens',(100*r.sens).toFixed(1)+'%', r.capped?'(capped)':'', '| per1000 flagged',(1000*r.share).toFixed(1),'offenders in',(1000*r.share*r.risk).toFixed(1),'of',(1000*o.b).toFixed(0)); return r; }
var D={b:.05,p:.2,rr:3};
function S(x){ return Object.assign({},D,x); }
show('one factor',S({on:[1,0,0]}));
show('two factors',S({on:[1,1,0]}));
show('all three',S({on:[1,1,1]}));
show('all three + prot',S({on:[1,1,1],prot:true}));
show('one + prot',S({on:[1,0,0],prot:true}));
show('base 15% one',S({b:.15,on:[1,0,0]}));
show('base 15% three',S({b:.15,on:[1,1,1]}));
show('none checked',S({on:[0,0,0]}));
show('extreme',{b:.2,p:.5,rr:6,on:[1,1,1]});
show('extreme prot',{b:.2,p:.5,rr:6,on:[1,1,1],prot:true});
console.log('-- self-check');
show('RR 6 one',S({rr:6,on:[1,0,0]}));
show('p 40 one',S({p:.4,on:[1,0,0]}));
show('p 5 RR6 three',S({p:.05,rr:6,on:[1,1,1]}));
show('three p10',S({p:.1,on:[1,1,1]}));
module.exports=w04;
