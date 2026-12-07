// review_ma_checks.js — reviewer "ma" re-derivations for lessons 01, 02, 04. Run: node tools/med_qa/proto/review_ma_checks.js
function erf(x){const t=1/(1+0.3275911*Math.abs(x));const y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x);return x>=0?y:-y}
const Phi=z=>0.5*(1+erf(z/Math.SQRT2));
// 02: overlap of two unit normals 0.28 SD apart (Cochrane pain SMD −0.28)
console.log('02 OVL(d=0.28) =', (2*Phi(-0.14)).toFixed(3));
// 04: ASCOT crude RR vs reported 36%; NNT
console.log('04 ASCOT crude RRR', (1-1.65/2.67).toFixed(3), 'NNT', (1/0.0102).toFixed(1));
// 04: WOSCOPS crude
const a=248/3293,b=174/(6595-3293); console.log('04 WOSCOPS', (100*a).toFixed(2), (100*b).toFixed(2), 'ARR', (100*(a-b)).toFixed(2), 'NNT', (1/(a-b)).toFixed(1));
// 04: mammography back-calc: 25% ↔ 1 in 1000 → baseline 4/1000
console.log('04 mammo baseline per 1000 =', 1/0.25);
// 04: example trial 20% vs 14%, 17 people
console.log('04 17 people:', (17*0.8).toFixed(1), (17*0.14).toFixed(2), (17*0.06).toFixed(2));
// 04 table and crossover
for (const p of [0.2,0.05,0.01,0.001]) console.log('  p0', p, 'perK', +(1000*p*0.3).toFixed(2), 'NNT', Math.ceil(1/(p*0.3)-1e-9));
console.log('04 crossover p0 =', (0.01/0.3*100).toFixed(2)+'%', '; 5%:', 1000*0.05*0.3, ': 10 ; 3%:', +(1000*0.03*0.3).toFixed(1), ': 10');
// 04 self-checks
console.log('04 SC1 NNT', 1/(0.02*0.5), 1/(0.2*0.5), '; SC3 NNH', Math.round(1/(2/10000)));
