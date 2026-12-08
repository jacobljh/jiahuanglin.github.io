// review/10_recheck.js — independent re-derivation of lesson 10's numbers. Run: node tools/sec_qa/review/10_recheck.js
// Own Double Ratchet (spec pseudocode order: new key pair generated on receipt), own HMAC (node crypto), own seeded
// PRNG (SHA-256 counter mode over a seed) so the counts are shown not to depend on the widget's draws; several seeds.
'use strict';
const path = require('path');
const crypto = require('crypto');
const { loadPage } = require('../../chain/dom_probe.js');
const PAGE = path.resolve(__dirname, '../../../all_lessons/security/10_end_to_end.html');
let bad = 0;
function eq(label, got, want) { const ok = String(got) === String(want); if (!ok) bad++; console.log((ok ? 'agree    ' : 'DISAGREE ') + label + ': ' + got + (ok ? '' : '  (page: ' + want + ')')); }
const H = (k, m) => crypto.createHmac('sha256', typeof k === 'string' ? Buffer.from(k, 'utf8') : k).update(typeof m === 'string' ? Buffer.from(m, 'utf8') : m).digest();
function pw(b, e, m) { b = BigInt(b) % BigInt(m); e = BigInt(e); m = BigInt(m); let r = 1n; while (e) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; }
function isPrime(x) { if (x < 2) return false; for (let i = 2; i * i <= x; i++) if (x % i === 0) return false; return true; }
let P = 2 ** 20 - 1; while (!(isPrime(P) && isPrime((P - 1) / 2))) P -= 2; const Q = (P - 1) / 2;

// §3: the symmetric chain from "chain key 0"
let ck = Buffer.from('chain key 0', 'utf8'); const mks = [];
for (let i = 0; i < 3; i++) { mks.push(H(ck, Buffer.of(1)).toString('hex').slice(0, 8)); ck = H(ck, Buffer.of(2)); }
eq('first three message keys', mks.join(' '), '346781f4 6f3dc453 329504fa');

// a conversation of N messages in bursts; Alice's state copied just before message t
function run(scheme, t, burst, seed, N = 40) {
  let ctr = 0; const draw = () => { const h = crypto.createHash('sha256').update('seed' + seed + ':' + (ctr++)).digest(); return 1 + (h.readUInt32BE(0) % (Q - 1)); };
  const kp = () => { const x = draw(); return { x, X: pw(4, x, P) }; };
  const DH = (x, X) => String(pw(X, x, P));
  const KRK = (rk, dh) => [H(rk, 'root|' + dh), H(rk, 'chain|' + dh)];
  const KCK = c => [H(c, Buffer.of(2)), H(c, Buffer.of(1))];
  const SK = H('review SK', 'x3dh');
  const sender = i => (Math.floor(i / burst) % 2 === 0 ? 'A' : 'B');
  if (scheme === 'tls' || scheme === 'static') return { exposed: N, list: [] };
  // real parties
  const b0 = kp();
  const A = { s: kp(), r: b0.X }, B = { s: b0, r: null, RK: SK };
  if (scheme === 'double') { [A.RK, A.CKs] = KRK(SK, DH(A.s.x, A.r)); }
  else { A.CKs = H(SK, 'a2b'); A.CKr = H(SK, 'b2a'); B.CKs = A.CKr; B.CKr = A.CKs; }
  let T = null; const list = [];   // thief: copy of Alice; unknown values are null
  for (let i = 0; i < N; i++) {
    if (i === t) T = { RK: A.RK || null, CKs: A.CKs || null, CKr: A.CKr || null, x: A.s ? A.s.x : null, r: A.r };
    const who = sender(i), snd = who === 'A' ? A : B, rcv = who === 'A' ? B : A;
    let mk; [snd.CKs, mk] = KCK(snd.CKs);
    const hdr = scheme === 'double' ? snd.s.X : null;
    if (scheme === 'double' && hdr !== rcv.r) {                     // receiver's DH ratchet step
      rcv.r = hdr; [rcv.RK, rcv.CKr] = KRK(rcv.RK, DH(rcv.s.x, hdr)); rcv.s = kp(); [rcv.RK, rcv.CKs] = KRK(rcv.RK, DH(rcv.s.x, hdr));
    }
    let rmk; [rcv.CKr, rmk] = KCK(rcv.CKr); if (!rmk.equals(mk)) throw new Error('receiver key mismatch at ' + i);   // receiver advances its chain
    let tmk = null;
    if (T) {
      if (who === 'A') { if (T.CKs) { [T.CKs, tmk] = KCK(T.CKs); } }
      else {
        if (scheme === 'double' && hdr !== T.r) {                     // the thief mirrors Alice's step; Alice's fresh key is unknown to it
          T.r = hdr;
          if (T.RK && T.x !== null) [T.RK, T.CKr] = KRK(T.RK, DH(T.x, hdr)); else { T.RK = null; T.CKr = null; }
          T.x = null; T.RK = null; T.CKs = null;
        }
        if (T.CKr) { [T.CKr, tmk] = KCK(T.CKr); }
      }
    }
    if (tmk && tmk.equals(mk)) list.push(i);
  }
  return { exposed: list.length, list };
}
const fmtList = l => { const out = []; let s = null; l.forEach((v, k) => { if (s === null) s = v; if (l[k + 1] !== v + 1) { out.push(s === v ? '' + v : s + '–' + v); s = null; } }); return out.join(','); };
const heal = (l, t, N = 40) => { for (let k = t; k < N; k++) if (!l.includes(k)) return k; return null; };
const cases = [
  ['tls', 20, 5, 40], ['static', 20, 5, 40], ['symmetric', 20, 5, 20], ['double', 20, 5, 10],
  ['double', 25, 5, 5], ['double', 26, 5, 14], ['double', 20, 1, 2], ['double', 20, 10, 20]];
for (const [s, t, b, want] of cases) {
  const counts = [1, 2, 3, 4, 5, 6, 7, 8].map(seed => run(s, t, b, seed).exposed);
  eq(`own model ${s} t=${t} burst=${b} (8 seeds)`, [...new Set(counts)].join('/'), want);
}
eq('double t20 b5 which', fmtList(run('double', 20, 5, 1).list), '20–29'); eq('double t20 b5 heal', heal(run('double', 20, 5, 1).list, 20), 30);
eq('symmetric t20 which', fmtList(run('symmetric', 20, 5, 1).list), '20–39');
eq('double t25 which', fmtList(run('double', 25, 5, 1).list), '25–29');
eq('double t26 which', fmtList(run('double', 26, 5, 1).list), '26–39'); eq('double t26 heal', heal(run('double', 26, 5, 1).list, 26), null);
eq('double t20 b1 which/heal', fmtList(run('double', 20, 1, 1).list) + ' heal ' + heal(run('double', 20, 1, 1).list, 20), '20–21 heal 22');
// past protected: every t, both ratchets, nothing before t is exposed
let pastOk = true; for (const s of ['symmetric', 'double']) for (let b = 1; b <= 10; b++) for (let t = 0; t < 40; t++) if (run(s, t, b, 1).list.some(i => i < t)) pastOk = false;
eq('no message before the copy exposed (all t, all bursts)', pastOk, true);
// widget agrees with own model at every (t, burst) for both ratchets
const pg = loadPage(PAGE); let mism = 0, n = 0;
for (const s of ['tls', 'static', 'symmetric', 'double']) {
  pg.set('w10-scheme', s);
  for (let b = 1; b <= 10; b++) { pg.set('w10-burst', b); for (let t = 0; t < 40; t++) { pg.set('w10-t', t); n++; if (pg.num('w10-exp') !== run(s, t, b, 3).exposed) { mism++; if (mism < 5) console.log('  mismatch', s, t, b, pg.text('w10-exp')); } } }
}
eq(`widget exposed count equals own model at all ${n} settings`, mism, 0);
const at = (s, t, b) => { pg.set('w10-scheme', s); pg.set('w10-burst', b); pg.set('w10-t', t); return [pg.text('w10-exp'), pg.text('w10-heal'), pg.text('w10-who')].join(' | '); };
eq('widget double 20/5', at('double', 20, 5), '10 of 40 | message 30 | whoever copies the phone');
eq('widget double 25/5', at('double', 25, 5), '5 of 40 | message 30 | whoever copies the phone');
eq('widget double 26/5', at('double', 26, 5), '14 of 40 | not within these 40 | whoever copies the phone');
eq('widget double 20/1', at('double', 20, 1), '2 of 40 | message 22 | whoever copies the phone');
eq('widget double 20/10', at('double', 20, 10), '20 of 40 | not within these 40 | whoever copies the phone');
eq('widget symmetric 20/5', at('symmetric', 20, 5), '20 of 40 | not within these 40 | whoever copies the phone');
eq('widget static 20/5', at('static', 20, 5), '40 of 40 | never | whoever copies the key');
eq('widget tls 20/5', at('tls', 20, 5), '40 of 40 | never | the server, any time');
const t0 = process.hrtime.bigint(); const pg2 = loadPage(PAGE); pg2.set('w10-t', 7); pg2.set('w10-burst', 3); console.log('load + 2 interactions ms', Number(process.hrtime.bigint() - t0) / 1e6);
console.log(pg.problems.length ? 'page problems: ' + pg.problems.join('; ') : 'page problems: none');
console.log(bad ? bad + ' DISAGREE' : 'all agree');
