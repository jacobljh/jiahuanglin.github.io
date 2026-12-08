// Reviewer G4 — independent re-derivation of W12 (judges: noise vs standards).
// (1) closed forms derived from covariances; (2) bivariate-normal orthant probability by a different method
// (Owen's/ Drezner-free: Gauss-Legendre on the Sheppard-type formula P(X>h,Y>h) = ∫ φ(x)[1-Φ((h-ρx)/√(1-ρ²))] dx with
// tanh-sinh-free adaptive Simpson + high-accuracy Phi), and (3) a seeded Monte Carlo of the full item/judge model.
function erf(x){ var ax=Math.abs(x); if(ax>5) return x>0?1:-1; var s=0,t=x,n=0; while(Math.abs(t)>1e-17*Math.max(1,Math.abs(s))){ s+=t/(2*n+1); n++; t*=-x*x/n; if(n>400) break;} return 2/Math.sqrt(Math.PI)*s; }
function Phic(z){ // upper tail, continued fraction for large z
  if(z<3) return 0.5*(1-erf(z/Math.SQRT2));
  var f=0; for(var k=60;k>=1;k--) f=k/(z+f); return Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)/(z+f); }
function phi(x){ return Math.exp(-x*x/2)/Math.sqrt(2*Math.PI); }
function PhiInv(p){ var lo=-8,hi=8; for(var k=0;k<200;k++){ var m=(lo+hi)/2; if(1-Phic(m)<p) lo=m; else hi=m;} return (lo+hi)/2; }
var h=PhiInv(0.9);
function orth(r){ if(r>=1) return 0.1; var q=Math.sqrt(1-r*r); var f=function(x){ return phi(x)*Phic((h-r*x)/q); };
  function simp(a,b,fa,fm,fb,whole,d){ var m=(a+b)/2, lm=(a+m)/2, rm=(m+b)/2, flm=f(lm), frm=f(rm); var l=(m-a)/6*(fa+4*flm+fm), rr=(b-m)/6*(fm+4*frm+fb);
    if(d>40||Math.abs(l+rr-whole)<1e-13) return l+rr; return simp(a,m,fa,flm,fm,l,d+1)+simp(m,b,fm,frm,fb,rr,d+1); }
  var a=h,b=12,fa=f(a),fb=f(b),fm=f((a+b)/2); return simp(a,b,fa,fm,fb,(b-a)/6*(fa+4*fm+fb),0); }
function gg(r){ return orth(r)/0.1; }
function model(dDeg,s,J){ var d=dDeg*Math.PI/180; return {within:1/(1+s*s), between:Math.cos(d)/(1+s*s), panel:Math.cos(d)/(1+s*s/J)}; }
function pct(x){ return (100*x).toFixed(1)+'%'; }
console.log('z_0.9 =', h.toFixed(5));
var cases=[['p0 same, steady',0,.3,3],['p1 one shaky',0,1.5,1],['p2 diff standards',90,.3,3],['p3 nine judges',0,1.5,9],['p3+Δφ90',90,1.5,9],
  ['SC1 J3',60,.3,3],['SC1 J9',60,.3,9],['SC2 J5',0,1.5,5],['SC2 J6',0,1.5,6],['SC2 J7',0,1.5,7]];
cases.forEach(function(c){ var m=model(c[1],c[2],c[3]); console.log(c[0].padEnd(18), 'within',m.within.toFixed(3),'between',m.between.toFixed(3),'panel ρ',m.panel.toFixed(4),'gold|gold',pct(gg(m.panel))); });
// Monte Carlo of the item/judge model (independent check that panel ρ and gold|gold follow from the model)
function lcg(seed){ var s=seed>>>0; return function(){ s=(1664525*s+1013904223)>>>0; return (s+0.5)/4294967296; }; }
function mc(dDeg,s,J,N,seed){ var R=lcg(seed); function g(){ return Math.sqrt(-2*Math.log(R()))*Math.cos(2*Math.PI*R()); }
  var d=dDeg*Math.PI/180, fa=Math.PI/4-d/2, fb=Math.PI/4+d/2, A=[],B=[], W1=[],W2=[];
  for(var i=0;i<N;i++){ var x1=g(),x2=g(), ea=0,eb=0; for(var k=0;k<J;k++){ ea+=g(); eb+=g(); }
    A.push(Math.cos(fa)*x1+Math.sin(fa)*x2+s*ea/J); B.push(Math.cos(fb)*x1+Math.sin(fb)*x2+s*eb/J);
    var t=Math.cos(fa)*x1+Math.sin(fa)*x2; W1.push(t+s*g()); W2.push(t+s*g()); }
  function corr(u,v){ var n=u.length,mu=0,mv=0,i; for(i=0;i<n;i++){mu+=u[i];mv+=v[i];} mu/=n;mv/=n; var su=0,sv=0,c=0; for(i=0;i<n;i++){ su+=(u[i]-mu)*(u[i]-mu); sv+=(v[i]-mv)*(v[i]-mv); c+=(u[i]-mu)*(v[i]-mv);} return c/Math.sqrt(su*sv); }
  function topset(u){ var idx=u.map(function(v,i){return i;}).sort(function(a,b){return u[b]-u[a];}); var set={}; for(var i=0;i<N/10;i++) set[idx[i]]=1; return set; }
  var ta=topset(A), tb=topset(B), both=0; for(var k2 in ta) if(tb[k2]) both++;
  return {panel:corr(A,B), within:corr(W1,W2), gg:both/(N/10)}; }
[[0,.3,3],[0,1.5,1],[90,.3,3],[0,1.5,9]].forEach(function(c){ var r=mc(c[0],c[1],c[2],200000,7); console.log('MC',c.join('/'),'within',r.within.toFixed(3),'panel',r.panel.toFixed(3),'gold|gold',pct(r.gg)); });
