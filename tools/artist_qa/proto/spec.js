const P=(...a)=>console.log(...a);
{let sh=[];for(const s of [1,10,50,100]){let q=[...Array(100)].map((_,i)=>.99**i).map(x=>x**s),t=q.reduce((a,b)=>a+b);P('01 sigma',s,'top',(q[0]/t).toFixed(3),'top10',(q.slice(0,10).reduce((a,b)=>a+b)/t).toFixed(3),'1st/2nd',(q[0]/q[1]).toFixed(2))}}
function rng(seed){let h=(seed^0x9e3779b9)>>>0;h=Math.imul(h^(h>>>16),0x45d9f3b)>>>0;h=(h^(h>>>16))>>>0;const f=()=>{h=(h+0x6D2B79F5)>>>0;let t=h;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};f();return f}
{const r=rng(7),g=()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());for(const rho of [.3,.5,.8]){let s=0,b=0,top=0,M=2000;for(let m=0;m<M;m++){let bp=-9,bt=0,mt=-9,ts=[];for(let i=0;i<1000;i++){const t=g(),p=rho*t+Math.sqrt(1-rho*rho)*g();ts.push(t);if(p>bp){bp=p;bt=t}if(t>mt)mt=t}s+=bt;if(bt===mt)b++;if(ts.filter(x=>x>bt).length<10)top++}P('02 rho',rho,'true z of pick',(s/M).toFixed(2),'is best',(b/M).toFixed(3),'in top1%',(top/M).toFixed(3))}}
P('03 cost per debut, 60万, 10%',60/.1);
P('04 recoup 800 from 30% share needs gross',800/.3,'from gross',800);
for(const n of [5,10,20,30])P('05',n,(1-.92**n).toFixed(3));
for(const R of [.5,.8,.9,.95])P('06',R,(1/(1-R)).toFixed(1));
P('07 undo',Math.log(20)/Math.log(1.2));
P('08 steady fans a=10万/月 churn 10%,5%',10/.1,10/.05);
P('09 2000x500',2000*500,'pareto top1% a=1.16',(.01**(1-1/1.16)).toFixed(3));
{for(const x of [0,.1,.2,.3,.4,.5,.6,.8]){let f=1,s=0;for(let t=0;t<10;t++){s+=(1-x)*f;f=.7*f+1.2*x}P('10 x',x,s.toFixed(2))}}
for(const n of [2,4,8,12,16])P('11',n,(n*Math.exp(-n/8)).toFixed(2));
P('12 commission 15%: +20万 → agent',.15*20,'artist',.85*20);
for(const u of [.6,.8,.9,.95])P('13',u,(u/(1-u)).toFixed(1));
P('14',1e7*1e-5);
