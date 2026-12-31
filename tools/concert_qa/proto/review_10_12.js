// Independent re-derivation for lessons 10-12 (reviewer). Closed forms, not the lesson's loops.
const f1=x=>x.toFixed(1), L=(...a)=>console.log(...a);
// 10: geometric sums. Sessions at k=1..56 days before the show, 10 units; last D days scaled by m.
const geo=(tau,a,b)=>{const r=Math.exp(-1/tau);return b<a?0:(r**a-r**(b+1))/(1-r);};
const S=(m,D,tg)=>{const g=t=>10*(m*geo(t,1,D)+geo(t,D+1,56));const F=g(42),G=2*g(tg);return{F,G,R:F-G};};
const p10=(n,m,D,t=7)=>{const s=S(m,D,t);L(n,'fit',f1(s.F),'fat',f1(s.G),'ready',f1(s.R));};
p10('steady',1,7);p10('x1.5 7d',1.5,7);p10('x.5 7d',.5,7);p10('x.5 14d',.5,14);
p10('tau14 steady',1,7,14);p10('tau14 x1.5',1.5,7,14);p10('tau14 .5 7d',.5,7,14);p10('tau14 .5 14d',.5,14,14);
p10('tau4 steady',1,7,4);p10('tau4 x1.5',1.5,7,4);p10('zero 6d',0,6);p10('zero 5d',0,5);p10('zero 7d',0,7);
{let row=[];for(let D=0;D<=21;D++)row.push(D+':'+f1(S(.5,D,7).R));L('halve D days tau7',row.join(' '));
 for(const t of [7,8,9,10,11,12,14]){let b=[0,-1e9];for(let D=0;D<=21;D++){const r=S(.5,D,t).R;if(r>b[1])b=[D,r];}L('tau',t,'best D for half',b[0],f1(b[1]),'breakeven',f1(Math.LN2/(1/t-1/42)));}}
for(const k of [1,2,5,6,14,21])L('k',k,f1(10*Math.exp(-k/42)),f1(20*Math.exp(-k/7)),f1(10*Math.exp(-k/42)-20*Math.exp(-k/7)));
// 11
const w=(d,v,bpm,n)=>{const bar=240/bpm,t=d/v;return{t:f1(t),mus:f1(n*bar),gap:f1(Math.max(0,d-v*n*bar)),gapSlow:f1(Math.max(0,d-.9*v*n*bar)),need:t/bar,needSlow:t/.9/bar};};
L('walk',w(30,1.2,120,8));L('jog',w(30,2,120,8));L('early',w(30,1.2,120,14));L('sing',w(30,1,120,17));L('12.2m',w(12.2,1.2,120,8));L('q1',w(18,1.2,90,6));L('q3',w(30,1.2,80,8));
// 12
const R=(T,x,k)=>{const n=Math.floor(T*x/5+1e-9),W=96*Math.exp(-T*(1-x)/20),q=.25*(1-W/96),B=84*(1-q)**n+2*k;return{n,W:f1(W),B:f1(B),tot:f1(W+B),first:f1(n?84*q:0)};};
L('100/0',R(100,0,0));L('200/0',R(200,0,0));L('100/50',R(100,.5,0));L('100/50/6',R(100,.5,6));L('100/90',R(100,.9,0));L('40/50',R(40,.5,0));
for(const T of [40,100,200]){let b=null;for(let p=0;p<=90;p+=5){const r=R(T,p/100,0);if(!b||+r.tot<+b[1].tot)b=[p,r];}L('best',T,b);}
