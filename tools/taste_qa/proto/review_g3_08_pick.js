// Reviewer G3 — choose W08's world seeds by a rule fixed BEFORE looking at results (coordinator, 2026-12-07):
// 40 hashed seed sets; set t = worlds 1000+9t … 1000+9t+7, reference world 1000+9t+8 (all integer-hashed, first output dropped).
// Score = Σ z² over every KPI the lesson quotes, z = (value − 40-set mean)/40-set SD. Pick the smallest score.
// Song set (seed 15) and inverted start (seed 777) stay on the plain LCG, unchanged.
function lcg(seed){ var s=seed>>>0; return function(){ s=(Math.imul(1664525,s)+1013904223)>>>0; return s/4294967296; }; }
function lcgH(seed){ var x=(seed+0x9e3779b9)>>>0; x=Math.imul(x^(x>>>16),0x85ebca6b)>>>0; x=Math.imul(x^(x>>>13),0xc2b2ae35)>>>0; var r=lcg((x^(x>>>16))>>>0); r(); return r; }
var NS=48,A=[],R0=lcg(15),i; for(i=0;i<NS;i++) A.push(0.1+0.5*(R0()+R0()+R0())/3);
var BY=A.map(function(x,i){return [x,i];}).sort(function(p,q){return q[0]-p[0];}).map(function(p){return p[1];}),TOP3=BY.slice(0,3);
function chartRank(d,i){ var c=1; for(var j=0;j<NS;j++){ if(j===i) continue; if(d[j]>d[i]) c++; else if(d[j]===d[i]) c+=0.5; } return c; }
function world(g,L,R,init){ var d=[],add=[],w=[],tot=0,l; for(i=0;i<NS;i++){ d.push(init?init[i]:0); add.push(0); w.push(Math.pow(1+d[i],g)); tot+=w[i]; }
  for(l=0;l<L;l++){ var u=R()*tot,k=0; while(k<NS-1&&u>w[k]){u-=w[k];k++;} if(R()<A[k]){ d[k]++; add[k]++; tot-=w[k]; w[k]=Math.pow(1+d[k],g); tot+=w[k]; } }
  return {d:d,add:add}; }
var INIT=(function(){ var ind=world(0,1000,lcg(777),null).d.slice().sort(function(p,q){return q-p;}),init=[]; for(var r=0;r<NS;r++) init[BY[r]]=ind[NS-1-r]; return init; })();
function midr(v){ var idx=v.map(function(x,i){return [x,i];}).sort(function(p,q){return p[0]-q[0];}),r=[],k=0,j,m; while(k<NS){ j=k; while(j+1<NS&&idx[j+1][0]===idx[k][0]) j++; for(m=k;m<=j;m++) r[idx[m][1]]=(k+j)/2; k=j+1; } return r; }
function corr(x,y){ var mx=0,my=0,a=0,b=0,c=0,k; for(k=0;k<NS;k++){mx+=x[k];my+=y[k];} mx/=NS;my/=NS; for(k=0;k<NS;k++){a+=(x[k]-mx)*(y[k]-my);b+=(x[k]-mx)*(x[k]-mx);c+=(y[k]-my)*(y[k]-my);} return b>0&&c>0?a/Math.sqrt(b*c):0; }
function sp(x,y){ return corr(midr(x),midr(y)); }
function gini(x){ var s=x.slice().sort(function(p,q){return p-q;}),num=0,t=0; for(var k=0;k<NS;k++){num+=(2*(k+1)-NS-1)*s[k];t+=s[k];} return t?num/(NS*t):0; }
function b3(d){ return (chartRank(d,TOP3[0])+chartRank(d,TOP3[1])+chartRank(d,TOP3[2]))/3; }
function cfg(base,g,L,inv){ var o={rho:0,rc:0,gi:0,b3:0,rate:0,top2:0}; for(var w=0;w<8;w++){ var x=world(g,L,lcgH(base+w),inv?INIT:null),t=x.add.reduce(function(p,q){return p+q;},0),s=x.add.slice().sort(function(p,q){return q-p;});
  o.rho+=sp(A,x.add)/8; o.rc+=sp(A,x.d)/8; o.gi+=gini(x.add)/8; o.b3+=b3(x.d)/8; o.rate+=t/L/8; o.top2+=(t?(s[0]+s[1])/t:0)/8; } return o; }
// the KPIs the lesson quotes (each once)
var NAMES=['g0 corr','g0 gini','g0 best3','g0 rate','g1 corr','g1 gini','g1 rate','g1.5 corr','g1.5 gini','g1.5 top2','inv corr','inv newcorr','inv best3','inv rate','inv4000 best3','inv4000 corr','invg0 best3','invg0 corr'];
function kpis(base){ var a=cfg(base,0,2000,false),b=cfg(base,1,2000,false),c=cfg(base,1.5,2000,false),d=cfg(base,1,2000,true),e=cfg(base,1,4000,true),f=cfg(base,0,2000,true);
  return [a.rho,a.gi,a.b3,a.rate,b.rho,b.gi,b.rate,c.rho,c.gi,c.top2,d.rc,d.rho,d.b3,d.rate,e.b3,e.rc,f.b3,f.rc]; }
var sets=[]; for(var t=0;t<40;t++) sets.push({t:t,base:1000+9*t,v:kpis(1000+9*t)});
var K=NAMES.length,mean=[],sd=[]; for(var k=0;k<K;k++){ var m=0; sets.forEach(function(s){m+=s.v[k];}); m/=40; var q=0; sets.forEach(function(s){q+=(s.v[k]-m)*(s.v[k]-m);}); mean.push(m); sd.push(Math.sqrt(q/39)); }
sets.forEach(function(s){ s.score=0; for(var k=0;k<K;k++) s.score+=Math.pow((s.v[k]-mean[k])/sd[k],2); });
var best=sets.slice().sort(function(p,q){return p.score-q.score;});
console.log('scores (sorted, first 5):',best.slice(0,5).map(function(s){return 't'+s.t+' base '+s.base+': '+s.score.toFixed(2);}).join(' | '),' median',best[20].score.toFixed(1));
var B=best[0]; console.log('CHOSEN set t='+B.t+' worlds '+B.base+'–'+(B.base+7)+', reference '+(B.base+8)+', Σz² = '+B.score.toFixed(2)+' over '+K+' KPIs');
for(var k=0;k<K;k++) console.log('  '+NAMES[k].padEnd(15),'chosen',B.v[k].toFixed(4),' mean',mean[k].toFixed(4),' sd',sd[k].toFixed(4),' z',((B.v[k]-mean[k])/sd[k]).toFixed(2));
var S=sets[0]; console.log('for reference, set t=0 (shipped v2 worlds 1000–1007) Σz² =',S.score.toFixed(2));
