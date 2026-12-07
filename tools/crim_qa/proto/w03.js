#!/usr/bin/env node
// w03.js — prototype of the 03_dark_figure widget (same model as spec_check W03) + self-check numbers.
// 10 years; true incidents T_y = 1000·(1−g)^(y−1); reporting r0 before the campaign year, r1 from it on; recording rate rec.
'use strict';
function w03(o){ var g=o.g==null?0.03:o.g, r0=o.r0==null?0.35:o.r0, r1=o.r1==null?0.55:o.r1, rec=o.rec==null?0.8:o.rec, start=o.start==null?5:o.start, Y=10, T=[], R=[];
  for(var y=1;y<=Y;y++){ var t=1000*Math.pow(1-g,y-1), rr=y>=start?r1:r0; T.push(t); R.push(t*rr*rec); }
  return {T:T,R:R,trueChg:T[Y-1]/T[0]-1, recChg:R[Y-1]/R[0]-1, dark:1-R[Y-1]/T[Y-1], dark1:1-R[0]/T[0]}; }
function show(l,o){ var r=w03(o); console.log(l.padEnd(12),'真实',(100*r.trueChg).toFixed(1)+'%','记录',(100*r.recChg).toFixed(1)+'%','暗数(末年)',(100*r.dark).toFixed(1)+'%','暗数(首年)',(100*r.dark1).toFixed(1)+'%',
  '| T1',r.T[0].toFixed(0),'T10',r.T[9].toFixed(0),'R1',r.R[0].toFixed(0),'R4',r.R[3].toFixed(0),'R5',r.R[4].toFixed(0),'R10',r.R[9].toFixed(0)); return r; }
show('宣传年',{}); show('没有宣传',{r1:0.35}); show('真实不变',{g:0}); show('报案变少',{r1:0.25});
console.log('-- self-check');
show('Q 宣传第10年',{start:10}); show('Q 宣传第2年',{start:2});
show('Q rec 100%',{rec:1}); show('Q rec 50%',{rec:0.5});
// headline arithmetic: flat true, recorded +40% -> reporting×recording must rise 40%; e.g. 30% -> 42%
console.log('Q flat true, recorded +40%: reporting 30% ->', (30*1.4).toFixed(0)+'%');
show('Q rise2 r1 25',{g:-0.02,r1:0.25});
module.exports=w03;
