// w23.js — 课 23 光谱：原型与课内算术。Run: node tools/phys_qa/proto/w23.js
// 链条（每节一行）：
// 一 因为 22 课说颜色由温度定，所以必须问：不知道距离，颜色还能读吗？→ 两种颜色的亮度比，(R/d)² 自己消掉，得 T。
// 二 因为把彩带摊开后出现了 T 解释不了的暗线，所以必须问：谁拿走了这几份光？→ 外层较冷的原子按能级差吃光子 → 指纹。
// 三 因为暗线能认出元素，所以必须问：线越强元素越多吗？→ 照此读，太阳里的钙是氢的几百倍，天狼星却又全是氢：读法出错。
// 四 因为读法出错，所以必须问：一条线到底在数什么？→ 数「正好站在起跳能级上」的原子；氢要先在 n=2：两亿分之一。
// 五 因为钙离子要先花 6.1 eV 丢一个电子，按同一个因子也该稀少，所以必须问：钙凭什么几乎个个就位？→ 自由电子的状态多得多（数数）→ 萨哈；同一笔账让氢在更热时先涨后跌。
// 六 动手：两股力量谁赢，取决于 T。
// 七 因为已经知道每种原子有几成「就位」，所以必须问：能不能倒过来除掉它？→ 氢是钙的几十万倍；佩恩 1925。→ 同样光谱、暗一万倍 → 24。
'use strict';
const h=6.62607015e-34,c=299792458,k=1.380649e-23,e=1.602176634e-19,me=9.1093837e-31;
const P=console.log, kT=T=>k*T/e;
// Saha: N(i+1)/N(i) = (2kT/Pe)·(Z(i+1)/Z(i))·(2πm kT/h²)^1.5·e^(−χ/kT)
const saha=(T,Pe,chi,Zr)=>2*k*T/Pe*Zr*Math.pow(2*Math.PI*me*k*T/h/h,1.5)*Math.exp(-chi/kT(T));
const Z={H1:2,H2:1,Ca1:1.32,Ca2:2.30,Ca3:1};
function st(T,Pe,A){const b=4*Math.exp(-10.199/kT(T)),f2=b/(1+b),x=saha(T,Pe,13.598,Z.H2/Z.H1),n2=f2/(1+x),ion=x/(1+x);
 const s1=saha(T,Pe,6.113,Z.Ca2/Z.Ca1),s2=saha(T,Pe,11.872,Z.Ca3/Z.Ca2),ca2=s1/(1+s1+s1*s2);return{b,n2,ion,s1,s2,ca2,ratio:A*ca2*2/Z.Ca2/n2,x};}
const A=10**(6.30-12);
P('Ca/H',A.toExponential(3),'1/',(1/A).toFixed(0),' He/H',(10**(10.914-12)).toFixed(4));
for(const Pe of [1,1.5,5,20,100]){let best=[0,0],half=0;for(let T=3500;T<=25000;T+=10){const s=st(T,Pe,A);if(s.n2>best[1])best=[T,s.n2];if(!half&&s.ion>.5)half=T;}
 const s=st(5772,Pe,A);P('Pe',Pe,'peak',best[0],best[1].toExponential(2),'H half-ion',half,'| sun n2',s.n2.toExponential(3),'1/',(1/s.n2).toExponential(2),'ion',s.ion.toExponential(2),'Ca+/Ca',s.s1.toFixed(0),'Ca++/Ca+',s.s2.toExponential(2),'Ca+',s.ca2.toFixed(4),'ratio',s.ratio.toFixed(0),'without .87:',(s.ratio*Z.Ca2/2).toFixed(0));}
for(const T of [3500,4500,5772,7500,8000,9900,12000,20000,25000]){const s=st(T,20,A);P('T',T,'n2/1e9',(s.n2*1e9).toPrecision(3),'ion',s.ion.toPrecision(3),'Ca+',s.ca2.toPrecision(3),'ratio',s.ratio.toPrecision(3));}
{let T=5772;while(st(T,20,A).ratio>1)T+=5;P('Ca=H absorbers at',T);}
// 课内算术
{const T=5772;P('kT',kT(T).toFixed(4),'10.199/kT',(10.199/kT(T)).toFixed(2),'e^-',Math.exp(-10.199/kT(T)).toExponential(2),'x4',(4*Math.exp(-10.199/kT(T))).toExponential(2));
 const lam=h/Math.sqrt(2*Math.PI*me*k*T),V=k*T/1.5;P('λ_th nm',(lam*1e9).toFixed(3),'λ³',(lam**3).toExponential(2),'V/e',V.toExponential(2),'side nm',(V**(1/3)*1e9).toFixed(0),'cells',(V/lam**3).toExponential(2),'2x',(2*V/lam**3).toExponential(2));
 for(const [n,x,z] of [['Ca->Ca+',6.113,2.30/1.32],['Ca+->Ca++',11.872,1/2.3],['H->H+',13.598,.5]])P(n,'x/kT',(x/kT(T)).toFixed(2),'boltz',Math.exp(-x/kT(T)).toExponential(2),'ways',(2*V/lam**3*z).toExponential(2),'ratio',saha(T,1.5,x,z).toPrecision(3));}
P('1->2 nm',(1239.84198/10.199).toFixed(1),'K eV',(1239.84198/393.366).toFixed(3),'Ha eV',(1239.84198/656.279).toFixed(3),'D3 eV',(1239.84198/587.562).toFixed(3));
const Bl=(l,T)=>1/l**5/(Math.exp(h*c/(l*k*T))-1);
P('blue/red',[3500,5772,9900,20000].map(T=>T+':'+(Bl(450e-9,T)/Bl(650e-9,T)).toFixed(2)).join(' '));
P('grating 600/mm: K,Hb,Ha deg',[393.366,486.135,656.279].map(l=>(Math.asin(l/(1e6/600))*180/Math.PI).toFixed(1)).join(' '));
// 倒推丰度：观测吸收者之比 400（FACTS）
{const s=st(5772,1.5,1);const a=400*s.n2/(s.ca2*2/Z.Ca2);P('invert 400 ->Ca/H',a.toExponential(2),'1/',(1/a).toFixed(0));}
// 自测：T +10%
{const a=st(5772,1.5,A),b=st(5772*1.1,1.5,A);P('T+10%: n2 x',(b.n2/a.n2).toFixed(2),'Ca+ x',(b.ca2/a.ca2).toFixed(4),'by formula',Math.exp(10.199/kT(5772)*(1-1/1.1)).toFixed(2));}
