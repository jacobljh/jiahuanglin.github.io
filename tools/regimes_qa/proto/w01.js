// 01 Granovetter threshold cascade prototype
var N = 100;
function invPhi(p){ // Acklam
  var a=[-3.969683028665376e+01,2.209460984245205e+02,-2.759285104469687e+02,1.383577518672690e+02,-3.066479806614716e+01,2.506628277459239e+00];
  var b=[-5.447609879822406e+01,1.615858368580409e+02,-1.556989798598866e+02,6.680131188771802e+01,-1.328068155288572e+01];
  var c=[-7.784894002430293e-03,-3.223964580411365e-01,-2.400758277161838e+00,-2.549732539343734e+00,4.374664141464968e+00,2.938163982698783e+00];
  var d=[7.784695709041462e-03,3.224671290700398e-01,2.445134137142996e+00,3.754408661907416e+00];
  var pl=0.02425, q, r;
  if(p<pl){ q=Math.sqrt(-2*Math.log(p)); return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
  if(p>1-pl){ q=Math.sqrt(-2*Math.log(1-p)); return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
  q=p-0.5; r=q*q; return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);
}
function normalTh(mu, sg){ var t=[]; for(var i=0;i<N;i++){ var v=mu+sg*invPhi((i+0.5)/N); v=Math.max(0,Math.min(100,v)); t.push(Math.round(v*10)/10);} return t; }
function granTh(swap){ var t=[]; for(var i=0;i<N;i++) t.push(i); if(swap) t[1]=2; return t; }
function F(th,x){ var c=0; for(var i=0;i<th.length;i++) if(th[i]<=x) c++; return c; }
function run(th){ var r=F(th,0), path=[r], guard=0; while(guard++<200){ var nr=F(th,r); if(nr===r) break; r=nr; path.push(r);} return {final:r, path:path, rounds: r>0 ? path.length : 0}; }
function mean(th){ var s=0; th.forEach(function(v){s+=v}); return s/th.length; }
function fragility(th){
  var base=run(th).final, sorted=th.slice().sort(function(a,b){return a-b});
  if(base>=50){ for(var m=1;m<=N;m++){ var t2=sorted.slice(); for(var j=0;j<m;j++) t2[j]=100; if(run(t2).final<50) return {kind:'stop', m:m}; } return {kind:'stop',m:N}; }
  for(var k=1;k<=N;k++){ var t3=sorted.slice(); for(var j2=0;j2<k;j2++) t3[N-1-j2]=0; if(run(t3).final>=50) return {kind:'need',k:k}; } return {kind:'need',k:N};
}
function rep(label, th){ var r=run(th), fr=fragility(th); console.log(label.padEnd(26), 'final',String(r.final).padStart(3),'rounds',String(r.rounds).padStart(3),'mean',mean(th).toFixed(1),'r0',r.path[0], JSON.stringify(fr), 'path', r.path.slice(0,8).join(',')+(r.path.length>8?'…':'')); }
rep('Granovetter', granTh(false));
rep('Granovetter swap', granTh(true));
[[25,5],[25,10],[25,12],[25,15],[25,20],[25,30],[30,8],[30,22],[20,5],[20,15],[40,10],[40,30],[50,29],[49.5,28.9],[10,5],[10,4],[5,3],[60,40]].forEach(function(p){ rep('mu='+p[0]+' sg='+p[1], normalTh(p[0],p[1])); });
// grid
console.log('\ngrid final (rows mu 0..60 step5, cols sg 1..40 step 3)');
var cols=[]; for(var s=1;s<=40;s+=3) cols.push(s);
console.log('mu\\sg '+cols.map(function(s){return String(s).padStart(4)}).join(''));
for(var mu=0;mu<=60;mu+=5){ console.log(String(mu).padStart(5)+' '+cols.map(function(s){return String(run(normalTh(mu,s)).final).padStart(4)}).join('')); }
// flip sigma per mu
console.log('\nflip sigma per mu:');
for(var mu2=0;mu2<=60;mu2+=5){ var prev=null, flips=[]; for(var s2=1;s2<=40;s2+=0.5){ var f=run(normalTh(mu2,s2)).final>=50; if(prev!==null&&f!==prev) flips.push(s2); prev=f;} console.log(mu2, flips.join(' ')); }
