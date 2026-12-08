// checks/08.js — every number lesson 08 quotes, plus a widget oracle. Run: node tools/sec_qa/checks/08.js
'use strict';
const path = require('path');
const SEC = require('../../../all_lessons/security/sec_lab.js');
// ---- the widget's model, copied exactly ----
const KEY = {
  root: SEC.rsa.keygen(1009, 1013, 65537), inter: SEC.rsa.keygen(1019, 1021, 65537), shop: SEC.rsa.keygen(1031, 1033, 65537),
  mallory: SEC.rsa.keygen(1039, 1049, 65537), rogue: SEC.rsa.keygen(1051, 1061, 65537), old: SEC.rsa.keygen(1063, 1069, 65537) };
const STORE = { 'Toy Root CA': KEY.root };            // the browser's root store
const enc = c => [c.serial, c.subject, c.key.n, c.key.e, c.nb, c.na, c.issuer].join('|');
const H = (c, issuerKey) => BigInt(SEC.toyHash(enc(c), 19)) % issuerKey.n;
function issue(serial, subject, key, nb, na, issuer, issuerKey) {
  const c = { serial, subject, key: { n: key.n, e: key.e }, nb, na, issuer };
  c.sig = SEC.rsa.sign(H(c, issuerKey), issuerKey); return c;
}
const SCEN = ['valid', 'wrongname', 'expired', 'revoked', 'unknownroot', 'swapped', 'misissued'];
const cache = {};
function build(L) {
  if (cache[L]) return cache[L];
  const inter = issue(2, 'Toy Intermediate CA', KEY.inter, -1000, 2000, 'Toy Root CA', KEY.root);
  const shop = issue(101, 'shop.example', KEY.shop, 0, L, 'Toy Intermediate CA', KEY.inter);
  const swapped = Object.assign({}, shop, { key: { n: KEY.mallory.n, e: KEY.mallory.e } });
  const rogueInter = issue(7, 'Toy Intermediate CA', KEY.rogue, -1000, 2000, 'Mallory Root CA', KEY.rogue);
  const C = {
    valid: [shop, inter],
    wrongname: [issue(102, 'other.example', KEY.mallory, 0, L, 'Toy Intermediate CA', KEY.inter), inter],
    expired: [issue(77, 'shop.example', KEY.old, -L - 30, -30, 'Toy Intermediate CA', KEY.inter), inter],
    revoked: [issue(103, 'shop.example', KEY.shop, 0, L, 'Toy Intermediate CA', KEY.inter), inter],
    unknownroot: [issue(104, 'shop.example', KEY.mallory, 0, L, 'Toy Intermediate CA', KEY.rogue), rogueInter],
    swapped: [swapped, inter],
    misissued: [issue(105, 'shop.example', KEY.mallory, 0, L, 'Toy Intermediate CA', KEY.inter), inter] };
  const crl = { issuer: 'Toy Intermediate CA', serials: [103] };
  crl.sig = SEC.rsa.sign(BigInt(SEC.toyHash('CRL|' + crl.serials.join(','), 19)) % KEY.inter.n, KEY.inter);
  const ctOwnerExpects = [77, 101, 103];                 // serials shop.example's owner actually requested
  // the public log: every certificate the trusted intermediate really issued (logs accept only chains to known roots)
  const log = ['valid', 'wrongname', 'expired', 'revoked', 'misissued'].map(k => enc(C[k][0]) + '#' + C[k][0].sig);
  return (cache[L] = { C, crl, ctOwnerExpects, log });
}
const CHECKS = ['chain ends at a root in the store', "intermediate's signature (by the root)", "leaf's signature (by the intermediate)",
  'name matches shop.example', 'inside the validity dates', 'not revoked'];
function validate(scen, today, L) {
  const B = build(L), [leaf, inter] = B.C[scen], root = STORE[inter.issuer];
  const crlOk = SEC.rsa.verify(BigInt(SEC.toyHash('CRL|' + B.crl.serials.join(','), 19)) % KEY.inter.n, B.crl.sig, KEY.inter);
  const r = [];
  r.push(!!root);
  r.push(!!root && SEC.rsa.verify(H(inter, root), inter.sig, root));
  r.push(SEC.rsa.verify(H(leaf, inter.key), leaf.sig, inter.key));
  r.push(leaf.subject === 'shop.example');
  r.push(today >= leaf.nb && today <= leaf.na && today >= inter.nb && today <= inter.na);
  r.push(!(crlOk && B.crl.serials.indexOf(leaf.serial) >= 0));
  const first = r.indexOf(false);
  const inLog = B.log.indexOf(enc(leaf) + '#' + leaf.sig) >= 0;
  const logged = !inLog ? 'not in any public log' : leaf.subject !== 'shop.example' ? 'logged, for another name'
    : B.ctOwnerExpects.indexOf(leaf.serial) >= 0 ? 'logged; the owner expected it' : "logged; the owner's monitor flags it";
  return { r, first, verdict: first < 0 ? 'accepted' : 'rejected', why: first < 0 ? 'all six checks pass' : CHECKS[first], leaf, logged,
    usable: Math.max(0, L - today) };
}
// ---- numbers ----
console.log('§3 scenario verdicts (today = 100, lifetime 398):');
SCEN.forEach(s => { const v = validate(s, 100, 398); console.log(`  ${s.padEnd(12)} ${v.verdict.padEnd(9)} first failing: ${v.first < 0 ? '-' : v.why}; log: ${v.logged}`); });
console.log('§3 valid chain at day 399 with lifetime 398:', validate('valid', 399, 398).why, '; lifetime 47 at day 100:', validate('valid', 100, 47).why);
const B = build(398), leaf = B.C.valid[0];
console.log(`§2 toy leaf: serial ${leaf.serial}, n=${leaf.key.n}, hash ${H(leaf, KEY.inter)}, signature by intermediate ${leaf.sig}`);
console.log('§2 toy keys: root n', KEY.root.n, 'intermediate n', KEY.inter.n, 'shop n', KEY.shop.n, 'Mallory n', KEY.mallory.n);
// §4 lifetimes: a key stolen at a uniformly random time in [0, L] stays usable L - t days; mean L/2
[398, 47].forEach(L => {
  let s = 0; for (let t = 0; t < L; t++) s += (L - t - 0.5); // midpoint sum = exact mean of a uniform theft time
  console.log(`§4 lifetime ${L} d: worst case ${L} d, average ${(s / L).toFixed(1)} d (= L/2 = ${L / 2})`);
});
console.log('§4 ratio 398/47 =', (398 / 47).toFixed(1));
console.log('§4 widget default (today 100, 398): usable', validate('valid', 100, 398).usable, 'd; at 47-day lifetime, today 20:', validate('valid', 20, 47).usable);

// ---- widget oracle ----
const { loadPage } = require('../../chain/dom_probe.js');
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/security/08_certificates.html'));
const out = {}; let okAll = true;
SCEN.forEach(s => {
  page.set('w08-scen', s);
  const v = validate(s, 100, 398), got = [page.text('w08-verdict'), page.text('w08-first'), page.text('w08-log')];
  out[s] = got.join(' | ');
  if (got[0] !== v.verdict || got[1] !== (v.first < 0 ? 'none' : v.why)) okAll = false;
});
Object.keys(out).forEach(k => console.log('widget', k.padEnd(12), out[k]));
page.set('w08-scen', 'valid'); page.set('w08-today', 399);
const exp = page.text('w08-first'), u0 = page.text('w08-usable');
page.set('w08-life', '47'); page.set('w08-today', 20);
const u1 = page.text('w08-usable'), avg = page.text('w08-avg');
console.log('widget day 399:', exp, '|', u0, '; lifetime 47, day 20:', u1, '|', avg);
okAll = okAll && exp === CHECKS[4] && u0.indexOf('0') === 0 && u1.indexOf('27') === 0 && avg.indexOf('23.5') === 0;
console.log(okAll ? 'widget oracle: OK' : 'widget oracle: MISMATCH'); process.exit(okAll ? 0 : 1);
