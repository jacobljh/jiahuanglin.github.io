// Exemplar review, lesson 01: recompute every number the page quotes, independently of checks/01.js.
// Uses only the toy's graph data (SEC.systems.notes); the reachability walk below is written here.
'use strict';
const path = require('path');
const SEC = require(path.join(__dirname, '../../../all_lessons/security/sec_lab.js'));
const S = SEC.systems.notes;

// --- weakest-link arithmetic ---
const pAny = (p, n) => 1 - Math.pow(1 - p, n);
const pct = (x) => (100 * x).toFixed(1) + '%';
console.log('p=1%  n=1   safe', pct(1 - pAny(0.01, 1)));
console.log('p=1%  n=20 ', pct(pAny(0.01, 20)), '(page 18.2%)');
let n50 = 1; while (pAny(0.01, n50) < 0.5) n50++;
console.log('p=1%  first n past 50%:', n50, pct(pAny(0.01, n50)), 'n-1:', pct(pAny(0.01, n50 - 1)), '(page 69)');
console.log('p=1%  n=100', pct(pAny(0.01, 100)), '(page 63.4%)');
console.log('p=0.1% n=100', pct(pAny(0.001, 100)), '(page 9.5%)');

// --- my own reachability (fixed point over edges; no AND/requires edges exist in this graph) ---
if (S.edges.some((e) => Array.isArray(e.from) || e.requires)) throw new Error('notes graph has AND/requires edges');
function myReach(start, def) {
  const held = new Set(start);
  for (let grew = true; grew;) {
    grew = false;
    for (const e of S.edges) {
      const cut = (e.blockedBy || []).some((d) => def.includes(d));
      if (!cut && held.has(e.from) && !held.has(e.to)) { held.add(e.to); grew = true; }
    }
  }
  const lost = S.assets.filter((a) => !(a.blockedBy || []).some((d) => def.includes(d)) && a.at.some((f) => held.has(f)));
  return { held, lost };
}
const att = (id) => S.attackers.find((a) => a.id === id).start;
const ALL = ['encrypt-link', 'encrypt-disk', 'second-factor', 'least-privilege'];
function show(label, id, def) {
  const r = myReach(att(id), def);
  console.log(label.padEnd(44), r.lost.length + ' of ' + S.assets.length, '| footholds', r.held.size, '|', r.lost.map((a) => a.id).join(', '));
  return r;
}
show('eavesdropper, none', 'eavesdropper', []);
show('eavesdropper, encrypt-link', 'eavesdropper', ['encrypt-link']);
show('meddler, none', 'meddler', []);
show('meddler, encrypt-link', 'meddler', ['encrypt-link']);
show('thief, none', 'thief', []);
show('thief, encrypt-disk', 'thief', ['encrypt-disk']);
show('stranger, none', 'stranger', []);
show('stranger, least-privilege', 'stranger', ['least-privilege']);
show('phisher, none', 'phisher', []);
show('phisher, second-factor', 'phisher', ['second-factor']);
show('everyone, none', 'everyone', []);
const evAll = show('everyone, all four', 'everyone', ALL);
// which attackers account for the losses with all four defences on
for (const a of ['eavesdropper', 'meddler', 'thief', 'stranger', 'phisher']) show('  alone with all four: ' + a, a, ALL);
console.log('blast radius from server, none:', myReach(['server'], []).lost.length, ' least-privilege:', myReach(['server'], ['least-privilege']).lost.length);
console.log('asset count', S.assets.length);

// --- widget, at every setting the prose names ---
const { loadPage } = require(path.join(__dirname, '../../chain/dom_probe.js'));
const pg = loadPage(path.join(__dirname, '../../../all_lessons/security/01_what_secure_means.html'));
const DEFS = ['encrypt-link', 'encrypt-disk', 'second-factor', 'least-privilege'];
function at(att, defs, n, pIdx) {
  pg.set('w01-n', n || 20); pg.set('w01-p', pIdx === undefined ? 2 : pIdx); pg.set('w01-att', att);
  DEFS.forEach((k) => pg.check('w01-d-' + k, defs.includes(k)));
  console.log('widget', att.padEnd(12), (defs.join('+') || 'none').padEnd(48), '| pr', pg.text('w01-pr'), '| p-label', pg.text('w01-p-v'), '| lost', pg.text('w01-lost'),
    '| blast', pg.text('w01-blast'), '| reach', pg.text('w01-reach'), '|', pg.text('w01-path'));
}
console.log('initial (untouched) select value:', pg.value('w01-att'), pg.text('w01-lost'));
at('stranger', []); at('stranger', [], 100); at('stranger', [], 69); at('stranger', [], 100, 0); at('stranger', [], 1);
at('eavesdropper', []); at('eavesdropper', ['encrypt-link']);
at('meddler', []); at('meddler', ['encrypt-link']);
at('thief', []); at('thief', ['encrypt-disk']);
at('stranger', ['least-privilege']);
at('phisher', []); at('phisher', ['second-factor']);
at('everyone', DEFS);
