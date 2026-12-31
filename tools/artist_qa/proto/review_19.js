// 第 19 课复核：独立重算 200 次人生（自己的积分和随机数，2000 批）
// independent re-derivation: quadrature for Q by conditioning on the best singer, then lives by a different generator
const pdf=x=>Math.exp(-x*x/2)/Math.sqrt(2*Math.PI);
// cdf by table
const LO=-9,HI=9,ST=0.001,T=[0];for(let x=LO;x<HI;x+=ST)T.push(T[T.length-1]+pdf(x+ST/2)*ST);
const cdf=z=>z<=LO?0:z>=HI?1:T[Math.round((z-LO)/ST)];
function Q(n,r){const s=Math.sqrt(1-r*r);let tot=0;const h=.04;
 for(let th=0;th<6;th+=h){const w=n*pdf(th)*Math.pow(cdf(th),n-1)*h;if(w<1e-9)continue;const F=cdf(th);
  let inner=0;for(let e=-6;e<6;e+=.08){const sc=r*th+s*e; // P(other score<sc | other true<th)
   let c=0;for(let t=-6;t<th;t+=.04)c+=pdf(t+.02)*cdf((sc-r*(t+.02))/s)*.04;inner+=pdf(e)*Math.pow(Math.min(1,c/F),n-1)*.08}
  tot+=w*inner}return tot}
const q=Q(1000,.4);console.log('Q',q.toFixed(4));
function gen(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function batch(seed,A,x,g){const u=gen(seed*7919+13);for(let i=0;i<20;i++)u();const P=1-(1-q)**A;let out=0,hit=0,ok=0,old=0,inc=0;
 for(let i=0;i<200;i++){if(u()>=P)continue;out++;let f=0,lo=0,H=0,o=0,m=0,w=0;
  for(let y=0;y<10;y++){let songs=0;while(w+1<=12*x*(y+1)+1e-9){w++;songs++}let h=0;for(let k=0;k<songs;k++)h+=u()<.08;
   m+=(1-x)*f*1/(1+Math.exp(-lo));H+=h;o+=h*.5**((19-y)/8);if(H)for(let k=0;k<156;k++)lo+=u()<.2*g?-Math.log(20):Math.log(1.2);f=.7*f+1.25*h}
  if(H){hit++;ok+=lo>=0;m&&(inc+=m)}old+=o>=.5}
 return[out,hit,ok,old,hit?inc/hit:0]}
for(const p of[[10,.45,.2],[1,.45,.2],[10,.1,.2],[10,.45,.4],[10,1,.2],[20,.45,.2]]){const R=[];for(let s=1;s<=2000;s++)R.push(batch(s,...p));
 const st=[0,1,2,3,4].map(j=>{const v=R.map(r=>r[j]).sort((a,b)=>a-b);return (v.reduce((a,b)=>a+b)/v.length).toFixed(2)+' ['+(+v[100].toFixed(2))+'–'+(+v[1899].toFixed(2))+']'});
 console.log(p.join('/'),'out',st[0],'hit',st[1],'ok',st[2],'old',st[3],'inc',st[4],'| five batches out:',R.slice(0,5).map(r=>r[0]).join(','))}
console.log('P(hit|54)',1-.92**54,'P(hit|12)',1-.92**12);
