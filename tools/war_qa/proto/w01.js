// w01.js — prototype + self-check numbers for 01_bargaining_range. Same formulas as the lesson script.
'use strict';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function range(p, cA, cB, rho) {
  const L = clamp(Math.pow(Math.max(0, p - cA), 1 / rho), 0, 1), H = clamp(1 - Math.pow(Math.max(0, 1 - p - cB), 1 / rho), 0, 1);
  return { L, H, w: H - L };
}
const f = x => x.toFixed(3);
for (const [lab, a] of [['势均力敌', [0.5, 0.1, 0.1, 1]], ['一强一弱', [0.85, 0.1, 0.1, 1]], ['打仗更惨', [0.5, 0.3, 0.3, 1]], ['都怕冒险', [0.5, 0.1, 0.1, 0.5]], ['爱赌 ρ=1.5 c=.05', [0.5, 0.05, 0.05, 1.5]], ['爱赌 ρ=1.5 c=.1', [0.5, 0.1, 0.1, 1.5]], ['爱赌 ρ=1.2 c=.1', [0.5, 0.1, 0.1, 1.2]], ['c=.01', [0.5, 0.01, 0.01, 1]], ['一强一弱 ρ=.5', [0.85, 0.1, 0.1, 0.5]], ['p=.95 c=.1/.1', [0.95, 0.1, 0.1, 1]]]) {
  const r = range(...a); console.log(lab, `[${f(r.L)}, ${f(r.H)}] w=${f(r.w)}`);
}
// Fearon's $100 example: each side pays 20 of 100 → c = 0.2 each; p = .5 → [0.3, 0.7] i.e. $30–$70 (strictly $31–$69 in whole dollars)
console.log('Fearon $100:', range(0.5, 0.2, 0.2, 1));
// self-check Q1: p=.7, cA=.05, cB=.15, q=.6
const q1 = range(0.7, 0.05, 0.15, 1); console.log('Q1', q1, 'A short by', (q1.L - 0.6).toFixed(3));
// self-check Q2: double costs from (.1,.15) to (.2,.3), p=.5: width and midpoint
const a = range(0.5, 0.1, 0.15, 1), b = range(0.5, 0.2, 0.3, 1);
console.log('Q2 before', a, 'mid', ((a.L + a.H) / 2).toFixed(3), 'after', b, 'mid', ((b.L + b.H) / 2).toFixed(3));
// smallest rho>1 that closes the range at p=.5, symmetric costs c: L > H ⇔ 2(0.5−c)^(1/rho) > 1 ⇔ rho > ln(0.5−c)/ln(0.5)
console.log('rho* (c=.05):', (Math.log(0.45) / Math.log(0.5)).toFixed(3), ' rho* (c=.1):', (Math.log(0.4) / Math.log(0.5)).toFixed(3));
for (const rho of [1.3, 1.33, 1.35]) console.log('  c=.1 rho', rho, range(0.5, 0.1, 0.1, rho).w.toFixed(4));
