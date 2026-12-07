// ---- 07: Cournot entry with delay
function w07(F,kappa,tau,cap,A,c,T){ A=A||100;c=c||20;T=T||40; var n=[3]; var pi=function(x){return (A-c)*(A-c)/((x+1)*(x+1))-F;};
  var res=[]; for(var t=0;t<T;t++){ var nn=n[t]; var lagged=pi(n[Math.max(0,t-tau)]); var nx=Math.max(1,nn+kappa*lagged/10); if(cap) nx=Math.min(nx,cap); n.push(nx); res.push([t,nx.toFixed(2),pi(nx).toFixed(1)]);} return {nstar:(A-c)/Math.sqrt(F)-1, last:res[res.length-1], mid:res.slice(0,8).map(function(r){return r[1]}).join(' '), range:[Math.min.apply(null,n).toFixed(2),Math.max.apply(null,n).toFixed(2)]}; }
console.log('07 F=400 tau0', w07(400,0.35,0,0));
console.log('07 F=400 tau2', w07(400,0.35,2,0));
console.log('07 F=400 tau4 k.35', w07(400,0.35,4,0));
console.log('07 F=400 cap3', w07(400,0.35,0,3));
// ---- 12: multitask closed form
function w12(b,s,m,lam){ var e1=(b-s*m)/(1-s*s), e2=(m-s*b)/(1-s*s);
  if(e2<0){e2=0;e1=b;} if(e1<0){e1=0;e2=m;} if(e1<0)e1=0; var V=e1+lam*e2; return {e1:e1,e2:e2,V:V,net:V-b*e1}; }
function w12best(s,m,lam){ var best=null; for(var b=0;b<=2.0001;b+=0.01){ var r=w12(b,s,m,lam); if(!best||r.net>best.net) best={b:b,r:r}; } return best; }
console.log('12 s0', JSON.stringify(w12best(0,0.3,1)), 's.8 lam1', JSON.stringify(w12best(0.8,0.3,1)), 's.8 lam3', JSON.stringify(w12best(0.8,0.3,3)));
// brute force agent best response check
function agentBR(b,s,m){ var best=null; for(var e1=0;e1<=3;e1+=0.01) for(var e2=0;e2<=3;e2+=0.01){ var u=b*e1+m*e2-0.5*(e1*e1+2*s*e1*e2+e2*e2); if(!best||u>best.u) best={e1:e1,e2:e2,u:u}; } return best; }
console.log('12 BR check b=1,s=.5,m=.3', JSON.stringify(agentBR(1,0.5,0.3)), JSON.stringify(w12(1,0.5,0.3,1)));
console.log('12 BR check b=1,s=.8,m=.3', JSON.stringify(agentBR(1,0.8,0.3)), JSON.stringify(w12(1,0.8,0.3,1)));
// ---- 13: reserve revenue
function R(n,r){ return n*Math.pow(r,n)*(1-r)+(n-1)*(1-Math.pow(r,n))-n*(n-1)*(1-Math.pow(r,n+1))/(n+1); }
console.log('13 R(0)',R(5,0),(5-1)/(5+1),'R(.5)',R(5,0.5),'R(.4)',R(5,0.4),'R(.6)',R(5,0.6));
// ---- 18: disinflation
function w18(pi0,pistar,g,c,kappa){ var pi=pi0, pe=pi0, cum=0, yrs=0, path=[]; for(var t=0;t<30;t++){ var gap=g; var p=pe-kappa*gap; if(p<pistar+0.5){ path.push(p); break;} pi=p; cum+=gap; yrs++; path.push(p.toFixed(2)); pe=c*pistar+(1-c)*pi; } return {yrs:yrs,cum:cum,sacr:cum/(pi0-pistar),path:path.slice(0,12).join(' ')}; }
console.log('18 c=0 g=3',w18(10,2,3,0,0.5)); console.log('18 c=.6 g=3',w18(10,2,3,0.6,0.5)); console.log('18 c=0 g=1',w18(10,2,1,0,0.5));
// ---- 21: solow
function w21(s,n,g,delta,k0frac,years){ var al=1/3, ks=Math.pow(s/(delta+n+g),1/(1-al)); var k=k0frac*ks, A=1; var y=[]; for(var t=0;t<=years;t++){ y.push(A*Math.pow(k,al)); k=k+s*Math.pow(k,al)-(delta+n+g)*k; A*=1+g; } return {ks:ks,y:y}; }
var R=w21(0.25,0.01,0.02,0.05,1,100), C=w21(0.25,0.01,0.02,0.05,0.1,100);
console.log('21 ratio y_C/y_R at 0,10,50,100:',[0,10,50,100].map(function(t){return (C.y[t]/R.y[t]).toFixed(3)}).join(' '));
console.log('21 growth first10 vs last10 (C):',(Math.pow(C.y[10]/C.y[0],0.1)-1).toFixed(4),(Math.pow(C.y[100]/C.y[90],0.1)-1).toFixed(4));
// ---- 17: bank run
function w17(l,ell,R,x){ var res=l+ell*(1-l); var xcrit=res; var runner=Math.min(1,res/Math.max(x,1e-9)); var short=Math.max(0,x-l); var Pp=(1-l)-short/ell; var wait=(x<1&&Pp>0)?Pp*R/(1-x):0; return {xcrit:xcrit,runner:runner,wait:wait,Pp:Pp}; }
[0.1,0.3,0.5,0.7,0.9].forEach(function(x){ console.log('17 x',x, JSON.stringify(w17(0.2,0.7,1.3,x))); });
// ---- 19: minsky shares
function w19(L,r,T){ var h=0,sp=0,po=0; for(var i=0;i<=100;i++){ var m=0.6+i/100; if(m>=r*L+L/T)h++; else if(m>=r*L)sp++; else po++; } return [h,sp,po]; }
console.log('19 L=.5,r=.03,T=15',w19(0.5,0.03,15),'L=1.0',w19(1.0,0.03,15),'L=1.0,r=.07',w19(1.0,0.07,15),'L=1.4 r=.07',w19(1.4,0.07,15));
