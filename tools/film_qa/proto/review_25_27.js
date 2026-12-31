// Independent re-derivation for lessons 25–27, written from the prose (not from the lesson code).
const near=(a,b,t)=>{ if(Math.abs(a-b)>(t||1e-9)) { console.log('MISMATCH',a,b); process.exitCode=1; } };
// 25: earliest-finish pass over a precedence graph
function finish(d){ const pre={布景:[],布光:['布景'],机位:['布光'],收音:['布光'],化妆:[],走位:['机位','收音','化妆'],实拍:['走位']}, F={};
  const ef=k=>F[k]??(F[k]=d[k]+Math.max(0,...pre[k].map(ef))); return ef('实拍'); }
const base={布景:10,布光:25,机位:10,收音:6,化妆:20,走位:8,实拍:12}, t=o=>finish({...base,...o});
near(t({}),65); near(t({化妆:10}),65); near(t({布光:12.5}),52.5); near(t({化妆:60}),80); near(t({化妆:30}),65); near(t({收音:12}),67); near(t({化妆:45}),65);
near(600/65,9.2,.05); near(600/52.5,11.4,.05); near(65*.2,13); near(12.5*.2,2.5); near(1800/(60*600/65),3.25,.01);
near(300*2000/1e4,60); near(5*120,600);
// 26: count changes one cost bucket at a time
const route={loc:[40,9,3,120],green:[100,8,2,10],led:[260,4,5,35]};
const cost=(r,n,c,p)=>{const [f,s,e,l]=route[r];const before=c*p,after=c-before;return f+n*s+before*e+after*l;};
near(cost('led',60,6,.8),566); near(cost('green',60,6,.8),602,.5); near(cost('loc',60,6,.8),738.4,1e-6);
near(cost('led',60,6,.2),674); near(cost('green',60,6,.2),630,.5); near(cost('loc',20,1,1),223); near(cost('green',20,1,1),262); near(cost('led',20,1,1),345);
near(cost('loc',60,0,1),580); near(cost('led',60,0,1),500); near(cost('loc',44,0,1),cost('led',44,0,1));
let lo=0,hi=1; for(let i=0;i<60;i++){const m=(lo+hi)/2; cost('led',60,6,m)>cost('green',60,6,m)?lo=m:hi=m;} console.log('26 LED/绿幕 crossover, share decided early:',lo.toFixed(3));
const win={}; for(let n=10;n<=120;n+=10)for(let c=0;c<=12;c++)for(let p=0;p<=10;p++){const b=Object.keys(route).sort((x,y)=>cost(x,n,c,p/10)-cost(y,n,c,p/10))[0];win[b]=(win[b]||0)+1;} console.log('26 grid winners',win);
near(20000*5/300,333.3,.1);
// 27: ledger for one shot
const shot=(rounds,share,bid)=>{let out=1.2,inn=bid;for(let r=1;r<=rounds;r++){out+=.8;if(r>2)inn+=.8*share;}return{out,inn,p:inn-out};};
let s=shot(2,0,3); near(s.p/s.inn,.0667,1e-4); near(s.p*600,120,1e-6);
s=shot(3,0,3); near(s.p/s.inn,-.2); s=shot(4,0,3); near(s.p/s.inn,-.4667,1e-4); near(s.p*600,-840,1e-6);
s=shot(4,1,3); near(s.inn*600,2760,1e-6); near(s.p*600,120,1e-6); near(s.inn,4.6);
near(shot(4,0,4.4).p,0); near(shot(3,.75,3).p,0); near(480/8,60); near(60/2/5,6);
console.log('done');
