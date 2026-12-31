// review_13_15.js — independent re-derivation for lessons 13, 14, 15 (reviewer; own generator, no code shared with the pages)
// 13: event-by-event calendar with a different RNG (LCG64 via BigInt-free xorshift128) and gamma-free lognormal by central sum
function xs(a){let x=a*2654435761>>>0||1,y=362436069,z=521288629,w=88675123;const f=()=>{const t=(x^(x<<11))>>>0;x=y;y=z;z=w;w=(w^(w>>>19)^t^(t>>>8))>>>0;return w/4294967296};for(let i=0;i<40;i++)f();return f}
const norm=f=>{let s=0;for(let i=0;i<12;i++)s+=f();return s-6};
function cal(rho,c,stop,days,runs,arr){let W=0,L=0,O=0,n=0,long=0;const sg=Math.sqrt(Math.log(1+c*c));
 for(let k=1;k<=runs;k++){const f=xs(k);let debt=0; // debt = minutes-late carried into the next slot (Lindley)
  for(let d=0;d<days;d++){if(!stop)debt=0;for(let j=0;j<7;j++){W+=debt;if(debt>.25)L++;n++;const x=2*rho*Math.exp(sg*norm(f)-sg*sg/2);debt=Math.max(0,debt+x-2)}
   if(!stop){O+=debt; if(debt>10)long++}}} // last slot ends 22:00
 return{waitH:(W/n).toFixed(2),late:(100*L/n).toFixed(0)+'%',nightPerWeek:(O/runs/days*7).toFixed(1),nightsPast8am:(100*long/runs/days).toFixed(1)+'%'}}
console.log('13 formula',[.8,.85,.9,.95].map(r=>+(r/(1-r)).toFixed(2)),'half c',(19/4).toFixed(2),(5.6667/4).toFixed(2),'work ratio',.95/.8,'payback h',[.8,.9,.95].map(r=>1/(1-r)));
for(const [r,c,s] of [[.8,1,0],[.95,1,0],[.95,1,1],[.95,.5,0],[.8,1,1]])console.log('13 cal',r,c,s?'stop':'finish',cal(r,c,s,28,2000));
for(const d of [28,365,3650])console.log('13 stop .95 c1 days',d,cal(.95,1,1,d,d>1000?60:400).waitH,'h; fixed slots Kingman ca=0:',(19*.5*1.9).toFixed(1));
console.log('13 share',240/365,244/365,324/961,(101+105+94)/324,3000/24,300/8);
// 14: simulate visitors one at a time
{const f=xs(5);function sim(a,L){let n=0,days=0,hit=0,act=[];for(let d=0;d<7*60000;d++){ // each visitor comes weekly on their own weekday, leaves with prob 1/L after each visit
   let u=Math.exp(-a/7),k=0,p=1;do{k++;p*=f()}while(p>u);for(let i=1;i<k;i++)act.push(d);const keep=[];let v=0;for(const s of act){if((d-s)%7===0){v++;if(f()<1/L)continue}keep.push(s)}act=keep;if(d>700){days++;n+=v;if(v)hit++}}return[(n/days*7).toFixed(2),(100*hit/days).toFixed(1)+'%']}
 for(const [Y,e] of [[100,0],[10,0],[100,1],[200,0],[1000,0]])console.log('14 Y',Y,'e',e,'visits/wk, P(day)',sim(Y/52,2*(1+e)).join(' '),'closed',(Y/52*2*(1+e)).toFixed(2))}
// 15: integrate the rumour as an ODE instead of using the closed form
function rumour(D,hold){const k=Math.log(2)/D*(hold?.5:1),dt=.001,o=[.01];let r=.01;for(let i=1;i<=72000;i++){const m=r+dt/2*k*r*(1-r);r+=dt*k*m*(1-m);if(i%1000===0)o.push(r)}return o}
function t15(D,W,hold){const R=rumour(D,hold),a=h=>.4+.6*(1-Math.exp(-h/12)),T=R.map((r,h)=>100-50*r-(1-a(h))*W);const b=T.indexOf(Math.max(...T));return{R,a,T,b}}
for(const [D,W,h] of [[5,40,0],[5,40,1],[3,40,0],[5,10,0],[2,10,0],[12,40,0],[5,60,0]]){const x=t15(D,W,h);console.log('15 D',D,'W',W,h?'known first':'','best',x.b,x.T[x.b].toFixed(1),'T2',x.T[2].toFixed(1),'T48',x.T[48].toFixed(1),'a2',x.a(2).toFixed(2),'a48',x.a(48).toFixed(2),'R48',x.R[48].toFixed(2),'| wrong10',(100-50*x.R[10]-W).toFixed(1),'right20',(100-50*x.R[20]).toFixed(1),'wrong20',(100-50*x.R[20]-W).toFixed(1),'right30',(100-50*x.R[30]).toFixed(1),'wrong30',(100-50*x.R[30]-W).toFixed(1),'right40',(100-50*x.R[40]).toFixed(1))}
