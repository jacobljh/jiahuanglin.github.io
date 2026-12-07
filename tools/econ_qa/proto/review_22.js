// review_22.js — 独立重算第 22 课 widget（Φ⁻¹ 用 erf 级数 + 二分，不用 Acklam）
function erf(x){ // 高精度：级数 / 连分式混合，足够 1e-12
  var s = x < 0 ? -1 : 1; x = Math.abs(x);
  if(x < 3){ var sum = x, term = x, n = 0; while(Math.abs(term) > 1e-17){ n++; term *= -x*x/n; sum += term/(2*n+1); } return s*2/Math.sqrt(Math.PI)*sum; }
  // 大 x：erfc 连分式
  var t = 0; for(var k = 60; k >= 1; k--) t = k/2/(x + t);
  return s*(1 - Math.exp(-x*x)/Math.sqrt(Math.PI)/(x + t));
}
function Phi(z){ return 0.5*(1 + erf(z/Math.SQRT2)); }
function zinv(p){ var lo = -9, hi = 9; for(var i = 0; i < 200; i++){ var m = (lo+hi)/2; if(Phi(m) < p) lo = m; else hi = m; } return (lo+hi)/2; }
// Acklam（从课文原样拷贝系数，仅用来比较）
var AA=[-3.969683028665376e+01,2.209460984245205e+02,-2.759285104469687e+02,1.383577518672690e+02,-3.066479806614716e+01,2.506628277459239e+00];
var BB=[-5.447609879822406e+01,1.615858368580409e+02,-1.556989798598866e+02,6.680131188771972e+01,-1.328068155288572e+01];
var CC=[-7.784894002430293e-03,-3.223964580411365e-01,-2.400758277161838e+00,-2.549732539343734e+00,4.374664141464968e+00,2.938163982698783e+00];
var DD=[7.784695709041462e-03,3.224671290700398e-01,2.445134137142996e+00,3.754408661907416e+00];
function acklam(p){ var q,r,plow=0.02425;
  if(p<plow){q=Math.sqrt(-2*Math.log(p));return (((((CC[0]*q+CC[1])*q+CC[2])*q+CC[3])*q+CC[4])*q+CC[5])/((((DD[0]*q+DD[1])*q+DD[2])*q+DD[3])*q+1);}
  if(p>1-plow){q=Math.sqrt(-2*Math.log(1-p));return -(((((CC[0]*q+CC[1])*q+CC[2])*q+CC[3])*q+CC[4])*q+CC[5])/((((DD[0]*q+DD[1])*q+DD[2])*q+DD[3])*q+1);}
  q=p-0.5;r=q*q;return (((((AA[0]*r+AA[1])*r+AA[2])*r+AA[3])*r+AA[4])*r+AA[5])*q/(((((BB[0]*r+BB[1])*r+BB[2])*r+BB[3])*r+BB[4])*r+1);}
[0.975,0.995,0.9,0.5,0.005,0.995].forEach(function(p){ console.log('z('+p+') exact', zinv(p).toFixed(9), 'acklam', acklam(p).toFixed(9)); });
var maxerr = 0; for(var q = 1; q <= 100; q++){ var p = (q-0.5)/100; maxerr = Math.max(maxerr, Math.abs(zinv(p) - acklam(p))); } console.log('max |Acklam - exact| on the 100 midpoints', maxerr.toExponential(2));
// 模型：直接用 y 的排序数组算
var N = 100;
function pop(sigma){ var raw = [], s = 0, i; for(i = 0; i < N; i++){ raw.push(Math.exp(sigma*zinv((i+0.5)/N))); s += raw[i]; } return raw.map(function(v){ return 100*v/(s/N); }); }
function gini(y){ // 用 Σ|yi-yj| 定义（独立于洛伦兹梯形）
  var n = y.length, m = y.reduce(function(a,b){return a+b;},0)/n, d = 0; for(var i = 0; i < n; i++) for(var j = 0; j < n; j++) d += Math.abs(y[i]-y[j]); return d/(2*n*n*m); }
function post(y, tau, lam, e){ var m = y.reduce(function(a,b){return a+b;},0)/y.length; return y.map(function(v){ return (1-tau)*(1-e*tau)*v + (1-lam)*tau*(1-e*tau)*m; }); }
function stats(sigma, tau, lam, e){
  var y = pop(sigma), y2 = post(y, tau, lam, e), mean = function(a){ return a.reduce(function(s,v){return s+v;},0)/a.length; };
  var half = function(a){ return mean(a.slice(0,50)); }, top = function(a){ var t = a.reduce(function(s,v){return s+v;},0); return a.slice(90).reduce(function(s,v){return s+v;},0)/t; }, bot = function(a){ var t = a.reduce(function(s,v){return s+v;},0); return a.slice(0,50).reduce(function(s,v){return s+v;},0)/t; };
  var gain = 0; for(var i = 0; i < N; i++) if(y2[i] > y[i] + 1e-9) gain++;
  var g0 = gini(y), g1 = gini(y2);
  return { g0:+g0.toFixed(4), g1:+g1.toFixed(4), gTheory:+(g0*(1-tau)/(1-lam*tau)).toFixed(4), top0:+(100*top(y)).toFixed(1), top1:+(100*top(y2)).toFixed(1), bot0:+(100*bot(y)).toFixed(1), bot1:+(100*bot(y2)).toFixed(1),
    dBot:+(100*(half(y2)/half(y)-1)).toFixed(1), dMean:+(100*(mean(y2)/mean(y)-1)).toFixed(1), dMeanTheory:+(100*((1-e*tau)*(1-lam*tau)-1)).toFixed(1), gain:gain,
    lamStar:+(100*(1 - (half(y)/mean(y))*(1 + e/(1-e*tau)))).toFixed(1), lamStar0:+(100*(1 - half(y)/mean(y))).toFixed(1) };
}
console.log('toy Gini N=100: sigma=0.6', gini(pop(0.6)).toFixed(4), 'theory 2Φ(σ/√2)-1 =', (2*Phi(0.6/Math.SQRT2)-1).toFixed(4));
console.log('toy Gini N=100: sigma=0.9', gini(pop(0.9)).toFixed(4), 'theory', (2*Phi(0.9/Math.SQRT2)-1).toFixed(4));
console.log('default       ', JSON.stringify(stats(0.6,0.3,0.2,0.1)));
console.log('sigma small   ', JSON.stringify(stats(0.3,0.3,0.2,0.1)));
console.log('sigma big     ', JSON.stringify(stats(1.0,0.3,0.2,0.1)));
console.log('tight (λ=0,e=0)', JSON.stringify(stats(0.6,0.3,0,0)));
console.log('leaky (λ=.5,e=0)', JSON.stringify(stats(0.6,0.3,0.5,0)));
console.log('default e=0.5 ', JSON.stringify(stats(0.6,0.3,0.2,0.5)));
console.log('default e=0.0 ', JSON.stringify(stats(0.6,0.3,0.2,0)));
console.log('lambda=100%   ', JSON.stringify(stats(0.6,0.3,1,0)));
// 五人例子
var five = [1,2,3,4,10]; console.log('five-person Gini', gini(five), ' mean abs diff over 25 ordered pairs', (function(){var d=0;for(var i=0;i<5;i++)for(var j=0;j<5;j++)d+=Math.abs(five[i]-five[j]);return d/25;})());
// 其他正文数字
console.log('US 4 ginis spread', (0.488-0.418).toFixed(3), 'after/before', (0.446/0.488-1).toFixed(4));
console.log('WID top1 ratio 2023/1980', (20.73/10.42).toFixed(2));
console.log('poverty gap 838-713 =', 838-713);
