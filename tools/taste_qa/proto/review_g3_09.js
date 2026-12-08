// Reviewer G3 — independent re-derivation of W09 (高价里有几成好货), from BIBLE §5 09, by explicit enumeration.
// Per poor seller, per buyer: enumerate buyer types and purchase rounds instead of using the closed form.
var PH=1.0,PL=0.5,CG=0.6,CP=0.2,R=5;
function profitPoor(price,f,V){ // expected profit from one buyer over R rounds
  var types=[{w:f*(1-V),tells:true},{w:f*V,tells:false /*tells but buys for price itself*/},{w:1-f,tells:false}],tot=0;
  types.forEach(function(t){ var p=0; for(var r=0;r<R;r++){ if(r>0&&t.tells&&price===PH) break; p+=price-CP; } tot+=t.w*p; });
  return tot; }
function market(f,V,q){
  var G=profitPoor(PH,f,V)-profitPoor(PL,f,V);
  // seller distaste κ ~ U[0,2.5]: integrate numerically over a fine grid (mimic iff G > κ)
  var N=200000,mim=0; for(var i=0;i<N;i++){ var k=2.5*(i+0.5)/N; if(G>k) mim++; } var m=mim/N;
  // check good sellers prefer high: low price loses money
  var goodLow=(PL-CG)*R, goodHigh=(PH-CG)*R;
  var pH=q+(1-q)*m, P=q/pH;
  // phi from the 2x2 table
  var a=q, b=0, c=(1-q)*m, d=(1-q)*(1-m); // good&high, good&low, poor&high, poor&low
  var phi=(a*d-b*c)/Math.sqrt((a+b)*(c+d)*(a+c)*(b+d)||1); if(!isFinite(phi)||(a+c)>=1) phi=0;
  return {G:G,m:m,P:P,phi:phi,goodLow:goodLow,goodHigh:goodHigh}; }
function stop(V,q){ var lo=0,hi=5; for(var i=0;i<100;i++){ var mid=(lo+hi)/2; if(profitPoor(PH,mid,V)-profitPoor(PL,mid,V)>0) lo=mid; else hi=mid; } return lo; } // f can exceed 1 formally
function show(l,f,V,q){ var o=market(f,V,q),s=stop(V,q); console.log(l.padEnd(26),'G',o.G.toFixed(3),'mimic',(100*o.m).toFixed(1)+'%','P(good|high)',(100*o.P).toFixed(1)+'%','phi',o.phi.toFixed(2),'stop f*',s>1?('>100% ('+(100*s).toFixed(1)+'%)'):(100*s).toFixed(2)+'%'); }
show('用了才知道 f.5',0.5,0,0.4); show('几乎没人 f.05',0.05,0,0.4); show('一眼 f.9',0.9,0,0.4); show('面子 f.9 V.6',0.9,0.6,0.4);
show('self1 f1 V.6',1,0.6,0.4); show('self3 q.7 f.05',0.05,0,0.7); show('f0',0,0,0.4); show('f.8',0.8,0,0.4);
console.log('good seller low/high profit per buyer',market(0,0,0.4).goodLow,market(0,0,0.4).goodHigh);
console.log('curve f→P:',[0,0.2,0.4,0.6,0.7,0.75,0.78].map(function(f){return f+':'+(100*market(f,0,0.4).P).toFixed(1);}).join(' '));
console.log('stop line closed form 2.5/3.2 =',2.5/3.2);
