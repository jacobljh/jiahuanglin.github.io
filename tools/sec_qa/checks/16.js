// checks/16.js — every number lesson 16 quotes, plus a widget oracle. Run: node tools/sec_qa/checks/16.js
// Everything here runs on toy parsers over fixed toy strings: a 4-row "notes" table and a SQL-like tokenizer, a toy
// HTML tokenizer, and a toy browser cookie rule (SameSite None / Lax as in the 6265bis draft). Nothing is executed.
'use strict';
const path = require('path');
const SEC = require('../../../all_lessons/security/sec_lab.js');
// ---- the widget's model, copied ----
const SQL_IN = ['alice', "O'Brien", "bob' OR owner = 'alice"];
const HTML_IN = ['Ada', '<b>hi</b>', "<script>[attacker's code]</" + 'script>'];
const TABLE = [['alice', 'dentist on Tuesday'], ['bob', 'gift idea: a kite'], ["O'Brien", 'call the plumber'], ['carol', 'book the train']];
function sqlTokens(q) {
  const re = /'[^']*'|[A-Za-z_]+|\d+|[=*(),;?]|\S/g, out = []; let m;
  while ((m = re.exec(q))) {
    const t = m[0], kind = t === "'" ? 'stray' : t[0] === "'" ? 'string' : /^(SELECT|FROM|WHERE|OR|AND)$/.test(t) ? 'keyword' : /^[A-Za-z_]+$/.test(t) ? 'name' : t === '?' ? 'param' : 'symbol';
    out.push({ t, kind, a: m.index, b: m.index + t.length });
  }
  return out;
}
function sqlRun(toks, bound) { // SELECT * FROM notes WHERE cmp (OR cmp)* ; cmp := operand = operand
  const want = ['SELECT', '*', 'FROM', 'notes', 'WHERE'];
  for (let i = 0; i < 5; i++) if (!toks[i] || toks[i].t !== want[i]) return { error: 'syntax error near token ' + (i + 1) };
  let i = 5; const ors = [];
  function operand() {
    const k = toks[i];
    if (!k) return null;
    if (k.kind === 'string') { i++; return { lit: k.t.slice(1, -1) }; }
    if (k.kind === 'param') { i++; return { lit: bound }; }
    if (k.t === 'owner') { i++; return { col: 0 }; }
    return null;
  }
  for (;;) {
    const l = operand(); if (!l) return { error: 'syntax error near token ' + (i + 1) + ' (' + (toks[i] ? toks[i].t : 'end') + ')' };
    if (!toks[i] || toks[i].t !== '=') return { error: 'syntax error near token ' + (i + 1) + ' (' + (toks[i] ? toks[i].t : 'end') + ')' };
    i++;
    const r = operand(); if (!r) return { error: 'syntax error near token ' + (i + 1) + ' (' + (toks[i] ? toks[i].t : 'end') + ')' };
    ors.push([l, r]);
    if (i === toks.length) break;
    if (toks[i].t !== 'OR') return { error: 'syntax error near token ' + (i + 1) + ' (' + toks[i].t + ')' };
    i++;
  }
  const val = (o, row) => o.col !== undefined ? row[o.col] : o.lit;
  return { rows: TABLE.filter(row => ors.some(([l, r]) => val(l, row) === val(r, row))) };
}
function sql(input, param) {
  const pre = 'SELECT * FROM notes WHERE owner = ', q = param ? pre + '?' : pre + "'" + input + "'";
  const toks = sqlTokens(q), a = pre.length + 1, b = a + input.length;
  const res = sqlRun(toks, param ? input : undefined);
  // did the input's characters end up anywhere except inside one string literal that holds all of them?
  const crossed = !param && toks.some(k => k.b > a && k.a < b && !(k.kind === 'string' && k.a <= a - 1 && k.b >= b + 1));
  return { q, toks, res, crossed, bound: param ? 1 : 0 };
}
function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function htmlTokens(s) {
  const out = [], re = /<\/?[A-Za-z][^>]*>|[^<]+|</g; let m, inScript = false, scriptStart = -1;
  while ((m = re.exec(s))) {
    const t = m[0];
    if (inScript) {
      if (/^<\/script>$/i.test(t)) { out.push({ t: s.slice(scriptStart, m.index), kind: 'script', a: scriptStart, b: m.index }); out.push({ t, kind: 'tag', a: m.index, b: m.index + t.length }); inScript = false; }
      continue;
    }
    const kind = t[0] === '<' && t.length > 1 ? 'tag' : 'text';
    out.push({ t, kind, a: m.index, b: m.index + t.length });
    if (/^<script\b/i.test(t)) { inScript = true; scriptStart = m.index + t.length; }
  }
  return out.filter(k => k.kind !== 'script' || k.t.length);
}
function html(input, escape) {
  const pre = '<p>Hello, ', v = escape ? esc(input) : input, s = pre + v + '</p>', toks = htmlTokens(s), a = pre.length, b = a + v.length;
  const crossed = toks.some(k => k.b > a && k.a < b && k.kind !== 'text');
  return { s, toks, crossed, scripts: toks.filter(k => k.kind === 'script').length };
}
const REQ = [
  { label: 'form on bank.example itself', from: 'https://bank.example', site: 'same', method: 'POST', path: '/transfer', token: true, top: true },
  { label: 'hidden form on evil.example, auto-submitted', from: 'https://evil.example', site: 'cross', method: 'POST', path: '/transfer', token: false, top: true },
  { label: 'link on evil.example to bank.example', from: 'https://evil.example', site: 'cross', method: 'GET', path: '/', token: false, top: true }];
function cookieSent(samesite, q) { // 6265bis: None always; Lax same-site, or cross-site top-level navigation with a safe method; Strict same-site only
  if (samesite === 'None') return true;
  if (q.site === 'same') return true;
  return samesite === 'Lax' && q.top && (q.method === 'GET' || q.method === 'HEAD');
}
function csrf(i, defence) {
  const q = REQ[i], samesite = defence ? 'Lax' : 'None', cookie = cookieSent(samesite, q);
  if (q.method === 'GET') return { q, cookie, samesite, accepted: true, moved: false, outcome: cookie ? 'home page, logged in: nothing changes' : 'home page, logged out' };
  const ok = cookie && (!defence || q.token);
  return { q, cookie, samesite, accepted: ok, moved: ok, forged: ok && q.site === 'cross', outcome: ok ? (q.site === 'cross' ? 'transfer made: forged' : 'transfer made: the user asked') : (cookie ? 'rejected: token missing' : 'rejected: no session cookie') };
}
// ---- numbers ----
const origins = ['https://bank.example/account', 'http://bank.example/', 'https://bank.example:8443/', 'https://shop.bank.example/', 'https://bank.example.test/'];
const base = new URL('https://bank.example/').origin;
origins.forEach(u => { const o = new URL(u); console.log(`§1 ${u.padEnd(30)} origin ${o.origin.padEnd(28)} same as https://bank.example? ${o.origin === base}`); });
SQL_IN.forEach(inp => [false, true].forEach(p => {
  const R = sql(inp, p);
  console.log(`§2 SQL ${p ? 'parameterised' : 'concatenated '} input ${JSON.stringify(inp).padEnd(26)} tokens ${R.toks.length}${p ? ' + 1 bound value' : ''}; crossed ${R.crossed}; ` + (R.res.error ? R.res.error : 'rows ' + R.res.rows.length + ' [' + R.res.rows.map(r => r[0]).join(', ') + ']'));
}));
console.log('§2 token stream, concatenated, input 3:', sql(SQL_IN[2], false).toks.map(k => k.t).join(' | '));
HTML_IN.forEach(inp => [false, true].forEach(e => {
  const R = html(inp, e);
  console.log(`§3 HTML ${e ? 'escaped  ' : 'unescaped'} input ${JSON.stringify(inp).padEnd(36)} tokens ${R.toks.length} (${R.toks.map(k => k.kind).join(',')}); crossed ${R.crossed}; script tokens ${R.scripts}`);
}));
console.log('§3 escape("<b>hi</b>") =', esc('<b>hi</b>'));
[false, true].forEach(d => REQ.forEach((q, i) => { const R = csrf(i, d); console.log(`§4 defence ${d ? 'on ' : 'off'} (SameSite=${R.samesite}${d ? ', token checked' : ''}) ${q.label.padEnd(44)} cookie sent ${R.cookie}; ${R.outcome}`); }));
const rs = SEC.rng(16), sess = SEC.hex(Uint8Array.from({ length: 8 }, () => SEC.randInt(rs, 256)));
const tok = SEC.hex(SEC.hmac('toy server key', sess)).slice(0, 16);
console.log('§4 toy session cookie', sess, '; toy anti-CSRF token = first 64 bits of HMAC(server key, session) =', tok, '; guess chance per try 2^-64 =', Math.pow(2, -64).toExponential(2));
// ---- widget oracle ----
const { loadPage } = require('../../chain/dom_probe.js');
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/security/16_the_web.html'));
const out = {};
const read = () => [page.text('w16-cross'), page.text('w16-tok'), page.text('w16-out')];
page.set('w16-in', 0); out.sql0 = read();
page.set('w16-in', 1); out.sql1 = read();
page.set('w16-in', 2); out.sql2 = read();
page.check('w16-def', true); out.sql2p = read();
page.set('w16-in', 1); out.sql1p = read();
page.set('w16-sc', 'html'); page.check('w16-def', false); page.set('w16-in', 2); out.html2 = read();
page.check('w16-def', true); out.html2e = read();
page.set('w16-sc', 'csrf'); page.check('w16-def', false); page.set('w16-in', 1); out.csrf1 = read();
page.check('w16-def', true); out.csrf1d = read();
page.set('w16-in', 2); out.csrf2d = read();
console.log('widget:', JSON.stringify(out, null, 0));
const S2 = sql(SQL_IN[2], false), S1 = sql(SQL_IN[1], false), H2 = html(HTML_IN[2], false);
const ok = out.sql0[0].indexOf('no') === 0 && out.sql0[1].indexOf('8') === 0
  && out.sql1[0].indexOf('yes') === 0 && out.sql1[1].indexOf(String(S1.toks.length)) === 0 && out.sql1[2].indexOf('syntax error') >= 0
  && out.sql2[0].indexOf('yes') === 0 && out.sql2[1].indexOf(String(S2.toks.length)) === 0 && out.sql2[2].indexOf(S2.res.rows.length + ' rows') === 0
  && out.sql2p[0].indexOf('no') === 0 && out.sql2p[1].indexOf('8 + 1 bound') === 0 && out.sql2p[2].indexOf('0 rows') === 0
  && out.sql1p[2].indexOf('1 row') === 0
  && out.html2[0].indexOf('yes') === 0 && out.html2[1].indexOf(String(H2.toks.length)) === 0
  && out.html2e[0].indexOf('no') === 0 && out.html2e[1].indexOf('3') === 0
  && out.csrf1[2].indexOf('transfer made: forged') === 0 && out.csrf1d[2].indexOf('rejected: no session cookie') === 0 && out.csrf2d[2].indexOf('home page, logged in') === 0;
console.log(ok ? 'widget oracle: OK' : 'widget oracle: MISMATCH'); process.exit(ok ? 0 : 1);
