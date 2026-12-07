// 08 externality + Coase
function w08(e,T,rights){ var a=100,c0=20,d=0.5; var Qm=(a-c0)/(1+d); var Qs=(a-c0-e)/(1+d); var DWL=0.5*e*(Qm-Qs);
  // surplus at Q: consumer+producer net of external damage: S(Q)=a*Q-0.5*Q*Q - c0*Q - 0.5*d*Q*Q - e*Q
  var S=function(Q){return a*Q-0.5*Q*Q-c0*Q-0.5*d*Q*Q-e*Q;};
  return {Qm:Qm,Qs:Qs,DWL:DWL,Sm:S(Qm),Ss:S(Qs),S0:S(0),gain:S(Qs)-S(Qm)}; }
console.log('08 e=20',JSON.stringify(w08(20,0)),' e=40',JSON.stringify(w08(40,0)));
// factory profit at Q: (a - Q)*Q? no: price-taker? treat 'market' surplus; skip
// 09 public goods toy
function w09(m,punish,rep,rounds){ var E=20, c=[10,10,10,0], hist=[]; for(var r=0;r<rounds;r++){ var tot=c.reduce(function(a,b){return a+b;},0); hist.push({c:c.slice(),mean:tot/4,pay:c.map(function(ci){return E-ci+m*tot;})});
  var next=[]; for(var i=0;i<4;i++){ var others=(tot-c[i])/3; if(i===0||i===1){ next.push(punish? Math.max(c[i]*0+others, 0): Math.max(0,others-1)); } else if(i===2) next.push(10); else { next.push(punish? Math.min(E, Math.max(0,(c[0]+c[1])/2*0.9)) : (rep? 0.5*others:0)); } } c=next; } return hist; }
var h=w09(0.4,false,false,10); console.log('09 no punish mean:',h.map(function(x){return x.mean.toFixed(1)}).join(' '));
h=w09(0.4,true,false,10); console.log('09 punish mean:',h.map(function(x){return x.mean.toFixed(1)}).join(' '));
// 22 inverse normal approx (Acklam)
function invn(p){ var a=[-3.969683028665376e+01,2.209460984245205e+02,-2.759285104469687e+02,1.383577518672690e+02,-3.066479806614716e+01,2.506628277459239e+00], b=[-5.447609879822406e+01,1.615858368580409e+02,-1.556989798598866e+02,6.680131188771972e+01,-1.328068155288572e+01], c=[-7.784894002430293e-03,-3.223964580411365e-01,-2.400758277161838e+00,-2.549732539343734e+00,4.374664141464968e+00,2.938163982698783e+00], d=[7.784695709041462e-03,3.224671290700398e-01,2.445134137142996e+00,3.754408661907416e+00];
 var pl=0.02425,q,r; if(p<pl){q=Math.sqrt(-2*Math.log(p)); return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);} if(p>1-pl){q=Math.sqrt(-2*Math.log(1-p)); return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);} q=p-0.5;r=q*q; return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1); }
function gini(sig,tau,lam,e){ var y=[],m=0; for(var q=1;q<=100;q++){ var z=invn((q-0.5)/100); y.push(Math.exp(sig*z)); } var ys=y.map(function(v){return v*(1-e*tau);}); var mean=ys.reduce(function(a,b){return a+b;},0)/100; var post=ys.map(function(v){return (1-tau)*v+(1-lam)*tau*mean;}); function G(a){ var s=a.slice().sort(function(x,y){return x-y;}); var n=s.length,sum=0,cum=0; var tot=s.reduce(function(a,b){return a+b;},0); for(var i=0;i<n;i++){ sum+=(2*(i+1)-n-1)*s[i]; } return sum/(n*tot);} return {pre:G(y),post:G(post),meanchg:(post.reduce(function(a,b){return a+b;},0)/100)/(y.reduce(function(a,b){return a+b;},0)/100)}; }
console.log('22 sigma .6',JSON.stringify(gini(0.6,0,0,0)),'sigma .9',JSON.stringify(gini(0.9,0,0,0)),'tax .3 lam .2 e.2',JSON.stringify(gini(0.9,0.3,0.2,0.2)),'lam .5',JSON.stringify(gini(0.9,0.3,0.5,0.2)));
// 15 credit
function w15(d,pi,rf,G){ var r=(1+rf)/(1-d)-1; var gs=(1+r)/(1-pi); var phi=Math.max(0,Math.min(1,(G-gs)/(G-1))); var out=0; if(gs<G){ var lo=Math.max(1,gs); out=((G-1)*(G-1)-(lo-1)*(lo-1))/2/(G-1);} return {r:r,gs:gs,phi:phi,out:out}; }
console.log('15 strong',JSON.stringify(w15(0.02,0.02,0.03,1.8)),'weak',JSON.stringify(w15(0.25,0.15,0.03,1.8)));
// 20 tariff small country: Qd=120-p, Qs=p-20 -> autarky p=70
function w20(Pw,t,large,phi){ var Pd=Pw+t; var Qd=120-Pd,Qs=Pd-20; var Qd0=120-Pw,Qs0=Pw-20; var dCS=-( (Qd0-Qd)*(Pd-Pw) + 0.5*(Qd0-Qd)*(Pd-Pw)*0 ); /* exact trapezoid */ dCS=-((Pd-Pw)*(Qd+Qd0)/2); var dPS=(Pd-Pw)*(Qs+Qs0)/2; var imp=Qd-Qs; var rev=t*imp; var net=dCS+dPS+rev; return {Qd:Qd,Qs:Qs,imp:imp,dCS:dCS,dPS:dPS,rev:rev,net:net}; }
console.log('20 Pw=40 t=10',JSON.stringify(w20(40,10)));
function w20L(Pw,t,phi){ var Pw2=Pw-phi*t; var Pd=Pw2+t; var Qd=120-Pd,Qs=Pd-20; var Qd0=120-Pw,Qs0=Pw-20; var dCS=-((Pd-Pw)*(Qd+Qd0)/2); var dPS=(Pd-Pw)*(Qs+Qs0)/2; var imp=Qd-Qs; var rev=t*imp; return {net:dCS+dPS+rev,imp:imp}; }
var best=null; for(var t=0;t<=30;t+=1){ var r=w20L(40,t,0.4); if(!best||r.net>best.net) best={t:t,net:r.net}; } console.log('20 large country phi=.4 optimal t',JSON.stringify(best), 'net at t=10', w20L(40,10,0.4).net.toFixed(1), 'at t=0', w20L(40,0,0.4).net.toFixed(1));
