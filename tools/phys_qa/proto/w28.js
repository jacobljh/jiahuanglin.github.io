// w28.js — 第 28 课《不靠光》原型与算术核对。node tools/phys_qa/proto/w28.js
/* 链条（每节一行，因为…所以必须问…）
 一 因为到 27 为止全靠光，先问光哪里不行：信使要「出得来、走得到、留得下痕迹」，光太容易留痕迹，所以在恒星里寸步难行（随机行走，几万年以上）⇒ 需要一个几乎不碰东西的信使。
 二 因为带电粒子会被磁场拐弯（14），要不带电又几乎不碰东西：中微子。通量只从光度就能算出，对上了 ⇒ 太阳此刻在烧。可中微子仍要有物质反应来造 ⇒ 若一点物质反应都没有呢？
 三 因为两个黑洞什么也不发，剩下的只有引力本身：距离在伸缩，h = ΔL/L。ΔL = 质子的 1/400 ⇒ 怎么量？干涉（15）+ 数光子（19）。量到的是一段 0.2 秒的音 ⇒ 从音里能读出什么？
 四 因为能量守恒（05）：轨道丢能量 ⇒ 更近 ⇒ 更快 ⇒ 音调上滑；滑得多快由质量定 ⇒ 啁啾质量；再由音高得间距 ⇒ 只能是黑洞。
 五 动手。音调给质量，剩下响度没用 ⇒ 响度告诉什么？
 六 因为探测器量的是振幅不是能量，h ∝ 1/d ⇒ 不靠阶梯的距离；双中子星同时有光和引力波 ⇒ 两种信使同速，对得上。⇒ 我们凭什么把地上的公式用到 1.3 亿、13 亿光年外？
 七 因为 23–28 每一步都默认「那里和这里同一套规律」⇒ 必须检验：谱线的比例。测得的上限。⇒ 规律不随地点时间方向变，和守恒是什么关系 → 29 */
'use strict';
const P=(...a)=>console.log(...a);
const G=6.6743e-11,c=299792458,h=6.62607015e-34,e=1.602176634e-19,Ms=1.98841e30,Rs=6.957e8,Mpc=3.0857e22,yr=3.15576e7;
P('一 随机行走 l=.09cm: 步数',(Rs/9e-4)**2,'路程 m',Rs*Rs/9e-4,'年',Rs*Rs/9e-4/c/yr,'l=.5cm',Rs*Rs/5e-3/c/yr,'直穿 s',Rs/c, '倍数',Rs/9e-4);
{const E=26.2e6*e;P('二 E J',E,'每 cm2',2*1361/E/1e4,'L/E 每秒氦',3.828e26/E,'身体 5000cm2',2*1361/E/1e4*5000,'光行时 min',1.495978707e11/c/60);}
P('三 dL',1e-21*4000,'质子/dL',1.68e-15/4e-18,'相位 rad (1um 单程来回)',2*Math.PI*2*4e-18/1e-6,'需光子',(1/(4*Math.PI*4e-18/1e-6))**2,'J',(1/(4*Math.PI*4e-18/1e-6))**2*h*c/1e-6);
const mc=(a,b)=>Math.pow(a*b,.6)/Math.pow(a+b,.2), T=G*Ms/c**3;
P('GMsun/c3 s',T);
const tau=(M,f)=>5/256*M*T*Math.pow(Math.PI*M*T*f,-8/3);
P('四 Mc 36/29',mc(36,29),'x1.09',mc(36,29)*1.09,'39/32',mc(39,32),'tau35(30.6)',tau(30.6,35),'由 0.2s 反推 Mc', Math.pow(tau(1,35)/.2,.6));
P('音高翻倍还剩几分之一', Math.pow(2,8/3));
for(const f of [35,150]){const fs=f*1.09,w=Math.PI*fs;P('间距 f',f,'km',Math.cbrt(G*65*Ms/w/w)/1e3,'速度/c',Math.cbrt(G*65*Ms/w/w)*w/c);}
P('2GM/c2 36,29 km',2*36*T*c/1e3,2*29*T*c/1e3,'和',2*65*T*c/1e3, '65 太阳半径 若太阳', Rs/1e3);
// 微分检验: r 由能量账 dr/dt 数值积分 vs 闭式
function model(m1,m2,d){const M=m1+m2,m=mc(m1,m2),tm=m*T,rT=t=>Math.pow(256/5*G**3*m1*m2*M*Ms**3/c**5*t,.25),f=t=>Math.sqrt(G*M*Ms/rT(t)**3)/Math.PI,fi=1/(Math.pow(6,1.5)*Math.PI*M*T);
 const tOf=ff=>tau(m,ff),ti=tOf(fi),hh=ff=>4/(d*Mpc)*Math.pow(c*tm,5/3)*Math.pow(Math.PI*ff/c,2/3);
 const fp=Math.min(50,.8*fi),tp=tOf(fp),dt=tp*1e-4,fd=(f(tp-dt)-f(tp+dt))/(2*dt),rec=Math.pow(5/96*Math.pow(Math.PI,-8/3)*Math.pow(fp,-11/3)*fd,.6)/T;
 return {m,fi,last35:fi>35?tOf(35)-ti:0,tau35:tOf(35),h35:hh(35),hi:hh(fi),dL:hh(fi)*4000,ratio:1.68e-15/(hh(fi)*4000),fp,fd,rec,fchk:f(tp)};}
P('GW150914',model(39,32,410));P('x2',model(39,32,820));P('BNS',model(1.38,1.38,40));
{const t=mc(39,32);let lo=5,hi=39;for(let i=0;i<60;i++){const x=(lo+hi)/2;mc(75,x)<t?lo=x:hi=x;}P('75 +',lo,mc(75,lo));P(model(75,lo,410));}
P('extremes',model(1,1,10),model(80,80,3000),model(80,1,3000));
// 能量账积分核对
{const m1=39*Ms,m2=32*Ms,M=m1+m2;let r=Math.cbrt(G*M/(Math.PI*35)**2),t=0;const re=6*G*M/c**2;while(r>re){const dE=32/5*G**4/c**5*m1*m1*m2*m2*M/r**5,dEdr=G*m1*m2/2/r/r,dt=1e-6;r-=dE/dEdr*dt;t+=dt;}P('数值积分 35Hz→停笔',t);}
P('六 1.74s / 1.3e8 yr',1.74/(1.3e8*yr),' 体积 2^3',8,'3Msun J',3*Ms*c*c,' v',70*40);
P('七 Hα/Hβ',656.279/486.135,'z .. 拉长',15.18*88,'um; 两倍α', 2*1e-6, '光行 30 亿年? ');
P('自测: 应变一半 → 距离 2; Mc 一半 → τ(35) 倍',Math.pow(2,5/3),' .2*',.2*Math.pow(2,5/3));
P('Hulse: 76.5us/yr /7.75h',76.5e-6/(7.75*3600),'绕圈/年',365.25*24/7.75);
