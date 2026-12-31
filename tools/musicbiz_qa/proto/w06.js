// 第 06 课模型：第 1 周订单 1000 张，前 8 周每周乘 g，以后每周减半。压一张、送到店要当周付 4 元；卖掉的钱每张 10 元，k 周后才回来。
// 手里的钱 M、别人肯垫的 L（万元）。钱不够就只能少压，没压出来的订单丢了。算 40 周。
const D0=1000,PEAK=8,c=4,r=10,W=40;
function orders(g){const a=[];for(let t=1;t<=W;t++)a.push(t<=PEAK?D0*Math.pow(g,t-1):D0*Math.pow(g,PEAK-1)*Math.pow(.5,t-PEAK));return a}
function run(g,k,M,L){const o=orders(g);let cash=M*1e4,free=M*1e4,low=free,made=[],first=0,miss=0,tot=0;const A=[],F=[];
 for(let t=0;t<W;t++){if(t>=k){cash+=r*made[t-k];free+=r*o[t-k]}const can=Math.max(0,(cash+L*1e4)/c),m=Math.min(o[t],can);made.push(m);cash-=c*m;free-=c*o[t];if(free<low)low=free;if(m<o[t]-1e-6&&!first)first=t+1;miss+=o[t]-m;tot+=o[t];A.push(cash);F.push(free)}
 for(let t=W;t<W+k;t++)cash+=r*made[t-k];
 return{first,need:M*1e4-low,miss:miss/tot,tot,end:cash-M*1e4,A,F}}
module.exports={run,orders};
if(require.main===module){const P=(l,x)=>console.log(l,'first',x.first,'need万',(x.need/1e4).toFixed(1),'miss',x.miss.toFixed(3),'tot',Math.round(x.tot),'earn万',(x.end/1e4).toFixed(1));
 for(const [l,a] of [['slow',[1,6,5,0]],['1.3',[1.3,6,5,0]],['1.5',[1.5,6,5,0]],['hit',[2,6,5,0]],['hit credit150',[2,6,5,150]],['hit credit50',[2,6,5,50]],['hit k2',[2,2,5,0]],['hit k1',[2,1,5,0]],['hit k12',[2,12,5,0]],['hit M20',[2,6,20,0]]])P(l,run(...a))}
