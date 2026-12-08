// Reviewer G5, lesson 14: independent recomputation of W14 and every number in 14_finale.html.
// Phi by Simpson integration of the normal pdf (independent of the page's erf approximation).
function pdf(z){ return Math.exp(-0.5*z*z)/Math.sqrt(2*Math.PI); }
function Phi(z){ if(z < -12) return 0; if(z > 12) return 1;
  const a = -12, N = 20000, h = (z - a)/N; let s = pdf(a) + pdf(z);
  for(let k = 1; k < N; k++) s += (k % 2 ? 4 : 2)*pdf(a + k*h);
  return s*h/3; }
const pc = x => (100*x).toFixed(1) + '%';
function w14(t, blind, indep, purpose, n){
  const L = blind ? 0 : 1.2, S = indep ? 0 : 0.8, C = purpose ? 0 : 0.7, b = L + S + C, sd = 1/Math.sqrt(n);
  const pR = Phi((t + b)/sd), pW = Phi((t - b)/sd);
  return {claim: (t + b).toFixed(2), share: pc(t/(t + b)), L: pc(L/(t+b)), S: pc(S/(t+b)), C: pc(C/(t+b)),
          sd: sd.toFixed(2), pR: pc(pR), pW: pc(pW), dir: pc(0.5*(pR + pW))};
}
const cases = {
  daily: [0.5,0,0,0,1], blind: [0.5,1,0,0,1], all3: [0.5,1,1,1,1], all3_n9: [0.5,1,1,1,9],
  daily_n9: [0.5,0,0,0,9], blindIndep_n1: [0.5,1,1,0,1], blindIndep_n9: [0.5,1,1,0,9],
  all3_n10: [0.5,1,1,1,10], all3_n11: [0.5,1,1,1,11], t0_daily: [0,0,0,0,1], tmax_all3: [1.5,1,1,1,15],
};
for(const [k, a] of Object.entries(cases)) console.log(k.padEnd(14), JSON.stringify(w14(...a)));
console.log('spec (old) Phi(t/sd) daily:', pc(Phi(0.5)));
console.log('n for 95% at t=0.5:', Math.pow(1.6448536/0.5, 2).toFixed(2));
console.log('1 - 69.1% =', pc(1 - Phi(0.5)));
