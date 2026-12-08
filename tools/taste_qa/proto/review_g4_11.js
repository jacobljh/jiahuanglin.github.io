// Reviewer G4 — independent re-implementation of W11 (fashion cycle) from BIBLE §5 as amended by RULING [11]:
// insiders switch together; outsiders copy an insider with prob λ, else an outsider; μ = invention; 200 random warm-up steps,
// 400 measured steps. Own RNG (mulberry32), own data structures (Map counts), own tie rule (a tie keeps the previous #1),
// and many seeds to get the expected values that the lesson's 10-seed sums estimate.
function mulberry(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; var t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function sim(o, seed){
  var N=300, nb=Math.round(o.b*N), R=mulberry(seed*7919+13), st=new Int32Array(N), nxt=1;
  var turn=0, mswitch=0, dsum=0, prevTop=-1, prevMark=-1, outShare=[], lifeSteps=[], lastSwitch=null, ainSum=0;
  function counts(){ var c=new Map(), ci=new Map(); for(var k=0;k<N;k++){ c.set(st[k],(c.get(st[k])||0)+1); if(k<nb) ci.set(st[k],(ci.get(st[k])||0)+1);} return [c,ci]; }
  for(var t=0;t<600;t++){
    var dist=o.dist && t>=200, ns=new Int32Array(N);
    for(var i=0;i<N;i++){
      if(R()<o.mu){ ns[i]=nxt++; continue; }
      if(!dist){ ns[i]=st[Math.floor(R()*N)]; continue; }
      if(i<nb){ ns[i]=st[i]; continue; }
      ns[i]= R()<o.lam ? st[Math.floor(R()*nb)] : st[nb+Math.floor(R()*(N-nb))];
    }
    st=ns; var cc=counts(), c=cc[0], ci=cc[1];
    if(dist){
      var best=-1, bc=0; ci.forEach(function(v,s){ if(v/c.get(s)>=o.th && (v>bc || (v===bc && s<best))){ bc=v; best=s; } });
      var fresh=-1, moved=false;
      for(i=0;i<nb;i++){ var s=st[i]; if(ci.get(s)/c.get(s)<o.th){ if(best>=0) st[i]=best; else { if(fresh<0) fresh=nxt++; st[i]=fresh; } moved=true; } }
      if(moved){ cc=counts(); c=cc[0]; ci=cc[1]; }
    }
    if(t>=200){
      var top=prevTop, tc=prevTop>=0?(c.get(prevTop)||0):-1; c.forEach(function(v,s){ if(v>tc){ tc=v; top=s; } });
      var mk=prevMark, mc=prevMark>=0?(ci.get(prevMark)||0):-1; ci.forEach(function(v,s){ if(v>mc){ mc=v; mk=s; } });
      if(prevTop>=0 && top!==prevTop) turn++;
      if(prevMark>=0 && mk!==prevMark){ mswitch++; if(lastSwitch!==null) lifeSteps.push(t-lastSwitch); lastSwitch=t; }
      prevTop=top; prevMark=mk; dsum+=mc/c.get(mk); ainSum+=mc/nb;
      if(seed===1 && o.trace) outShare.push(((c.get(mk)-mc)/(N-nb)).toFixed(2));
    }
  }
  return {turn:turn, mswitch:mswitch, d:dsum/400, life:lifeSteps, ain:ainSum/400, trace:outShare};
}
function run(o, seeds){ var T=0,M=0,D=0,A=0,L=[]; for(var s=1;s<=seeds;s++){ var r=sim(o,s); T+=r.turn; M+=r.mswitch; D+=r.d; A+=r.ain; L=L.concat(r.life);} 
  var mean=L.length?L.reduce(function(a,b){return a+b;},0)/L.length:NaN;
  return {turnEvery: T? (seeds*400/T).toFixed(2):'none', markerEvery: M?(seeds*400/M).toFixed(2):'none', meanInterval: isNaN(mean)?'-':mean.toFixed(2), diag:(100*D/seeds).toFixed(1)+'%', insidersOnMarker:(100*A/seeds).toFixed(1)+'%'}; }
function closed(b,th,lam){ var m=b*(1-th)/(th*(1-b)); if(m>=1) return 'never (m*='+m.toFixed(3)+')'; return Math.ceil(Math.log(1-m)/Math.log(1-lam))+' (m*='+m.toFixed(3)+')'; }
// μ-corrected deterministic recursion (mean-field): insiders on marker A_k=(1-μ)^k, outsiders x_{k}=(1-μ)(λA_{k-1}+(1-λ)x_{k-1}); switch when bA/(bA+(1-b)x)<θ
function meanField(b,th,lam,mu){ var A=1,x=0; for(var k=1;k<200;k++){ x=(1-mu)*(lam*A+(1-lam)*x); A=A*(1-mu); if(b*A/(b*A+(1-b)*x)<th) return k; } return 'never'; }
var SEEDS=+process.argv[2]||200;
var P=[['random only',{dist:false,b:.1,th:.2,lam:.05,mu:.01}],['imitation+distinction',{dist:true,b:.1,th:.2,lam:.05,mu:.01}],
 ['fast outsiders λ=.2',{dist:true,b:.1,th:.2,lam:.2,mu:.01}],['large circle b=.3',{dist:true,b:.3,th:.2,lam:.05,mu:.01}],
 ['random μ=.05',{dist:false,b:.1,th:.2,lam:.05,mu:.05}],['random μ=.002',{dist:false,b:.1,th:.2,lam:.05,mu:.002}]];
P.forEach(function(p){ var r=run(p[1],SEEDS); var o=p[1]; console.log(p[0].padEnd(24), JSON.stringify(r), o.dist?(' closed T='+closed(o.b,o.th,o.lam)+' meanField(μ)='+meanField(o.b,o.th,o.lam,o.mu)):''); });
// seed-to-seed spread of 10-seed blocks for the two headline presets
[['random only',P[0][1]],['imitation+distinction',P[1][1]]].forEach(function(p){ var vals=[]; for(var blk=0;blk<20;blk++){ var T=0; for(var s=1;s<=10;s++) T+=sim(p[1],blk*10+s).turn; vals.push(+(4000/T).toFixed(1)); } vals.sort(function(a,b){return a-b;}); console.log('10-seed blocks', p[0], 'turn-every range', vals[0], '..', vals[vals.length-1], 'median', vals[10]); });
var tr=sim(Object.assign({trace:true},P[3][1]),1); console.log('large circle seed1 outsider share of marker, every 40th step:', tr.trace.filter(function(_,i){return i%40===0;}).join(' '), ' insiders on marker avg', (100*tr.ain).toFixed(1)+'%');
// --- closed-form numbers quoted in prose and 自测
function T(b,th,lam){ var m=b*(1-th)/(th*(1-b)); return {m:m.toFixed(4), raw: m>=1?'never':(Math.log(1-m)/Math.log(1-lam)).toFixed(3), T: m>=1?'never':Math.ceil(Math.log(1-m)/Math.log(1-lam))}; }
console.log('§2 b.1 θ.2 λ.05', JSON.stringify(T(.1,.2,.05)), ' λ.2', JSON.stringify(T(.1,.2,.2)), ' check P at m*:', (0.1/(0.1+0.9*0.4444444)).toFixed(3));
console.log('SC1 b.05 θ.25 λ.1', JSON.stringify(T(.05,.25,.1)), ' λ.05', JSON.stringify(T(.05,.25,.05)));
console.log('SC2 b.2 θ.25 λ.1', JSON.stringify(T(.2,.25,.1)), ' b.25', JSON.stringify(T(.25,.25,.1)));
console.log('subtitle (lesson 10): a_out .02 →', (0.06/(0.06+0.9*0.02)*100).toFixed(1)+'%', ' .10 →', (0.06/(0.06+0.9*0.1)*100).toFixed(1)+'%');
// --- seed check (coordinator's 07 finding): raw lcg(seed) for seeds 1..10 — first draws and draw 4 nearly equal
var raw=[]; for(var sd=1;sd<=10;sd++){ var x=sd>>>0, o=[]; for(var k=0;k<4;k++){ x=(1664525*x+1013904223)>>>0; o.push((x/4294967296).toFixed(3)); } raw.push(o.join('/')); }
console.log('raw lcg seeds 1..10 draws 1-4:', raw.join('  '));
