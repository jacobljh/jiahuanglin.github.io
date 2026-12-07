// review r2 — lesson 07: P(war) = 1 − Φ((c − 2β)/(σ√2)), checked against erf series and seeded Monte Carlo
function erf(x){var s=0,t=x,n=0;while(Math.abs(t)>1e-16&&n<200){s+=t/(2*n+1);n++;t*=-x*x/n;}return 2/Math.sqrt(Math.PI)*s;}
function Phi(z){return 0.5*(1+erf(z/Math.SQRT2));}
function pw(c,s,b){if(s===0)return 2*b>c?1:0;return 1-Phi((c-2*b)/(s*Math.SQRT2));}
var seed=12345;function u(){seed=(1664525*seed+1013904223)>>>0;return (seed+0.5)/4294967296;}
function gauss(){return Math.sqrt(-2*Math.log(u()))*Math.cos(2*Math.PI*u());}
function mc(c,s,b,n){var k=0;for(var i=0;i<n;i++){var g=2*b+s*gauss()-s*gauss();if(g>c)k++;}return k/n;}
[[.2,.05,0],[.2,.1,0],[.2,.1,.05],[.2,.2,0],[.2,.1,.1],[.4,.1,.05],[.2,0,.11],[.2,0,.09]].forEach(function(a){
 console.log('c='+a[0]+' σ='+a[1]+' β='+a[2]+'  formula '+(100*pw(a[0],a[1],a[2])).toFixed(1)+'%  MC '+(100*mc(a[0],a[1],a[2],400000)).toFixed(1)+'%');});
console.log('bias part at preset 2:',(100*(pw(.2,.1,.05)-pw(.2,.1,0))).toFixed(1));
console.log('ratio c=.2:',((0.2-0.1)/(0.1*Math.SQRT2)).toFixed(2),' c=.4:',((0.4-0.1)/(0.1*Math.SQRT2)).toFixed(2), ' σ√2=',(0.1*Math.SQRT2).toFixed(3));
console.log('ratio test (c−2β)/σ: ',(0.2-0.1)/0.1,0.2/0.2, ' tripling:',(pw(.2,.1,.05)/pw(.2,.1,0)).toFixed(2));
