// checks/09.js — every number lesson 09 quotes, plus a widget oracle. Run: node tools/sec_qa/checks/09.js
'use strict';
const path = require('path');
const SEC = require('../../../all_lessons/security/sec_lab.js');
// ---- the widget's model, copied exactly ----
const MODES = {
  tls12rsa: { label: 'TLS 1.2, RSA key transport', hs: 2, fs: false },
  tls12dhe: { label: 'TLS 1.2, ephemeral (EC)DHE', hs: 2, fs: true },
  tls13: { label: 'TLS 1.3, full handshake', hs: 1, fs: true },
  tls13z: { label: 'TLS 1.3, 0-RTT resumption', hs: 0, fs: true } };
let HS = null;
function handshake() {   // one toy TLS-1.3-style run: DH key shares, RSA signature over the transcript, HMAC Finished
  if (HS) return HS;
  const G = SEC.safePrimeBelow(20), r = SEC.rng(909);
  const x = 1 + SEC.randInt(r, G.q - 1), y = 1 + SEC.randInt(r, G.q - 1), m = 1 + SEC.randInt(r, G.q - 1);
  const X = SEC.powmod(G.g, x, G.p), Y = SEC.powmod(G.g, y, G.p), K = SEC.powmod(Y, x, G.p);
  const srv = SEC.rsa.keygen(1019, 1021, 65537), tr = 'CH|' + X + '|SH|' + Y;
  const h = SEC.toyHash(tr, 19), sig = SEC.rsa.sign(h, srv), fin = SEC.hex(SEC.hmac(String(K), tr)).slice(0, 16);
  // Mallory swaps Y for her own share Ym; the client's transcript now contains Ym
  const Ym = SEC.powmod(G.g, m, G.p), trM = 'CH|' + X + '|SH|' + Ym, hM = SEC.toyHash(trM, 19), Kc = SEC.powmod(X, m, G.p);
  const sigOkM = SEC.rsa.verify(hM, sig, srv);                              // the server's real signature, checked on the client's transcript
  const finM = SEC.hex(SEC.hmac(String(Kc), trM)).slice(0, 16);            // Mallory can compute a Finished under the key she shares with the client
  const finOkM = finM === SEC.hex(SEC.hmac(String(SEC.powmod(Ym, x, G.p)), trM)).slice(0, 16);
  return (HS = { G, x, y, m, X, Y, K, srv, tr, h, sig, fin, sigOk: SEC.rsa.verify(h, sig, srv), Ym, trM, hM, Kc, sigOkM, finOkM });
}
let FS = null;
function recorded() {    // 10 recorded sessions; the server's long-term key leaks afterwards
  if (FS) return FS;
  const srv = handshake().srv, r = SEC.rng(910), G = handshake().G; let rsaRead = 0, dheRead = 0; const pms = [];
  for (let i = 0; i < 10; i++) {
    const pm = 1 + SEC.randInt(r, 1000000), c = SEC.rsa.pow(pm, srv.e, srv.n);   // RSA key transport: premaster encrypted to the server key
    if (SEC.rsa.pow(c, srv.d, srv.n) === BigInt(pm)) rsaRead++;                  // the leaked d decrypts the recording
    pms.push(pm);
    // (EC)DHE: fresh exponents, deleted after the session; the leaked key only ever signed. Nothing to decrypt.
    const xi = 1 + SEC.randInt(r, G.q - 1), yi = 1 + SEC.randInt(r, G.q - 1); void xi; void yi;
  }
  return (FS = { rsaRead, dheRead, pms });
}
function run(mode, rtt, attack, leak) {
  const M = MODES[mode], H = handshake(), F = recorded(), trips = 1 + M.hs + 1;
  let fails;
  if (!attack) fails = 'none (no attack)';
  else if (mode === 'tls12rsa') fails = 'certificate (lesson 8)';
  else if (mode === 'tls13z') fails = 'none: early data replayed';
  else fails = H.sigOkM ? 'none' : (mode === 'tls13' ? 'CertificateVerify signature' : 'server signature on its share');
  const past = !leak ? '0 of 10 (no leak)' : (M.fs ? F.dheRead : F.rsaRead) + ' of 10';
  return { M, trips, ms: trips * rtt, fails, past };
}
// ---- numbers ----
const H = handshake();
console.log(`§3 toy handshake (20-bit group p=${H.G.p}, seed 909): X=${H.X} Y=${H.Y} K=${H.K}; transcript hash ${H.h}; signature ${H.sig} verifies ${H.sigOk}; Finished ${H.fin}`);
console.log(`§3 Mallory's share Ym=${H.Ym}; client transcript hash ${H.hM}; server signature verifies on it: ${H.sigOkM}; Mallory's Finished to the client verifies: ${H.finOkM}; Mallory-client key ${H.Kc}`);
const F = recorded();
console.log(`§4 after the leak: RSA key transport ${F.rsaRead} of 10 readable; ephemeral (EC)DHE ${F.dheRead} of 10`);
[20, 100, 250].forEach(rtt => console.log(`§5 RTT ${rtt} ms: TLS 1.2 ${run('tls12dhe', rtt).ms} ms, TLS 1.3 ${run('tls13', rtt).ms} ms, 0-RTT ${run('tls13z', rtt).ms} ms`));
console.log('§5 saving per new connection at 100 ms:', run('tls12dhe', 100).ms - run('tls13', 100).ms, 'ms;', 'TLS 1.3 vs 1.2 share of time:', (run('tls13', 100).ms / run('tls12dhe', 100).ms * 100).toFixed(0) + '%');
console.log('§5 HelloRetryRequest adds one round trip: TLS 1.3 + HRR at 100 ms =', (1 + 2 + 1) * 100, 'ms');
// ---- widget oracle ----
const { loadPage } = require('../../chain/dom_probe.js');
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/security/09_tls13.html'));
const rd = () => [page.text('w09-time'), page.text('w09-rt'), page.text('w09-fail'), page.text('w09-past')];
const out = [];
out.push(['default tls13 100ms', rd()]);
page.set('w09-mode', 'tls12dhe'); out.push(['tls12dhe', rd()]);
page.set('w09-mode', 'tls13z'); out.push(['0-RTT', rd()]);
page.set('w09-mode', 'tls13'); page.check('w09-attack', true); out.push(['tls13 attack', rd()]);
page.check('w09-attack', false); page.set('w09-mode', 'tls12rsa'); page.check('w09-leak', true); out.push(['tls12rsa leak', rd()]);
page.set('w09-mode', 'tls13'); out.push(['tls13 leak', rd()]);
page.set('w09-rtt', 250); out.push(['tls13 250ms', rd()]);
out.forEach(o => console.log('widget', o[0].padEnd(20), o[1].join(' | ')));
const ok = out[0][1][0] === '300 ms' && out[1][1][0] === '400 ms' && out[2][1][0] === '200 ms' && out[3][1][2] === 'CertificateVerify signature'
  && out[4][1][3] === '10 of 10' && out[5][1][3] === '0 of 10' && out[6][1][0] === '750 ms' && page.text('w09-key').indexOf(String(H.K)) >= 0;
console.log(ok ? 'widget oracle: OK' : 'widget oracle: MISMATCH'); process.exit(ok ? 0 : 1);
