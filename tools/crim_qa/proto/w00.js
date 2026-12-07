#!/usr/bin/env node
// w00.js — prototype of the 00_orientation funnel widget (same model as spec_check W00) + self-check numbers.
'use strict';
function Phi(x){ var t=1/(1+0.2316419*Math.abs(x)), d=0.3989423*Math.exp(-x*x/2);
  var p=d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274)))); return x>0?1-p:p; }
function w00(o){ var r=o.r==null?.45:o.r, h=o.h==null?.6:o.h, D=o.D||0, c=o.c==null?1:o.c, d3=1.5+D, d4=2+D;
  var rep=1000*r, g=rep*h, inn=rep*(1-h), g3=g*(1-Phi(c-d3)), i3=inn*(1-Phi(c)), gc=g3*(1-Phi(c-d4)), ic=i3*(1-Phi(c));
  return {rep:rep,g:g,inn:inn,g3:g3,i3:i3,gc:gc,ic:ic,share:ic/(gc+ic),never:1-gc/1000}; }
function show(k,o){ var v=w00(o); console.log(k.padEnd(10),'reported',v.rep.toFixed(0),'suspects g/i',v.g.toFixed(0)+'/'+v.inn.toFixed(0),'charged',v.g3.toFixed(1)+'/'+v.i3.toFixed(1),
  'convicted',v.gc.toFixed(1)+'/'+v.ic.toFixed(1),'innocent share',(100*v.share).toFixed(1)+'%','never',(100*v.never).toFixed(1)+'%'); return v; }
var a=show('c=1',{}), b=show('c=0',{c:0}), c=show('c=2',{c:2}), d=show('D=1',{D:1});
console.log('loosen: guilty x'+(b.gc/a.gc).toFixed(2)+' innocent x'+(b.ic/a.ic).toFixed(1));
console.log('-- self-check'); show('r=.9',{r:.9}); show('h=.8',{h:.8}); show('h=.3',{h:.3});
