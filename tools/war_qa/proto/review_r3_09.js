// review r3, lesson 09: unconditional vs conditional commitment, full expected-loss comparison for the ally C.
var A0=.5,K=.4,L=1,H=.8,R=.3;
function ally(th,b,cond){
  var Pno=Math.max(0,A0-K*th), lossNo=Pno*L*(1-H*th);           // cautious: G defends with prob th
  var provoke, P;
  if(!cond){ provoke = b*R > R*L*(1-H*th)+1e-12; P=Math.max(0,Math.min(1,A0+(provoke?R:0)-K*th)); }
  else { var Pp=Math.min(1,A0+R); /* G stays out, A knows it: no deterrence */ provoke = b*R - Pp*L > -lossNo+1e-12; P=provoke?Pp:Pno; }
  var defends = cond ? !provoke : true;
  return {provoke, P:+P.toFixed(4), drawn:+(defends?P*th:0).toFixed(4), aband:+(P*(defends?1-th:1)).toFixed(4)};
}
[[.4,.3,0],[.87,.3,0],[.88,.3,0],[1,.3,0],[.9,.3,1],[1,.3,1],[.6,.5,0],[.65,.5,0],[.65,.5,1],[.9,1.1,1],[.9,.6,1]].forEach(c=>console.log(c.join(','),JSON.stringify(ally(c[0],c[1],!!c[2]))));
// max of drawn below threshold
var m=0,at=0;for(var t=0;t<=0.875;t+=0.0005){var d=(A0-K*t)*t;if(d>m){m=d;at=t;}}console.log('max drawn below θ*',m.toFixed(4),'at',at.toFixed(3));
// conditional: b needed to provoke at θ
[0,0.5,0.9].forEach(th=>{var lossNo=(A0-K*th)*L*(1-H*th);console.log('cond θ',th,'provoke iff b >',((Math.min(1,A0+R)*L-lossNo)/R).toFixed(3));});
console.log('Q2 numbers θ=.9 b=1.1: cautious loss',((A0-K*.9)*(1-H*.9)).toFixed(4),' provoke net', (1.1*R-(A0+R)).toFixed(4));
