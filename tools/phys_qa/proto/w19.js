// w19.js — 课 19 原型与算术。Run: node tools/phys_qa/proto/w19.js
// 一 因为看不见 = 光子太少，所以问：收到的份数由谁决定？→ N = 流量 × 面积 × 时间 × 效率，只有后三样归我们管
// 二 因为面积归我们管，所以先拧它 → D²；多收 k 倍光 = 看到 √k 倍远（800 ↔ 28）
// 三 因为镜子只能大到一定程度，所以拧另外两个：时间（眼睛 0.1 s，硅片几小时）和效率（底片 1–3%，硅片约 90%）
// 四 因为现在能攒很多了，所以问：攒到多少才算「看见」？→ 份数会抖 ±√N，信噪比 √N
// 五 因为星光旁边还有天光，所以问：把天光减掉行不行？→ 平均减得掉，抖动减不掉：SNR = St/√((S+B)t) ∝ D√t
// 六 动手
// 七 因为 SNR ∝ D√t，所以买什么、在哪里看、看多久都有了答案；深场、大桶
// 八 因为天光按圈的面积算，所以必须把方向分开；裸桶收半个天空 = 一颗 −6.6 等星 → 20
'use strict';
const P=(...a)=>console.log(...a);const N0=8.8e9; // ph/s/m2, mag 0, V（FACTS 18）
const AP=Math.PI*1.5*1.5;
const calc=(D,t,m,sky,q)=>{const A=Math.PI*D*D/4,k=q*A*N0,S=k*10**(-.4*m),B=k*10**(-.4*sky)*AP;return{S,B,Ns:S*t,Nb:B*t,snr:S*t/Math.sqrt((S+B)*t),t5:25*(S+B)/S/S};};
const sh=(n,...a)=>{const r=calc(...a);P(n,'S/s',r.S.toFixed(2),'B/s',r.B.toFixed(3),'Ns',r.Ns.toFixed(1),'Nb',r.Nb.toFixed(1),'snr',r.snr.toFixed(2),'t5',r.t5.toFixed(2));};
P('eye mag6: arriving per .1s',(N0*Math.PI*.0035**2*10**-2.4*.1).toFixed(0));
sh('eye',.007,.1,6,22,.1);sh('eye behind 200',.2,.1,13,22,.1);
sh('200 dark',.2,60,18,22,.8);sh('200 city',.2,60,18,18,.8);sh('200 city x4',.2,240,18,18,.8);sh('200 dark x4',.2,240,18,22,.8);sh('400 dark',.4,60,18,22,.8);sh('400 city',.4,60,18,18,.8);sh('100 40min',.1,2400,18,22,.8);sh('200 10min',.2,600,18,22,.8);sh('200 dark plate',.2,60,18,22,.02);sh('200 21.5',.2,60,18,21.5,.8);
P('city/dark time ratio',(calc(.2,1,18,18,.8).t5/calc(.2,1,18,22,.8).t5).toFixed(2),'sky ratio',(10**1.6).toFixed(1));
P('--area'); for(const D of [15,26,37,50,200,300,2400,8200,10000,10400,39000])P(D,((D/7)**2).toPrecision(4),'mag',(5*Math.log10(D/7)).toFixed(1),'reach x',(D/7).toFixed(1));
P('sqrt800',Math.sqrt(800).toFixed(1),'D for 800x of 7mm',(7*Math.sqrt(800)).toFixed(0),'JWST/Hubble 25.4/4.52',(25.4/(Math.PI*1.44)).toFixed(1));
P('time 1h/.1s',36000,'eff .9/.02',45,' cutoff nm',(1239.84/1.12).toFixed(0));
P('sqrtN rel: ',[10,100,1e4,1e6].map(n=>n+':'+(100/Math.sqrt(n)).toFixed(2)+'%').join(' '));
P('HUDF: 1 per min x 1e6 s =',(1e6/60).toFixed(0),' days',(1e6/86400).toFixed(1));
const half=2*Math.PI*206264.8**2;P('half sky arcsec2',half.toExponential(3),'as mag',(22-2.5*Math.log10(half)).toFixed(2),'vs mag18 ratio',(10**(.4*(18-(22-2.5*Math.log10(half))))).toExponential(2));
P('enclosed frac fwhm1.2',(1-Math.exp(-Math.LN2*(1.5/.6)**2)).toFixed(4));
