// w14 曲库价格（示意）：第一年收 C，此后每年退 d，买家要求年回报 r → 价钱 = C/(r+d)
const P=(...a)=>console.log(...a);
const mult=(r,d)=>1/(r+d);
const payback=(r,d)=>Math.abs(d)<1e-9?1/r:Math.log(r/(r+d))/Math.log(1-d);
const tail=(r,d,n)=>Math.pow((1-d)/(1+r),n);
function brute(C,r,d){let s=0;for(let t=1;t<20000;t++)s+=C*Math.pow(1-d,t-1)/Math.pow(1+r,t);return s}
for(const [r,d] of [[.04,.02],[.06,.02],[.08,.02],[.10,.02],[.08,.15],[.085,-.027],[.09,-.027],[.08,-.027],[.04,-.03]])
 P('r',r,'d',d,'mult',mult(r,d).toFixed(2),'brute',brute(1,r,d).toFixed(2),'vs4%',((.04+d)/(r+d)-1).toFixed(3),'payback',payback(r,d).toFixed(1),'after20y',tail(r,d,20).toFixed(3));
// 手算：100 元
P('PV 1y',(100/1.08).toFixed(1),'10y',(100/1.08**10).toFixed(1),'50y',(100/1.08**50).toFixed(1),'forever',100/.08);
// 新歌：下一年 100，再 40，再 28，此后每年退 2%
P('new song',(100/1.08+40/1.08**2+28/.10/1.08**2).toFixed(1),'old',100/.10);
// 倒推 Hipgnosis：+0.5 点 → −7.9%；−0.5 点 → +9.4%
P('denominator',(.921*.5/.079).toFixed(2),(1.094*.5/.094).toFixed(2));
// 26.2 → 19.3；1.34 → 1.217
P('mult before',(26.2/1.34).toFixed(1),'after',(19.3/1.217).toFixed(1),'income',(1.217/1.34-1).toFixed(3),'mult chg',((19.3/1.217)/(26.2/1.34)-1).toFixed(3),'total',(19.3/26.2-1).toFixed(3));
P('2018 yearly £m',(120/12.75).toFixed(2));
