// W08: one dangerous cue. place: song (right moment = clock 0) | gap (right moment = L, the artist's own time)
// artist leaves the spot at L - M + N(0,SL). who: clock fires at 0, blind; both = clock + a person who must hold the release;
// call = a person fires at the right moment. A person misses an occupied spot with prob u. Integrate over the firing error e.
function erf(x){const s=x<0?-1:1;x=Math.abs(x);const t=1/(1+0.3275911*x);return s*(1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x));}
const Phi=z=>0.5*(1+erf(z/Math.SQRT2));
const M=1.5,SL=0.5,SC=0.010,FR=0.040;
function model(place,who,L,sd,u){
  const need=place==='gap'?L:0, at=who==='call'?need:0, s=who==='call'?sd:SC, N=400;
  let W=0,occ=0,A=0;
  for(let i=0;i<=N;i++){const z=-5+10*i/N,w=Math.exp(-z*z/2),t=at+z*s,clear=Phi((t-(L-M))/SL);W+=w;occ+=w*(1-clear);if(Math.abs(t-need)<=FR)A+=w*clear;}
  occ/=W;A/=W;const miss=who==='clock'?1:u;
  return {A,D:occ*miss,N:occ*(1-miss),B:Math.max(0,1-occ-A),off:at-need,s};
}
module.exports={model};
if(require.main===module)for(const a of [['song','clock',0],['song','clock',1],['song','both',1],['song','call',0],['song','call',1],['song','clock',2],['song','both',2],['gap','call',20],['gap','clock',20],['gap','both',20],['gap','clock',1]]){
  const r=model(a[0],a[1],a[2],.06,.02);console.log(a.join(' '),Object.entries(r).map(([k,v])=>k+'='+v.toFixed(5)).join(' '));}
console.log('u=.2 L=1',model('song','both',1,.06,.2).D,'sd .15',model('gap','call',20,.15,.02).A);
