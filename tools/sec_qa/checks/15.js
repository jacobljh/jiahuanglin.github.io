// checks/15.js — every number lesson 15 quotes, plus a widget oracle. Run: node tools/sec_qa/checks/15.js
// No randomness: the toy mail service is a fixed threat graph evaluated with SEC.threat.reach.
'use strict';
const path = require('path');
const SEC = require('../../../all_lessons/security/sec_lab.js');
const COMPS = ['parser', 'web', 'auth', 'billing'];
const ASSETS = ['inbox', 'hashes', 'key', 'bills', 'send'];
const HOLDS = { 'P-all': ASSETS, 'P-web': ['inbox', 'send'], 'P-auth': ['hashes'], 'P-billing': ['bills'], 'P-signer': ['key'], 'P-parser': [] };
function procOf(d, c) { if (d === 'mono') return 'P-all'; if (c === 'parser') return d === 'split' ? 'P-web' : 'P-parser'; return 'P-' + c; }
function system(d) { // the widget's graph, rebuilt independently
  const procs = new Set(COMPS.map(c => procOf(d, c))); if (d !== 'mono') procs.add('P-signer');
  const edges = COMPS.map(c => ({ from: c, to: procOf(d, c) }));
  edges.push({ from: 'user', to: 'other-inbox', blockedBy: ['capability'] });
  const assets = ASSETS.map(a => ({ id: a, at: [...procs].filter(p => HOLDS[p].includes(a)).concat(a === 'inbox' ? ['other-inbox'] : []) }));
  return { footholds: [], edges, assets };
}
const lost = (d, c, cap) => SEC.threat.reach(system(d), [c], cap ? { capability: true } : {}).lost.map(a => a.id);
const E = (d, s, cap) => s * lost(d, 'parser', cap).length + (1 - s) / 3 * ['web', 'auth', 'billing'].reduce((t, c) => t + lost(d, c, cap).length, 0);
['mono', 'split', 'sandbox'].forEach(d => console.log(`§2-3 ${d.padEnd(7)} ` + COMPS.map(c => `${c} ${lost(d, c).length}/5`).join('  ')));
[0, 0.25, 0.5, 1].forEach(s => console.log(`§3 parser share ${s * 100}%: monolith ${E('mono', s).toFixed(2)}  split ${E('split', s).toFixed(2)}  sandboxed ${E('sandbox', s).toFixed(2)}`));
console.log('§2 split at equal odds (2+2+1+1)/4 =', ((2 + 2 + 1 + 1) / 4).toFixed(2), '; sandboxed (0+2+1+1)/4 =', ((0 + 2 + 1 + 1) / 4).toFixed(2), '; split/monolith =', (1.5 / 5).toFixed(2));
['mono', 'split', 'sandbox'].forEach(d => console.log(`§4 deputy (${d}): ambient ${lost(d, 'user', false).length} asset(s) [${lost(d, 'user', false)}], capability ${lost(d, 'user', true).length}`));
// widget oracle
const { loadPage } = require('../../chain/dom_probe.js');
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/security/15_least_privilege.html'));
if (page.problems.length) { console.log('page problems:', page.problems); process.exit(1); }
const W = () => ({ reach: page.text('w15-reach'), exp: page.text('w15-exp'), all: page.text('w15-all'), path: page.text('w15-path') });
const got = { def: W() };
page.set('w15-share', 50); got.half = W();
page.set('w15-share', 100); got.full = W();
page.set('w15-share', 25); page.set('w15-design', 'mono'); got.mono = W();
page.set('w15-design', 'split'); got.split = W();
page.set('w15-comp', 'web'); got.web = W();
page.set('w15-comp', 'user'); got.user = W();
page.check('w15-cap', true); got.userCap = W();
Object.keys(got).forEach(k => console.log('widget', k.padEnd(7), JSON.stringify(got[k])));
const all = s => ['mono', 'split', 'sandbox'].map(d => E(d, s).toFixed(2)).join(' · ');
const ok = got.def.reach === '0 of 5' && got.def.exp === E('sandbox', 0.25).toFixed(2) && got.def.all === all(0.25)
  && got.half.all === all(0.5) && got.full.all === all(1) && got.mono.reach.indexOf('5 of 5') === 0 && got.mono.exp === '5.00'
  && got.split.reach.indexOf('2 of 5') === 0 && got.split.exp === E('split', 0.25).toFixed(2) && got.web.reach.indexOf('2 of 5') === 0
  && got.user.reach.indexOf('1 of 5') === 0 && got.userCap.reach === '0 of 5';
console.log(ok ? 'widget oracle: OK' : 'widget oracle: MISMATCH'); process.exit(ok ? 0 : 1);
