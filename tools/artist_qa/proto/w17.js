// 17: 15 years. Name/old income N(t): rises .2 -> 1 up to year 4 (peak), then halves every hn years.
// Before start S: all time in the old line (income N). From S on: half the time in the new line, for good.
// New line full-time income = skill*door. skill k(n)=1-(1-s)e^{-n/3} (s = overlap with the old craft).
// door a = N(S) in the first year (the name opens it); afterwards a += .3*k*(1-a) (only the work keeps it open).
// owned works pay m*2^{-t/8}*(peak old income) every year from the peak on, without the body.
const Y=15,P=4;
const N=(t,hn)=>t<P?.2+.8*t/P:2**(-(t-P)/hn);
function run(S,s,hn,m){let a=0,tot=0,min=9,mi=0;const ys=[];
 for(let t=0;t<Y;t++){let y=N(t,hn);if(t>=S){const n=t-S;if(!n)a=N(S,hn);const k=1-(1-s)*Math.exp(-n/3);y=.5*N(t,hn)+.5*k*a;a+=.3*k*(1-a)}
  if(t>=P)y+=m*2**(-(t-P)/8);ys.push(y);tot+=y;if(t>=P&&y<min){min=y;mi=t}}return{tot,min,mi,ys}}
function best(s,hn,m){let b=-1,bi=0;for(let S=0;S<=Y;S++){const r=run(S,s,hn,m).tot;if(r>b+1e-9){b=r;bi=S}}return bi}
module.exports={run,best,N};
if(require.main===module)for(const s of [.1,.3,.6,.9])for(const hn of [2,3,4,6]){const b=best(s,hn,0);console.log('s',s,'hn',hn,'best',b,'old then',(N(b,hn)*100).toFixed(0),[...Array(16)].map((_,S)=>{const r=run(S,s,hn,0);return r.tot.toFixed(2)+'/'+(r.min*100).toFixed(0)+'@'+r.mi}).join(' '))}
