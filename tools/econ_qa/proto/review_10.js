// review_10.js -- reviewer's re-derivation of lesson 10 (Akerlof lemons toy). Run: node tools/econ_qa/proto/review_10.js
// Model: q ~ U[0,1], seller value q, buyer value theta*q, buyer sees only the average quality of cars on the market.
// Cars with q <= p are offered; average = p/2; next price p' = min(1, theta*p/2).  Realised share of potential gains = rho + (1-rho)*p^2.
const step = (th, p) => Math.min(1, th * p / 2);
function path(th, n) { let p = 1; const o = [1]; for (let i = 0; i < n; i++) { p = step(th, p); o.push(p); } return o; }
console.log('theta=1.5 p0..3:', path(1.5, 3).map(x => x.toFixed(4)).join(' '), ' (text: 7.5 / 5.6 万元 -> 0.75, 0.5625)');
console.log('theta=1.5 p12 =', path(1.5, 12)[12].toFixed(4), ' (text: ~3%)  = 0.75^12 =', (0.75 ** 12).toFixed(4));
console.log('theta=1.5 gain share at step 12 with rho=0:', (path(1.5, 12)[12] ** 2).toFixed(5), ' with rho=0.6:', (0.6 + 0.4 * path(1.5, 12)[12] ** 2).toFixed(4), ' (text: ~60%)');
console.log('theta=1.9 p40 =', path(1.9, 40)[40].toFixed(3), ' theta=2.2 p40 =', path(2.2, 40)[40], ' theta=2 p40 =', path(2, 40)[40]);
// brute-force check of the "average quality of cars with q<=p" step with a fine grid and of the potential-gain formula
let N = 200000, pot = 0, real = 0, p = 0.5625;
for (let i = 0; i < N; i++) { const q = (i + 0.5) / N; pot += (1.5 - 1) * q / N; if (q <= p) real += (1.5 - 1) * q / N; }
console.log('potential gain', pot.toFixed(4), '(=(theta-1)/2 =', (0.25).toFixed(4), ') realised at p=0.5625:', real.toFixed(4), 'share', (real / pot).toFixed(4), '= p^2 =', (p * p).toFixed(4));
let avg = 0, cnt = 0; for (let i = 0; i < N; i++) { const q = (i + 0.5) / N; if (q <= 0.75) { avg += q; cnt++; } } console.log('avg quality of cars with q<=0.75:', (avg / cnt).toFixed(4), '(=0.375)');
