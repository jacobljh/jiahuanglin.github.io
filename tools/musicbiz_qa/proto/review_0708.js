// Independent re-derivation for 07 and 08 (reviewer). Event-by-event, not the lesson's closed forms.
// 07: walk the money of each deal one step at a time. Unit: 万.
function self_(R){ let c=0; c-=30; c+=R; return c; }
function dist(R,d,share=.85){ let c=-30, gross=R*d; return c+gross*share; }
function record(R,m){ let artist=0, firm=0; firm-=30+130; firm-=40; artist+=40; let debt=200, income=R*m, a=income*.2; firm+=income-a;
  const pay=Math.min(a,debt); firm+=pay; artist+=a-pay; return {artist,firm}; }
function firstM(R,d){ const t=Math.max(self_(R),dist(R,d)); let lo=0,hi=1e4; if(record(R,0).artist>=t) return 0; for(let i=0;i<200;i++){const x=(lo+hi)/2; if(record(R,x).artist>=t) hi=x; else lo=x;} return hi; }
const f=x=>+x.toFixed(4);
for(const [R,d,m] of [[20,1.5,5],[100,1.5,5],[100,1.5,15],[100,1.1,5],[60,1.5,5],[30,1.5,5],[0,1.5,5],[300,1.5,5]])
  console.log('07',R,d,m,'self',f(self_(R)),'dist',f(dist(R,d)),'rec',f(record(R,m).artist),'firm',f(record(R,m).firm),'need m',f(firstM(R,d)));
let r=0; while(dist(r,1.5)<40) r+=.01; console.log('07 advance alone wins up to R =',f(r),'(d=1.5)');
for(const s of [.85,.8,.7]){ let d=1; while(dist(100,d,s)<self_(100)-1e-9) d+=.0001; console.log('07 break-even d, share',s,f(d)); }
// need m as R grows
console.log('07 need m by R', [60,100,200,300,1000].map(R=>R+':'+firstM(R,1.5).toFixed(1)).join(' '));
// 08: build every listener and every artist explicitly.
function world({H=20,a=1000,b=50,mine=b,rule='share',my=1,ok=.9}){
  const L=[]; for(let i=0;i<100;i++) L.push({id:i,heavy:i<H,plays:i<H?a:b}); const me=L[99]; me.plays=mine;
  const pay={}; const add=(k,v)=>pay[k]=(pay[k]||0)+v; const tally=[];
  for(const l of L){ if(l===me) tally.push(['me',l,l.plays*my]); else if(rule==='boost'){ tally.push(['ok'+(l.heavy?'H':'L'),l,l.plays*ok*2]); tally.push(['no'+(l.heavy?'H':'L'),l,l.plays*(1-ok)]); } else tally.push([l.heavy?'H':'L',l,l.plays]); }
  if(rule==='user') for(const [k,l,p] of tally) add(k,7*p/l.plays);
  else { const T=tally.reduce((s,t)=>s+t[2],0); for(const [k,,p] of tally) add(k,700*p/T); }
  let heavy=0; for(const k in pay) if(/H$/.test(k)) heavy+=pay[k];
  return {me:f(pay.me),perFen:f(pay.me/me.plays*100),heavy:f(heavy),sum:f(Object.values(pay).reduce((s,x)=>s+x,0))};
}
console.log('08 share',world({})); console.log('08 user',world({rule:'user'}),'heavy per play fen',700/1000);
console.log('08 boost over',world({rule:'boost',my:2})); console.log('08 boost under',world({rule:'boost',my:1}));
console.log('08 a=50',world({a:50}),'me 100',world({mine:100}),'all light 100',world({b:100}),'heavy fan',f(1000/24000*700));
console.log('08 everyone doubled',world({rule:'boost',ok:1,my:2}).me);
console.log('money',11.9*1.274,197.8/312.4,61.8/329,183.7/329,37.3/77.6,176.6/329,50.5/77.6,'244:',2e9/8.2e6,20/362);
