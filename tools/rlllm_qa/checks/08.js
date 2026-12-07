#!/usr/bin/env node
// Lesson 08 · Rewards that cannot be checked — recompute the prose's numbers and read the widget at the quoted settings.
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
const f = (x, d = 3) => Number(x).toFixed(d);
const sig = z => 1 / (1 + Math.exp(-z));
const C2 = k => k * (k - 1) / 2;

console.log('§1 Bradley–Terry');
console.log('  sigma(1) =', f(sig(1)), ' sigma(3) =', f(sig(3)));
console.log('  gradient weight sigma(-Delta): Delta=3 ->', f(sig(-3)), ' Delta=-1 ->', f(sig(1)));
console.log('§2 InstructGPT');
console.log('  C(K,2): K=4 ->', C2(4), ' K=9 ->', C2(9));
console.log('  33k prompts -> comparisons between', 33000 * C2(4), 'and', 33000 * C2(9));
console.log('  alignment compute (4.9 + 60) / 3640 =', f((4.9 + 60) / 3640 * 100, 2) + '%');
console.log('§4 six-step chain at 0.75 per step: P(all right) =', f(Math.pow(0.75, 6)), ' wrong =', f(1 - Math.pow(0.75, 6)));

console.log('widget (dom_probe)');
const page = loadPage(path.join(ROOT, 'all_lessons/rl_for_llms/08_rewards_that_cannot.html'));
if (page.problems.length) console.log('  PROBLEMS', page.problems);
const ids = ['w08-b-v', 'w08-kl', 'w08-px', 'w08-gd', 'w08-len', 'w08-best'];
function at(v, rm) { page.set('w08-rm', rm); page.set('w08-b', v); console.log('  slider', v, rm + ':', ids.map(id => page.text(id)).join(' | ')); }
[0, 20, 40, 52, 61, 70, 80, 100].forEach(v => at(v, 'lin'));
[0, 61, 80, 100].forEach(v => at(v, 'quad'));
// learned weights: re-derive from the page's closure is not exposed; refit here with the same recipe
(function () {
  const NQ = 21, NL = 21, MQ = 0.35, SQ = 0.04, ML = 0.2, SL = 0.12, RHO = 0.4, cells = []; let Z = 0;
  const gold = (q, l) => q + 1.2 * l - 2 * l * l;
  for (let i = 0; i < NQ; i++) for (let j = 0; j < NL; j++) { const q = i / 20, l = j / 20, zq = (q - MQ) / SQ, zl = (l - ML) / SL; const e = Math.exp(-0.5 * (zq * zq - 2 * RHO * zq * zl + zl * zl) / (1 - RHO * RHO)); cells.push({ q, l, ref: e, g: gold(q, l) }); Z += e; }
  cells.forEach(c => c.ref /= Z);
  const act = cells.filter(c => c.ref > 1e-7); let w = [0, 0];
  for (let it = 0; it < 10; it++) { const G = [0, 0], H = [[0, 0], [0, 0]];
    for (let a = 0; a < act.length; a++) for (let b = a + 1; b < act.length; b++) { const pp = 2 * act[a].ref * act[b].ref, d = [act[a].q - act[b].q, act[a].l - act[b].l], s = sig(w[0] * d[0] + w[1] * d[1]), y = sig(act[a].g - act[b].g);
      for (let k = 0; k < 2; k++) { G[k] += pp * (s - y) * d[k]; for (let m = 0; m < 2; m++) H[k][m] += pp * s * (1 - s) * d[k] * d[m]; } }
    const det = H[0][0] * H[1][1] - H[0][1] * H[1][0]; w = [w[0] - (H[1][1] * G[0] - H[0][1] * G[1]) / det, w[1] - (-H[1][0] * G[0] + H[0][0] * G[1]) / det]; }
  let ml = 0; cells.forEach(c => ml += c.ref * c.l);
  console.log('  linear RM weights: substance', f(w[0]), 'length', f(w[1]), '| reference mean length', f(ml));
})();
