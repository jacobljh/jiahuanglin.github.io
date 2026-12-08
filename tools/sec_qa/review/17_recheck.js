// Independent recheck of lesson 17 (reviewer). Own attack loop over SEC.timing.measure with SEC.rng(1700 + seed)
// (the seed rule the page states); analytic numbers derived here.
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const SEC = require(path.join(ROOT, 'all_lessons/security/sec_lab.js'));
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
const PAGE = path.join(ROOT, 'all_lessons/security/17_side_channels.html');
let bad = 0;
function eq(label, got, want) { const ok = String(got) === String(want); if (!ok) bad++; console.log((ok ? 'agree   ' : 'DISAGREE') + ' ' + label + ': got ' + got + ' / page ' + want); }
const f = n => n.toLocaleString('en-US');
eq('256^8', (256 ** 8).toExponential(2), '1.84e+19');
eq('256 x 8', 256 * 8, 2048);
eq('sigma factor', (1.7 * Math.sqrt(4 / 12)).toFixed(2), '0.98');
eq('square law 5*3^2', 5 * 9, 45); eq('square law 5*4^2', 5 * 16, 80);
function attack(len, samples, noise, ct, seed) {
  const r = SEC.rng(1700 + seed), sec = [], g = new Array(len).fill(0); let q = 0;
  for (let i = 0; i < len; i++) sec.push(SEC.randInt(r, 256));
  for (let p = 0; p < len - 1; p++) {
    let bv = -1, bt = -Infinity;
    for (let v = 0; v < 256; v++) { g[p] = v; let t = 0; for (let s = 0; s < samples; s++) { t += SEC.timing.measure(sec, g, ct, r, noise); q++; } if (t > bt) { bt = t; bv = v; } }
    g[p] = bv;
  }
  let timed = 0; for (let i = 0; i < len - 1; i++) if (g[i] === sec[i]) timed++;
  let tries = 0, ok = false;
  for (let v = 0; v < 256; v++) { g[len - 1] = v; q++; tries++; if (g.every((b, i) => b === sec[i])) { ok = true; break; } }
  return { timed, tries, ok, q };
}
const d = attack(8, 5, 4, false, 1);
eq('default timed', d.timed, 7); eq('default last-byte try', d.tries, 196); eq('default queries', f(d.q), '9,156');
eq('timing queries', f(256 * 7 * 5), '8,960'); eq('sum', 8960 + 196, 9156);
const all = (len, S, nz, ct) => { let n = 0; for (let sd = 1; sd <= 20; sd++) if (attack(len, S, nz, ct, sd).ok) n++; return n; };
eq('default seeds 1-20', all(8, 5, 4, false), 20);
const TAB = { 4: [0, 3, 20, 20, 20, 20, 20], 8: [0, 0, 0, 11, 18, 20, 20], 12: [0, 0, 0, 0, 5, 19, 20], 16: [0, 0, 0, 0, 0, 9, 19] };
const SS = [1, 2, 5, 10, 20, 40, 80];
for (const nz in TAB) eq('table noise ' + nz, SS.map(S => all(8, S, +nz, false)).join(','), TAB[nz].join(','));
// constant time: "0 of 7 timed bytes, however many samples" — check every samples value at noise 4, seed 1, and noise 0
let ctMax = 0, ctWhere = ''; for (let S = 1; S <= 80; S++) { const t = attack(8, S, 4, true, 1).timed; if (t > ctMax) { ctMax = t; ctWhere = 'S=' + S; } }
eq('constant time, default setting', attack(8, 5, 4, true, 1).timed, 0);
console.log('  (constant time, samples 1..80 at seed 1: max timed ' + ctMax + (ctWhere ? ' at ' + ctWhere : '') + ' — chance, as the revised prose says)');
eq('constant time, noise 0', attack(8, 5, 0, true, 1).timed, 0);
let ctSeeds = 0; for (let sd = 1; sd <= 20; sd++) ctSeeds += attack(8, 5, 4, true, sd).timed; console.log('  (constant time, default, timed bytes summed over seeds 1-20: ' + ctSeeds + ')');
eq('lesson 11 limit vs default queries', 9156 > 100, true);
// widget
const pg = loadPage(PAGE);
eq('w right', pg.text('w17-right'), '8 of 8 (timed 7 of 7, accepted)'); eq('w queries', pg.text('w17-q'), '9,156');
eq('w bf', pg.text('w17-bf'), 'up to 1.84 × 10^19'); eq('w seeds', pg.text('w17-seeds'), '20 of 20');
pg.set('w17-cmp', 'ct'); eq('w ct right', pg.text('w17-right').replace(/ of 8.*/, ''), '0'); console.log('  ct readout: ' + pg.text('w17-right'));
pg.set('w17-samples', 80); console.log('  ct readout @80: ' + pg.text('w17-right')); pg.set('w17-cmp', 'early'); pg.set('w17-samples', 5);
pg.set('w17-noise', 12); pg.set('w17-samples', 40); eq('w noise12 S40 seeds', pg.text('w17-seeds'), '19 of 20');
pg.set('w17-noise', 16); pg.set('w17-samples', 80); const t0 = process.hrtime.bigint(); pg.set('w17-samples', 79); console.log('one heavy interaction (S=79, 20 seeds) ms', Number(process.hrtime.bigint() - t0) / 1e6);
pg.set('w17-len', '4'); pg.set('w17-noise', 4); pg.set('w17-samples', 5); console.log('  4-byte readout: ' + pg.text('w17-right') + ' / ' + pg.text('w17-bf'));
console.log(pg.problems.length ? 'page problems: ' + pg.problems.join('; ') : 'page problems: none');
console.log(bad ? bad + ' DISAGREE' : 'ALL AGREE');
