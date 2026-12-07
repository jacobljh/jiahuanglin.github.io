#!/usr/bin/env node
// w02.js — prototype of the 02_what_is_crime widget (same model as spec_check W02, plus the 执法力度 multiplier) + self-check numbers.
// six behaviour types with 示意 lifetime prevalence p_i and chance an offender of that type gets a record q_i; independence.
// 曾触法 = 1 − Π(1−p_i); 有记录 = 1 − Π(1 − p_i·min(1, s·q_i)), s = 执法力度.
'use strict';
var ACTS=[['严重暴力',0.02,0.5],['入室盗窃',0.04,0.25],['打架斗殴',0.25,0.08],['小偷小摸',0.35,0.04],['酒后驾车',0.15,0.10],['非法下载',0.55,0.001]];
function w02(on,s){ s=s||1; var none=1,noRec=1; ACTS.forEach(function(a,i){ if(on[i]){ none*=1-a[1]; noRec*=1-a[1]*Math.min(1,s*a[2]); } });
  var ever=1-none, rec=1-noRec; return {ever:ever,rec:rec,share:ever>0?rec/ever:NaN,unrec:1000*(ever-rec)}; }
function show(l,on,s){ var r=w02(on,s); console.log(l.padEnd(12),'曾触法',(1000*r.ever).toFixed(0)+'/1000',(100*r.ever).toFixed(1)+'%','有记录',(1000*r.rec).toFixed(0),(100*r.rec).toFixed(1)+'%','占比',(100*r.share).toFixed(1)+'%','没记录',r.unrec.toFixed(0)); return r; }
show('只算重罪',[1,1,0,0,0,0]); show('加上常见轻罪',[1,1,1,1,1,0]); show('全部',[1,1,1,1,1,1]); show('执法加倍',[1,1,1,1,1,0],2);
console.log('-- per type (s=1): p, p*q');
ACTS.forEach(function(a){ console.log(a[0], (1000*a[1]).toFixed(0), (1000*a[1]*a[2]).toFixed(1)); });
console.log('-- self-check');
show('Q1 +斗殴',[1,1,1,0,0,0]); show('Q2 重罪x2',[1,1,0,0,0,0],2); show('Q2 重罪x0.5',[1,1,0,0,0,0],0.5);
show('Q 加下载',[1,1,0,0,0,1]); show('轻罪 x0.5',[1,1,1,1,1,0],0.5);
module.exports=w02;
