// Independent re-derivation of every number quoted in lesson 16 (reviewer; does not use checks/16.js).
'use strict';
const path = require('path'), crypto = require('crypto');
const ROOT = path.resolve(__dirname, '../../..');
const SEC = require(path.join(ROOT, 'all_lessons/security/sec_lab.js'));
const { loadPage } = require(path.join(ROOT, 'tools/chain/dom_probe.js'));
let bad = 0;
function chk(label, got, want) { const ok = String(got) === String(want); if (!ok) bad++; console.log((ok ? 'agree   ' : 'DISAGREE') + '  ' + label + ' : computed ' + JSON.stringify(got) + ' | page ' + JSON.stringify(want)); }
// my own SQL tokenizer (a different formulation from the page's single regex): literal, word, number, one symbol
function toks(q) {
  const out = []; let i = 0;
  while (i < q.length) {
    const c = q[i];
    if (/\s/.test(c)) { i++; continue; }
    if (c === "'") { const j = q.indexOf("'", i + 1); if (j < 0) { out.push("'"); i++; } else { out.push(q.slice(i, j + 1)); i = j + 1; } continue; }
    let m = /^[A-Za-z_]+|^\d+/.exec(q.slice(i)); if (m) { out.push(m[0]); i += m[0].length; continue; }
    out.push(c); i++;
  }
  return out;
}
const pre = "SELECT * FROM notes WHERE owner = ";
const q = s => toks(pre + "'" + s + "'");
chk('alice tokens', q('alice').length, 8);
chk("O'Brien tokens", q("O'Brien").length, 10);
chk("O'Brien token 8,9,10", q("O'Brien").slice(7).join(' '), "'O' Brien '");
chk('injection tokens', q("bob' OR owner = 'alice").length, 12);
chk('injection tail', q("bob' OR owner = 'alice").slice(5).join(' '), "owner = 'bob' OR owner = 'alice'");
chk('param shape tokens', toks(pre + '?').length, 8);
const T = ['alice', 'bob', "O'Brien", 'carol'];
chk('injection rows', T.filter(o => o === 'bob' || o === 'alice').length, 2);
chk('param rows O\'Brien', T.filter(o => o === "O'Brien").length, 1);
chk('param rows injection', T.filter(o => o === "bob' OR owner = 'alice").length, 0);
// HTML: count tag/text/script tokens with my own scanner
function htoks(s) {
  const out = []; let i = 0;
  while (i < s.length) {
    if (s[i] === '<' && /[A-Za-z\/]/.test(s[i + 1] || '')) {
      const j = s.indexOf('>', i); const tag = s.slice(i, j + 1); out.push(tag); i = j + 1;
      if (/^<script/i.test(tag)) { const k = s.toLowerCase().indexOf('</script>', i); if (k > i) out.push('[script body]'); i = k; }
    } else { let j = s.indexOf('<', i + 1); if (j < 0) j = s.length; out.push(s.slice(i, j)); i = j; }
  }
  return out;
}
const page_ = s => '<p>Hello, ' + s + '</p>';
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
chk('Ada tokens', htoks(page_('Ada')).length, 3);
chk('<b>hi</b> tokens', htoks(page_('<b>hi</b>')).length, 6);
chk('script tokens', htoks(page_("<script>[attacker's code]</script>")).length, 6);
chk('escaped <b>hi</b>', esc('<b>hi</b>'), '&lt;b&gt;hi&lt;/b&gt;');
for (const s of ['Ada', '<b>hi</b>', "<script>[attacker's code]</script>"]) chk('escaped tokens ' + s, htoks(page_(esc(s))).length, 3);
// cookie and token
const r = SEC.rng(16), b = Buffer.alloc(8); for (let i = 0; i < 8; i++) b[i] = Math.floor(r() * 256);
const sess = b.toString('hex');
chk('session cookie', sess, '0c5ac0a2e595be97');
chk('token', crypto.createHmac('sha256', 'toy server key').update(sess).digest('hex').slice(0, 16), '6a89a12706176f9a');
chk('2^-64', (2 ** -64).toExponential(2), '5.42e-20');
// widget
const page = loadPage(path.join(ROOT, 'all_lessons/security/16_the_web.html'));
const rd = () => ['w16-in-v', 'w16-cross', 'w16-tok', 'w16-out'].map(id => page.text(id)).join(' | ');
for (const sc of ['sql', 'html', 'csrf']) for (const d of [false, true]) for (const k of [0, 1, 2]) {
  page.set('w16-sc', sc); page.check('w16-def', d); page.set('w16-in', k); console.log(' ', sc, d ? 'def' : '   ', k, rd());
}
const W = (sc, d, k) => { page.set('w16-sc', sc); page.check('w16-def', d); page.set('w16-in', k); return [page.text('w16-tok'), page.text('w16-out')]; };
chk('w sql alice', W('sql', false, 0).join(' / '), '8 tokens / 1 row: alice');
chk("w sql O'Brien", W('sql', false, 1)[0], '10 tokens'); chk("w sql O'Brien err", W('sql', false, 1)[1], 'syntax error near token 9 (Brien)');
chk('w sql inj', W('sql', false, 2).join(' / '), '12 tokens / 2 rows: alice, bob');
chk("w param O'Brien", W('sql', true, 1).join(' / '), "8 + 1 bound value / 1 row: O'Brien");
chk('w param inj', W('sql', true, 2).join(' / '), '8 + 1 bound value / 0 rows');
chk('w html Ada', W('html', false, 0)[0], '3 tokens'); chk('w html b', W('html', false, 1)[0], '6 tokens'); chk('w html script', W('html', false, 2)[0], '6 tokens, one a script');
for (const k of [0, 1, 2]) chk('w html esc ' + k, W('html', true, k)[0], '3 tokens');
chk('w csrf own', W('csrf', false, 0)[1], 'transfer made: the user asked');
chk('w csrf forged', W('csrf', false, 1)[1], 'transfer made: forged');
chk('w csrf link', W('csrf', false, 2)[1], 'home page, logged in: nothing changes');
chk('w csrf def forged', W('csrf', true, 1).join(' / '), 'cookie withheld / rejected: no session cookie');
chk('w csrf def link', W('csrf', true, 2)[1], 'home page, logged in: nothing changes');
chk('w csrf def own', W('csrf', true, 0)[1], 'transfer made: the user asked');
console.log(bad ? bad + ' DISAGREE' : 'ALL AGREE');
