// proto for lesson 11 widget 「从一家到二十家」: linear demand P = 100 - Q, constant marginal cost c = 20, fixed cost F per firm.
// Re-derives the spec's closed forms by BRUTE FORCE (best-response iteration, grid search) and prints the numbers quoted in the prose.
var a = 100, c = 20, QC = a - c;           // competitive output 80

function cournotBR(n){                     // iterate best responses q_i = (a-c-Q_-i)/2, start asymmetric
  var q = []; for(var i = 0; i < n; i++) q.push(i === 0 ? 70 : 1);
  for(var it = 0; it < 4000; it++){
    for(var i2 = 0; i2 < n; i2++){
      var others = 0; for(var j = 0; j < n; j++) if(j !== i2) others += q[j];
      q[i2] = Math.max(0, (a - c - others)/2);
    }
  }
  return q;
}
function model(n){
  var Q = n*(a - c)/(n + 1), P = a - Q;                 // spec: Q = n(a-c)/(n+1), P=(a+nc)/(n+1)
  var dwl = 0.5*(P - c)*(QC - Q);
  var cs = 0.5*(a - P)*Q;
  var psTotal = (P - c)*Q;                              // sellers' total before fixed cost
  return {n:n, Q:Q, P:P, dwl:dwl, cs:cs, ps:psTotal, markup:(P - c)/P, hhi:10000/n, qEach:Q/n};
}
// --- 1. brute-force check of Cournot closed form and the DWL triangle
var maxErr = 0;
for(var n = 1; n <= 20; n++){
  var m = model(n), q = cournotBR(n), Qbf = q.reduce(function(s,x){return s+x;}, 0), Pbf = a - Qbf;
  maxErr = Math.max(maxErr, Math.abs(Qbf - m.Q), Math.abs(Pbf - m.P));
  // DWL by numerical integration of (demand - c) from Q to QC
  var s = 0, N = 200000; for(var k = 0; k < N; k++){ var x = m.Q + (QC - m.Q)*(k + 0.5)/N; s += ((a - x) - c)*(QC - m.Q)/N; }
  if(Math.abs(s - m.dwl) > 1e-3) console.log('DWL mismatch', n, s, m.dwl);
  // CS by integration
  var s2 = 0; for(var k2 = 0; k2 < N; k2++){ var x2 = m.Q*(k2 + 0.5)/N; s2 += ((a - x2) - m.P)*m.Q/N; }
  if(Math.abs(s2 - m.cs) > 1e-2) console.log('CS mismatch', n, s2, m.cs);
  // surplus accounting: CS + PS + DWL = 0.5*(a-c)^2
  if(Math.abs(m.cs + m.ps + m.dwl - 0.5*QC*QC) > 1e-9) console.log('accounting mismatch', n);
  // closed forms
  if(Math.abs(m.dwl - 3200/((n+1)*(n+1))) > 1e-9) console.log('dwl closed form mismatch');
  if(Math.abs(m.cs/3200 - Math.pow(n/(n+1), 2)) > 1e-9) console.log('cs share closed form mismatch');
}
console.log('max |Cournot BR - closed form| over n=1..20:', maxErr.toExponential(2));

// --- 2. monopoly = argmax of (100-Q-20)Q on a fine grid; MR = 100-2Q
var best = {Q:0, pi:-1e9}; for(var Q = 0; Q <= 100; Q += 0.001){ var pi = (a - Q - c)*Q; if(pi > best.pi) best = {Q:Q, pi:pi}; }
console.log('monopoly grid argmax Q=', best.Q.toFixed(3), 'profit=', best.pi.toFixed(3), '(closed form 40 / 1600)');
console.log('worked example: R(39)=', (100-39)*39, 'R(40)=', 60*40, 'R(41)=', 59*41, ' MR(40th)=', 60*40-61*39, ' MR(41st)=', 59*41-60*40);

// --- 3. table for prose
console.log('\n n |   Q    P   (P-c)/P  P/c    DWL   CS%   PS%  DWL%  HHI  perfirm(before F)');
[1,2,3,4,5,6,10,20].forEach(function(n){ var m = model(n);
  console.log(String(n).padStart(2), '|', m.Q.toFixed(1).padStart(5), m.P.toFixed(1).padStart(5), (100*m.markup).toFixed(1).padStart(6)+'%', (m.P/c).toFixed(2).padStart(5), m.dwl.toFixed(1).padStart(7),
    (100*m.cs/3200).toFixed(1).padStart(5), (100*m.ps/3200).toFixed(1).padStart(5), (100*m.dwl/3200).toFixed(1).padStart(5), Math.round(m.hhi).toString().padStart(6), (m.ps/n).toFixed(1));
});
console.log('DWL 1->2 drop %:', (100*(1 - model(2).dwl/model(1).dwl)).toFixed(1), ' 10->20 drop (units):', (model(10).dwl - model(20).dwl).toFixed(2), ' 1->2 drop (units):', (model(1).dwl - model(2).dwl).toFixed(1));

// --- 4. fixed cost: n* = largest n with (P-c)*q - F >= 0 ; (80/(n+1))^2 >= F
function nStar(F){ var s = 0; for(var n = 1; n <= 20; n++){ var m = model(n); if(m.ps/n - F >= -1e-9) s = n; else break; } return s; }
console.log('\nF -> n* (cap 20):'); [0,50,100,200,400,600,700,720,800].forEach(function(F){
  var closed = F === 0 ? '∞' : Math.max(0, Math.floor(80/Math.sqrt(F) - 1 + 1e-9));
  console.log('F=' + F, 'n*=' + nStar(F), 'closed=' + closed);
});
// welfare W(n) = 3200 - DWL - n*F
console.log('\nwelfare W(n)=3200-DWL-nF at F=800:'); [1,2,3].forEach(function(n){ console.log(' n=' + n, (3200 - model(n).dwl - n*800).toFixed(1)); });
console.log('welfare at F=400:'); [1,2,3,4].forEach(function(n){ console.log(' n=' + n, (3200 - model(n).dwl - n*400).toFixed(1)); });
console.log('profit per firm after F=800: n=1', (model(1).ps - 800).toFixed(1), ' n=2', (model(2).ps/2 - 800).toFixed(1));

// --- 5. regulation of the monopoly with F: break-even (average-cost) price p_be = 60 - sqrt(1600 - F)
console.log('\nregulated monopoly (price cap): marginal-cost price needs subsidy F; break-even price p_be, Q_be, DWL_be');
[0,200,400,800].forEach(function(F){
  var pbe = 60 - Math.sqrt(1600 - F), qbe = a - pbe, dwlbe = 0.5*(pbe - c)*(QC - qbe);
  // brute force: lowest price p>=c with (p-c)(a-p) - F >= 0
  var bf = null; for(var p = c; p <= 60; p += 0.0001){ if((p - c)*(a - p) - F >= 0){ bf = p; break; } }
  console.log(' F=' + F, 'p_be=' + pbe.toFixed(3), '(brute ' + bf.toFixed(3) + ')', 'Q_be=' + qbe.toFixed(2), 'DWL_be=' + dwlbe.toFixed(2));
});

// --- 6. collusion vs deviation in duopoly: joint monopoly 20 each (P=60, profit 800 each); best response to q_j=20 is (80-20)/2=30
var qj = 20, qdev = (a - c - qj)/2, Pdev = a - qj - qdev;
console.log('\ncollusion: each q=20 -> P=60, profit', (60 - c)*20, '; deviate to q=', qdev, 'P=', Pdev, 'profit', (Pdev - c)*qdev, '; Cournot each', model(2).ps/2 .toFixed ? (model(2).ps/2).toFixed(1) : '');

// --- 7. perfect price discrimination (n = 1): Q = 80, CS = 0, DWL = 0, seller takes 3200; average price = 60
var pdAvg = 0, N2 = 100000; for(var k3 = 0; k3 < N2; k3++){ pdAvg += (a - QC*(k3 + 0.5)/N2)/N2; }
console.log('PD: Q=80, seller surplus=', 0.5*QC*QC, ' avg price paid (per unit)=', (pdAvg*N2/N2).toFixed(2));
// --- 8. HHI worked example from guideline: 20% + 5% merge -> +2ab = 200 ; five equal = 5*20^2
console.log('HHI: 5 equal =', 5*20*20, '; 6 equal ≈', (6*Math.pow(100/6, 2)).toFixed(1), '; merge 20%+5% delta =', 2*20*5);
