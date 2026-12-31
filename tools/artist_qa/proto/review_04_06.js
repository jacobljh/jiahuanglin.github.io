// Independent re-derivation for lessons 04-06 (reviewer). Own code; compare with kpi.js by eye.
const P=(...a)=>console.log(...a);
// 04: walk year by year with a ledger instead of the closed form
function ledger(A,s,g,T,mode){let owed=A,art=0,co=-A,first=null,G=0;for(let y=1;y<=60;y++){let inc=g;let a=0,c=0;
  if(mode==='gross'){const r=Math.min(owed,inc);owed-=r;c+=r;const rest=inc-r;a=s*rest;c+=rest-a;}
  else{const sh=s*inc,r=Math.min(owed,sh);owed-=r;a=sh-r;c=inc-a;}
  if(a>1e-9&&first===null)first=y;if(y<=T){art+=a;co+=c;G+=inc;}}return{G,art:+art.toFixed(1),co:+co.toFixed(1),first}}
for(const [A,s,g,T] of [[800,.3,300,5],[800,.3,300,8],[800,.3,80,8],[800,.3,1200,8],[800,.5,300,5],[600,.4,300,4]])P('04',A,s,g,T,'artist',JSON.stringify(ledger(A,s,g,T,'artist')),'gross',JSON.stringify(ledger(A,s,g,T,'gross')));
// 05: LCG-free generator (mulberry-like is the lesson's; here xorshift128)
function xs(seed){let a=seed*2654435761>>>0||1,b=a^0x12345678,c=b*31>>>0||7,d=c^0xdeadbeef;const f=()=>{let t=a^(a<<11);a=b;b=c;c=d;d=(d^(d>>>19)^t^(t>>>8))>>>0;return d/4294967296};for(let i=0;i<30;i++)f();return f}
for(const n of [10,24,30])P('05 any',n,1-.92**n);P('05 rushed',1-.98**72,72*.02,36*.08);
{const v=[],sg=[];for(let s=1;s<=400;s++){const r=xs(s);let a=[];for(let i=0;i<200;i++){const k=Math.max(1,Math.round(30*2**(3*r()-1.5)));let h=0;for(let j=0;j<k;j++)if(r()<.08)h++;a.push([k,h])}a.sort((x,y)=>y[0]-x[0]);const sum=(q,i)=>q.reduce((t,x)=>t+x[i],0);v.push(sum(a.slice(0,100),1)/sum(a,1));sg.push(sum(a.slice(0,100),0)/sum(a,0));}
v.sort((a,b)=>a-b);const m=x=>x.reduce((a,b)=>a+b)/x.length;P('05 half: mean',m(v).toFixed(4),'5-95%',v[20].toFixed(3),v[380].toFixed(3),'min/max',v[0].toFixed(3),v[399].toFixed(3),'song share',m(sg).toFixed(4),'analytic',((2**1.5-1)/(2**1.5-2**-1.5)).toFixed(4));}
// 06: final size without rounds: H = N - (N-S)... solve recursion fixed point ln((N-H)/(N-S)) = -R*H/N (no broadcast)
const N=1e7;function fin(S,R){let lo=S,hi=N;for(let i=0;i<200;i++){const h=(lo+hi)/2;((N-S)*(1-Math.exp(-R*h/N))+S>h)?lo=h:hi=h;}return lo}
for(const [S,R] of [[5000,.5],[5000,.8],[5000,.9],[5000,.95],[1,1.2],[10,1.2]])P('06',S,R,'inf',S/(1-R),'fin',fin(S,R).toFixed(0),'2S',fin(2*S,R).toFixed(0),'R+.1',fin(S,R+.1).toFixed(0));
{let R=0;for(R=.5;R<1.3;R+=.001)if(fin(5000,R+.1)>fin(10000,R))break;P('06 crossing R',R.toFixed(3))}
for(const M of [1e6,1e7,1e8]){const f=(S,R)=>{let lo=S,hi=M;for(let i=0;i<200;i++){const h=(lo+hi)/2;((M-S)*(1-Math.exp(-R*h/M))+S>h)?lo=h:hi=h;}return lo};P('06 city',M,'.9',f(5000,.9).toFixed(0),'1.0',f(5000,1).toFixed(0))}
// chance of a big run: extinction prob q=exp(R(q-1)); plus simulated branching with own seeds
{let q=0;for(let i=0;i<500;i++)q=Math.exp(1.2*(q-1));P('06 theory big of 200: S=1',(200*(1-q)).toFixed(1),'S=10',(200*(1-q**10)).toFixed(1));}
function pois(m,r){if(m>40)return Math.max(0,Math.round(m+Math.sqrt(m)*Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.283185307*r())));let k=0,p=Math.exp(-m),c=p,u=r();while(u>c&&k<500){k++;p*=m/k;c+=p}return k}
for(const S of [1,10]){let cs=[],small=[];for(let b=1;b<=10;b++){let c=0;for(let i=0;i<200;i++){const r=xs(b*1000+i);let x=S,H=S;while(x>0&&H<1e6){x=pois((N-H)*(1-Math.exp(-1.2*x/N)),r);H+=x}H>=1e6?c++:small.push(H)}cs.push(c)}small.sort((a,b)=>a-b);P('06 sim S',S,cs.join(' '),'small runs median',small[small.length>>1],'90%',small[Math.floor(small.length*.9)],'max',small[small.length-1])}
// broadcast
{let x=5000,H=5000,d=0;for(let g=1;g<100;g++){let n=(N-H)*(1-Math.exp(-.3*x/N));H+=n;if(g===3){d=1e6*(1-H/N);H+=d;n+=d}x=n}P('06 broadcast',H.toFixed(0),(d/H).toFixed(3))}
P('06 songs days',106000*3/1440,'luminate',2.53e8/5.5e5);
