// Independent re-derivation of the lesson 19 model (reviewer). Outages are input data (same seed as lesson 17);
// the buffer is simulated by a time-stepping player, and song starts are sampled every 0.05 s instead of whole seconds.
'use strict';
const M=(a,b)=>Math.imul(a,b)>>>0;
let h=17>>>0; for(let i=0;i<2;i++) h=M(h^(h>>>16),0x45d9f3b); h=(h^(h>>>16))>>>0;
const r=()=>{h=(M(1664525,h)+1013904223)>>>0;return h/2**32}; r();
const out=[];for(let i=0;i<8;i++){const t=40+70*i+30*r();out.push([t,0.25+0.6*r()])} out[4][1]=1;
const J=8,D=4,T=600,dt=0.005;
function stalls(k){ // user joins D/2 after a segment boundary; k segments already stored
  const arr=[];for(let e=D;e<=T;e+=D){let a=e;for(const[o,u]of out)if(e>=o&&e<o+u*J)a=o+u*J;arr.push(a)}
  let buf=k*D,i=0,ev=[],on=false,tot=0;
  for(let n=0;D/2+n*dt<=T;n++){const t=D/2+n*dt;while(i<arr.length&&arr[i]<=t){buf+=D;i++}
    if(buf<=1e-9){if(!on){ev.push([t,t]);on=true}ev[ev.length-1][1]=t+dt;tot+=dt}else{on=false;buf-=dt}}
  return{ev:ev.filter(e=>e[1]-e[0]>2*dt),tot};}
const sm={};for(let k=1;k<=5;k++){const s=stalls(k);let ok=0,n=0;for(let x=0;x<=360;x+=0.05){n++;if(!s.ev.some(e=>e[0]<x+240&&e[1]>x))ok++}
  sm[k]=ok/n;console.log('store',k,'stalls',s.ev.length,s.tot.toFixed(1)+'s',s.ev.map(e=>e[0].toFixed(0)).join(' '),'song untouched',(100*sm[k]).toFixed(1)+'%');}
const mic={one:.002+.998*.02,same:.002+.998*.02**2,diff:.0002+.9998*.02**2};
const f=(e,m,c,b,k)=>{const H=(1-e*(1-c))**25*(1-mic[b]);return[H,H*sm[k],H+(1-H)*m*H].map(x=>(100*x).toFixed(1)).join(' / ')};
for(const a of [[.01,0,0,'one',1],[.01,1,0,'one',1],[.01,1,0,'one',3],[.01,1,.9,'diff',3],[.001,0,0,'one',1],[.01,0,.9,'diff',1],[.02,0,0,'one',1],[.02,1,0,'one',1]])console.log(a.join(','),'→ hall/live/film',f(...a));
