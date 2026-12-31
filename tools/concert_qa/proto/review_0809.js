// Independent review check for 08 and 09. Written from the prose, not from the lessons' code.
// 08: normal CDF by Simpson integration; joint events by a 2-step quadrature over the leave time X.
const pdf=z=>Math.exp(-z*z/2)/Math.sqrt(2*Math.PI);
function cdf(z){if(z<-9)return 0;if(z>9)return 1;const n=2000,a=-9,h=(z-a)/n;let s=pdf(a)+pdf(z);for(let i=1;i<n;i++)s+=pdf(a+i*h)*(i%2?4:2);return s*h/3;}
const pct=x=>(100*x).toFixed(3)+'%';
// planned leave: 1.5 s before fire, spread .5. Fire moment F ~ N(at, s). Danger event: X > F.
function flame({late,at,need,s,missP}){
  const mu=late-1.5, danger=1-cdf((at-mu)/Math.hypot(.5,s));          // X-F normal
  let good=0;const n=1600;for(let i=0;i<n;i++){const x=mu-4+8*(i+.5)/n;   // X=x, need F>x and |F-need|<=.04
    const lo=Math.max(x,need-.04),hi=need+.04;if(hi>lo)good+=pdf((x-mu)/.5)/.5*(8/n)*(cdf((hi-at)/s)-cdf((lo-at)/s));}
  return {fireOnPerson:pct(danger*missP),withheld:pct(danger*(1-missP)),safeAndExact:pct(good)};
}
const show=(n,o)=>console.log(n.padEnd(34),JSON.stringify(o));
show('song clock L0',flame({late:0,at:0,need:0,s:.01,missP:1}));
show('song clock L1',flame({late:1,at:0,need:0,s:.01,missP:1}));
show('song both L1 miss2',flame({late:1,at:0,need:0,s:.01,missP:.02}));
show('song both L1 miss20',flame({late:1,at:0,need:0,s:.01,missP:.2}));
show('song both L2 miss2',flame({late:2,at:0,need:0,s:.01,missP:.02}));
show('song call L1',flame({late:1,at:0,need:0,s:.06,missP:.02}));
show('gap call L20',flame({late:20,at:20,need:20,s:.06,missP:.02}));
show('gap clock L20',flame({late:20,at:0,need:20,s:.01,missP:1}));
show('gap both L20',flame({late:20,at:0,need:20,s:.01,missP:.02}));
console.log('drift s, frames:',7200*50/1e6,7200*50/1e6*25,'| self-check',9000*20/1e6,9000*20/1e6*25);
console.log('events per song, per s:',9000/32,9000/32/240,'| 9000 min in h',9000/60);
// 09: Lambert luminance; exposure g such that mean of the frame = 40% of white.
// frame: wall share S, person 10%, rest at 1 nit.
function pic(wall,lux,rho,S){const L=lux*rho/Math.PI,mean=S*wall+.1*L+(.9-S)*1,g=.4/mean;
 return {faceNit:+L.toFixed(1),ratio:+(wall/L).toFixed(2),stops:+Math.log2(wall/L).toFixed(2),face:pct(g*L),wall:pct(g*wall),faceVsOwnReflectance:+(g*L/rho).toFixed(2),maxWall:+(4*L).toFixed(0),luxFor2stops:+(wall/4*Math.PI/rho).toFixed(0)};}
for(const a of [[1500,1000,.35,.5],[300,1000,.35,.5],[1500,5400,.35,.5],[300,1000,.10,.5],[120,1000,.10,.5],[130,1000,.10,.5],[1500,1000,.35,.1],[300,1000,.35,.8],[800,1200,.20,.5]])show(a.join('/'),pic(...a));
console.log('skin gap in stops',Math.log2(.358/.101).toFixed(2),'times',(.358/.101).toFixed(2),'| share of light patch',(.101/.358).toFixed(3));
