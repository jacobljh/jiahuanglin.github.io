// Independent re-derivation for the review of 16, 17, 18. Shares no code with the lessons or w16–w18.
// 16: discrete-event camera pool (heap of ready times) averaged over many random seeds; 17: brute-force playback clock in 0.01 s ticks; 18: exact binomial-style sum + Monte Carlo of the song grid.
let s=2463534242;const U=()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296};
const f=(x,d=1)=>x.toFixed(d);
// 16 ---------------------------------------------------------------
function pool(n,shot,reset,list,talk=4,T0=400,T=180){
 const free=Array(n-1).fill(0);let on=0,mouth=0,want=0,late=0,cuts=0;           // 'on' = time current shot began
 while(on<T0+T){const due=on+shot;free.sort((a,b)=>a-b);const at=Math.max(due,free.shift());
  if(due>=T0&&due<T0+T){want++;if(at>due+1e-9)late++}
  if(at>=T0&&at<T0+T)cuts++;
  let go=at;if(!list){go=Math.max(mouth,at)+talk;mouth=go}
  free.push(go+reset*(.7+.6*U()));on=at}
 return[late/want,T/cuts,cuts]}
function avg(...a){const R=[];for(let i=0;i<400;i++)R.push(pool(...a));const c=k=>R.map(r=>r[k]).sort((x,y)=>x-y);
 return ['late%','mean','cuts'].map((nm,k)=>{const v=c(k),m=v.reduce((x,y)=>x+y)/v.length,z=k?1:100;return nm+' '+f(m*z)+' ['+f(v[20]*z)+'–'+f(v[380]*z)+']'}).join('  ')}
for(const [n,sh,r,l] of [[2,3,10,1],[3,3,10,1],[4,3,10,1],[5,3,10,1],[6,3,10,1],[24,3,10,0],[12,3,10,0],[6,3,10,0],[24,5,10,0],[3,8,12,1],[2,10,10,1],[5,2.6,10,1]])
 console.log('16',n+' cams',sh+' s','reset '+r,l?'list':'mouth','need',Math.ceil(r/sh-1e-9)+1,avg(n,sh,r,l));
console.log('16 never late when (n-1)*shot >= 1.3*reset: 6 cams',5*3,'>=',13,' 5 cams',4*3,'<',13,' Eurovision s/shot',f(180/70,2),'need',Math.ceil(10/2.6)+1);
// 17 ---------------------------------------------------------------
const fs=require('fs'),html=fs.readFileSync(__dirname+'/../../../all_lessons/concert/lessons/17_live.html','utf8');
const OUT=require('vm').runInNewContext(html.match(/function rng[\s\S]*?var OUT = [\s\S]*?\}\)\(\);/)[0]+';OUT');      // only the outage trace is taken from the page
console.log('17 outages start/rel',OUT.map(o=>f(o.t)+'/'+f(o.u,2)).join(' '));
function play(d,k,wait,J,T=600){ // tick the clock; the player shows content second c; content second c is usable when its segment has arrived
 const h=.01,arr=m=>{let a=(m+1)*d;for(const o of OUT)if(a>=o.t&&a<o.t+o.u*J)a=o.t+o.u*J;return a};
 const seg0=0,start=wait?0:d/2;let c=-k*d,t=start,stall=0,n=0,was=false;    // at t=start the newest finished segment ends at 0
 for(;t<T;t+=h){const m=Math.floor(c/d+1e-6);const ok=m<0||arr(m)<=t+1e-6;if(ok){c+=h;was=false}else{stall+=h;if(!was)n++;was=true}}
 return{d0:start+k*d,stall,n,d1:start+k*d+stall}}
for(const [d,k,w,J] of [[4,3,0,8],[4,1,0,8],[4,1,1,8],[4,3,0,16],[4,1,0,16],[4,2,0,16],[4,4,0,16],[4,5,0,16],[4,6,0,16],[6,3,0,12],[4,3,0,0]]){const r=play(d,k,w,J);
 console.log('17 d',d,'k',k,w?'wait':'now','J',J,'start',f(r.d0),'slack',f(r.d0-d),'stalls',r.n,f(r.stall),'end',f(r.d1))}
console.log('17 80 m',f(80/343*1000,0)+' ms','3 frames',3*40,'448/2',448/2,'2768/150',f(2768/150));
// 18 ---------------------------------------------------------------
const one=(p,n,m)=>{let bad=1-p;for(let j=1;j<n;j++)bad*=(1-p)+p*(1-m);return 1-bad};
for(const [p,n,m] of [[.8,1,1],[.8,2,1],[.8,3,1],[.8,2,0],[.8,4,.2],[.9,1,1],[.9,2,1]]){const q=one(p,n,m);
 const M=40000,h=Array(25).fill(0);for(let i=0;i<M;i++){let b=0;for(let k=0;k<24;k++)if(U()>q)b++;h[b]++}
 console.log('18 p',p,'n',n,'m',m,'song',f(100*q)+'%','all',f(100*q**24)+'%','left',f(24*(1-q),2),'MC all',f(100*h[0]/M)+'%','typical spread',h.map((x,i)=>x/M>.05?i+':'+f(100*x/M,0)+'%':'').filter(Boolean).join(' '))}
const ph=(a,b,t)=>1000*t*(1-a/b);console.log('18 120/121: ms per s',f(ph(120,121,1)),'125 ms after',f(125/ph(120,121,1)),'s; 3 min',f(ph(120,121,180)/1000,2),'s =',f(ph(120,121,180)/500,2),'beats; 3 s',f(ph(120,121,3)),'| 100/102: 10 s',f(ph(100,102,10)),'3 s',f(ph(100,102,3)));
