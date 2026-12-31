// w24.js — exact binomial: K~Bin(D,p) slips of 0.5 day, 120 万/day.
function pmf(D,p){const a=[];let v=Math.pow(1-p,D);if(p===0)return [1];for(let k=0;k<=D;k++){a.push(v);v*=(D-k)/(k+1)*p/(1-p);}return a;}
function ok(D,p,c){const K=Math.floor(c/60+1e-9);return pmf(D,p).slice(0,K+1).reduce((x,y)=>x+y,0);}
function need(D,p,q){for(let k=0;k<=D;k++)if(ok(D,p,k*60)>=q)return k*60;}
for(const [D,p] of [[60,.2],[60,.1],[60,.3],[60,.35],[60,.05],[30,.2],[120,.2]]){console.log(D,p,'none',Math.pow(1-p,D),'1in',Math.round(1/Math.pow(1-p,D)),'mean days',D*p/2,'cost',D*p*60,[0,300,600,700,720,800,1000,1400,1500].map(c=>c+':'+(100*ok(D,p,c)).toFixed(1)).join(' '),'need50/80/90/95/99',[.5,.8,.9,.95,.99].map(q=>need(D,p,q)).join('/'));}
