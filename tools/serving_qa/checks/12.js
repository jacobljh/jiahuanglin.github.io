#!/usr/bin/env node
// Check script for llm_serving/12_speculative_decoding.html: re-derives every number in the page
// from the widget's own model (the /*SIM*/ block).
'use strict';
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '../../../all_lessons/llm_serving/12_speculative_decoding.html'), 'utf8');
const src = html.slice(html.indexOf('/*SIM*/'), html.indexOf('/*ENDSIM*/'));
const M = new Function(src + '; return { P12, Q12, accept12, draft12, etok12, etokOld12, cost12, speedup12, simulate12, BATCH12 };')();
const f = (x, d) => x.toFixed(d === undefined ? 3 : d);
let bad = 0;
function expect(name, got, want, tol) { const ok = Math.abs(got - want) <= (tol || 0.005); if (!ok) bad++; console.log((ok ? '  ok  ' : '  BAD ') + name + ': ' + f(got) + (ok ? '' : ' (want ' + want + ')')); }

console.log('§1 ridge: 989 / 3.35 = ' + f(989 / 3.35, 1) + ' tokens per step');

console.log('§2 exactness: for every alpha, min(p,q) + max(0,p-q) = p');
for (const a of [0.2, 0.5, 0.7, 0.95]) {
  const q = M.draft12(a); let err = 0;
  for (let i = 0; i < 8; i++) err += Math.abs(Math.min(M.P12[i], q[i]) + Math.max(0, M.P12[i] - q[i]) - M.P12[i]);
  expect('  alpha ' + a + ' accept(p, draft) = alpha', M.accept12(M.P12, q), a, 1e-9);
  expect('  alpha ' + a + ' identity error', err, 0, 1e-12);
}
console.log('  base draft acceptance a0 = ' + f(M.accept12(M.P12, M.Q12), 2));

console.log('§3 corrected vs overcounting formula');
const rows = [[0.7, 5, 0.2], [0.6, 4, 0], [0.4, 4, 0.2], [0.2, 4, 0.5]];
for (const [a, K, c] of rows) {
  const e = M.etok12(a, K), eo = M.etokOld12(a, K), cost = 1 + K * c;
  console.log('  a=' + a + ' K=' + K + ' c=' + c + ': E=' + f(e) + ' speedup ' + f(e / cost, 2) + 'x | old E=' + f(eo) + ' ' + f(eo / cost, 2) + 'x | overcount ' + f(eo - e) + ' = 1-a^K ' + f(1 - Math.pow(a, K)));
}
expect('E(0.7,5)', M.etok12(0.7, 5), 2.941);
expect('old E(0.7,5)', M.etokOld12(0.7, 5), 3.773);
expect('speedup(0.7,5,0.2,B=1)', M.speedup12(0.7, 5, 0.2, 1), 1.471);
expect('old speedup (1.89x in the source)', M.etokOld12(0.7, 5) / 2, 1.887);
expect('speedup(0.4,4,0.2) < 1', M.speedup12(0.4, 4, 0.2, 1), 0.916);
expect('speedup(0.2,4,0.5)', M.speedup12(0.2, 4, 0.5, 1), 0.417);
expect('old speedup(0.2,4,0.5) (0.75x)', M.etokOld12(0.2, 4) / 3, 0.749);
expect('old speedup(0.4,4,0.2) (1.46x)', M.etokOld12(0.4, 4) / 1.8, 1.458);
expect('limit 1/(1-a) at 0.6', M.etok12(0.6, 200), 2.5);
// Leviathan eq. 1 by direct sum
let sum = 1; for (let i = 1; i <= 5; i++) sum += Math.pow(0.7, i);
expect('1 + sum a^i (i=1..5)', sum, 2.941);

console.log('§3 cost model for every row: round = 1 verify (one weight read, B(K+1) < 295) + K drafts at c each; speedup = E / (1 + K c)');
expect('alpha 0.6, K 4, c 0.2 (lever: alpha alone)', M.speedup12(0.6, 4, 0.2, 1), 1.281);
expect('alpha 0.6, K 4, c 0 (table row 2)', M.speedup12(0.6, 4, 0, 1), 2.306);
expect('alpha 0.4, K 1, c 0.2 (best K for this drafter)', M.speedup12(0.4, 1, 0.2, 1), 1.167);
console.log('§3 optimal K at c = 0.2, batch 1');
for (const a of [0.6, 0.7, 0.8, 0.9]) {
  let best = 1, bs = 0; for (let k = 1; k <= 10; k++) { const s = M.speedup12(a, k, 0.2, 1); if (s > bs) { bs = s; best = k; } }
  console.log('  a=' + a + ': K=' + best + ' (' + f(bs, 2) + 'x)');
}

console.log('§4 batch effect, a=0.7 K=5 c=0.2');
for (const B of [1, 32, 59, 64, 128, 256]) console.log('  B=' + B + ': cost ' + f(M.cost12(5, 0.2, B)) + ' verify ' + f(M.cost12(5, 0, B)) + ' speedup ' + f(M.speedup12(0.7, 5, 0.2, B)) + 'x  (B(K+1)=' + B * 6 + ')');
expect('B=64 speedup', M.speedup12(0.7, 5, 0.2, 64), 1.278);
expect('B=128 speedup', M.speedup12(0.7, 5, 0.2, 128), 0.816);

console.log('widget default (seed 7, 20,000 rounds) and convergence');
const S = M.simulate12(M.P12, M.draft12(0.7), 5, 20000, 7);
console.log('  mean tokens ' + f(S.meanTokens) + ', L1 ' + f(S.l1, 4) + ', accepted share ' + f(S.viaAccept.reduce((s, x) => s + x, 0)));
expect('simulated E near formula', S.meanTokens, 2.941, 0.03);
for (const a of [0.2, 0.4, 0.95]) { const T = M.simulate12(M.P12, M.draft12(a), 5, 20000, 7); console.log('  a=' + a + ': sim ' + f(T.meanTokens) + ' vs ' + f(M.etok12(a, 5)) + ', L1 ' + f(T.l1, 4)); if (T.l1 > 0.05) { bad++; console.log('  BAD L1 too large'); } }
const S4 = M.simulate12(M.P12, M.draft12(0.7), 5, 4000, 1), S40 = M.simulate12(M.P12, M.draft12(0.7), 5, 40000, 1);
console.log('  4,000 rounds: ' + f(S4.meanTokens) + ' L1 ' + f(S4.l1, 4) + ' | 40,000 rounds: ' + f(S40.meanTokens) + ' L1 ' + f(S40.l1, 4));

console.log('§5 MTP, K = 1: 1 + a at a = 0.85..0.90 = ' + f(M.etok12(0.85, 1), 2) + '..' + f(M.etok12(0.9, 1), 2));
console.log('source table (sglang/10) recomputed with c = 0.05:');
for (const [a, K] of [[0.3, 2], [0.5, 3], [0.7, 4], [0.85, 5]]) console.log('  a=' + a + ' K=' + K + ': E ' + f(M.etok12(a, K)) + ' speedup ' + f(M.etok12(a, K) / (1 + 0.05 * K), 2) + 'x');
console.log(bad ? 'FAIL ' + bad : 'PASS');
process.exit(bad ? 1 : 0);
