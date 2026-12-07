// review r2 — lesson 05 self-check + prose arithmetic
function dist(g,lo,hi){return g<lo?lo-g:(g>hi?g-hi:0);}
function need(p,cA,cB,k){var lo=p-cA,hi=p+cB,b=1e9;for(var j=0;j<k;j++){b=Math.min(b,dist(j/(k-1),lo,hi));}return b;}
console.log('Q1 k=2 need', need(0.3,0.05,0.05,2).toFixed(3), ' k=3 need', need(0.3,0.05,0.05,3).toFixed(3));
function share(c,k,s){var n=0;for(var i=0;i<1000;i++){var p=0.05+0.9*(i+0.5)/1000;if(need(p,c/2,c/2,k)>s+1e-12)n++;}return n/10;}
console.log('Q2 c=.2', share(0.2,2,0), ' c=.4', share(0.4,2,0), ' continuous', (100*(1-0.1/0.9)).toFixed(1), (100*(1-0.3/0.9)).toFixed(1));
var lo=0.6-0.075, hi=0.6+0.075; console.log('Q3 range',lo,hi);
[0,0.25,0.5,0.75,1].forEach(function(g){console.log('  yearly',g,dist(g,lo,hi).toFixed(3));});
for(var m=0;m<=12;m++){var g=m/12;if(dist(g,lo,hi)===0)console.log('  monthly in range',m+'/12',g.toFixed(3));}
console.log('sec2 rule: gap 1/(k-1) <= c  k=11:',0.1<=0.2,' k=5:',0.25<=0.2);
console.log('k=3,5 shares', share(0.2,3,0), share(0.2,5,0), ' s=.2', share(0.2,2,0.2), ' p=.5 need', need(0.5,0.1,0.1,2));
