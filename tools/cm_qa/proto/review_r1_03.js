// review r1: lesson 03 — independent re-run of W03 + closed-form fixed point + self-check numbers
var A=[1,1,1,1,0,0,0,0],B=[0,0,1,1,1,1,0,0],M=A.map(function(a,i){return (a+B[i])/2;});
function run(x,rp,sr){var r=rp.slice(),act=0,first=null;for(var t=0;t<40;t++){var e=x.map(function(v,i){return v-A[i]*r[0]-B[i]*r[1];});var ab=e.reduce(function(s,v){return s+Math.abs(v);},0);if(first===null)first=ab;act+=ab;
 var g0=0,g1=0;e.forEach(function(v,i){g0+=A[i]*v;g1+=B[i]*v;});r=[r[0]+0.1*(g0-(r[0]-rp[0])/(sr*sr)),r[1]+0.1*(g1-(r[1]-rp[1])/(sr*sr))];}
 var fin=x.reduce(function(s,v,i){return s+Math.abs(v-A[i]*r[0]-B[i]*r[1]);},0);return {first:first,act:act.toFixed(2),fin:fin.toFixed(3),rA:r[0].toFixed(2),rB:r[1].toFixed(2)};}
function fixed(x,rp,sr){var p=1/(sr*sr),a=4+p,b=2,c=2,d=4+p,u0=0,u1=0;x.forEach(function(v,i){u0+=A[i]*v;u1+=B[i]*v;});u0+=p*rp[0];u1+=p*rp[1];var det=a*d-b*c;return [((d*u0-b*u1)/det).toFixed(3),((a*u1-c*u0)/det).toFixed(3)];}
[['expA,A',A,[1,0],1],['none,A',A,[0,0],1],['expB,A',A,[0,1],1],['expA,mix sr.3',M,[1,0],0.3],['expA,mix sr1',M,[1,0],1],['expA,mix sr3',M,[1,0],3]].forEach(function(c){console.log(c[0],JSON.stringify(run(c[1],c[2],c[3])),'fixed point',fixed(c[1],c[2],c[3]).join(','));});
// SC3: scalar U=1, rp=0, sr=1, x=1, sx=1 -> r = (x/sx^2 + rp/sr^2)/(1/sx^2+1/sr^2)
var r=(1/1+0/1)/(1+1); console.log('SC3 r',r,'residual',1-r);
