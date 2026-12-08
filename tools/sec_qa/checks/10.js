// checks/10.js — every number lesson 10 quotes, plus a widget oracle. Run: node tools/sec_qa/checks/10.js
'use strict';
const path = require('path');
const SEC = require('../../../all_lessons/security/sec_lab.js');
// ---- the widget's model, copied exactly: a toy Double Ratchet (spec pseudocode order) and a shadow attacker ----
const N = 40, G = SEC.safePrimeBelow(20);
const hx = b => SEC.hex(b).slice(0, 8);
function kdfRK(rk, dh) { return [SEC.hmac(rk, 'R|' + dh), SEC.hmac(rk, 'C|' + dh)]; }      // new root key, new chain key
function kdfCK(ck) { return [SEC.hmac(ck, Uint8Array.of(2)), SEC.hmac(ck, Uint8Array.of(1))]; } // next chain key, message key
const sim = {};
function simulate(scheme, t, burst) {
  const key = scheme + ':' + t + ':' + burst;
  if (sim[key]) return sim[key];
  const r = SEC.rng(1010 + burst), gen = () => { const x = 1 + SEC.randInt(r, G.q - 1); return { x, X: SEC.powmod(G.g, x, G.p) }; };
  const DH = (priv, pub) => SEC.powmod(pub, priv, G.p);
  const SK = SEC.hmac('toy X3DH', 'shared secret'), dr = scheme === 'double';
  const b0 = gen(), A = { DHs: gen(), DHr: b0.X }, B = { DHs: b0, DHr: null, RK: SK, CKs: null, CKr: null };
  if (dr) { const o = kdfRK(SK, DH(A.DHs.x, A.DHr)); A.RK = o[0]; A.CKs = o[1]; A.CKr = null; }
  else { A.CKs = SEC.hmac(SK, 'A'); A.CKr = SEC.hmac(SK, 'B'); B.CKs = A.CKr; B.CKr = A.CKs; }
  let S = null;                                   // the attacker's shadow of Alice: null = unknown
  const msgs = [];
  for (let i = 0; i < N; i++) {
    if (i === t) S = { RK: A.RK, CKs: A.CKs, CKr: A.CKr, priv: A.DHs ? A.DHs.x : null, DHr: A.DHr };  // copy Alice's whole state
    const fromAlice = Math.floor(i / burst) % 2 === 0, snd = fromAlice ? A : B, rcv = fromAlice ? B : A;
    let o = kdfCK(snd.CKs); snd.CKs = o[0]; const mk = o[1], hdr = dr ? snd.DHs.X : null;
    let ratchet = false;
    if (dr && hdr !== rcv.DHr) {                   // DHRatchet(state, header), as in the specification
      ratchet = true; rcv.DHr = hdr;
      o = kdfRK(rcv.RK, DH(rcv.DHs.x, rcv.DHr)); rcv.RK = o[0]; rcv.CKr = o[1];
      rcv.DHs = gen();
      o = kdfRK(rcv.RK, DH(rcv.DHs.x, rcv.DHr)); rcv.RK = o[0]; rcv.CKs = o[1];
    }
    o = kdfCK(rcv.CKr); rcv.CKr = o[0];
    if (hx(o[1]) !== hx(mk)) throw new Error('ratchet out of sync at ' + i);
    let smk = null;                                // can the shadow derive this message key?
    if (S) {
      if (fromAlice) { if (S.CKs) { const q = kdfCK(S.CKs); S.CKs = q[0]; smk = q[1]; } }
      else {
        if (dr && hdr !== S.DHr) {
          S.DHr = hdr;
          if (S.RK && S.priv !== null) { const q = kdfRK(S.RK, DH(S.priv, hdr)); S.RK = q[0]; S.CKr = q[1]; } else { S.RK = null; S.CKr = null; }
          S.priv = null; S.RK = null; S.CKs = null;  // Alice's fresh private key never reaches the attacker
        }
        if (S.CKr) { const q = kdfCK(S.CKr); S.CKr = q[0]; smk = q[1]; }
      }
    }
    const readable = scheme === 'tls' || scheme === 'static' ? true : (smk !== null && hx(smk) === hx(mk));
    msgs.push({ i, fromAlice, ratchet, mk: hx(mk), readable });
  }
  const exposed = msgs.filter(m => m.readable).length, after = msgs.find(m => m.i >= t && !m.readable);
  return (sim[key] = { msgs, exposed, heal: after ? after.i : null });
}
const WHO = { tls: 'the server, any time', static: 'whoever copies the key', symmetric: 'whoever copies the phone', double: 'whoever copies the phone' };
// ---- numbers ----
console.log('§4 default N=40, compromise of Alice at t=20, bursts of 5 (Alice sends bursts 0, 2, 4, ...):');
['tls', 'static', 'symmetric', 'double'].forEach(s => { const R = simulate(s, 20, 5); console.log(`  ${s.padEnd(10)} exposed ${R.exposed} of ${N}; first protected after t: ${R.heal}`); });
[[25, 5], [26, 5], [20, 1], [20, 10], [0, 5], [39, 5]].forEach(([t, b]) => { const R = simulate('double', t, b); console.log(`§4 double ratchet t=${t} burst=${b}: exposed ${R.exposed}, healed at ${R.heal}`); });
const D = simulate('double', 20, 5);
console.log('§3 ratchet steps (messages that carry a new ratchet key) at burst 5:', D.msgs.filter(m => m.ratchet).map(m => m.i).join(','));
console.log('§3 message keys 20, 21, 22 (Alice):', D.msgs.slice(20, 23).map(m => m.mk).join(' '));
let ck = SEC.bytes('chain key 0'); const ks = [];
for (let i = 0; i < 3; i++) { const o = kdfCK(ck); ks.push(hx(o[1])); ck = o[0]; }
console.log('§3 KDF chain from "chain key 0": message keys', ks.join(' '));
console.log('§5 X3DH: DH computations without / with a one-time prekey: 3 / 4');
const t0 = process.hrtime.bigint(); for (const k in sim) delete sim[k]; simulate('double', 20, 5);
console.log('timing: one simulation', (Number(process.hrtime.bigint() - t0) / 1e6).toFixed(1), 'ms');

// ---- widget oracle ----
const { loadPage } = require('../../chain/dom_probe.js');
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/security/10_end_to_end.html'));
const rd = () => [page.text('w10-exp'), page.text('w10-who'), page.text('w10-heal'), page.text('w10-mk')];
const out = [['default double t=20 b=5', rd()]];
['tls', 'static', 'symmetric'].forEach(s => { page.set('w10-scheme', s); out.push([s, rd()]); });
page.set('w10-scheme', 'double'); page.set('w10-t', 25); out.push(['double t=25', rd()]);
page.set('w10-t', 26); out.push(['double t=26', rd()]);
out.forEach(o => console.log('widget', o[0].padEnd(24), o[1].join(' | ')));
const want = [simulate('double', 20, 5).exposed, 40, 40, simulate('symmetric', 20, 5).exposed, simulate('double', 25, 5).exposed, simulate('double', 26, 5).exposed];
const ok = out.every((o, k) => o[1][0] === want[k] + ' of 40') && out[0][1][2].indexOf(String(D.heal)) >= 0 && out[0][1][3].indexOf(D.msgs[20].mk) >= 0;
console.log(ok ? 'widget oracle: OK' : 'widget oracle: MISMATCH'); process.exit(ok ? 0 : 1);
