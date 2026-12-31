// w25.js — 课 25 称重：模型与课内算术。Run: node tools/phys_qa/proto/w25.js
// 链条（每节一行，因为…所以必须问…）：
// 一 因为没有秤可放，能碰到远处物体的只有引力 → 引力让东西绕圈，v²/r = GM/r² ⇒ M = v²r/G：只缺 v 和 r。
// 二 因为公式只要 v 和 r → 先用两者都知道的一例（地球绕太阳）试秤；换一颗行星也必须称出同一个太阳 ⇒ v ∝ 1/√r。
// 三 因为别的星太远，看不出位置在动 → v 从哪里来？从谱线的移动：Δλ/λ = v/c。
// 四 因为恒星身边常是另一颗恒星，两颗都在动 → 谁的质量？动量守恒给比值，同一条公式给总和；看到的只是 v·sin i ⇒ 称轻了。
// 五 因为天狼星 B 说明秤不看亮不亮 → 能不能称一整个星系？质量摊开了，只有 r 以内的算数 ⇒ 转速曲线 = 质量地图。
// 六 因为预期很清楚（光之外 v 应按 1/√r 下降）→ 动手比较。
// 七 因为实测不降 → M ∝ r，光之外还有质量；这句话有多硬？→ 四样齐了，排队（26）。
'use strict';
const P=(...a)=>console.log(...a);
const G=6.6743e-11,Ms=1.98841e30,AU=1.495978707e11,c=299792458,kpc=3.0856776e19,Rs=6.957e8;
P('-- 二 太阳');
{const v=2*Math.PI*AU/(365.25*86400);P('v',v,'M',v*v*AU/G,'用29.78:',29780**2*AU/G,'/地球',29780**2*AU/G/5.9722e24);P('Mars 1.52AU v',29.78/Math.sqrt(1.52));P('r=30 AU',29.78/Math.sqrt(30));}
P('-- 三 多普勒');
P('30 km/s Hα nm',656.28*30/299792.458,'110 km/s',656.28*110/299792.458,'双线最大间隔',656.28*218.96/299792.458);
P('-- 四 御夫座 β');
{const v1=108.05e3,v2=110.91e3,T=3.96*86400,V=v1+v2,a=V*T/2/Math.PI,M=V*V*a/G;P('T s',T,'V',V,'a',a,a/Rs,'M kg',M,M/Ms,'m1',M/Ms*v2/V,'m2',M/Ms*v1/V,'ratio',v2/v1);
 const s=Math.cbrt(M/Ms/(2.376+2.291));P('实测和',2.376+2.291,'naive/true',M/Ms/4.667,'sin i',s,'i',Math.asin(s)*180/Math.PI);P('sin i=0.5 → 轻',0.5**3);}
P('Sirius B 密度 kg/m3',1.018*Ms/(4/3*Math.PI*5.634e6**3),'太阳',Ms/(4/3*Math.PI*Rs**3));
P('-- 五 银河系');
{const r=8.275*kpc,v=230e3;P('r m',r,'M',v*v*r/G,v*v*r/G/Ms,'period Myr',2*Math.PI*r/v/3.15576e13,'233.6:',233.6e3**2*r/G/Ms);}
P('-- 六 widget');
const g=4.30091e-6;
function gal(r,k,vh){const Mb=1e10*k,Md=5e10*k,a=3;const vis=Mb*r*r/((r+.5)*(r+.5))+Md*(1-(1+r/2.6)*Math.exp(-r/2.6));const hv2=vh*vh*(1-a/r*Math.atan(r/a));const halo=hv2*r/g;return {vis,tot:vis+halo,v:Math.sqrt(g*(vis+halo)/r),vv:Math.sqrt(g*vis/r)};}
for(const vh of [0,220]) for(const r of [1,2,5,8.2,8.3,10,15,20,22,30,50]){const q=gal(r,1,vh);P('vh',vh,'r',r,'v',q.v.toFixed(1),'vis v',q.vv.toFixed(1),'Mtot',q.tot.toExponential(3),'Mvis',q.vis.toExponential(3),'ratio',(q.tot/q.vis).toFixed(2));}
P('数值核对晕：积分 ρ');{const a=3,vh=220,r=30;let m=0;const n=2e5,rho=vh*vh/(4*Math.PI*g*a*a);for(let i=0;i<n;i++){const x=(i+.5)*r/n;m+=4*Math.PI*x*x*rho/(1+(x/a)**2)*r/n;}P(m,gal(r,1,vh).tot-gal(r,1,vh).vis);}
P('-- 自测');
{const v=2*Math.PI*3.844e8/(27.3*86400);P('moon v',v,'M',v*v*3.844e8/G);P('平坦：r 加倍 M 加倍；开普勒：v/√2',1/Math.SQRT2);
 P('甲 20 乙 60, 总 V=80: 质量 3:1; P=10 d',(()=>{const V=80e3,a=V*10*86400/2/Math.PI;const M=V*V*a/G/Ms;return [a,M,M*.75,M*.25];})());}
