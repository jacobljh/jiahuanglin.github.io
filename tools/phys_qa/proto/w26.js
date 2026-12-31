// w26.js — 课 26 恒星：模型与课内算术。Run: node tools/phys_qa/proto/w26.js
// 链条（每节一行，因为…所以必须问…）：
// 一 因为 L、T、R、M 都齐了 → 把星排在一起：不乱，大多在一条带上，沿带质量单调变 ⇒ 质量一个数说了算。凭什么？
// 二 因为质量只会往里压 → 什么顶住？逐层压强 ⇒ 中心必须热：kT ~ GMm/R。没用到一点核物理。可它在发光，在丢能量——
// 三 因为丢能量，直觉说该变凉 → 算账：2K = |U| ⇒ E = −K ⇒ 丢一份，反而热一份；引力放出两份，一半辐射一半变热。
// 四 因为收缩能供光 → 能供多久？GM²/RL ≈ 3 千万年，太阳却 45.7 亿岁 ⇒ 必有别的热源。
// 五 因为越缩越热、热到某处氢开始聚变 → 入账 = 支出，收缩停住；负热容让它自动稳住（恒温器）。停在哪？
// 六 因为停在哪由质量定 → 动手；0.05 的那颗永远点不着。
// 七 因为质量定温度 → 也定亮度（L ∝ M³ 的四行论证，实测 M^3.5）⇒ 寿命 ∝ M^−2.5。
// 八 因为越重越早离开 → 同时出生的一群星，带子从上往下缺 ⇒ 拐点 = 年龄。→ 点不着、不发光的怎么找（27）。
'use strict';
const P=(...a)=>console.log(...a);
const G=6.6743e-11,Ms=1.98841e30,Rs=6.957e8,Ls=3.828e26,k=1.380649e-23,mH=1.6735e-27,mp=1.67262e-27,yr=3.15576e7,c=299792458;
P('-- 一 赫罗图'); for(const [n,T,L,R] of [['太阳',5772,1,1],['天狼A',9845,24.74,1.7144],['天狼B',25369,.02448,.008098],['织女',9500,47.2,2.57],['参宿四',3779,76000,700],['参宿七',12100,120000,74.1]])P(n,'σT⁴R² →L',((T/5772)**4*R*R).toPrecision(4),'表',L);
{const L=.23*.231**2.3;P('CM Dra A L',L,'T',5772*(L/.2534**2)**.25);}
P('-- 二 T_c 估算',G*Ms*mp/k/Rs);
P('-- 三 维里：数值核对 n=1.5 多方球');
{// Lane-Emden n=1.5: ∫3P dV vs |U|
 const n=1.5,h=1e-4;let x=1e-6,t=1,y=0,I=0,U=0;while(t>0){const tn=Math.max(t,0);I+=3*Math.pow(tn,n+1)*x*x*h;const m=y; // y=-x²θ'
  U+=(n+1)*y*Math.pow(tn,n)*x*h; y+=x*x*Math.pow(tn,n)*h;t-=y/(x*x)*h;x+=h;}
 P('ξ1',x,'3∫PdV / |U|',I/U,'ρc/ρ̄',x**3/3/y);}
P('-- 四 KH Myr',G*Ms*Ms/Rs/Ls/yr/1e6);
P('聚变 0.7% × 10% Gyr',.007*.1*Ms*c*c/Ls/yr/1e9);
P('-- 六 widget 模型');
const mu=.6,mue=1.17,Kd=1.0036e7,B=.206,rcf=5.99,X=.7,XC=.01,FC=.1;
const rhoOf=(M,r)=>3*M*Ms*rcf/(4*Math.PI*Math.pow(r*Rs,3));
const Pt=(M,rho)=>Math.pow(4*Math.PI,1/3)*B*G*Math.pow(M*Ms,2/3)*Math.pow(rho,4/3); // 中心压强
const Pd=rho=>Kd*Math.pow(rho/mue,5/3);
const Tc=(M,r)=>{const rho=rhoOf(M,r);return mu*mH/k*(Pt(M,rho)-Pd(rho))/rho;};
const beta=(M,r)=>{const rho=rhoOf(M,r);return 1-Pd(rho)/Pt(M,rho);};
const eps=(rho,T)=>{if(T<=1e5)return 0;const t=Math.pow(T/1e6,-1/3);return rho*X*t*t*(.241*X*Math.exp(-33.8*t)+8.67e20*XC*Math.exp(-152.28*t));};
const Lm=M=>M<.43?.23*Math.pow(M,2.3):M<2?Math.pow(M,4):1.4*Math.pow(M,3.5);
const Lnuc=(M,r,cno=1)=>eps(rhoOf(M,r),Tc(M,r))*FC*M*Ms/Ls;
const Eb=(M,r)=>3/7*G*M*M*Ms*Ms/(r*Rs);
const Rz=M=>{let lo=1e-4,hi=5;for(let i=0;i<80;i++){const m=Math.sqrt(lo*hi);beta(M,m)>0?hi=m:lo=m;}return hi;};
const stop=M=>{const z=Rz(M);for(let l=Math.log(5);l>Math.log(z);l-=.001){const r=Math.exp(l);if(Lnuc(M,r)>=Lm(M))return r;}return 0;};
for(const M of [.02,.05,.08,.1,.12,.13,.14,.15,.2,.5,1,1.99,2,3,5]){const s=stop(M),z=Rz(M);let Tm=0,Rm=0;for(let r=5;r>z;r*=.999){const t=Tc(M,r);if(t>Tm){Tm=t;Rm=r;}}P('M',M,'Rz',z.toFixed(4),'Tmax',(Tm/1e6).toFixed(2),'@',Rm.toFixed(3),'stop',s?s.toFixed(3)+' T '+(Tc(M,s)/1e6).toFixed(2)+' β '+beta(M,s).toFixed(3)+' Erad '+Eb(M,s).toExponential(2)+' Myr '+(Eb(M,s)/Lm(M)/Ls/yr/1e6).toFixed(1):'never','life Gyr',(10*M/Lm(M)).toPrecision(3));}
{let lo=.1,hi=.2;for(let i=0;i<30;i++){const m=(lo+hi)/2;stop(m)?hi=m:lo=m;}P('最小点火质量',hi);}
for(const r of [4,2,1])P('R',r,'T MK',(Tc(1,r)/1e6).toFixed(2),'rad 1e41',(Eb(1,r)/1e41).toFixed(3));
P('太阳 ρc/ρ̄',162.2/1.408);
P('-- 七'); P('2^3.5',2**3.5,'2^-2.5',2**-2.5);for(const M of [.8,2,5,9])P(M,'幂律 Gyr',10*M**-2.5);
P('L 天狼 A 1.4M^3.5',1.4*2.063**3.5,'M^3.5',2.063**3.5);
P('-- 八/自测');for(const t of [.11,.16,.68,12])P(t,'Gyr → M',(10/t)**.4);
P('2 M☉',10*2**-2.5,'3 M☉: L',3**3.5,'life',10*3**-2.5);
{// 卫星：E=-K：降轨
 P('轨道半径减半：K 加倍，|U| 加倍；放出 |U|/… 1:',[-.5,-1]);}
