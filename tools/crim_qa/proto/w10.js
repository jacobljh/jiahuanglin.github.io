#!/usr/bin/env node
// w10.js — prototype of the 10_false_confessions widget (same model as spec_check W10) + self-check numbers.
// 1000 innocent suspects who confessed falsely; later tests (forensic f1, witness f2) report "match" w.p. f + ρ(1−f).
// Fact-finder multiplies 示意 LRs as if independent: confession 8 (= W09 指控式 LR), forensic 10, witness 4; prior 50%.
'use strict';
function w10(f1, f2, rho, prior, LRc, LR1, LR2){ prior=prior==null?.5:prior; LRc=LRc||8; LR1=LR1||10; LR2=LR2||4;
  var a=f1+rho*(1-f1), b=f2+rho*(1-f2), both=a*b, one=a*(1-b)+b*(1-a), none=(1-a)*(1-b);
  function naive(o){ var odds=prior/(1-prior)*o; return odds/(1+odds); }
  return {a:a, b:b, both:1000*both, one:1000*one, none:1000*none, atLeast:1000*(both+one), apparent:naive(LRc*LR1*LR2), conf1:naive(LRc*LR1), conf2:naive(LRc*LR2), onlyConf:naive(LRc)}; }
function show(k,f1,f2,rho){ var v=w10(f1,f2,rho), z=w10(f1,f2,0); console.log(k.padEnd(14), 'f1',f1,'f2',f2,'rho',rho, '| P(forensic match)', (100*v.a).toFixed(1)+'%', 'P(witness)', (100*v.b).toFixed(1)+'%',
  '| both', v.both.toFixed(1), '| one', v.one.toFixed(1), '| none', v.none.toFixed(1), '| atLeast', v.atLeast.toFixed(1), '| ×vs rho0 (both)', (v.both/z.both).toFixed(1), '| apparent', (100*v.apparent).toFixed(1)+'%', 'conf+forensic', (100*v.conf1).toFixed(1)+'%', 'conf+witness', (100*v.conf2).toFixed(1)+'%', 'conf only', (100*v.onlyConf).toFixed(1)+'%'); return v; }
show('独立',.05,.10,0); show('知道有供词',.05,.10,.3); show('强污染',.05,.10,.6); show('鉴定更严',.01,.10,.3);
console.log('-- self-check');
show('Q1 strict r0',.01,.10,0); show('Q1 strict r.3',.01,.10,.3); show('Q1 base r.3',.05,.10,.3);
module.exports = w10;
