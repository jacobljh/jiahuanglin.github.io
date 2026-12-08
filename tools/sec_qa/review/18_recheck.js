// review/18_recheck.js — independent recheck of every number lesson 18 quotes.
// Written by the reviewer from scratch; does not require checks/18.js.
// Graph: own fixed-point reachability over the lab's data (SEC.systems.vault), not SEC.threat.reach.
// Arithmetic: own entropy / time / probability figures. Widgets: lessons 10, 11 and 18 driven with dom_probe.
'use strict';
const path = require('path');
const SEC = require('../../../all_lessons/security/sec_lab.js');
const { loadPage } = require('../../chain/dom_probe.js');
const DIR = path.resolve(__dirname, '../../../all_lessons/security');
const V = SEC.systems.vault;
let bad = 0;
function cmp(label, page, mine) {
  const ok = String(page) === String(mine);
  if (!ok) bad++;
  console.log(`${ok ? 'agree   ' : 'DISAGREE'} ${label}: page ${page} | mine ${mine}`);
}

// ---------- own reachability ----------
function reach(start, D) {
  const held = new Set(start), pred = {};
  let grew = true;
  while (grew) {
    grew = false;
    for (const e of V.edges) {
      const src = [].concat(e.from);
      if (held.has(e.to)) continue;
      if ((e.blockedBy || []).some(k => D[k])) continue;
      if ((e.requires || []).some(k => !D[k])) continue;
      if (src.every(s => held.has(s))) { held.add(e.to); pred[e.to] = e; grew = true; }
    }
  }
  const lost = V.assets.filter(a => !(a.blockedBy || []).some(k => D[k]) && a.at.some(f => held.has(f))).map(a => a.id);
  return { held, pred, lost };
}
const START = {}; V.attackers.forEach(a => { START[a.id] = a.start; });
const ALL = {}; V.defences.forEach(d => { ALL[d.id] = true; });
const L = id => reach(START[id], {}).lost;
const lostWith = (id, D) => reach(START[id], D).lost;
const only = k => ({ [k]: true });
const minus = k => { const d = Object.assign({}, ALL); delete d[k]; return d; };

console.log('--- model size');
cmp('footholds', 17, V.footholds.length);
cmp('attackers', 8, V.attackers.length);
cmp('defences', 10, V.defences.length);
cmp('assets', 6, V.assets.length);
cmp('AND edges (one edge needs both sources)', 1, V.edges.filter(e => Array.isArray(e.from)).length);

console.log('--- §4 no defences');
cmp('insider loses', 6, L('insider').length);
cmp('remote loses', 6, L('remote').length);
cmp('remote reaches server via memory-safety bug', 'true', String(reach(START.remote, {}).pred.server.blockedBy.includes('memory-safe')));
['meddler', 'phisher', 'tenant'].forEach(a => cmp(a + ' loses 4 = one-user, one-site, tamper, sessions', 'one-user,one-site,tamper,sessions', L(a).slice().sort().join(',') === 'one-site,one-user,sessions,tamper' ? 'one-user,one-site,tamper,sessions' : L(a).join(',')));
cmp('meddler road: session token off the wire', 'wifi-write', [].concat(reach(START.meddler, {}).pred.account.from).join());
cmp('phisher road: relayed login', 'phisher', [].concat(reach(START.phisher, {}).pred.account.from).join());
cmp('co-tenant road: server-keys then forge', 'server-keys<-co-tenant', [].concat(reach(START.tenant, {}).pred.account.from).join() + '<-' + reach(START.tenant, {}).pred['server-keys'].from);
cmp('thief loses', 2, L('thief').length);
cmp('malware loses', 2, L('malware').length);
cmp('page script loses 1 (one site)', 'one-site', L('page').join());

console.log('--- §4 one defence ends the walk at once');
[['remote', 'memory-safe'], ['meddler', 'tls'], ['phisher', 'passkey'], ['page', 'gesture-fill'], ['tenant', 'isolation'], ['thief', 'strong-kdf']]
  .forEach(([a, k]) => cmp(`${a} with only ${k}: lost`, 0, lostWith(a, only(k)).length));
cmp('malware: no single defence ends it', 'none', V.defences.filter(d => lostWith('malware', only(d.id)).length === 0).map(d => d.id).join() || 'none');

console.log('--- §4 phisher');
cmp('phisher, KDF only, lost', 4, lostWith('phisher', only('strong-kdf')).length);
const pk = reach(START.phisher, only('passkey'));
cmp('phisher, passkey only, reaches', 'phisher,master-pw', [...pk.held].join());
cmp('phisher, passkey only, lost', 0, pk.lost.length);
// lesson 12: 2 valid codes in 10^6, 100 tries
cmp('TOTP 100 tries (%)', '0.02', (100 * 100 * 2 / 1e6).toFixed(2));

console.log('--- §4 leave one out (all ten minus one): what reopens');
const base = {}; V.attackers.forEach(a => { base[a.id] = lostWith(a.id, ALL); });
const reopen = k => V.attackers.map(a => { const g = lostWith(a.id, minus(k)).filter(x => !base[a.id].includes(x)); return g.length ? a.id + ':' + g.join('+') : null; }).filter(Boolean).join('; ');
const table = { 'aead': 'insider:tamper', 'signed-client': 'insider:everyone+one-user+one-site',
  'tls': 'meddler:sessions', 'e2ee': 'insider:everyone+one-user+one-site',
  'strong-kdf': 'thief:one-user+one-site; insider:everyone+one-user+one-site',
  'passkey': 'phisher:one-user+one-site+sessions', 'memory-safe': 'remote:down',
  'least-privilege': 'insider:sessions', 'gesture-fill': 'page:one-site', 'isolation': 'tenant:sessions' };
// page rows, translated into asset ids (the page says "every user's passwords" for everyone+one-user+one-site,
// "one user's" for one-user+one-site; TLS row says "the session", vault stays sealed)
Object.keys(table).forEach(k => cmp('untick ' + k, table[k], reopen(k)));
cmp('TLS removed: meddler does not reach a vault in plaintext', 'false', String(reach(START.meddler, minus('tls')).held.has('plain-one')));
cmp('remote without memory-safe == insider with all ten', base.insider.join(), lostWith('remote', minus('memory-safe')).join());
cmp('every defence reopens something', 10, V.defences.filter(d => reopen(d.id)).length);

console.log('--- §5 who ends up holding ciphertext (no defences)');
const sealed = V.attackers.filter(a => { const h = reach(a.start, {}).held; return h.has('blob-one') || h.has('blob-all'); }).map(a => a.id);
cmp('attackers holding ciphertext', 'remote,meddler,phisher,tenant,thief,insider (six)', sealed.join() + ' (' + ['zero','one','two','three','four','five','six','seven','eight'][sealed.length] + ')');
cmp('with e2ee + signed releases, only the phisher opens a vault without guessing past the KDF',
  'phisher', V.attackers.filter(a => reach(a.start, { e2ee: 1, 'signed-client': 1, 'strong-kdf': 1 }).held.has('plain-one')
    && a.id !== 'malware').map(a => a.id).join());

console.log('--- §6 the path a defence creates');
const e2 = reach(START.insider, only('e2ee'));
cmp('insider, e2ee only, lost', 6, e2.lost.length);
cmp('plain-all reached via tampered client', 'serve tampered client code that sends keys home', e2.pred['plain-all'].via);
cmp('tampered-client edge absent without e2ee (insider, signed-client only: still 6 via readable vaults)', 'vaults stored readable by the server', reach(START.insider, only('signed-client')).pred['plain-all'].via);

console.log('--- §7 all ten');
cmp('attackers losing nothing', 6, V.attackers.filter(a => base[a.id].length === 0).length);
cmp('malware loses one-user + one-site', 'one-user,one-site', base.malware.join());
cmp('insider loses only down', 'down', base.insider.join());

// ---------- arithmetic ----------
console.log('--- §1, §3, §5 arithmetic');
const R = 1e10, YEAR = 365.25 * 86400, DAY = 86400, WB = Math.log(7776) / Math.log(2), LB = Math.log(26) / Math.log(2);
cmp('20 generated letters (bits)', '94.0', (20 * LB).toFixed(1));
cmp('random 96-bit nonces, 2^32 msgs, P(repeat)', '1.16e-10', (Math.pow(2, 64) / Math.pow(2, 97)).toExponential(2));
cmp('2^32 is "billions"', 'true', String(Math.pow(2, 32) > 4e9 && Math.pow(2, 32) < 5e9));
cmp('word bits', '12.92', WB.toFixed(2));
cmp('4 words bits', '51.7', (4 * WB).toFixed(1));
cmp('3 words bits', '38.8', (3 * WB).toFixed(1));
cmp('6 words bits', '77.5', (6 * WB).toFixed(1));
cmp('8 lowercase bits', '37.6', (8 * LB).toFixed(1));
cmp('W=1e5 guesses per second', 1e5, R / 1e5);
cmp('10^4 cores at 0.1 s per guess', 1e5, 1e4 / 0.1);
// average time = (space/2) * W / R, computed with exact space sizes
const avg = (space, W) => space / 2 * W / R;
const S4 = Math.pow(7776, 4), S3 = Math.pow(7776, 3), S6 = Math.pow(7776, 6), S8 = Math.pow(26, 8);
cmp('habit rank 650, W=1', '65 ns', Math.round(650 / R * 1e9) + ' ns');
cmp('habit rank 650, W=1e5', '6.5 ms', (650 * 1e5 / R * 1e3).toFixed(1) + ' ms');
cmp('habit rank 650, W=1e8', '6.5 s', (650 * 1e8 / R).toFixed(1) + ' s');
cmp('8 letters, W=1', '10.4 s', avg(S8, 1).toFixed(1) + ' s');
cmp('8 letters, W=1e5', '12.1 days', (avg(S8, 1e5) / DAY).toFixed(1) + ' days');
cmp('8 letters, W=1e5 (lesson 11: about 290 hours)', '290', (avg(S8, 1e5) / 3600).toFixed(0));
cmp('3 words, W=1e5', '27.2 days', (avg(S3, 1e5) / DAY).toFixed(1) + ' days');
cmp('4 words, W=1', '2.1 days', (avg(S4, 1) / DAY).toFixed(1) + ' days');
cmp('4 words, W=1e5', '579 years', (avg(S4, 1e5) / YEAR).toFixed(0) + ' years');
cmp('4 words, W=1e8', '5.79e+5 years', (avg(S4, 1e8) / YEAR).toExponential(2) + ' years');
cmp('6 words, W=1e5', '3.50e+10 years', (avg(S6, 1e5) / YEAR).toExponential(2) + ' years');
cmp('each extra word multiplies by', 7776, S4 / S3);
cmp('chance a year opens 4 words at W=1e5: 1 in', '1,159', Math.round(S4 / (R / 1e5 * YEAR)).toLocaleString('en-US'));

// ---------- recalled numbers, from the earlier lessons' own widgets and text ----------
console.log('--- recalls from lessons 10, 11 (driven through their pages)');
const p10 = loadPage(path.join(DIR, '10_end_to_end.html'));
p10.set('w10-scheme', 'double'); p10.set('w10-burst', 5);
[[20, 10], [25, 5], [26, 14]].forEach(([t, want]) => { p10.set('w10-t', t); cmp(`lesson 10 Double Ratchet copied before ${t}`, want, p10.num('w10-exp')); });
const p11 = loadPage(path.join(DIR, '11_passwords.html'));
const pct = (store, cost, block) => { p11.set('w11-rate', 10); p11.set('w11-acct', 6); p11.set('w11-cost', cost); p11.check('w11-block', block); p11.set('w11-store', store); return p11.text('w11-pct'); };
cmp('lesson 11 unsalted fast', '70.2%', pct('fast', 5, false).match(/[\d.]+%/)[0]);
cmp('lesson 11 salted fast', '69.8%', pct('salted', 5, false).match(/[\d.]+%/)[0]);
cmp('lesson 11 slow W=1e5', '46.9%', pct('slow', 5, false).match(/[\d.]+%/)[0]);
cmp('lesson 11 online', '25.4%', pct('online', 5, false).match(/[\d.]+%/)[0]);
cmp('lesson 11 slow W=1e5 + blocklist', '9.1%', pct('slow', 5, true).match(/[\d.]+%/)[0]);
cmp('lesson 11 slow W=1e8', '13.3%', pct('slow', 8, false).match(/[\d.]+%/)[0]);
const t11 = require('fs').readFileSync(path.join(DIR, '11_passwords.html'), 'utf8');
cmp('lesson 11 median chooser rank', 'true', String(/median chooser's password has rank 650/.test(t11)));
cmp('lesson 11 four-word passphrase at W=1e5', 'true', String(/5\.79 × 10<sup>2<\/sup> years/.test(t11)));
cmp('lesson 11 blocklist size 10,000', 'true', String(/10,000/.test(t11)));

// ---------- lesson 18's own widget ----------
console.log('--- lesson 18 widget readouts vs prose');
const pg = loadPage(path.join(DIR, '18_capstone.html'));
const DEFS = V.defences.map(d => d.id);
const setD = on => DEFS.forEach(k => pg.check('w18-d-' + k, on.includes(k)));
setD([]); pg.set('w18-att', 'insider'); pg.set('w18-w', 5); pg.set('w18-words', 4);
cmp('default lost', '6 of 6', pg.text('w18-lost'));
cmp('default time', '579 years', pg.text('w18-time'));
cmp('default year', '1 in 1,159', pg.text('w18-year'));
const none = {}; V.attackers.forEach(a => { pg.set('w18-att', a.id); none[a.id] = pg.text('w18-lost'); });
cmp('widget, no defences', 'remote 6, meddler 4, phisher 4, page 1, tenant 4, thief 2, malware 2, insider 6',
  V.attackers.map(a => a.id + ' ' + parseInt(none[a.id])).join(', '));
// the walk: tick whatever the readout names
const walk = att => {
  setD([]); pg.set('w18-att', att); const on = [], steps = [];
  for (let i = 0; i < 12; i++) {
    const c = pg.text('w18-cut'), m = /lesson (\d+)/.exec(c);
    if (!m) { steps.push(c); break; }
    steps.push(m[1]); const d = V.defences.find(x => String(x.lesson) === m[1]).id; on.push(d); setD(on);
  }
  return steps.join(' → ') + ' | ' + pg.text('w18-lost');
};
cmp('insider walk', '10 → 8 → 11 → 5 → 15 → no defence in this model | 1 of 6', walk('insider'));
[['remote', 14], ['meddler', 9], ['phisher', 12], ['page', 16], ['tenant', 17], ['thief', 11]]
  .forEach(([a, n]) => cmp(a + ' walk', `${n} → nothing left to cut | 0 of 6`, walk(a)));
cmp('malware walk', 'no defence in this model | 2 of 6', walk('malware'));
setD(['strong-kdf']); pg.set('w18-att', 'phisher'); cmp('phisher, KDF only', '4 of 6', pg.text('w18-lost'));
setD(['passkey']); cmp('phisher, passkey only', '0 of 6', pg.text('w18-lost'));
setD(['e2ee']); pg.set('w18-att', 'insider'); cmp('insider, e2ee only', '6 of 6', pg.text('w18-lost'));
cmp('insider, e2ee only, cut names signed releases', 'signed client releases (lesson 8)', pg.text('w18-cut'));
cmp('insider, e2ee only, path text names tampered client', 'true', String(/tampered client/.test(pg.text('w18-path'))));
setD(DEFS); const all = V.attackers.map(a => { pg.set('w18-att', a.id); return a.id + ' ' + parseInt(pg.text('w18-lost')); }).join(', ');
cmp('widget, all ten', 'remote 0, meddler 0, phisher 0, page 0, tenant 0, thief 0, malware 2, insider 1', all);
setD([]); pg.set('w18-att', 'insider');
[[0, 5, '6.5 ms'], [0, 8, '6.5 s'], [3, 5, '27.2 days'], [4, 0, '2.1 days'], [4, 5, '579 years'], [4, 8, '5.79 × 10⁵ years'], [6, 5, '3.50 × 10¹⁰ years']]
  .forEach(([w, k, want]) => { pg.set('w18-words', w); pg.set('w18-w', k); cmp(`slider ${w} words, W=1e${k}`, want, pg.text('w18-time')); });
pg.set('w18-words', 0); cmp('habit, year readout', 'certain', pg.text('w18-year'));
pg.set('w18-words', 4); pg.set('w18-w', 5); cmp('label 4 words', '4 random words (51.7 bits)', pg.text('w18-words-v'));
const before = pg.text('w18-time'); pg.set('w18-w', 6); cmp('first slider changes a readout', 'true', String(before !== pg.text('w18-time'))); pg.set('w18-w', 5);
console.log(bad ? `\n${bad} DISAGREE` : '\nall agree');
process.exitCode = bad ? 1 : 0;
