// checks/09.js — every number lesson 09 quotes. Independent re-implementation + the page's own widget readouts.
'use strict';
const path = require('path');
const { loadPage } = require('../../chain/dom_probe.js');
const REF = [0.30, 0.30, 0.20, 0.15, 0.05], R = [0, 1, 1.5, 2, 3];
const sig = x => 1 / (1 + Math.exp(-x));
function pairs(data) { const P = []; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) { if (data === 'noE' && j === 4) continue; P.push([i, j, data === 'hard' ? 0 : sig(R[i] - R[j])]); } return P; }
function train(beta, steps, data, loss) {
  const u = [0, 0, 0, 0, 0], P = pairs(data), n = P.length, lr = loss === 'dpo' ? 1 / (beta * beta) : 0.25;
  for (let t = 0; t < steps; t++) { const g = [0, 0, 0, 0, 0];
    for (const [i, j, p] of P) { const d = u[i] - u[j]; const gi = loss === 'dpo' ? -beta * (p - sig(beta * d)) : 2 * (d - (2 * p - 1) / (2 * beta)); g[i] += gi / n; g[j] -= gi / n; }
    for (let k = 0; k < 5; k++) u[k] -= lr * g[k]; }
  return u;
}
function pol(u) { const z = REF.map((r, k) => Math.log(r) + u[k]), m = Math.max(...z), e = z.map(v => Math.exp(v - m)), s = e.reduce((a, b) => a + b); return e.map(v => v / s); }
const star = b => pol(R.map(r => r / b));
const kl = (p, q) => p.reduce((s, x, k) => s + (x > 0 ? x * Math.log(x / q[k]) : 0), 0);
const f3 = x => x.toFixed(3);

console.log('§3 gradient weights: sigma(-3) =', f3(sig(-3)), ' sigma(3) =', f3(sig(3)));
console.log('§4 table (closed form) and trained DPO, soft labels, 1000 steps:');
for (const b of [0.1, 0.25, 0.5, 1, 2]) {
  const s = star(b), u = train(b, 1000, 'soft', 'dpo'), p = pol(u);
  console.log(`  beta ${b}: pi*(E) ${f3(s[4])}  KL(pi*||ref) ${f3(kl(s, REF))}  gap D-A ${(2 / b).toFixed(1)} | trained pi(E) ${f3(p[4])} KL ${f3(kl(p, REF))} implied gap D-A ${(b * (u[3] - u[0])).toFixed(3)}  max|pi-pi*| ${Math.max(...p.map((x, k) => Math.abs(x - s[k]))).toExponential(1)}`);
}
console.log('  log(1/0.05) =', f3(Math.log(1 / 0.05)));
let u = train(0.5, 1000, 'noE', 'dpo'), p = pol(u);
console.log('§5 noE, beta 0.5: pi =', p.map(f3).join(' '), ' KL', f3(kl(p, REF)), ' pi*(E)', f3(star(0.5)[4]), ' ref(E) 0.05 -> 1 in', 1 / 0.05);
for (const st of [500, 1000, 2000]) { u = train(0.5, st, 'hard', 'dpo'); p = pol(u); console.log(`§5 hard DPO beta 0.5, ${st} steps: implied gap E-A ${(0.5 * (u[4] - u[0])).toFixed(2)}  pi(E) ${p[4].toFixed(5)}`); }
for (const b of [0.1, 2]) { u = train(b, 1000, 'hard', 'dpo'); console.log(`   hard DPO beta ${b} 1000 steps pi(E) ${pol(u)[4].toFixed(5)}`); }
u = train(0.5, 1000, 'hard', 'ipo'); p = pol(u); console.log('§6 hard IPO beta 0.5: KL', f3(kl(p, REF)), ' pi(E)', f3(p[4]), ' IPO min 1/(2*0.5) =', 1 / (2 * 0.5));
u = train(0.5, 1000, 'soft', 'ipo'); p = pol(u); console.log('§6 soft IPO beta 0.5: pi(E)', f3(p[4]), ' KL', f3(kl(p, REF)), '(DPO target 0.578)');

// the page's widget prints the same numbers
const page = loadPage(path.join(__dirname, '../../../all_lessons/rl_for_llms/09_preferences_without_rl.html'), { console: { log() {}, warn() {}, error() {} } });
const rd = () => ['w09-pe', 'w09-ps', 'w09-kl', 'w09-gap', 'w09-mx'].map(id => page.text(id)).join(' / ');
const set = (b, t, d, l) => { page.el('w09-data').value = d; page.el('w09-loss').value = l; page.set('w09-t', t); page.set('w09-b', b); return rd(); };
console.log('widget default (beta 0.5, 1000, soft, dpo):', set(2, 1000, 'soft', 'dpo'));
console.log('widget beta 0.1 / 2:', set(0, 1000, 'soft', 'dpo'), '|', set(4, 1000, 'soft', 'dpo'));
console.log('widget noE:', set(2, 1000, 'noE', 'dpo'));
console.log('widget hard dpo 500/1000/2000:', set(2, 500, 'hard', 'dpo'), '|', set(2, 1000, 'hard', 'dpo'), '|', set(2, 2000, 'hard', 'dpo'));
console.log('widget hard ipo:', set(2, 1000, 'hard', 'ipo'), '  soft ipo:', set(2, 1000, 'soft', 'ipo'));
if (page.problems.length) { console.log('PAGE PROBLEMS', page.problems); process.exit(1); }
