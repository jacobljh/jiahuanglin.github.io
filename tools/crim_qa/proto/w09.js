#!/usr/bin/env node
// w09.js — prototype of the 09_interrogation widget (same model as spec_check W09) + self-check numbers.
// logit P(confess|guilty) = −0.85 + 0.70·A + 0.89·I ; logit P(confess|innocent) = −3.9 + ln(3.03)·A  (A = 指控式施压 0–2, I = 信息收集 0–1)
'use strict';
function logistic(z){ return 1/(1+Math.exp(-z)); }
function w09(A, I, pi){ var pg=logistic(-0.85+0.70*A+0.89*I), pin=logistic(-3.9+Math.log(3.03)*A), LR=pg/pin, post=pi*pg/(pi*pg+(1-pi)*pin);
  return {pg:pg, pin:pin, LR:LR, post:post, fc:1000*(1-pi)*pin, tc:1000*pi*pg}; }
function show(k,A,I,pi){ var v=w09(A,I,pi); console.log(k.padEnd(14), 'A',A,'I',I,'pi',pi, '| guilty', (100*v.pg).toFixed(1)+'%', '| innocent', (100*v.pin).toFixed(1)+'%', '| LR', v.LR.toFixed(1), '| post', (100*v.post).toFixed(1)+'%', '| per1000: true', v.tc.toFixed(0), 'false', v.fc.toFixed(0)); return v; }
show('直接提问',0,0,.5); show('指控式',1,0,.5); show('指控式加码',2,0,.5); show('信息收集',0,1,.5); show('嫌疑弱',2,0,.2);
// odds-ratio checks: innocent OR per unit A, guilty OR per unit A, guilty OR for I
console.log('innocent odds ratio A0→1', Math.exp(Math.log(3.03)).toFixed(2), '| guilty odds ratio A0→1', Math.exp(0.7).toFixed(2), '| guilty odds ratio I0→1', Math.exp(0.89).toFixed(2));
var mono=true; for(var a=0;a<2;a+=0.1){ var x=w09(a,0,.5), y=w09(a+0.1,0,.5); if(!(y.pg>x.pg && y.pin>x.pin && y.LR<x.LR)) mono=false; } console.log('LR monotone falling in A:', mono);
console.log('-- self-check');
show('Q1 info pi.2',0,1,.2); show('Q1 direct pi.2',0,0,.2);
show('Q2 direct pi.5',0,0,.5); show('Q2 acc2 pi.2',2,0,.2);
show('mix A1 I1',1,1,.5);
module.exports = w09;
