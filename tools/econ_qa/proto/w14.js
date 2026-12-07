// w14 prototype: make-or-buy + Coase boundary.
// Model (all numbers 示意):
//   P = 100 invoice price per piece when buying; K = 80 relationship-specific investment per piece.
//   buy(alpha)  = P + alpha*u*K                       (expected hold-up loss = alpha * u * K)
//   make(s)     = P*(1+b) + delta*(s-1)               (s-th deal brought inside; b = in-house premium; delta = span-of-control step)
//   alpha*(s)   = (P*b + delta*(s-1)) / (u*K)         (s = 1, delta irrelevant: spec's  alpha* = b*P/(u*K))
// Portfolio of N=10 deals, alpha_k = (21-2k)/20 (0.95 ... 0.05); the firm brings them in from the most specific.
//   M_k = P + alpha_k*u*K ; H_k = P*(1+b) + delta*(k-1) ; S_k = M_k - H_k (saving from making deal k as the k-th inside)
//   S_k is non-increasing in k -> n* = #{k : S_k > 0} = argmin_n T(n),  T(n) = sum_{k<=n} H_k + sum_{k>n} M_k
var P = 100, K = 80, N = 10;
function alphaK(k){ return (21 - 2*k)/20; }
function buy(a,u){ return P + a*u*K; }
function make(b,d,s){ return P*(1+b) + d*(s-1); }
function aStar(b,d,s,u){ var uk = u*K; if(uk < 1e-9) return null; return (P*b + d*(s-1))/uk; }
function S(k,u,b,d){ return Math.round((buy(alphaK(k),u) - make(b,d,k))*1e6)/1e6; }
function nStar(u,b,d){ var n = 0; for(var k=1;k<=N;k++){ if(S(k,u,b,d) > 1e-9) n = k; else break; } return n; }
function T(n,u,b,d){ var t=0; for(var k=1;k<=N;k++) t += (k<=n) ? make(b,d,k) : buy(alphaK(k),u); return t; }

// brute force check: for random-ish grid of parameters, n* == argmin T(n) (smallest argmin), and  alpha*(s) agrees with sign of S at alpha_s
var bad = 0, cnt = 0;
for(var ui=0; ui<=20; ui++) for(var bi=1; bi<=8; bi++) for(var d=0; d<=8; d++){
  var u = ui/20, b = bi*5/100;
  var n = nStar(u,b,d), best = 0, bt = T(0,u,b,d);
  for(var m=1;m<=N;m++){ var tm = T(m,u,b,d); if(tm < bt - 1e-9){ bt = tm; best = m; } }
  cnt++;
  if(n !== best){ bad++; if(bad<5) console.log('MISMATCH n*', u,b,d,n,best); }
  // S_k monotone
  for(var k=2;k<=N;k++) if(S(k,u,b,d) > S(k-1,u,b,d) + 1e-9){ bad++; console.log('non-monotone', u,b,d,k); }
  // alpha* sign test for each s
  for(var s=1;s<=N;s++){
    var as = aStar(b,d,s,u), a = alphaK(s);
    var diff = buy(a,u) - make(b,d,s);
    if(as !== null){ var predicted = a > as + 1e-9; var actual = diff > 1e-9; if(predicted !== actual && Math.abs(a-as)>1e-9){ bad++; console.log('alpha* mismatch', u,b,d,s,a,as,diff); } }
  }
}
console.log('grid cases', cnt, 'bad', bad);

// the numbers the lesson quotes
function show(name,a,u,bp,d,s){
  var b = bp/100, bu = buy(a,u), mk = make(b,d,s), as = aStar(b,d,s,u), n = nStar(u,b,d);
  console.log(name, 'alpha',a,'u',u,'beta',bp,'delta',d,'s',s,'| buy',bu.toFixed(1),'make',mk.toFixed(1),'diff(buy-make)',(bu-mk).toFixed(1),'alpha*',as===null?'-':as.toFixed(3),'n*',n,
    'T(0)',T(0,u,b,d).toFixed(1),'T(n*)',T(n,u,b,d).toFixed(1),'saved',(T(0,u,b,d)-T(n,u,b,d)).toFixed(1));
}
show('default/定制模具', 0.8, 0.5, 15, 3, 1);
show('通用零件',       0.1, 0.5, 15, 3, 1);
show('不确定性很高',   0.3, 1.0, 15, 3, 1);
show('公司已很大 s=8', 0.8, 0.5, 15, 3, 8);
console.log('M_k,H_k,S_k at default:');
for(var k=1;k<=N;k++) console.log(k, alphaK(k).toFixed(2), buy(alphaK(k),0.5).toFixed(1), make(0.15,3,k).toFixed(1), S(k,0.5,0.15,3).toFixed(1), '| u=1:', buy(alphaK(k),1).toFixed(1), S(k,1,0.15,3).toFixed(1));
// boundary vs. u, beta, delta (for the prose)
[0.0,0.1,0.15,0.2,0.3,0.5,0.75,1.0].forEach(function(u){ console.log('u',u,'n*(b=15,d=3)=',nStar(u,0.15,3),' n*(b=30,d=3)=',nStar(u,0.30,3),' n*(b=15,d=0)=',nStar(u,0.15,0),' n*(b=15,d=8)=',nStar(u,0.15,8)); });
