// checks/17.js — every number lesson 17 quotes, plus a widget oracle. Run: node tools/sec_qa/checks/17.js
// Seeds: the attack on seed s draws the secret and all timing noise from SEC.rng(1700 + s). The quoted run is seed 1
// (the widget's default, fixed in advance); the robustness table counts seeds 1..20, all of them.
'use strict';
const path = require('path');
const SEC = require('../../../all_lessons/security/sec_lab.js');
function attack(len, samples, noise, constant, seed) { // exactly the widget's model
  const r = SEC.rng(1700 + seed), secret = new Uint8Array(len), guess = new Uint8Array(len); let queries = 0;
  for (let i = 0; i < len; i++) secret[i] = SEC.randInt(r, 256);
  for (let pos = 0; pos < len - 1; pos++) {
    let best = -1, bestT = -1;
    for (let v = 0; v < 256; v++) { guess[pos] = v; let t = 0; for (let s = 0; s < samples; s++) { t += SEC.timing.measure(secret, guess, constant, r, noise); queries++; } if (t > bestT) { bestT = t; best = v; } }
    guess[pos] = best;
  }
  let timed = 0; for (let i = 0; i < len - 1; i++) if (guess[i] === secret[i]) timed++;
  let accepted = false, tries = 0;
  for (let v = 0; v < 256; v++) { guess[len - 1] = v; queries++; tries++; if (guess.every((b, i) => b === secret[i])) { accepted = true; break; } }
  let right = 0; for (let i = 0; i < len; i++) if (guess[i] === secret[i]) right++;
  return { timed, accepted, tries, queries, right };
}
const full = (len, s, nz, c) => { let n = 0; for (let sd = 1; sd <= 20; sd++) if (attack(len, s, nz, c, sd).accepted) n++; return n; };
console.log('§2 256^8 =', Math.pow(256, 8).toExponential(2), '; half =', (Math.pow(256, 8) / 2).toExponential(2), '; 256^4 =', Math.pow(256, 4).toExponential(2), '; 256 x 8 =', 256 * 8);
console.log('§2 toy last byte: full match k =', Math.min(8, 8 + 1), ' last-byte miss k =', Math.min(8, 7 + 1), '(same)');
const D = attack(8, 5, 4, false, 1);
console.log('§2 default (8 bytes, 5 samples, noise 4, seed 1):', JSON.stringify(D), '; 256*7*5 =', 256 * 7 * 5, '; seeds 1-20 recovered:', full(8, 5, 4, false));
console.log('§3 sigma per sample = 1.7 * sqrt(4/12) * noise =', (1.7 * Math.sqrt(4 / 12)).toFixed(3), '* noise');
const SAMP = [1, 2, 5, 10, 20, 40, 80];
[4, 8, 12, 16].forEach(nz => console.log(`§3 noise ${nz}: ` + SAMP.map(s => `${s}:${full(8, s, nz, false)}`).join(' ')));
console.log('§3 square law: 5*3^2 =', 5 * 9, ' 5*4^2 =', 5 * 16);
const C5 = attack(8, 5, 4, true, 1), C80 = attack(8, 80, 4, true, 1);
console.log('§6 constant time seed 1: 5 samples', JSON.stringify(C5), ' 80 samples', JSON.stringify(C80));
console.log('§6 constant time seeds 1-20 recovered, 5 and 80 samples:', full(8, 5, 4, true), full(8, 80, 4, true));
let maxTimed = 0; for (let sd = 1; sd <= 20; sd++) for (const s of [5, 80]) maxTimed = Math.max(maxTimed, attack(8, s, 4, true, sd).timed);
console.log('§6 constant time: max timed bytes right over seeds 1-20 at 5 and 80 samples:', maxTimed);
console.log('§3 online limit 100 failures vs default queries', D.queries);
const t0 = process.hrtime.bigint(); full(8, 80, 16, false); console.log('slowest interaction (20 attacks, 80 samples):', (Number(process.hrtime.bigint() - t0) / 1e6).toFixed(0), 'ms');
// widget oracle
const { loadPage } = require('../../chain/dom_probe.js');
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/security/17_side_channels.html'));
if (page.problems.length) { console.log('page problems:', page.problems); process.exit(1); }
const W = () => ({ right: page.text('w17-right'), q: page.text('w17-q'), bf: page.text('w17-bf'), seeds: page.text('w17-seeds') });
const got = { def: W() };
page.set('w17-noise', 12); got.n12 = W();
page.set('w17-samples', 40); got.n12s40 = W();
page.set('w17-noise', 4); page.set('w17-samples', 5); page.set('w17-cmp', 'ct'); got.ct = W();
page.set('w17-cmp', 'early'); page.set('w17-len', '4'); got.len4 = W();
Object.keys(got).forEach(k => console.log('widget', k.padEnd(7), JSON.stringify(got[k])));
const A4 = attack(4, 5, 4, false, 1);
const ok = got.def.right === `8 of 8 (timed ${D.timed} of 7, accepted)` && got.def.q === D.queries.toLocaleString('en-US') && got.def.bf === 'up to 1.84 × 10^19' && got.def.seeds === full(8, 5, 4, false) + ' of 20'
  && got.n12.seeds === full(8, 5, 12, false) + ' of 20' && got.n12s40.seeds === full(8, 40, 12, false) + ' of 20'
  && got.ct.right.indexOf(`timed ${C5.timed} of 7, rejected`) > 0 && got.ct.seeds === '0 of 20'
  && got.len4.q === A4.queries.toLocaleString('en-US') && got.len4.bf === 'up to 4.29 × 10^9';
console.log(ok ? 'widget oracle: OK' : 'widget oracle: MISMATCH'); process.exit(ok ? 0 : 1);
