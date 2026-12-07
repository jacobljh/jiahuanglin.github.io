// 10 输家的算盘. Two parties alternate; each period the winner takes σ of a pie of 1, the loser 1−σ.
// Loser wins next election with prob p (incumbent loses with p — symmetric turnover).
// V_W = σ + β[(1−p)V_W + p V_L], V_L = (1−σ) + β[p V_W + (1−p) V_L]
// → V_W+V_L = 1/(1−β); V_W−V_L = (2σ−1)/(1−β(1−2p)).  V_L = [1/(1−β) − (2σ−1)/(1−β+2βp)]/2.
// Spec fight: q/(1−β) − C (one-time C). Problem 1: with β fixed 0.9 and q 0.35 the fight region is a tiny corner.
// Problem 2: with β variable, one-time C is diluted by patience → "more patient accepts more" can reverse.
// Fix: fighting permanently destroys a fraction c of the pie: F = q(1−c)/(1−β).
// Normalised per-period values (×(1−β)): Lbar = 1/2 − (2σ−1) g /2, g = (1−β)/(1−β+2βp); Fbar = q(1−c).
function g(p,b){ return (1-b)/(1-b+2*b*p); }
function solve(s,p,q,c,b){
  var Lb = 0.5 - (2*s-1)*g(p,b)/2, Fb = q*(1-c);
  var sStar = 0.5 + (1-2*Fb)/(2*g(p,b));
  return {Lb:Lb, Fb:Fb, comply: Lb >= Fb, sStar:sStar};
}
// spec version for comparison
function specSolve(s,p,q,C,b){
  var S = 1/(1-b), VL = (S - (2*s-1)/(1-b+2*b*p))/2, F = q*S - C; return {VL:VL, F:F, comply: VL>=F};
}
function area(q,c,b,fn){ var n=0,k=0; for(var i=0;i<=100;i++)for(var j=0;j<=90;j++){ var s=0.5+0.5*i/100, p=0.05+0.45*j/90; n++; if(fn? fn(s,p):solve(s,p,q,c,b).comply) k++; } return k/n; }
function show(s,p,q,c,b,tag){ var o=solve(s,p,q,c,b); console.log((tag||'').padEnd(14),'σ',s,'p',p,'q',q,'c',c,'β',b,'| L',(o.Lb*100).toFixed(1),'F',(o.Fb*100).toFixed(1),o.comply?'认账':'掀桌','σ*',(o.sStar*100).toFixed(1),'area',(area(q,c,b)*100).toFixed(1)); }
console.log('-- spec model, β=0.9 q=.35: green area vs C');
[0,1,2,4].forEach(function(C){ console.log('C',C,(area(0,0,0,function(s,p){return specSolve(s,p,0.35,C,0.9).comply;})*100).toFixed(1)+'%'); });
console.log('-- spec model with β varying (q=.35, C=1): green area');
[0.5,0.6,0.7,0.8,0.9,0.95].forEach(function(b){ console.log('β',b,(area(0,0,0,function(s,p){return specSolve(s,p,0.35,1,b).comply;})*100).toFixed(1)+'%'); });
console.log('-- spec corner σ=1 p=.05 C=1 vs β');
[0.5,0.7,0.8,0.9,0.95].forEach(function(b){ var o=specSolve(1,0.05,0.35,1,b); console.log('β',b,'VL',o.VL.toFixed(2),'F',o.F.toFixed(2),o.comply?'认账':'掀桌'); });
console.log('-- fixed model defaults σ=.9 p=.1 q=.4 c=.2 β=.8');
show(0.9,0.1,0.4,0.2,0.8,'default');
show(0.6,0.1,0.4,0.2,0.8,'σ→.6');
show(0.9,0.3,0.4,0.2,0.8,'p→.3');
show(0.9,0.1,0.4,0.4,0.8,'c→.4');
show(0.9,0.1,0.4,0.2,0.9,'β→.9');
show(0.9,0.1,0.5,0.2,0.8,'q→.5');
console.log('-- area vs β (q .4 c .2)');
[0.5,0.6,0.7,0.8,0.9,0.95].forEach(function(b){ console.log('β',b,(area(0.4,0.2,b)*100).toFixed(1)+'%'); });
console.log('-- area vs c (β .8)');
[0,0.1,0.2,0.3,0.4,0.6,0.8].forEach(function(c){ console.log('c',c,(area(0.4,c,0.8)*100).toFixed(1)+'%'); });
console.log('-- area vs q (β .8 c .2)');
[0.1,0.2,0.3,0.4,0.5,0.6].forEach(function(q){ console.log('q',q,(area(q,0.2,0.8)*100).toFixed(1)+'%'); });
// monotonicity check over a grid: Lbar increasing in β, p; decreasing in σ
var bad=0; for(var s=0.5;s<=1;s+=0.05)for(var p=0.05;p<=0.5;p+=0.05)for(var b=0.5;b<0.95;b+=0.05){ if(solve(s,p,.4,.2,b+0.05).Lb < solve(s,p,.4,.2,b).Lb-1e-12) bad++; }
console.log('β-monotonicity violations', bad);
