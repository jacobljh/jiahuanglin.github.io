// review_r3_08.js — reviewer r3: independent re-implementation of W08 + self-check Q1.
function lcg(seed){var s=seed>>>0;return function(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
function gauss(r){var u=Math.max(1e-12,r()),v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
function M(r,a,b,sc){var m=[];for(var i=0;i<a;i++){m.push([]);for(var j=0;j<b;j++)m[i].push(sc*gauss(r));}return m;}
function mv(A,x){return A.map(function(row){return row.reduce(function(s,a,j){return s+a*x[j];},0);});}
function T(A){return A[0].map(function(_,j){return A.map(function(r){return r[j];});});}
function train(mode,seed){var r=lcg(seed),X=M(r,200,8,1),Tm=M(r,4,8,.5),Y=X.map(function(x){return mv(Tm,x);});
 var r2=lcg(seed+99),W1=M(r2,3,8,.3),W2=M(r2,4,3,.3),B=M(r2,3,4,.5),out={};
 for(var t=0;t<=600;t++){var L=0,G1=W1.map(function(r){return r.map(function(){return 0;});}),G2=W2.map(function(r){return r.map(function(){return 0;});});
  X.forEach(function(x,p){var h=mv(W1,x).map(Math.tanh),y=mv(W2,h),e=y.map(function(v,o){return v-Y[p][o];});L+=e.reduce(function(s,v){return s+v*v;},0);
   e.forEach(function(eo,o){h.forEach(function(hj,j){G2[o][j]+=eo*hj/200;});});
   if(mode!=='FIX'){var back=mode==='BP'?mv(T(W2),e):mv(B,e);back.forEach(function(b,j){var d=b*(1-h[j]*h[j]);x.forEach(function(xi,i){G1[j][i]+=d*xi/200;});});}});
  if(t%50===0||t===33)out[t]=L/200;
  var a=0,na=0,nb=0;for(var j=0;j<3;j++)for(var o=0;o<4;o++){a+=W2[o][j]*B[j][o];na+=W2[o][j]*W2[o][j];nb+=B[j][o]*B[j][o];}
  if(t===0||t===600)out['ang'+t]=Math.acos(a/Math.sqrt(na*nb))*180/Math.PI;
  if(t===600)break;
  for(o=0;o<4;o++)for(j=0;j<3;j++)W2[o][j]-=.05*G2[o][j];for(j=0;j<3;j++)for(var i=0;i<8;i++)W1[j][i]-=.05*G1[j][i];}
 return out;}
[4,7,9].forEach(function(s){['BP','FA','FIX'].forEach(function(m){var o=train(m,s);console.log('seed',s,m,'L0',o[0].toFixed(3),'L600',o[600].toFixed(3),'ang0',o.ang0.toFixed(2),'ang600',o.ang600.toFixed(2));});});
var h=0.6,s=1-h*h;console.log('Q1 BP',((0.5*0.4+(-1)*0.2)*s).toFixed(3),'FA',((0.4+0.2)*s).toFixed(3));
console.log('orders: 10^3..10^5 =',1e3,1e5);
