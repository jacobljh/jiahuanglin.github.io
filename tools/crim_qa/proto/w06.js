#!/usr/bin/env node
// w06.js — prototype of the 06_psychopathy widget 「相对风险、绝对风险与归因比例」 + self-check numbers.
// Same model as spec_check W06: b1 = b/(p·r + 1 − p) is the rate outside the group; rate in the group = r·b1;
// PAF = p(r−1)/[1 + p(r−1)] (the share of all violence that would vanish if the group's extra risk vanished).
// Added: share = p·r·b1/b (the share of all violence committed by group members, the quantity Fazel & Grann 2006
// report as "one in 20"), and the absolute difference (r−1)·b1. The spec's 4th KPI (PPV of the flag) equals the
// group rate, so it is replaced by `share`.
'use strict';
function w06(o){ var p=o.p, r=o.r, b=o.b, b1=b/(p*r+1-p), rp=r*b1;
  return {b1:b1, rp:rp, never:1-rp, diff:(r-1)*b1, share:p*rp/b, paf:p*(r-1)/(1+p*(r-1))}; }
function show(k,o){ var v=w06(o); console.log(k.padEnd(24),'group rate',(100*v.rp).toFixed(2)+'%','| never',(100*v.never).toFixed(1)+'%','| others',(100*v.b1).toFixed(2)+'%','| +pp',(100*v.diff).toFixed(2),'| share',(100*v.share).toFixed(1)+'%','| PAF',(100*v.paf).toFixed(1)+'%','| per1000: group',(1000*o.p).toFixed(0),'violent in group',(1000*o.p*v.rp).toFixed(2),'violent total',(1000*o.b).toFixed(0)); return v; }
show('SMI no SUD p1 r2.1',{p:.01,r:2.1,b:.02});
show('with SUD p1 r8.9',{p:.01,r:8.9,b:.02});
show('Sweden-scale p2.5 r2.1',{p:.025,r:2.1,b:.02});
show('spec Sweden p3 r2.8',{p:.03,r:2.8,b:.02});
show('general factor p20 r2',{p:.2,r:2,b:.02});
console.log('-- self-check');
show('p1 r2.1 b4',{p:.01,r:2.1,b:.04});
show('p1 r2.1 b1',{p:.01,r:2.1,b:.01});
show('p1 r1',{p:.01,r:1,b:.02});
show('p20 r2 b4',{p:.2,r:2,b:.04});
module.exports=w06;
