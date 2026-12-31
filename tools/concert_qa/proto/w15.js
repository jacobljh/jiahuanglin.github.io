// w15: people spread evenly 0..L m from the stage; each claps on the beat perceived + own error N(0,sd)
// ear: late by x/343 s ; eye: late by 0. order parameter r = |mean exp(2 pi i late/T)|
function rng(seed){let h=seed>>>0;h=Math.imul(h^(h>>>16),0x45d9f3b);h=Math.imul(h^(h>>>16),0x45d9f3b);h=(h^(h>>>16))>>>0;const f=()=>{h=(1664525*h+1013904223)>>>0;return h/4294967296};f();return f}
const N=400,R=rng(15),G=[];for(let i=0;i<N;i++){let u=0;while(!u)u=R();const v=R();G.push(Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v))}
function sim(L,bpm,sd,eye){const T=60/bpm;let c=0,s=0;for(let i=0;i<N;i++){const x=L*(i+.5)/N,late=(eye?0:x/343)+sd/1000*G[i],a=2*Math.PI*late/T;c+=Math.cos(a);s+=Math.sin(a)}return{r:Math.hypot(c,s)/N,far:eye?0:L/343*1000,beats:eye?0:L/343/T}}
module.exports={sim};
if(require.main===module){const sinc=z=>z?Math.sin(Math.PI*z)/(Math.PI*z):1;
for(const [L,b,sd,e] of [[100,120,40,0],[100,60,40,0],[100,120,40,1],[100,60,40,1],[20,120,40,0],[200,120,40,0],[200,60,40,0],[172,120,40,0],[100,120,80,1],[100,60,80,1],[100,120,0,0]]){const r=sim(L,b,sd,e),T=60/b;console.log(L,b,sd,e?'看':'听','r',r.r.toFixed(3),'theory',((e?1:sinc(L/343/T))*Math.exp(-Math.pow(2*Math.PI*sd/1000/T,2)/2)).toFixed(3),'ms',r.far.toFixed(0),'beats',r.beats.toFixed(2))}}
