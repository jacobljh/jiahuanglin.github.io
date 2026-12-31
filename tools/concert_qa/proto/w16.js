// w16: cameras n, shot length s, reset r (±30%), scripted vs director talking each camera into its next shot (one mouth, 4 s each)
// needed = ceil(r/s)+1. Warm up 400 s, then count 180 s. Same algorithm as the widget in 16_cameras.html.
function rng(seed){var h=seed>>>0;h=Math.imul(h^(h>>>16),0x45d9f3b);h=Math.imul(h^(h>>>16),0x45d9f3b);h=(h^(h>>>16))>>>0;var f=function(){h=(1664525*h+1013904223)>>>0;return h/4294967296;};f();return f;}
const WARM=400,SONG=180,TALK=4,END=WARM+SONG;const R=rng(16),J=[];for(let i=0;i<1000;i++)J.push(0.7+0.6*R());
function sim(n,s,r,list){let rd=Array(n).fill(0),t=0,cam=0,mouth=0,k=0,want=0,late=0,cuts=0;
  while(t<END){const tw=t+s;let b=-1;for(let i=0;i<n;i++)if(i!==cam&&(b<0||rd[i]<rd[b]))b=i;const tc=Math.max(tw,rd[b]);let st=tc;
    if(tw>=WARM&&tw<END){want++;if(tc>tw+1e-9)late++;}if(tc>=WARM&&tc<END)cuts++;
    if(!list){mouth=Math.max(tc,mouth)+TALK;st=mouth;}rd[cam]=st+r*J[k++%1000];cam=b;t=tc;}
  return{late:late/want,cuts,mean:SONG/cuts};}
for(const [n,s,r,l] of [[2,3,10,1],[3,3,10,1],[4,3,10,1],[5,3,10,1],[6,3,10,1],[24,3,10,1],[5,2.6,10,1],[6,2.6,10,1],[22,2.6,10,1],[6,3,10,0],[12,3,10,0],[24,3,10,0],[5,5,10,0],[6,5,10,0],[2,10,10,1],[3,10,10,1],[3,5,10,1],[4,5,10,1]]){const x=sim(n,s,r,l);console.log(`n${n} s${s} r${r} ${l?'list':'mouth'} need ${Math.ceil(r/s-1e-9)+1} late ${(100*x.late).toFixed(0)}% mean ${x.mean.toFixed(2)} cuts ${x.cuts}`)}
