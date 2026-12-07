#!/usr/bin/env node
// w19.js — prototype of the 19_synthesis widget 「三根杠杆」: the W00 funnel (r=.45, h=.6, d3=1.5, d4=2.0, c=1) plus three levers:
// prevention (offences −prev), Δd′ added to both test stages, threshold shift s (c = 1 + s; negative = easier to convict).
// Same model as spec_check W19. -- self-check block at the bottom.
'use strict';
function Phi(x){ var t=1/(1+0.2316419*Math.abs(x)), d=0.3989423*Math.exp(-x*x/2);
  var p=d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274)))); return x>0?1-p:p; }
function w19(o){ var prev=o.prev||0, D=o.D||0, s=o.s||0, c=1+s, d3=1.5+D, d4=2+D;
  var off=1000*(1-prev), rep=off*.45, g=rep*.6, inn=rep*.4, gc=g*(1-Phi(c-d3))*(1-Phi(c-d4)), ic=inn*(1-Phi(c))*(1-Phi(c));
  return {off:off, gc:gc, ic:ic, un:off-gc}; }
function show(k,o){ var v=w19(o); console.log(k.padEnd(16),'off',v.off.toFixed(0),'gc',v.gc.toFixed(1),'ic',v.ic.toFixed(2),'unconvicted',v.un.toFixed(1)); return v; }
var b=show('baseline',{}); show('变狠 s-.5',{s:-.5}); show('变宽 s+.5',{s:.5}); show('区分度 +.5',{D:.5}); show('预防 -20%',{prev:.2});
show('max prev 50%',{prev:.5}); show('D1.5',{D:1.5}); show('s-1',{s:-1}); show('s+1',{s:1});
console.log('-- self-check');
var q=show('D.5 + s+.5',{D:.5,s:.5});
console.log('  vs baseline: gc', (q.gc-b.gc).toFixed(1), 'ic ratio', (q.ic/b.ic).toFixed(3), 'ic', b.ic.toFixed(2), '->', q.ic.toFixed(2));
var t=show('变狠 s-.5',{s:-.5}); console.log('  变狠 ratios gc x'+(t.gc/b.gc).toFixed(2)+' ic x'+(t.ic/b.ic).toFixed(2));
var pv=show('prev .2 + s-.5',{prev:.2,s:-.5});
