#!/usr/bin/env node
// w13.js — prototype of the 13_investigator_bias widget 「知道了认罪的鉴定员」 (same model as spec_check W13) + self-check numbers.
// Comparison score x ~ N(d·match, 1); examiner calls「吻合」if x ≥ c − s, c = d/2 + m (m = conservative margin 1, fixed);
// s = criterion shift from context (0 when blind / linear sequential unmasking). Court prices the call with the blind LR H0/F0.
'use strict';
function Phi(x){ var t=1/(1+0.2316419*Math.abs(x)), d=0.3989423*Math.exp(-x*x/2);
  var p=d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274)))); return x>0?1-p:p; }
function w13(d, s, pi, blind){ if(blind) s=0; var c=d/2+1, H=1-Phi(c-s-d), F=1-Phi(c-s), H0=1-Phi(c-d), F0=1-Phi(c);
  var ppv=pi*H/(pi*H+(1-pi)*F), claimed=H0/F0, trueLR=H/F, courtPost=pi*claimed/(pi*claimed+1-pi);
  return {H:H,F:F,H0:H0,F0:F0,ppv:ppv,claimed:claimed,trueLR:trueLR,courtPost:courtPost}; }
function show(k,r){ console.log(k.padEnd(26),'F',(100*r.F).toFixed(2)+'%','(blind',(100*r.F0).toFixed(2)+'%)','H',(100*r.H).toFixed(1)+'%','PPV',(100*r.ppv).toFixed(1)+'%',
  'claimedLR',r.claimed.toFixed(2),'trueLR',r.trueLR.toFixed(2),'court-thinks',(100*r.courtPost).toFixed(1)+'%','F/F0',(r.F/r.F0).toFixed(2)); return r; }
show('p0 blurry blind', w13(1,0,.5));
show('p1 blurry knows s.8', w13(1,.8,.5));
show('p2 clear knows s.8', w13(3,.8,.5));
show('p3 LSU (d1, s.8 forced 0)', w13(1,.8,.5,true));
show('clear blind', w13(3,0,.5));
console.log('-- self-check');
show('Q2 blurry blind π.2', w13(1,0,.2)); show('Q2 blurry knows π.2', w13(1,.8,.2));
show('Q3 s1.5 blurry', w13(1,1.5,.5));
module.exports = w13;
