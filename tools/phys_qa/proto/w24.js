// w24.js — 课 24 距离：原型与课内算术。Run: node tools/phys_qa/proto/w24.js
// 链条（每节一行）：
// 一 因为同样的光谱可以亮度差一万倍，所以必须问：亮度能不能说出远近？→ f = L/4πd²，一条方程两个未知数，不能。
// 二 因为亮度不行，所以必须问：有没有不管它多亮的量法？→ 只用几何：换个地方看，视差 d = 基线/角；基线先用雷达量准。
// 三 因为办法有了却几千年没人量到，所以必须问：角有多小，凭什么量得到比模糊斑还小的角？→ 0.77″；斑中心的误差 = 斑宽/√N。
// 四 因为每把尺都有 σ_p，所以必须问：能量多远？→ σ_d/d = d·σ_p，相对误差 ∝ d，绝对误差 ∝ d²，到头就断。
// 五 动手：看尺子在哪里断。
// 六 因为视差断在银河系里，而仙女座还远得多，所以必须问：能不能回头用亮度？→ 只差一个 L：造父变星；近处用视差校准；误差一级级继承。
// 七 因为 d 有了，第一节那条方程只剩一个未知数，所以必须问：能换来什么？→ L，再加 T 得 R；d 也是时间。还缺质量 → 25。
'use strict';
const P=console.log,AU=149597870700,ly=9.4607304725808e15,pc=648000/Math.PI*AU,as=648000/Math.PI,Ls=3.828e26,Rs=6.957e8,sig=5.670374419e-8,c=299792458;
P('pc m',pc.toExponential(5),'AU',as.toFixed(0),'ly',(pc/ly).toFixed(4));
P('Sirius A/B L ratio',(24.74/0.02448).toFixed(0));
P('flux 1361 at 1 AU -> L',(4*Math.PI*AU*AU*1361).toExponential(4),'R from L,T',(Math.sqrt(Ls/(4*Math.PI*sig*5772**4))/1e3).toFixed(0),'km');
const px=1/0.768064;P('Proxima pc',px.toFixed(4),'ly',(px*pc/ly).toFixed(3),'AU',(px*as).toFixed(0),'lawn m@1.4',(px*as*1.4/1e3).toFixed(0),'km; @1.4167',(px*as*1.4167/1e3).toFixed(0),'@1:1.1e11',(px*pc/1.1e11/1e3).toFixed(0));
P('coin 2.4cm at',(0.024/(0.768064/as)/1e3).toFixed(2),'km');
P('61 Cyg .314 ->',(1/.314*pc/ly).toFixed(1),'ly; now',(1/.286156*pc/ly).toFixed(1));
P('centroid 1" blur: N for .01"',(1/.01)**2,' N=1e4 ->',1/Math.sqrt(1e4));
P('radar: Venus? light time 1 AU s',(AU/c).toFixed(1));
for(const s of [1,.03,.02,.01])P('σ',s,'mas 10% reach pc',(100/s).toFixed(0),'ly',(100/s*pc/ly).toFixed(0));
for(const d of [100,200,400])P('d',d,'σ1mas rel',d*1e-3,'abs pc',d*d*1e-3,'ly',(d*d*1e-3*pc/ly).toFixed(1),' d ly',(d*pc/ly).toFixed(0));
P('d=1/p asym: p=1±.5 ->',(1/1.5).toFixed(2),(1/.5).toFixed(2));
const M31=761e3;P('M31 ly',(M31*pc/ly/1e4).toFixed(0),'万; p µas',(1e6/M31).toFixed(2),'rel at .01mas',(M31*1e-5).toFixed(1));
// 蜡烛
P('candle: 100x fainter ->',Math.sqrt(100),'x; 1e4 ->',Math.sqrt(1e4));
P('ladder .5%/5%/5%:',Math.hypot(.005,.05).toFixed(4),Math.hypot(.005,.05,.05).toFixed(4),' first rung 50%:',Math.hypot(.5,.05,.05).toFixed(3), 'L from d err 10% -> d err .1');
// 半径 R/R☉ = √L (5772/T)²
const R=(L,T)=>Math.sqrt(L)*(5772/T)**2;
P('Sirius A',R(24.74,9845).toFixed(3),'B',R(.02448,25369).toFixed(5),(R(.02448,25369)*695700).toFixed(0),'km','Betel',R(65000,3779).toFixed(0),R(87100,3779).toFixed(0),'Mars orbit Rs',(1.52*AU/Rs).toFixed(0),'Betel d spread',((550-410)/2/480).toFixed(2));
P('hubble 90->250万 ×',(248/90).toFixed(2),'L err ×',((248/90)**2).toFixed(1));
// 部件模型
const cal=500,rung=.05,reach=[0,3e7,1e9];
function m(d,s,n){const par=d*s*1e-3;let best={r:par,w:0};for(let i=1;i<=n;i++){const r=Math.hypot(cal*s*1e-3,rung*Math.sqrt(i));if(d<=reach[i]&&d>=cal&&r<best.r){best={r,w:i};}}return{par,...best,abs:best.r*d*pc/ly,ly:d*pc/ly};}
for(const a of [[px,1,0],[100,1,0],[200,1,0],[100,.01,0],[761e3,.01,0],[761e3,.01,1],[761e3,1,1],[1e8,.01,2]])P(a,JSON.stringify(m(...a)));
// 自测
P('p .1" ->',10,'pc',(10*pc/ly).toFixed(1),'ly');
P('Q3: d 10% too far -> L',(1.1**2).toFixed(2),'R',1.1);
