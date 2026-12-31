// Independent re-derivation for lessons 16, 17, 18 (reviewer). Written from the prose, not from the lessons' code.
const f=(x,d=2)=>x.toFixed(d), half=(t,T)=>Math.exp(-Math.LN2*t/T);
// ---- 16: two exponentials
const A=(w,c,hf,hs)=>{const heat=half(w,hf),old=c*half(w,hs*52),hot=(100-c)*heat;return{heat:100*heat,tot:hot+old,share:100*old/(hot+old)}};
const L=(n,...q)=>{const r=A(...q);console.log('16',n,'heat%',f(r.heat,1),'total',f(r.tot,1),'old%',f(r.share,0))};
L('thick 27w',27,45,8,8);L('thick 10y',520,45,8,8);L('one song 27w',27,5,8,8);L('one song 10y',520,5,8,8);L('slow heat',346,45,104,8);
L('self1',27,30,8,8);L('self2 base',52,45,8,8);L('self2 hf16',52,45,16,8);L('self2 c60',52,60,8,8);
{let w=0;while(A(w,45,16,8).tot>=A(w,60,8,8).tot)w++;console.log('16 self2: more old works overtakes slower heat in week',w,'| gap 1/3/5/10y',[52,156,260,520].map(t=>f(A(t,60,8,8).tot-A(t,45,16,8).tot,1)).join(' '))}
// 08's two pools, arrivals halved from the steady state (10 -> 5 per month, 3% up, 17% / 6% out)
{let l=50,F=25;const o=[];for(let m=1;m<=60;m++){const u=.03*l;l=l+5-.2*l;F=F+u-.06*F;if([12,24,36,60].includes(m))o.push(m+'mo '+f(F,1))}console.log('16/08 fans after arrivals halve',o.join(' '),'limit',5*.03/.2/.06)}
// venue: price 600, 6000 buyers; costs 300 / 60 (万) are assumptions
{const big=6000*600/1e4,sm=3000*600/1e4;console.log('16 venue',big,big-300,sm,sm-60,2*sm,2*sm-120,'ratio',(2*sm-120)/(big-300),'break-even big-hall cost',2*60,'break-even small cost per night',300/2)}
// ---- 17
const peak=5,yrs=15,old=(y,h)=>y<=peak?.2+.8*(y-1)/(peak-1):half(y-peak,h);
function life(T,s,h,m){let door=0,o=[];for(let y=1;y<=yrs;y++){let inc=old(y,h);if(y>=T){if(y===T)door=old(T,h);const craft=1-(1-s)*Math.exp(-(y-T)/3);inc=old(y,h)/2+craft*door/2;door+=.3*craft*(1-door)}if(y>=peak)inc+=m*half(y-peak,8);o.push(inc)}return{o,sum:o.reduce((a,b)=>a+b),low:Math.min(...o.slice(peak-1))}}
for(const [n,...q] of [['y5',5,.6,4,0],['y11',11,.6,4,0],['y5 s.1',5,.1,4,0],['y11 own30',11,.6,4,.3],['y2',2,.6,4,0],['never',16,.6,4,0]]){const r=life(...q);console.log('17',n,'sum',f(r.sum),'low',f(100*r.low,0),'first',q[0]<16?f(100*r.o[q[0]-1],0):'-','old then',q[0]<16?f(100*old(q[0],q[2]),0):'-')}
console.log('17 turn y5 minus never, per year from y5:',life(5,.6,4,0).o.map((x,i)=>x-life(16,.6,4,0).o[i]).slice(4).map(x=>f(100*x,0)).join(' '),'| s=.1:',life(5,.1,4,0).o.map((x,i)=>x-life(16,.1,4,0).o[i]).slice(4).map(x=>f(100*x,0)).join(' '));
{const cnt={};for(let h=2;h<=8;h++)for(let s=0;s<=10;s++){let b=1;for(let T=1;T<=16;T++)if(life(T,s/10,h,0).sum>life(b,s/10,h,0).sum+1e-9)b=T;(cnt[b]=cnt[b]||[]).push('s'+s*10+'/h'+h)}for(const b in cnt)console.log('17 best year',b,'x'+cnt[b].length,b==5?'':cnt[b].join(' '))}
// how much is built in: same model, but the first door does not depend on the name (fixed)
for(const d of [.3,.5,.7]){const run=T=>{let door=d,t=0;for(let y=1;y<=yrs;y++){let i=old(y,4);if(y>=T){const c=1-.4*Math.exp(-(y-T)/3);i=old(y,4)/2+c*door/2;door+=.3*c*(1-door)}t+=i}return t};let b=1;for(let T=1;T<=16;T++)if(run(T)>run(b)+1e-9)b=T;console.log('17 door fixed at',d,'best',b,f(run(b)),'y5',f(run(5)),'y11',f(run(11)))}
// ---- 18
function M(k,th,v,l){const o=k**th,live=100*o/(1+o),rec=100-live;const song=rec/k/50*100,seat=live/(1+v)/50*100;return{song,seat,ratio:seat/song,body:live/(1+v),mine:live/(1+v)+l*live*v/(1+v)+rec/k}}
for(const [n,...q] of [['p0',10,0,0,0],['p1',10,.2,0,0],['-2',10,-.2,0,0],['p2',10,0,1,0],['p3',10,0,1,1],['k20',20,0,0,0],['v3 l1',10,0,3,1],['v3 l0',10,0,3,0],['-3',10,-.3,0,0],['k100 -3',100,-.3,0,0]]){const r=M(...q);console.log('18',n,Object.entries(r).map(([a,b])=>a+' '+f(b,1)).join(' '))}
console.log('18 person-days per second (30-day month)',f(45*3*30/210,1),'(22 working days)',f(45*3*22/210,1));
