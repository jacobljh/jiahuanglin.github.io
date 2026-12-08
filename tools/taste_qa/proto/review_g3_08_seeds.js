// Reviewer G3 — seeding check for W08 (coordinator request after the 07 bug).
// Old: lcg(seed) straight; worlds use consecutive seeds 1000–1007 (and 999 for the reference).
function lcgOld(seed){ var s=seed>>>0; return function(){ s=(Math.imul(1664525,s)+1013904223)>>>0; return s/4294967296; }; }
function lcgNew(seed){ var x=(seed+0x9e3779b9)>>>0; x=Math.imul(x^(x>>>16),0x85ebca6b)>>>0; x=Math.imul(x^(x>>>13),0xc2b2ae35)>>>0;
  var s=(x^(x>>>16))>>>0,f=function(){ s=(Math.imul(1664525,s)+1013904223)>>>0; return s/4294967296; }; f(); return f; }
// 1) first draws of the world seeds
['old','new'].forEach(function(k){ var L=k==='old'?lcgOld:lcgNew,row=[]; for(var s=999;s<=1007;s++){ var r=L(s); row.push(r().toFixed(4)); } console.log(k,'first draws seeds 999–1007:',row.join(' ')); });
// fraction of the first 4,000 draws at which all 8 old world streams sit within 0.01 of each other
(function(){ var R=[]; for(var w=0;w<8;w++) R.push(lcgOld(1000+w)); var close=0; for(var k=0;k<4000;k++){ var v=R.map(function(r){return r();}),mx=Math.max.apply(0,v),mn=Math.min.apply(0,v); if(mx-mn<0.01||mx-mn>0.99) close++; } console.log('old: draws where all 8 worlds agree within 0.01:',close,'of 4000'); })();
// 2) rerun the widget model with the old and the new generator
var NS=48;
function make(LCG,seedAppeal){
  var A=[],R=LCG(seedAppeal),i; for(i=0;i<NS;i++) A.push(0.1+0.5*(R()+R()+R())/3);
  var BYA=A.map(function(x,i){return [x,i];}).sort(function(p,q){return q[0]-p[0];}).map(function(p){return p[1];}),TOP3=BYA.slice(0,3);
  function rankOf(v,i){ var c=1; for(var j=0;j<v.length;j++){ if(j===i) continue; if(v[j]>v[i]) c++; else if(v[j]===v[i]) c+=0.5; } return c; }
  function runWorld(g,L,seed,init){ var R=LCG(seed),d=[],add=[],w=[],tot=0,i,l; for(i=0;i<NS;i++){ d.push(init?init[i]:0); add.push(0); w.push(Math.pow(1+d[i],g)); tot+=w[i]; }
    for(l=0;l<L;l++){ var u=R()*tot; i=0; while(i<NS-1&&u>w[i]){u-=w[i];i++;} if(R()<A[i]){ d[i]++; add[i]++; tot-=w[i]; w[i]=Math.pow(1+d[i],g); tot+=w[i]; } }
    return {d:d,add:add,b3:(rankOf(d,TOP3[0])+rankOf(d,TOP3[1])+rankOf(d,TOP3[2]))/3}; }
  var ind=runWorld(0,1000,777,null).d.slice().sort(function(p,q){return q-p;}),INIT=[]; for(var r=0;r<NS;r++) INIT[BYA[r]]=ind[NS-1-r];
  function ranks(v){ var idx=v.map(function(x,i){return [x,i];}).sort(function(p,q){return p[0]-q[0];}),rr=[],k=0,j,m; while(k<idx.length){ j=k; while(j+1<idx.length&&idx[j+1][0]===idx[k][0]) j++; for(m=k;m<=j;m++) rr[idx[m][1]]=(k+j)/2; k=j+1; } return rr; }
  function pear(x,y){ var n=x.length,mx=0,my=0,i,a=0,b=0,c=0; for(i=0;i<n;i++){mx+=x[i];my+=y[i];} mx/=n;my/=n; for(i=0;i<n;i++){a+=(x[i]-mx)*(y[i]-my);b+=(x[i]-mx)*(x[i]-mx);c+=(y[i]-my)*(y[i]-my);} return b>0&&c>0?a/Math.sqrt(b*c):0; }
  function sp(x,y){ return pear(ranks(x),ranks(y)); }
  function gini(x){ var s=x.slice().sort(function(p,q){return p-q;}),n=s.length,num=0,t=0; for(var i=0;i<n;i++){num+=(2*(i+1)-n-1)*s[i];t+=s[i];} return t?num/(n*t):0; }
  function kpi(g,L,inv,base){ base=base||1000; var o={rho:0,rc:0,gi:0,b3:0,rate:0}; for(var w=0;w<8;w++){ var x=runWorld(g,L,base+w,inv?INIT:null); o.rho+=sp(A,x.add)/8; o.rc+=sp(A,x.d)/8; o.gi+=gini(x.add)/8; o.b3+=x.b3/8; o.rate+=x.add.reduce(function(p,q){return p+q;},0)/L/8; } return o; }
  return {A:A,BYA:BYA,INIT:INIT,kpi:kpi};
}
function f2(x){return x.toFixed(2);}
function report(lbl,M){ console.log('--',lbl,'appeal range',Math.min.apply(0,M.A).toFixed(3),'–',Math.max.apply(0,M.A).toFixed(3),'top4',M.BYA.slice(0,4).map(function(i){return M.A[i].toFixed(3);}).join(' '),'mean',(M.A.reduce(function(p,q){return p+q;})/NS).toFixed(4),
  '| best init',M.INIT[M.BYA[0]],'worst a',M.A[M.BYA[47]].toFixed(3),'init',M.INIT[M.BYA[47]],'top3 init',M.BYA.slice(0,3).map(function(i){return M.INIT[i];}).join(','));
  [['γ0',0,2000,false],['γ1',1,2000,false],['γ1.5',1.5,2000,false],['inv γ1 2000',1,2000,true],['inv γ1 4000',1,4000,true],['inv γ0 2000',0,2000,true],['inv γ1 0',1,0,true]].forEach(function(c){
    var o=M.kpi(c[1],c[2],c[3]); console.log('  ',c[0].padEnd(13),'new',f2(o.rho),'chart',f2(o.rc),'gini',f2(o.gi),'best3',o.b3.toFixed(1),'rate',c[2]?(100*o.rate).toFixed(1)+'%':'-'); }); }
var OLD=make(lcgOld,15), NEW=make(lcgNew,15);
report('OLD generator (as shipped)',OLD);
report('NEW generator (hashed seeds, first output discarded)',NEW);
// spread: 40 hashed world-seed sets on the NEW song set
(function(){ var keys=['rc','rho','b3'],acc={}; [[1,2000,true],[0,2000,false],[0,2000,true]].forEach(function(c){ var v=[]; for(var t=0;t<40;t++){ var o=NEW.kpi(c[0],c[1],c[2],100000+8*t*7919); v.push(o); }
  var s=keys.map(function(k){ var m=v.reduce(function(p,o){return p+o[k];},0)/v.length,sd=Math.sqrt(v.reduce(function(p,o){return p+(o[k]-m)*(o[k]-m);},0)/(v.length-1)); return k+' '+m.toFixed(2)+'±'+sd.toFixed(2); }); console.log('NEW, 40 other world-seed sets, γ',c[0],'inv',c[2],':',s.join('  ')); }); })();
// 3) bias test on the shipped song set: old appeal/start (seeds 15, 777, old generator), worlds from hashed seeds
(function(){ var MIX=make(function(seed){ return seed===15||seed===777?lcgOld(seed):lcgNew(seed); },15);
  [[0,2000,false,'γ0'],[1,2000,false,'γ1'],[1.5,2000,false,'γ1.5'],[1,2000,true,'inv γ1'],[1,4000,true,'inv γ1 4000'],[0,2000,true,'inv γ0']].forEach(function(c){
    var v=[]; for(var t=0;t<40;t++) v.push(MIX.kpi(c[0],c[1],c[2],200000+t*7919));
    var s=['rho','rc','gi','b3','rate'].map(function(k){ var m=v.reduce(function(p,o){return p+o[k];},0)/40,sd=Math.sqrt(v.reduce(function(p,o){return p+(o[k]-m)*(o[k]-m);},0)/39); return k+' '+(k==='b3'?m.toFixed(1):k==='rate'?(100*m).toFixed(1):m.toFixed(2))+'±'+(k==='b3'?sd.toFixed(1):k==='rate'?(100*sd).toFixed(1):sd.toFixed(2)); });
    console.log('shipped songs, 40 hashed world sets,',c[3].padEnd(12),s.join('  ')); }); })();
