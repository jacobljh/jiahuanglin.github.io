// independent re-derivation, lessons 18 and 19 (万美元)
const near=(a,b,t)=>Math.abs(a-b)<=t?'ok ':'BAD';
const avg=(c,g,n)=>{let s=0,k=2000;for(let i=0;i<k;i++)s+=g*(i+.5)*n/k;return (c+s*n/k)/n};       // numeric integral
const argmin=(c,g)=>{let lo=.5,hi=300;for(let i=0;i<200;i++){const a=lo+(hi-lo)/3,b=hi-(hi-lo)/3;avg(c,g,a)<avg(c,g,b)?hi=b:lo=a}return lo};
const g=2*155000/625;
for(const [n,c,gg,e] of [['ATL',155000,g,25],['1/3 paid',155000*2/3,g,20.4],['half',77500,g,17.7],['SEA6.6',66000,g,16.3],['SEA11.5',115000,g,21.5],['SEA39',115000,151,39],['double',310000,g,35.4]]){
 const t=argmin(c,gg),m=avg(c,gg,t);let a=t,b=t;while(avg(c,gg,a)<=1.05*m)a-=.01;while(avg(c,gg,b)<=1.05*m)b+=.01;
 console.log(near(t,e,.06),n,t.toFixed(2),'gap@T',(gg*t).toFixed(0),'avg',m.toFixed(0),'band',a.toFixed(1),b.toFixed(1));}
console.log('g',g,'g@20',2*155000/400,'g@30',2*155000/900,'g if 2亿 public',2*135000/625,'g39',230000/1521,'ratio cost',11.5/6.6,'ratio age',Math.sqrt(11.5/6.6));
const D=(a,b)=>(new Date(b)-new Date(a))/864e5,m=365.25/12;
for(const e of ['2026-10-01','2026-10-05','2026-11-03'])console.log(e,'months',(D('2025-08-28',e)/m).toFixed(1));
const d=D('2025-08-28','2026-10-05'),x=1000+241/92*(D('2026-10-05','2026-11-03'));
console.log('yr shows /13',12000/13,'by days',365000/d,'shows by Nov',x.toFixed(0),'pp',4e6/x,'5亿 to 12m',60/14);
console.log('BE',41280/50,41280/50/365,'3000pp',41280/37.5,'BE@3717pp',41280/(4e6/x*125/1e4),'923x50',923*50,'122x50',6100,'small',122*6000*206.4/1e4);
console.log('dep/day',32776.9/365,'left',781412-318265-389594,'op',781412-318265-389594-327769-4381-9560,'1亿/34.2',10000/34.2,10000/34.2/2.62/30.4,'+%',49.7/38.6-1);
console.log('200万',D('2025-08-28','2026-01-19')/m,D('2026-01-19','2026-11-03')/m,'abba',1.06e6/364);
