// Independent re-derivation for lessons 07 and 08 (review). Not copied from the lesson code.
const r=(x,d=2)=>+x.toFixed(d);
console.log('07');
const adm=o=>Math.min(...Object.values(o));
const main={seat:4890,gate:8*660,door:9076}, roo={barrier:5000,area:12529,stair:9309,door:19854,gate:17*660}, sta={area:10532,stair:11170,door:12741,gate:12*660};
console.log('admit',adm(main),adm(roo),adm(sta),'rooley if factor fully back',adm({...roo,barrier:1e9}),'factor needed for stairs to bind',r(9309/12529),'implied factor now',r(5000/12529));
console.log('+1000 places',adm({...main,seat:5890})-4890,adm({...roo,area:13529})-5000,adm({...sta,area:11532})-7920);
console.log('+1 gate',adm({...main,gate:9*660})-4890,adm({...roo,gate:18*660})-5000,adm({...sta,gate:13*660})-7920);
console.log('stadium gates 13..17',[13,14,15,16,17].map(g=>adm({...sta,gate:g*660})));
console.log('stairs per m in 8 min',66*8,'m for 10000',r(10000/528),'CN per m',r(37/.55),r(43/.55));
console.log('hillsborough',r(10100/7),r(29800/60),r(39900/67),'hours',r(10100/7/750),'wembley',r(90000/164),'min',r(90000/164/660*60),'exA',5702-1.5*66*8,'standing',47*.6);
console.log('08: event simulation, people served first-come-first-served, one by one');
function sim(S,h,A,T){ // S servers, deterministic service h, arrivals evenly spread over T; people grouped by server round robin (FIFO, equal service)
  S=Math.round(S);const free=new Float64Array(S);let maxw=0,late=0;const starts=[];
  for(let i=0;i<A;i++){const t=T*(i+.5)/A,k=i%S,s=Math.max(t,free[k]);free[k]=s+h;starts.push(s);maxw=Math.max(maxw,s-t);if(s+h>15)late++;}
  const q=A-starts.filter(s=>s<=T).length;return {wait:r(maxw),late,queueAtT:q};}
function fluid(S,h,A,T){const mu=S/h,q=Math.max(0,A-mu*T);return {wait:r(q/mu),late:Math.round(Math.max(0,A-15*mu)),q:Math.round(q)};}
for(const [n,N,w,T] of [['387',387,.44,5],['1160 area',1160,.44,5],['1160 quarter',1160,.25,5],['1160 time',1160,.6,5],['time T10',1160,.6,10],['67%',1160,.67,5],['1276',1276,.6,5],['T6',1160,.6,6]])
  console.log(n,'F',JSON.stringify(fluid(N*w,1.5,4375,T)),JSON.stringify(sim(N*w,1.5,4375,T)),'M',JSON.stringify(fluid(N*(1-w),1,4375,T)),JSON.stringify(sim(N*(1-w),1,4375,T)));
const mu=1160/1.25;console.log('pool',mu,1750-mu,5*(1750-mu),r(5*(1750-mu)/mu),'15min',mu*15,r(mu*15/17500),387*12,r(387*12/17500));
console.log('last arrival, area split: turn at',r(5+fluid(510.4,1.5,4375,5).wait),'done at',r(6.5+fluid(510.4,1.5,4375,5).wait),'hours/yr',41*15/60);
