// Reviewer G3 — independent re-derivation of W08 (被颠倒的排行榜).
// Written from BIBLE §5 08 + WRITER_FLAGS ruling (fixed 1,000-listener inverted start, seed 15) — not copied from w08.js.
function lcg(seed){ var s=seed>>>0; return function(){ s=(Math.imul(1664525,s)+1013904223)>>>0; return s/4294967296; }; }
var NS=48;
function appeal(seed){ var R=lcg(seed),a=[]; for(var i=0;i<NS;i++) a.push(0.1+0.5*(R()+R()+R())/3); return a; }
function midranks(v){ var idx=v.map(function(x,i){return [x,i];}).sort(function(p,q){return p[0]-q[0];}),r=new Array(v.length),k=0;
  while(k<idx.length){ var j=k; while(j+1<idx.length&&idx[j+1][0]===idx[k][0]) j++; for(var m=k;m<=j;m++) r[idx[m][1]]=(k+j)/2+1; k=j+1; } return r; }
function corr(x,y){ var n=x.length,mx=0,my=0,i; for(i=0;i<n;i++){mx+=x[i];my+=y[i];} mx/=n;my/=n; var a=0,b=0,c=0;
  for(i=0;i<n;i++){a+=(x[i]-mx)*(y[i]-my);b+=(x[i]-mx)*(x[i]-mx);c+=(y[i]-my)*(y[i]-my);} return b>0&&c>0?a/Math.sqrt(b*c):0; }
function sp(x,y){ return corr(midranks(x),midranks(y)); }
function gini(x){ var s=x.slice().sort(function(a,b){return a-b;}),n=s.length,num=0,t=0; for(var i=0;i<n;i++){num+=(2*(i+1)-n-1)*s[i];t+=s[i];} return t?num/(n*t):0; }
// chart rank (1 = top); ties share the average position
function chartRank(d,i){ var g=0,e=0; for(var j=0;j<d.length;j++){ if(j===i) continue; if(d[j]>d[i]) g++; else if(d[j]===d[i]) e++; } return 1+g+e/2; }
// one world: sequential listeners, pick ∝ (1+d)^γ by inverse-CDF, download w.p. a
// v2 seeding (coordinator, after the 07 bug): world seeds are integer-hashed and the first output dropped;
// the song set (15) and the inverted start (777) are single fixed seeds and keep the plain LCG.
function lcgH(seed){ var x=(seed+0x9e3779b9)>>>0; x=Math.imul(x^(x>>>16),0x85ebca6b)>>>0; x=Math.imul(x^(x>>>13),0xc2b2ae35)>>>0; var r=lcg((x^(x>>>16))>>>0); r(); return r; }
function world(A,gamma,L,seed,init,plain){ var R=plain?lcg(seed):lcgH(seed),d=init?init.slice():A.map(function(){return 0;}),add=A.map(function(){return 0;}),tries=0;
  for(var l=0;l<L;l++){ var w=d.map(function(x){return Math.pow(1+x,gamma);}),tot=w.reduce(function(p,q){return p+q;},0),u=R()*tot,i=0;
    while(i<NS-1&&u>w[i]){u-=w[i];i++;} if(R()<A[i]){d[i]++;add[i]++;} }
  return {d:d,add:add}; }
function order(A){ return A.map(function(x,i){return [x,i];}).sort(function(p,q){return q[0]-p[0];}).map(function(p){return p[1];}); }
function invertedStart(A,seed,Lind){ var ind=world(A,0,Lind,seed,null,true).d.slice().sort(function(p,q){return q-p;}),by=order(A),init=[];
  for(var r=0;r<NS;r++) init[by[r]]=ind[NS-1-r]; return init; }
function run(A,gamma,L,inv,init,wseed0){ var by=order(A),top=by.slice(0,3),o={rho:0,rc:0,g:0,b3:0,rate:0,ci:0,b3s:0};
  for(var w=0;w<8;w++){ var r=world(A,gamma,L,wseed0+w,inv?init:null);
    o.rho+=sp(A,r.add)/8; o.rc+=sp(A,r.d)/8; o.g+=gini(r.add)/8; o.rate+=r.add.reduce(function(p,q){return p+q;},0)/L/8;
    o.b3+=(chartRank(r.d,top[0])+chartRank(r.d,top[1])+chartRank(r.d,top[2]))/3/8;
    if(inv){ o.ci+=sp(init,r.add)/8; o.b3s+=(chartRank(init,top[0])+chartRank(init,top[1])+chartRank(init,top[2]))/3/8; } }
  return o; }
function f(x){return x.toFixed(2);}
// world seeds: set chosen by review_g3_08_pick.js (smallest Σz² over the quoted KPIs among 40 hashed sets)
var WS=1324;
var A=appeal(15),by=order(A),init=invertedStart(A,777,1000);
console.log('appeal min/max',Math.min.apply(0,A).toFixed(3),Math.max.apply(0,A).toFixed(3),' top5',by.slice(0,5).map(function(i){return A[i].toFixed(3);}).join(' '),' mean',(A.reduce(function(p,q){return p+q;})/NS).toFixed(4));
console.log('init total',init.reduce(function(p,q){return p+q;}),' best song init',init[by[0]],' worst song a',A[by[47]].toFixed(3),'init',init[by[47]],' init corr with a',f(sp(A,init)));
console.log('top3 init counts',by.slice(0,3).map(function(i){return init[i];}).join(','),' bottom counts sorted',init.slice().sort(function(a,b){return a-b;}).slice(0,6).join(','));
function show(lbl,o){ console.log(lbl.padEnd(22),'rhoNew',f(o.rho),'chart',f(o.rc),'gini',f(o.g),'best3',o.b3.toFixed(1),'rate',(100*o.rate).toFixed(1)+'%',o.ci?(' corr(new,init) '+f(o.ci)+' b3start '+o.b3s.toFixed(1)):''); }
show('g0',run(A,0,2000,false,init,WS)); show('g1',run(A,1,2000,false,init,WS)); show('g1.5',run(A,1.5,2000,false,init,WS));
show('inv g1 L2000',run(A,1,2000,true,init,WS)); show('inv g1 L4000',run(A,1,4000,true,init,WS)); show('inv g0 L2000',run(A,0,2000,true,init,WS));
show('inv g1 L0',run(A,1,0,true,init,WS));
// robustness: other world seeds (same appeal + start), and other appeal seeds (start rebuilt the same way)
var keys=['rho','rc','b3','ci'];
function avg(fn,n){ var s={}; keys.forEach(function(k){s[k]=0;}); for(var t=0;t<n;t++){ var o=fn(t); keys.forEach(function(k){s[k]+=o[k]/n;}); } return s; }
var n=20;
var a1=avg(function(t){return run(A,1,2000,true,init,5000+8*t);},n); console.log('inv g1, 20 other world-seed sets: chart',f(a1.rc),'new',f(a1.rho),'best3',a1.b3.toFixed(1),'corr(new,init)',f(a1.ci));
var a0=avg(function(t){return run(A,0,2000,true,init,5000+8*t);},n); console.log('inv g0, same:                    chart',f(a0.rc),'new',f(a0.rho),'best3',a0.b3.toFixed(1));
var p0=avg(function(t){return run(A,0,2000,false,init,5000+8*t);},n); console.log('g0 plain, same:                  chart',f(p0.rc),'best3',p0.b3.toFixed(1));
var oa=avg(function(t){var B=appeal(100+t),ib=invertedStart(B,777,1000);return run(B,1,2000,true,ib,WS);},n); console.log('inv g1, 20 other appeal seeds:   chart',f(oa.rc),'new',f(oa.rho),'best3',oa.b3.toFixed(1),'corr(new,init)',f(oa.ci));
var ob=avg(function(t){var B=appeal(100+t),ib=invertedStart(B,777,1000);return run(B,0,2000,false,ib,WS);},n); console.log('g0 plain, 20 other appeal seeds: chart',f(ob.rc));
// worked example in prose §3 and self-check 2
console.log('ex: best',(1+init[by[0]])+'×'+A[by[0]].toFixed(2),'=',((1+init[by[0]])*A[by[0]]).toFixed(2),' worst',(1+init[by[47]])+'×'+A[by[47]].toFixed(2),'=',((1+init[by[47]])*A[by[47]]).toFixed(2),' ratio',((1+init[by[47]])*A[by[47]]/((1+init[by[0]])*A[by[0]])).toFixed(2));
console.log('ex(rounded prose): 3×0.55=',(3*0.55).toFixed(2),' 15×0.20=',(15*0.2).toFixed(2),' ratio',(3/1.65).toFixed(2), (2.96/1.65).toFixed(3));
console.log('self-check 2: 甲',20*0.25,' 乙',5*0.5,' ratio',20*0.25/(5*0.5));
// --- extra checks: who climbs? (mean chart rank by appeal group), γ=1.5 concentration, distinct #1
function groups(gamma,L,inv){ var G=[[0,3],[3,8],[8,16],[16,32],[32,48]],res=G.map(function(){return 0;}),top2=0,ones={};
  for(var w=0;w<8;w++){ var r=world(A,gamma,L,WS+w,inv?init:null);
    G.forEach(function(g,k){ var s=0; for(var q=g[0];q<g[1];q++) s+=chartRank(r.d,by[q]); res[k]+=s/(g[1]-g[0])/8; });
    var srt=r.add.slice().sort(function(a,b){return b-a;}),t=srt.reduce(function(p,q){return p+q;},0); top2+=(srt[0]+srt[1])/t/8;
    var mxi=r.add.indexOf(srt[0]); ones[mxi]=1; }
  return {res:res.map(function(x){return x.toFixed(1);}).join(' / '),top2:(100*top2).toFixed(0)+'%',distinct:Object.keys(ones).length}; }
console.log('appeal groups [1-3],[4-8],[9-16],[17-32],[33-48] mean chart rank:');
[[1,0,true],[1,1000,true],[1,2000,true],[1,4000,true],[0,2000,true]].forEach(function(c){ var o=groups(c[0],c[1],c[2]); console.log('  γ',c[0],'L',c[1],'inv',c[2],':',o.res); });
[[0,2000,false],[1,2000,false],[1.5,2000,false]].forEach(function(c){ var o=groups(c[0],c[1],c[2]); console.log('  γ',c[0],'top-2 share of new downloads',o.top2,' distinct #1 (new downloads) across 8 worlds',o.distinct); });
show('inv g1.5 L2000',run(A,1.5,2000,true,init,WS)); show('inv g0.5 L2000',run(A,0.5,2000,true,init,WS));
