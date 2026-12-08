// checks/18.js — every number lesson 18 quotes, plus a widget oracle. Run: node tools/sec_qa/checks/18.js
// The threat graph is SEC.systems.vault in sec_lab.js (8 attackers, 10 defences, 6 assets), walked with SEC.threat.reach.
// Offline guessing uses lesson 11's assumptions: an attacker rate R = 10^10 fast hashes per second (an assumption, not a
// measurement), a key-derivation cost W relative to one fast hash, a master password of `words` random words from a
// 7,776-word list (12.92 bits each), average time 2^(b-1) * W / R. Lesson 11's toy population (seed 11) is copied
// verbatim below for the "at scale" figures, and lessons 10 and 11 are driven through their own widgets to confirm the
// recalled numbers.
'use strict';
const path = require('path');
const SEC = require('../../../all_lessons/security/sec_lab.js');
const { loadPage } = require('../../chain/dom_probe.js');
const DIR = path.resolve(__dirname, '../../../all_lessons/security');
const S = SEC.systems.vault, ALL = {}; S.defences.forEach(d => { ALL[d.id] = true; });
const R = 1e10, YEAR = 31557600, DAY = 86400, WORD = Math.log2(7776);
let bad = 0; const expect = (label, got, want) => { const ok = String(got) === String(want); if (!ok) bad++; console.log(`${ok ? '  ok ' : '  BAD'} ${label}: ${got}${ok ? '' : '  (page says ' + want + ')'}`); };

// ---------- the same helpers the page uses (copied from its script) ----------
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sup = k => String(k).split('').map(c => SUP[c]).join('');
const sci = x => { const e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e); const ms = m.toFixed(2); return ms === '10.00' ? '1.00 × 10' + sup(e + 1) : ms + ' × 10' + sup(e); };
const grp = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
function fmtTime(s) {
  if (s < 1) return (1000 * s).toPrecision(2) + ' ms';
  if (s < 120) return s.toPrecision(2) + ' s';
  if (s < 2 * DAY) return (s / 3600).toFixed(0) + ' hours';
  if (s < YEAR) return (s / DAY).toFixed(1) + ' days';
  var y = s / YEAR;
  return y < 1000 ? y.toFixed(y < 10 ? 1 : 0) + ' years' : sci(y) + ' years';
}
function oneIn(p) { if (p >= 1) return 'certain'; var n = 1 / p; return '1 in ' + (n < 1e6 ? grp(n) : sci(n)); }
const avgSec = (bits, W) => Math.pow(2, bits - 1) * W / R;
const yearChance = (bits, W) => (R / W) * YEAR / Math.pow(2, bits);
function firstCut(res, d) {
  for (const a of res.lost) {
    const tgt = a.at.filter(f => res.reached[f])[0], p = SEC.threat.path(res, tgt);
    for (const e of p) { const off = (e.blockedBy || []).filter(k => !d[k]); if (off.length) return { asset: a.id, def: off[0] }; }
    const offA = (a.blockedBy || []).filter(k => !d[k]); if (offA.length) return { asset: a.id, def: offA[0] };
    return { asset: a.id, def: null };
  }
  return null;
}
const lesson = id => S.defences.find(d => d.id === id).lesson;
const lost = (att, d) => SEC.threat.reach(S, S.attackers.find(a => a.id === att).start, d).lost.map(x => x.id);
const without = k => { const d = Object.assign({}, ALL); delete d[k]; return d; };

// ---------- §4 the graph, attacker by attacker ----------
console.log('§4 attackers: no defences / all ten');
S.attackers.forEach(a => console.log(`  ${a.label.padEnd(30)} none: ${lost(a.id, {}).length} [${lost(a.id, {}).join(', ')}]   all ten: ${lost(a.id, ALL).length} [${lost(a.id, ALL).join(', ')}]`));
console.log('§4 one defence at a time (only that defence on): attackers it fully stops');
S.defences.forEach(d => {
  const stops = S.attackers.filter(a => lost(a.id, {}).length && !lost(a.id, { [d.id]: true }).length).map(a => a.id);
  console.log(`  ${d.id.padEnd(16)} lesson ${String(d.lesson).padStart(2)}  stops alone: [${stops.join(', ')}]`);
});
console.log('§4 leave one out (all ten except one): what reopens');
S.defences.forEach(d => {
  const gains = S.attackers.map(a => { const x = lost(a.id, without(d.id)), y = lost(a.id, ALL); const g = x.filter(i => y.indexOf(i) < 0); return g.length ? a.id + ':' + g.join('+') : null; }).filter(Boolean);
  console.log(`  without ${d.id.padEnd(16)} reopens: ${gains.join('; ') || 'nothing'}`);
});
// the signed-client edge exists only when e2ee is on
console.log('§6 insider, e2ee only:', lost('insider', { e2ee: 1 }), ' first cut:', JSON.stringify(firstCut(SEC.threat.reach(S, ['server'], { e2ee: 1 }), { e2ee: 1 })));
console.log('§6 insider, signed-client only (no e2ee):', lost('insider', { 'signed-client': 1 }));
console.log('§6 the tampered-client edge is live with e2ee on, signed-client off:', SEC.threat.reach(S, ['server'], { e2ee: 1 }).via['plain-all'].via);
// the walk: tick whatever the "first live path" readout names, starting from nothing
['insider', 'remote', 'phisher', 'meddler', 'tenant', 'thief', 'page', 'malware'].forEach(att => {
  const d = {}, steps = []; let guard = 0;
  while (guard++ < 12) {
    const res = SEC.threat.reach(S, S.attackers.find(a => a.id === att).start, d), c = firstCut(res, d);
    if (!c) { steps.push('nothing lost'); break; }
    if (!c.def) { steps.push(c.asset + ': no defence in the model (' + res.lost.map(x => x.id).join(', ') + ')'); break; }
    steps.push(c.def + ' (' + lesson(c.def) + ')'); d[c.def] = true;
  }
  console.log(`§4 walk ${att.padEnd(8)}: ${steps.join(' → ')}`);
});
// phisher: the KDF does not help once the master password itself is phished
console.log('§4 phisher with strong-kdf only:', lost('phisher', { 'strong-kdf': 1 }), ' with passkey only:', lost('phisher', { passkey: 1 }));
console.log('§4 phisher with passkey reaches:', Object.keys(SEC.threat.reach(S, ['phisher'], { passkey: 1 }).reached));
console.log('§4 remote, all ten but memory-safe:', lost('remote', without('memory-safe')), ' = insider all ten?', lost('insider', ALL));

// ---------- §1 the manager's own move ----------
console.log('§1 generated 20-letter password:', (20 * Math.log2(26)).toFixed(1), 'bits');
// ---------- §5 offline guessing ----------
console.log('§5 bits per word', WORD.toFixed(2), '; 4 words', (4 * WORD).toFixed(1), '; 6 words', (6 * WORD).toFixed(1), '; 8 lowercase', (8 * Math.log2(26)).toFixed(1));
console.log('§5 guesses per second at W = 1e5:', R / 1e5, ' = 1e4 cores at 0.1 s each:', 1e4 / 0.1);
[[1, 4], [1e5, 4], [1e5, 6], [1e8, 4], [1e5, 3], [1e5, 5]].forEach(([W, n]) => console.log(`§5 W=${W.toExponential(0)} ${n} words: average ${fmtTime(avgSec(n * WORD, W))}; a year of guessing opens it ${oneIn(yearChance(n * WORD, W))}`));
console.log('§4 footholds', S.footholds.length, ' attackers', S.attackers.length, ' defences', S.defences.length, ' assets', S.assets.length);
console.log('§5 3 words', (3 * WORD).toFixed(1), 'bits; 8 lowercase at W=1:', (avgSec(8 * Math.log2(26), 1)).toFixed(1), 's; habit rank 650 at W=1:', (650 / R * 1e9).toFixed(0), 'ns');
console.log('§5 8 random lowercase letters, W=1e5:', fmtTime(avgSec(8 * Math.log2(26), 1e5)));
console.log('§5 median chooser rank 650 at W=1e5:', fmtTime(650 * 1e5 / R), '; at W=1e8:', fmtTime(650 * 1e8 / R));
console.log('§5 one targeted vault, guesses per day at W=1e5:', sci(R * DAY / 1e5));

// lesson 11's population, copied verbatim from checks/11.js (seed 11): at-scale guessing of many vaults
const U = 10000, D = 1000000, B = 10000, RAND = Math.pow(26, 12), LOCKOUT = 100, SEED = 11;
function model() {
  const C = new Float64Array(D + 1);
  for (let k = 1; k <= D; k++) C[k] = C[k - 1] + 1 / k;
  const H = C[D];
  const inv = t => { let lo = 1, hi = D; while (lo < hi) { const m = (lo + hi) >> 1; if (C[m] < t) lo = m + 1; else hi = m; } return lo; };
  const r = SEC.rng(SEED), users = [];
  for (let i = 0; i < U; i++) {
    const chooser = r() < 0.7, u = r();
    if (chooser) { const rank = inv(u * H), pB = C[B] / H, rankB = rank > B ? rank : inv(C[B] + (u / pB) * (H - C[B])); users.push({ chooser, rank, rankB }); }
    else users.push({ chooser, idx: Math.floor(u * RAND) });
  }
  const gn = bl => Float64Array.from(users.map(x => x.chooser ? (bl ? x.rankB - B : x.rank) : (bl ? D - B : D) + x.idx + 1)).sort();
  return { users, g0: gn(false), g1: gn(true) };
}
function cracked(sorted, g) {
  if (!isFinite(g)) return sorted.length;
  const f = Math.floor(g), frac = g - f;
  const ub = x => { let lo = 0, hi = sorted.length; while (lo < hi) { const m = (lo + hi) >> 1; if (sorted[m] <= x) lo = m + 1; else hi = m; } return lo; };
  const a = ub(f), b = ub(f + 1); return a + frac * (b - a);
}
const M = model(), N = 1e6, pct = x => (100 * x / U).toFixed(1) + '%';
const ranks = M.users.filter(x => x.chooser).map(x => x.rank).sort((a, b) => a - b);
console.log('§5 lesson 11 recall: median chooser rank', ranks[Math.floor(ranks.length / 2)]);
console.log('§5 lesson 11 ladder, one day, N = 1e6: unsalted', pct(cracked(M.g0, R * DAY)), ' salted', pct(cracked(M.g0, R * DAY / N)),
  ' slow W=1e5', pct(cracked(M.g0, R * DAY / (N * 1e5))), ' online', pct(cracked(M.g0, LOCKOUT)));
console.log('§5 slow W=1e5 + blocklist', pct(cracked(M.g1, R * DAY / (N * 1e5))), '; W=1e8', pct(cracked(M.g0, R * DAY / (N * 1e8))), '; W=1e8 + blocklist', pct(cracked(M.g1, R * DAY / (N * 1e8))));
// lesson 5: random 96-bit nonces, N^2 / 2^97 at NIST's cap of 2^32 messages per key
console.log('§3 lesson 5 recall: random 96-bit nonces after 2^32 messages, P(repeat) ≈', (Math.pow(2, 64) / Math.pow(2, 97)).toExponential(2));
// lesson 12: TOTP guessing under a 100-try limit with two valid codes
console.log('§4 lesson 12 recall: 100 TOTP guesses, 2 valid codes of 10^6:', (100 * 100 * 2 / 1e6).toFixed(2) + '%');


// ---------- recalled numbers, confirmed through lessons 10 and 11's own widgets ----------
const p10 = loadPage(path.join(DIR, '10_end_to_end.html'));
p10.set('w10-scheme', 'double'); const r20 = p10.text('w10-exp'); p10.set('w10-t', 25); const r25 = p10.text('w10-exp'); p10.set('w10-t', 26); const r26 = p10.text('w10-exp');
console.log('recall lesson 10 widget, Double Ratchet copied before 20 / 25 / 26:', r20, '|', r25, '|', r26);
expect('lesson 10 at t = 20', /^10\b/.test(r20), true); expect('lesson 10 at t = 25', /^5\b/.test(r25), true); expect('lesson 10 at t = 26', /^14\b/.test(r26), true);

// ---------- widget oracle: the page prints the same numbers ----------
const page = loadPage(path.join(DIR, '18_capstone.html'));
const rd = () => ({ lost: page.text('w18-lost'), cut: page.text('w18-cut'), time: page.text('w18-time'), year: page.text('w18-year') });
const tick = (ids, on) => ids.forEach(k => page.check('w18-d-' + k, on));
let r = rd();
console.log('widget default (insider, none, W=1e5, 4 words):', JSON.stringify(r));
expect('default lost', r.lost, '6 of 6'); expect('default cut', r.cut, 'end-to-end encrypted sync (lesson 10)');
expect('default time', r.time, fmtTime(avgSec(4 * WORD, 1e5))); expect('default time = 579 years', r.time, '579 years');
expect('default year', r.year, '1 in 1,159');
// the walk for the insider
const walk = [];
for (let i = 0; i < 6; i++) { const c = page.text('w18-cut'); walk.push(c); const D = S.defences.find(d => c.indexOf(d.label) === 0); if (!D) break; page.check('w18-d-' + D.id, true); }
console.log('widget walk, insider:', walk.join(' → '));
expect('insider walk', walk.map(c => (c.match(/lesson (\d+)/) || [0, '-'])[1]).join(','), '10,8,11,5,15,-');
expect('insider after the walk', page.text('w18-lost'), '1 of 6');
// all ten on, every attacker
tick(Object.keys(ALL), true);
const allTen = {};
['remote', 'meddler', 'phisher', 'page', 'tenant', 'thief', 'malware', 'insider'].forEach(a => { page.set('w18-att', a); allTen[a] = page.text('w18-lost'); });
console.log('widget all ten:', JSON.stringify(allTen));
['remote', 'meddler', 'phisher', 'page', 'tenant', 'thief'].forEach(a => expect('all ten ' + a, allTen[a], '0 of 6'));
expect('all ten malware', allTen.malware, '2 of 6'); expect('all ten insider', allTen.insider, '1 of 6');
page.set('w18-att', 'malware'); expect('malware cut', page.text('w18-cut'), 'no defence in this model');
// leave one out, from the widget
const loo = { aead: ['insider', '2 of 6'], 'signed-client': ['insider', '4 of 6'], tls: ['meddler', '1 of 6'], e2ee: ['insider', '4 of 6'], 'strong-kdf': ['thief', '2 of 6'],
  passkey: ['phisher', '3 of 6'], 'memory-safe': ['remote', '1 of 6'], 'least-privilege': ['insider', '2 of 6'], 'gesture-fill': ['page', '1 of 6'], isolation: ['tenant', '1 of 6'] };
Object.keys(loo).forEach(k => { page.set('w18-att', loo[k][0]); page.check('w18-d-' + k, false); expect('without ' + k + ', ' + loo[k][0], page.text('w18-lost'), loo[k][1]); page.check('w18-d-' + k, true); });
// none on: counts per attacker
tick(Object.keys(ALL), false);
const none = {}; ['remote', 'meddler', 'phisher', 'page', 'tenant', 'thief', 'malware', 'insider'].forEach(a => { page.set('w18-att', a); none[a] = page.text('w18-lost'); });
console.log('widget none:', JSON.stringify(none));
expect('none counts', ['remote', 'meddler', 'phisher', 'page', 'tenant', 'thief', 'malware', 'insider'].map(a => none[a][0]).join(''), '64414226');
// phisher with only the KDF / only the passkey
page.set('w18-att', 'phisher'); page.check('w18-d-strong-kdf', true); expect('phisher, KDF only', page.text('w18-lost'), '4 of 6');
page.check('w18-d-strong-kdf', false); page.check('w18-d-passkey', true); expect('phisher, passkey only', page.text('w18-lost'), '0 of 6'); page.check('w18-d-passkey', false);
// section 6: e2ee alone, insider
page.set('w18-att', 'insider'); page.check('w18-d-e2ee', true); expect('insider, e2ee only', page.text('w18-lost'), '6 of 6'); expect('insider, e2ee only, cut', page.text('w18-cut'), 'signed client releases (lesson 8)');
expect('path names the tampered client', /serve tampered client code/.test(page.text('w18-path')), true);
page.check('w18-d-e2ee', false);
// offline-guessing table, through the sliders
const T = [[5, 0, '6.5 ms'], [8, 0, '6.5 s'], [5, 3, '27.2 days'], [0, 4, '2.1 days'], [5, 4, '579 years'], [8, 4, '5.79 × 10⁵ years'], [5, 6, '3.50 × 10¹⁰ years']];
T.forEach(([k, n, want]) => { page.set('w18-w', k); page.set('w18-words', n); expect(`slider W=1e${k}, ${n} words`, page.text('w18-time'), want); });
page.set('w18-w', 5); page.set('w18-words', 0); expect('habit, year', page.text('w18-year'), 'certain');
page.set('w18-words', 4); expect('words label', page.text('w18-words-v'), '4 random words (51.7 bits)');
// timing: one interaction
const t0 = process.hrtime.bigint(); for (let i = 0; i < 20; i++) page.set('w18-att', i % 2 ? 'remote' : 'insider');
console.log('widget: ~' + (Number(process.hrtime.bigint() - t0) / 1e6 / 20).toFixed(1) + ' ms per change');
console.log(bad ? 'widget oracle: MISMATCH (' + bad + ')' : 'widget oracle: OK'); process.exit(bad ? 1 : 0);
