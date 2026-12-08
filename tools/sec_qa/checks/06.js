// checks/06.js — every number lesson 06 quotes, plus a widget oracle. Run: node tools/sec_qa/checks/06.js
'use strict';
const path = require('path');
const SEC = require('../../../all_lessons/security/sec_lab.js');
const BITS = [8, 10, 12, 14, 16, 18, 20, 22, 24];
function run(bits, seed) { // exactly the widget's model
  const G = SEC.safePrimeBelow(bits), r = SEC.rng(1000 * seed + bits);
  const a = 1 + SEC.randInt(r, G.q - 1), b = 1 + SEC.randInt(r, G.q - 1), m = 1 + SEC.randInt(r, G.q - 1);
  const A = SEC.powmod(G.g, a, G.p), multA = SEC.powmod.lastMults, B = SEC.powmod(G.g, b, G.p);
  const K = SEC.powmod(B, a, G.p), K2 = SEC.powmod(A, b, G.p), M = SEC.powmod(G.g, m, G.p);
  const bf = SEC.dlogBrute(G.g, A, G.p), bs = SEC.dlogBSGS(G.g, A, G.p, G.q);
  return { G, a, b, m, A, B, K, K2, M, multA, bf, bs, KA: SEC.powmod(M, a, G.p), KB: SEC.powmod(M, b, G.p), KMA: SEC.powmod(A, m, G.p), KMB: SEC.powmod(B, m, G.p) };
}
console.log('§1 pairwise keys n(n-1)/2: n=10', 10*9/2, ' n=1000', 1000*999/2, ' n=1e6', (1e6*(1e6-1)/2).toExponential(3));
console.log('§2 square-and-multiply: at most 2b multiplications; 2048-bit exponent -> at most', 2 * 2048);
console.log('§2 worked example p=23, g=5 (textbook): 5^6 mod 23 =', SEC.powmod(5, 6, 23), ' 5^15 mod 23 =', SEC.powmod(5, 15, 23),
  ' shared', SEC.powmod(SEC.powmod(5, 15, 23), 6, 23), '=', SEC.powmod(SEC.powmod(5, 6, 23), 15, 23));
console.log('seed 1 table (bits, p, q, a, b, A, B, K, honest mults, brute steps, BSGS steps, 2*sqrt(q), q/2):');
BITS.forEach(bits => {
  const R = run(bits, 1);
  if (R.K !== R.K2 || R.bf.x !== R.a || SEC.powmod(R.G.g, R.bs.x, R.G.p) !== R.A) throw new Error('model broken at ' + bits);
  console.log(`  ${bits}: p=${R.G.p} q=${R.G.q} a=${R.a} b=${R.b} A=${R.A} B=${R.B} K=${R.K} mults=${R.multA} brute=${R.bf.steps} bsgs=${R.bs.steps} 2sqrt(q)=${(2 * Math.sqrt(R.G.q)).toFixed(0)} q/2=${R.G.q / 2}`);
});
const R16 = run(16, 1);
console.log(`§6 MITM at 16 bits, seed 1: m=${R16.m} M=${R16.M}; Alice's key ${R16.KA} = Mallory's Alice-side ${R16.KMA}; Bob's key ${R16.KB} = Mallory's Bob-side ${R16.KMB}; honest key ${R16.K}`);
console.log('§4 DH paper arithmetic: b=200 -> 400 multiplications vs 2^100 =', Math.pow(2, 100).toExponential(2));
[24, 32, 64, 128].forEach(b => console.log(`§4 b=${b}: honest <= ${2 * b} mults; brute average 2^${b - 2} = ${Math.pow(2, b - 2).toExponential(2)}; BSGS ~2^${b / 2 + 0.5}= ${(2 * Math.sqrt(Math.pow(2, b - 1))).toExponential(2)}`));
console.log('§5 ratio of toy group (24 bits) to X25519 field (255 bits): 2^' + (255 - 24));
// widget oracle
const { loadPage } = require('../../chain/dom_probe.js');
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/security/06_key_agreement_in_public.html'));
const got = { p: page.text('w06-pv'), k: page.text('w06-k'), bf: page.text('w06-bf'), bs: page.text('w06-bs') };
console.log('widget default (16 bits, seed 1):', JSON.stringify(got));
page.check('w06-mitm', true);
const gm = { k: page.text('w06-k') };
console.log('widget with Mallory:', JSON.stringify(gm));
const ok = got.p === String(R16.G.p) && got.bf.indexOf(R16.bf.steps.toLocaleString('en-US')) === 0 && got.bs.indexOf(R16.bs.steps.toLocaleString('en-US')) === 0
  && got.k.indexOf(String(R16.K)) >= 0 && gm.k.indexOf(String(R16.KA)) >= 0 && gm.k.indexOf(String(R16.KB)) >= 0;
console.log(ok ? 'widget oracle: OK' : 'widget oracle: MISMATCH'); process.exit(ok ? 0 : 1);
