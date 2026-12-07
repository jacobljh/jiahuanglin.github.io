// w14.js — prototype for 14_religious_markets widget 「独家经营还是多家竞争」 (supply-side toy, 示意).
// Tastes x ~ U[0,1]; n firms evenly spaced at (j+0.5)/n_eff; regulation ρ caps entrants: n_eff = round(1 + (n−1)(1−ρ)).
// fit(x) = max(0, 1 − dist(x, nearest)/δ), δ = 0.35. Effort: lone subsidised firm e0 = 0.4; else e = e0 + γ(1−e0)(1 − 1/n_eff)
// (γ = how strongly competition raises effort; spec has γ = 1; γ added as a slider to show which assumption carries the result).
// Participation = D · e · mean(fit). mean(fit) is computed in closed form: each firm covers a cell of half-width h = 1/(2 n_eff);
// mean over the cell of max(0, 1 − u/δ) for u ~ U[0,h]: if h ≤ δ: 1 − h/(2δ); else δ/(2h).
'use strict';
const DELTA = 0.35, E0 = 0.4;
function fitMean(nEff) { const h = 1 / (2 * nEff); return h <= DELTA ? 1 - h / (2 * DELTA) : DELTA / (2 * h); }
function m(n, rho, D, g = 1) { const nEff = Math.max(1, Math.round(1 + (n - 1) * (1 - rho))); const e = nEff === 1 ? E0 : E0 + g * (1 - E0) * (1 - 1 / nEff); const fit = fitMean(nEff); return { nEff, e, fit, part: D * e * fit }; }
// cross-check closed form against the spec's grid average
function fitGrid(nEff, M = 20000) { let s = 0; for (let i = 0; i < M; i++) { const x = (i + 0.5) / M; let d = 1; for (let j = 0; j < nEff; j++) d = Math.min(d, Math.abs(x - (j + 0.5) / nEff)); s += Math.max(0, 1 - d / DELTA); } return s / M; }
for (let k = 1; k <= 10; k++) if (Math.abs(fitMean(k) - fitGrid(k)) > 1e-4) console.log('MISMATCH', k);
const pc = x => (x * 100).toFixed(1) + '%';
for (const [n, rho, D, g] of [[1, 0, 0.8, 1], [2, 0, 0.8, 1], [5, 0, 0.8, 1], [8, 0, 0.8, 1], [8, 1, 0.8, 1], [10, 0, 0.8, 1], [8, 0.5, 0.8, 1], [5, 0, 0.4, 1], [1, 0, 0.4, 1], [5, 0, 0.8, 0], [8, 0, 0.8, 0], [2, 0, 0.8, 0], [3, 0, 0.8, 1], [5, 0.5, 0.8, 1]]) {
  const x = m(n, rho, D, g); console.log(`n=${n} ρ=${rho} D=${D} γ=${g}: n_eff ${x.nEff} e ${x.e.toFixed(2)} fit ${x.fit.toFixed(3)} part ${pc(x.part)}`); }
// Sweden membership (FACTS, real): 95.2 (1972), 89.0 (1990), 82.9 (2000), 70.0 (2010), 55.2 (2020), 52.1 (2023), 50.7 (end 2025)
console.log('Sweden 1972->2025 drop', (95.2 - 50.7).toFixed(1), 'pp');
// Pew GRI: 40 -> 58 high/very-high of 198
console.log('GRI high share 2007', pc(40 / 198), '2023', pc(58 / 198), 'increase', 58 - 40);
// self-check: ratio n=5 to n=1; share of jump from effort vs fit
const a = m(1, 0, 0.8), b = m(5, 0, 0.8), bg = m(5, 0, 0.8, 0);
console.log('n=1->5', pc(a.part), '->', pc(b.part), 'ratio', (b.part / a.part).toFixed(1), '| with γ=0:', pc(bg.part));
console.log('D halves at n=5:', pc(m(5, 0, 0.4).part), '; at n=1', pc(m(1, 0, 0.4).part));
// share of the n=1 -> n=5 gain that disappears when competition does not raise effort (γ = 0)
console.log('share of gain from effort assumption:', ((b.part - bg.part) / (b.part - a.part) * 100).toFixed(1) + '%');
// participation vs n table for the canvas, D=0.8, ρ=0, γ=1 and γ=0
console.log([1,2,3,4,5,6,7,8,9,10].map(n => n + ':' + pc(m(n, 0, 0.8).part) + '/' + pc(m(n, 0, 0.8, 0).part)).join(' '));
