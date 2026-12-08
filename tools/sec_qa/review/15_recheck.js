// Independent recheck of lesson 15 (reviewer). Own model of the toy mail service (no SEC.threat); drive the page.
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
const PAGE = path.join(ROOT, 'all_lessons/security/15_least_privilege.html');
let bad = 0;
function eq(label, got, want) { const ok = String(got) === String(want); if (!ok) bad++; console.log((ok ? 'agree   ' : 'DISAGREE') + ' ' + label + ': got ' + got + ' / page ' + want); }
// assets each component reaches, read from the prose of sections 2-3
const reach = {
  mono: { parser: 5, web: 5, auth: 5, billing: 5 },
  split: { parser: 2, web: 2, auth: 1, billing: 1 },     // parser inside web
  sandbox: { parser: 0, web: 2, auth: 1, billing: 1 } };
const E = (d, s) => s * reach[d].parser + (1 - s) / 3 * (reach[d].web + reach[d].auth + reach[d].billing);
const T = { 0.25: ['5.00', '1.50', '1.00'], 0.5: ['5.00', '1.67', '0.67'], 1: ['5.00', '2.00', '0.00'] };
for (const s in T) ['mono', 'split', 'sandbox'].forEach((d, i) => eq(`E ${d} @${s}`, E(d, +s).toFixed(2), T[s][i]));
eq('split / mono < 1/3', 1.5 / 5 < 1 / 3, true);
eq('split at equal odds as average', ((2 + 2 + 1 + 1) / 4).toFixed(2), '1.50');
eq('sandbox at equal odds as average', ((0 + 2 + 1 + 1) / 4).toFixed(2), '1.00');
// widget
const pg = loadPage(PAGE);
eq('w default share', pg.text('w15-share-v'), '25%');
eq('w default exp (sandbox)', pg.text('w15-exp'), '1.00');
eq('w default all', pg.text('w15-all'), '5.00 · 1.50 · 1.00');
eq('w default reach (parser sandboxed)', pg.text('w15-reach'), '0 of 5');
pg.set('w15-share', 50); eq('w all @50', pg.text('w15-all'), '5.00 · 1.67 · 0.67');
pg.set('w15-share', 100); eq('w all @100', pg.text('w15-all'), '5.00 · 2.00 · 0.00');
pg.set('w15-share', 25);
const R = { mono: { parser: 5, web: 5, auth: 5, billing: 5 }, split: { parser: 2, web: 2, auth: 1, billing: 1 }, sandbox: { parser: 0, web: 2, auth: 1, billing: 1 } };
for (const d in R) { pg.set('w15-design', d); for (const c in R[d]) { pg.set('w15-comp', c); eq(`w reach ${d}/${c}`, pg.num('w15-reach'), R[d][c]); } }
for (const d of ['mono', 'split', 'sandbox']) { pg.set('w15-design', d); pg.set('w15-comp', 'user'); pg.check('w15-cap', false); eq(`w deputy ${d}`, pg.text('w15-reach'), '1 of 5 (inbox data)'); pg.check('w15-cap', true); eq(`w deputy+cap ${d}`, pg.text('w15-reach'), '0 of 5'); }
pg.check('w15-cap', true); pg.set('w15-design', 'sandbox'); eq('w cap leaves E unchanged', pg.text('w15-all'), '5.00 · 1.50 · 1.00'); pg.check('w15-cap', false);
const t0 = process.hrtime.bigint(); pg.set('w15-share', 35); pg.set('w15-share', 40); console.log('two interactions ms', Number(process.hrtime.bigint() - t0) / 1e6);
console.log(pg.problems.length ? 'page problems: ' + pg.problems.join('; ') : 'page problems: none');
console.log(bad ? bad + ' DISAGREE' : 'ALL AGREE');
