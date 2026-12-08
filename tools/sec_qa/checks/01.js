// checks/01.js — every number lesson 01 quotes, plus a widget oracle. Run: node tools/sec_qa/checks/01.js
'use strict';
const path = require('path');
const SEC = require('../../../all_lessons/security/sec_lab.js');
const { loadPage } = require('../../chain/dom_probe.js');
const S = SEC.systems.notes, ALL = { 'encrypt-link': 1, 'encrypt-disk': 1, 'second-factor': 1, 'least-privilege': 1 };
const P = (p, n) => (100 * (1 - Math.pow(1 - p, n))).toFixed(1) + '%';
console.log('§4 weakest link (p = 1%): n=1', P(0.01, 1), ' n=20', P(0.01, 20), ' n=100', P(0.01, 100), ' n for 50%:', Math.ceil(Math.log(0.5) / Math.log(0.99)));
console.log('§4 p = 0.1%, n = 100:', P(0.001, 100));
const lost = (a, d) => SEC.threat.reach(S, S.attackers.find(x => x.id === a).start, d || {}).lost.map(x => x.id);
console.log('§5 eavesdropper:', lost('eavesdropper'), ' with encrypt-link:', lost('eavesdropper', { 'encrypt-link': 1 }));
console.log('§5 meddler with encrypt-link:', lost('meddler', { 'encrypt-link': 1 }));
console.log('§5 stranger:', lost('stranger').length, 'of', S.assets.length, ' with least-privilege:', lost('stranger', { 'least-privilege': 1 }).length, lost('stranger', { 'least-privilege': 1 }));
console.log('§5 phisher:', lost('phisher').length, ' with second-factor:', lost('phisher', { 'second-factor': 1 }).length);
console.log('§5 everyone, all four defences:', lost('everyone', ALL).length, lost('everyone', ALL));
// widget oracle: the page prints the same numbers
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/security/01_what_secure_means.html'));
const out = [];
out.push(['default n=20 p=1% stranger', page.text('w01-pr'), page.text('w01-lost')]);
page.set('w01-n', 100); out.push(['n=100', page.text('w01-pr')]);
page.set('w01-att', 'everyone'); ['encrypt-link', 'encrypt-disk', 'second-factor', 'least-privilege'].forEach(k => page.check('w01-d-' + k, true));
out.push(['everyone + all four', page.text('w01-lost'), page.text('w01-path')]);
out.forEach(r => console.log('widget:', r.join(' | ')));
const okW = out[0][1] === '18.2%' && out[0][2] === '6 of 7' && out[1][1] === '63.4%' && out[2][1] === '6 of 7';
console.log(okW ? 'widget oracle: OK' : 'widget oracle: MISMATCH'); process.exit(okW ? 0 : 1);
