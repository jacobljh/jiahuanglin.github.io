// Independent re-derivation by the reviewer of lessons 10–12 (closed forms / brute force, not the lesson code)
const f2=x=>x.toFixed(2),L=console.log;
// 10: name level in closed form f_t = F + (1-F)k^t, F = 1.2x/(1-k)
const inc=(x,k,t)=>{const F=1.2*x/(1-k);return (1-x)*(F+(1-F)*k**t)};
const tot=(x,k,T)=>Array.from({length:T},(_,t)=>inc(x,k,t)).reduce((a,b)=>a+b,0);
const top=(k,T)=>{let b=0;for(let i=1;i<=20;i++)if(tot(i/20,k,T)>tot(b/20,k,T)+1e-9)b=i;return b*5};
L('10 yearly .45',[0,1,2,3].map(t=>inc(.45,.7,t).toFixed(4)),'cum3',tot(.45,.7,3).toFixed(4),'cum4',tot(.45,.7,4).toFixed(4),'jobs',f2(tot(0,.7,3)),tot(0,.7,4).toFixed(3));
L('10 totals',[0,.4,.45,.5,.8].map(x=>f2(tot(x,.7,10))),'ratio',f2(tot(0,.7,10)/tot(.45,.7,10)));
L('10 best by k',[.5,.55,.6,.65,.7,.75,.8,.85,.9].map(k=>k+':'+top(k,10)),'by T',[1,2,3,4,5,10,20].map(T=>T+':'+top(.7,T)));
L('10 overtaken again?',Array.from({length:60},(_,i)=>i+4).every(T=>tot(.45,.7,T)>tot(0,.7,T)));
{const g=(x,d)=>{let f=1,s=0;for(let t=0;t<10;t++){s+=(1-x)*f;f=(.7-d*(1-x))*f+1.2*x}return s};
 for(const d of [0,.1,.2]){let b=0;for(let i=0;i<=20;i++)if(g(i/20,d)>g(b/20,d))b=i;L('10 jobs also wear the name, d',d,'all jobs',f2(g(0,d)),'best',b*5,f2(g(b/20,d)),'ratio',f2(g(0,d)/g(b/20,d)))}}
L('10 quiz',[0,1,2,3].map(t=>inc(.5,.5,t).toFixed(4)),tot(.5,.5,3),tot(.5,.5,4),tot(0,.5,3),tot(0,.5,4));
L('10 LeHua gross 亿',f2(6.946*.183),f2(.422*.354),'share',f2(4.233/6.946),'parts',f2(6.946/7.645*100),f2(.422/7.645*100),f2(.278/7.645*100));
// 11
const T11=(n,N)=>n*Math.exp((1-n)/N);
for(const n of [1,4,8,9,16])L('11',n,f2(T11(n,8)/n),f2(T11(n,8)));
L('11 old eight lose',f2(8*(T11(8,8)/8-T11(9,8)/9)),'net',f2(T11(9,8)-T11(8,8)),'2 works, 16',f2(T11(16,16)),'risk',f2(100*(1-.98**4)),f2(100*(1-.98**16)),'quiz .78',f2(4*.78**3),f2(5*.78**4));
// 12
const wk=c=>1+Math.floor(Math.log(2/(20*c))/Math.log(.8)+1e-9),g12=w=>100+100*(1-.8**w);
for(const c of [.1,.15,.2,.25,.3,.4,.5,1])L('12 weeks c',c,wk(c),'total',g12(wk(c)).toFixed(2),'artist',((1-c)*g12(wk(c))).toFixed(1));
// brute force: agent maximises c*(sum - Y*L*n) over n, for every c; with optional effort e per deal
const S=n=>1000*(1-.9**n),pick=(c,Y,e)=>{let b=0,v=0;for(let n=1;n<=16;n++){const u=c*(S(n)-Y*4.5*n)-e*n;if(u>v+1e-9){v=u;b=n}}return b};
for(const e of [0,2])for(const Y of [3,5,7,10])L('12 deals effort',e,'Y',Y,[.1,.15,.2,.3,.5].map(c=>c+':'+pick(c,Y,e)).join(' '));
const life=(n,c)=>(1-c)*(S(n)-45*n);
L('12 signed',S(8).toFixed(1),S(16).toFixed(1),'loss 16 vs 8 at 15%',(life(8,.15)-life(16,.15)).toFixed(1),'at 50%',(life(8,.5)-life(16,.5)).toFixed(1),'cap 3',(life(8,.15)-life(3,.15)).toFixed(1));
