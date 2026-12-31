// w30.js — 窗口期 toy (示意), scaled to 《雾港来信》: BIBLE's 2000万/1500万 × 0.6 → 1200 万 cinema viewers, 900 万 homes. Optimum unchanged.
'use strict';
const C = (T, p = 4) => 1.8*(1 - .5*Math.exp(-T/p)), H = (T, tau = 20, h = 9) => .09*h*Math.exp(-T/tau);
const f = (x, d = 3) => x.toFixed(d);
function opt(p, tau, h) { let b = -1, bt = 0; for (let T = 0; T <= 80; T += .01) { const v = C(T, p) + H(T, tau, h); if (v > b) { b = v; bt = T; } } return [bt, b]; }
const closed = (p, tau, h) => Math.log((.9/p)/(.09*h/tau))/(1/p - 1/tau);
for (const T of [0, 9, 26, 40]) console.log(`T=${T} C=${f(C(T))} H=${f(H(T))} tot=${f(C(T)+H(T))} vs2=${f(C(T)+H(T)-2)}`);
for (const [p, t, h] of [[4,20,9],[4,20,16],[4,20,3],[8,20,9],[1,20,9],[4,10,9],[4,60,9],[8,10,20],[1,60,3]]) { const o = opt(p, t, h); console.log(`p=${p} tau=${t} h=${h} opt=${f(o[0],2)} closed=${f(closed(p,t,h),2)} best=${f(o[1])}`); }
for (const T of [1, 20]) console.log(`week ${T}→${T+1}: cinema +${f((C(T+1)-C(T))*1e4,0)}万 home −${f((H(T)-H(T+1))*1e4,0)}万`);
console.log('h=16:', [0,6,9,26].map(T => T + ':' + f(C(T)+H(T,20,16))).join(' '));
