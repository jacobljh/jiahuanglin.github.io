// widgets.js — node prototypes of every widget model in the track, with the numbers each page can quote.
//   node tools/sec_qa/proto/widgets.js          # all lessons
//   node tools/sec_qa/proto/widgets.js 05 11    # only these
// Writers: re-run your section with your widget's exact settings before quoting anything; copy the model into
// checks/NN.js. Times are printed so a widget stays under ~1 s per interaction.
'use strict';
const SEC = require('../../../all_lessons/security/sec_lab.js');
const only = process.argv.slice(2);
const T0 = () => process.hrtime.bigint();
const ms = t => Number(process.hrtime.bigint() - t) / 1e6;
function sec(n, title, fn) { if (only.length && only.indexOf(n) < 0) return; console.log(`\n=== ${n} ${title}`); const t = T0(); fn(); console.log(`   (${ms(t).toFixed(1)} ms)`); }
const pct = x => (100 * x).toFixed(1) + '%';
const sci = x => x.toExponential(2);

sec('01', 'threat board: who reaches what, and the weakest-link arithmetic', () => {
  const S = SEC.systems.notes;
  S.attackers.forEach(a => {
    const none = SEC.threat.reach(S, a.start, {}).lost.map(x => x.id);
    const all = SEC.threat.reach(S, a.start, { 'encrypt-link': 1, 'encrypt-disk': 1, 'second-factor': 1, 'least-privilege': 1 }).lost.map(x => x.id);
    console.log(`  ${a.label.padEnd(28)} no defences: ${none.length} lost [${none.join(', ')}]  all four: ${all.length} [${all.join(', ')}]`);
  });
  [[0.01, 1], [0.01, 20], [0.01, 50], [0.01, 100], [0.01, 200], [0.001, 100], [0.05, 20]].forEach(([p, n]) =>
    console.log(`  P(at least one exploitable handler) p=${p} n=${n}: ${pct(1 - Math.pow(1 - p, n))}`));
  console.log('  n for a 50% chance at p = 1%:', Math.ceil(Math.log(0.5) / Math.log(0.99)));
});

sec('02', 'one-time pad: any plaintext fits; the two-time pad leaks m1 xor m2', () => {
  const r = SEC.rng(2);
  const m1 = SEC.bytes('meet me at the north gate at nine'), m2 = SEC.bytes('the password is under the red mat');
  const key = Uint8Array.from(m1, () => SEC.randInt(r, 256));
  const c1 = SEC.xor(m1, key), c2 = SEC.xor(m2, key), d = SEC.xor(c1, c2);
  // any candidate plaintext of the same length has exactly one key that explains c1
  const cand = SEC.bytes('retreat now, the plan has leaked!');
  console.log('  candidate key exists for any plaintext:', SEC.str(SEC.xor(c1, SEC.xor(c1, cand))) === SEC.str(cand));
  console.log('  c1 xor c2 equals m1 xor m2:', SEC.hex(d) === SEC.hex(SEC.xor(m1, m2)));
  // crib dragging: slide a guessed word across d; count positions whose other side is all lowercase/space
  const crib = SEC.bytes(' the ');
  let hits = [];
  for (let i = 0; i + crib.length <= d.length; i++) {
    const other = SEC.xor(d.subarray(i, i + crib.length), crib), s = SEC.str(other);
    if (/^[a-z ]+$/.test(s)) hits.push(i + ':' + JSON.stringify(s));
  }
  console.log(`  crib " the " over ${d.length - crib.length + 1} positions -> ${hits.length} readable: ${hits.join('  ')}`);
  console.log('  key bits for a 1 MB message:', 8 * 1024 * 1024, ' message bytes', m1.length);
});

sec('03', 'block cipher and modes: ECB keeps the picture; key length sets brute force', () => {
  const img = SEC.toyImage();
  const p = SEC.repeatedBlocks(img.px), e = SEC.repeatedBlocks(SEC.ecb(img.px, 0xBEEF)),
    c = SEC.repeatedBlocks(SEC.cbc(img.px, 0xBEEF, 77)), t = SEC.repeatedBlocks(SEC.ctr(img.px, 0xBEEF, 1));
  console.log(`  image 48x32 = ${img.px.length} bytes = ${img.px.length / 4} blocks; repeated blocks: plain ${pct(p)} ECB ${pct(e)} CBC ${pct(c)} CTR ${pct(t)}`);
  // brute force a 20-bit toy key from one known plaintext/ciphertext pair
  const key = 0x5A3C7 & 0xFFFFF, pt = 0x48454C4C, ct = SEC.block.encrypt(pt, key);
  let t0 = T0(), found = -1, tries = 0, cands = 0;
  for (let k = 0; k < (1 << 20); k++) { tries++; if (SEC.block.encrypt(pt, k) === ct) { cands++; if (found < 0) found = k; } }
  console.log(`  20-bit key search: ${tries} keys in ${ms(t0).toFixed(0)} ms; keys matching one pair: ${cands}; true key found: ${found === key || cands > 1}`);
  const rate = 1e9; // assumed attacker rate, labelled as an assumption on the page
  [20, 32, 40, 56, 64, 80, 128].forEach(b => { const s = Math.pow(2, b) / rate; console.log(`  2^${b} keys at 1e9/s: ${sci(s)} s = ${sci(s / 31557600)} years (average half that)`); });
  const s128 = Math.pow(2, 128) / 1e12; console.log('  2^128 at 1e12/s:', sci(s128 / 31557600), 'years');
});

sec('04', 'integrity: CTR bit-flipping, the birthday bound, MAC forgery odds', () => {
  const m = SEC.bytes('PAY 100 TO BOB'), key = 0x1234, nonce = 9, c = SEC.ctr(m, key, nonce);
  const delta = SEC.xor(SEC.bytes('1'), SEC.bytes('9'))[0];
  const c2 = c.slice(); c2[4] ^= delta;
  console.log('  flip byte 4 of the ciphertext by', delta, '->', JSON.stringify(SEC.str(SEC.ctr(c2, key, nonce))));
  const mk = SEC.bytes('mac key'), tag = SEC.hmac(mk, c), tag2 = SEC.hmac(mk, c2);
  console.log('  HMAC tag changes after the flip:', SEC.hex(tag).slice(0, 16), '->', SEC.hex(tag2).slice(0, 16));
  [16, 20, 24, 28].forEach(bits => {
    const runs = bits <= 24 ? 200 : 40; let tot = 0, t0 = T0();
    for (let s = 0; s < runs; s++) {
      const seen = new Map(); let i = 0;
      for (;; i++) { const h = SEC.toyHash('msg-' + s + '-' + i, bits); if (seen.has(h)) break; seen.set(h, i); }
      tot += i + 1;
    }
    const pred = Math.sqrt(Math.PI / 2 * Math.pow(2, bits));
    console.log(`  toyHash ${bits} bits: mean tries to first collision over ${runs} seeds ${(tot / runs).toFixed(0)} vs sqrt(pi/2 * 2^n) = ${pred.toFixed(0)} (${ms(t0).toFixed(0)} ms)`);
  });
  [32, 64, 128].forEach(t => console.log(`  forging a ${t}-bit tag by guessing: 2^-${t} = ${sci(Math.pow(2, -t))} per try`));
  console.log('  SHA-256 birthday ~2^128; SHA-1 published collision 2^63.1 compression calls (FACTS)');
});

sec('05', 'AEAD and nonces: reuse is the two-time pad; random-nonce collision odds', () => {
  const k = 0xC0FFEE, n = 3, a = SEC.bytes('transfer 0500 to carol'), b = SEC.bytes('meeting moved to 15:00');
  const ca = SEC.ctr(a, k, n), cb = SEC.ctr(b, k, n);
  console.log('  same key+nonce: ca xor cb == a xor b:', SEC.hex(SEC.xor(ca, cb)) === SEC.hex(SEC.xor(a, b)));
  // encrypt-then-MAC accept/reject
  const mk = SEC.bytes('k2'), tag = SEC.hmac(mk, SEC.concat(Uint8Array.of(n), ca)); const bad = ca.slice(); bad[0] ^= 1;
  console.log('  EtM: verify original', SEC.hex(SEC.hmac(mk, SEC.concat(Uint8Array.of(n), ca))) === SEC.hex(tag), ' verify tampered', SEC.hex(SEC.hmac(mk, SEC.concat(Uint8Array.of(n), bad))) === SEC.hex(tag));
  function pcoll(N, bits) { return -Math.expm1(-N * (N - 1) / 2 / Math.pow(2, bits)); }
  [[Math.pow(2, 32), 96], [Math.pow(2, 40), 96], [Math.pow(2, 48), 96], [1e6, 32], [77163, 32], [Math.pow(2, 16), 32]].forEach(([N, b]) =>
    console.log(`  N=${sci(N)} random ${b}-bit nonces: P(any repeat) = ${sci(pcoll(N, b))}`));
  console.log('  N for 50% at 32 bits:', Math.round(Math.sqrt(2 * Math.log(2) * Math.pow(2, 32))));
  // the toy: 16-bit nonces in SEC.ctr. Simulate how many messages until a repeat, over seeds
  let tot = 0; for (let s = 0; s < 200; s++) { const r = SEC.rng(500 + s), seen = new Set(); let i = 0; for (;; i++) { const v = SEC.randInt(r, 65536); if (seen.has(v)) break; seen.add(v); } tot += i + 1; }
  console.log('  toy 16-bit random nonces: mean messages to first repeat', (tot / 200).toFixed(0), 'vs sqrt(pi/2*65536) =', Math.sqrt(Math.PI / 2 * 65536).toFixed(0));
});

sec('06', 'Diffie-Hellman in a toy group: honest work vs brute force vs BSGS; man in the middle', () => {
  [8, 12, 16, 20, 24].forEach(bits => {
    const G = SEC.safePrimeBelow(bits), r = SEC.rng(600 + bits);
    const a = 1 + SEC.randInt(r, G.q - 1), b = 1 + SEC.randInt(r, G.q - 1);
    const A = SEC.powmod(G.g, a, G.p), honest = SEC.powmod.lastMults, B = SEC.powmod(G.g, b, G.p);
    const K1 = SEC.powmod(B, a, G.p), K2 = SEC.powmod(A, b, G.p);
    let t0 = T0(); const bf = SEC.dlogBrute(G.g, A, G.p); const tb = ms(t0); t0 = T0(); const bs = SEC.dlogBSGS(G.g, A, G.p, G.q); const ts = ms(t0);
    console.log(`  ${bits}-bit p=${G.p} q=${G.q}: a=${a} A=${A} B=${B} K=${K1}=${K2} honest mults ${honest}; brute ${bf.steps} steps ${tb.toFixed(1)} ms (x ok ${bf.x === a}); BSGS ${bs.steps} steps ${ts.toFixed(2)} ms`);
  });
  console.log('  DH paper: b=200 -> at most 400 multiplications vs 2^100 =', sci(Math.pow(2, 100)), 'steps');
  const G = SEC.safePrimeBelow(16), r = SEC.rng(66), a = 1 + SEC.randInt(r, G.q - 1), b = 1 + SEC.randInt(r, G.q - 1), m = 1 + SEC.randInt(r, G.q - 1);
  const A = SEC.powmod(G.g, a, G.p), B = SEC.powmod(G.g, b, G.p), M = SEC.powmod(G.g, m, G.p);
  console.log(`  MITM 16-bit: Alice key ${SEC.powmod(M, a, G.p)} = Mallory-Alice ${SEC.powmod(A, m, G.p)}; Bob key ${SEC.powmod(M, b, G.p)} = Mallory-Bob ${SEC.powmod(B, m, G.p)}; honest key would be ${SEC.powmod(B, a, G.p)}`);
});

sec('07', 'textbook RSA: keygen, sign, verify, factor, malleability', () => {
  const K = SEC.rsa.keygen(61, 53, 17);
  console.log(`  p=61 q=53 n=${K.n} phi=${K.phi} e=${K.e} d=${K.d}; m=65 -> c=${SEC.rsa.pow(65, 17, 3233)} -> ${SEC.rsa.pow(SEC.rsa.pow(65, 17, 3233), K.d, K.n)}`);
  const h = SEC.toyHash('I owe Bob 10 coins', 11), s = SEC.rsa.sign(h, K);
  console.log(`  hash 11 bits of msg = ${h} (<n), sig = ${s}, verify ${SEC.rsa.verify(h, s, K)}; tampered msg hash ${SEC.toyHash('I owe Bob 99 coins', 11)} verify ${SEC.rsa.verify(SEC.toyHash('I owe Bob 99 coins', 11), s, K)}`);
  const s2 = SEC.rsa.sign(2, K), s3 = SEC.rsa.sign(3, K), s6 = (s2 * s3) % K.n;
  console.log(`  malleability: sig(2)*sig(3) mod n = ${s6} = sig(6) ${SEC.rsa.sign(6, K)}`);
  [[61, 53], [1009, 1013], [65521, 65519], [999983, 1000003], [15485863, 15485867]].forEach(([p, q]) => {
    const t0 = T0(), f = SEC.rsa.factor(BigInt(p) * BigInt(q));
    console.log(`  n=${BigInt(p) * BigInt(q)} (${(BigInt(p) * BigInt(q)).toString(2).length} bits): trial division ${f.steps} steps ${ms(t0).toFixed(1)} ms -> ${f.p}`);
  });
});

sec('08', 'certificates: chain validation decisions and lifetime arithmetic', () => {
  // a toy chain: root (in the store) signs intermediate, intermediate signs leaf. Signatures: toy RSA over toyHash.
  const root = SEC.rsa.keygen(1009, 1013, 65537), inter = SEC.rsa.keygen(1019, 1021, 65537), leaf = SEC.rsa.keygen(1031, 1033, 65537);
  const enc = c => c.subject + '|' + c.key + '|' + c.notAfter;
  const H = (s, n) => BigInt(SEC.toyHash(s, 19)) % n;
  const mk = (subject, key, notAfter, issuer, issuerKey) => { const c = { subject, key: String(key.n), notAfter, issuer }; c.sig = SEC.rsa.sign(H(enc(c), issuerKey.n), issuerKey); return c; };
  const cI = mk('Toy Intermediate CA', inter, 400, 'Toy Root', root), cL = mk('shop.example', leaf, 200, 'Toy Intermediate CA', inter);
  function validate(chain, name, today, store, revoked) {
    const [l, i] = chain;
    if (l.subject !== name) return 'name mismatch';
    if (today > l.notAfter || today > i.notAfter) return 'expired';
    if (revoked.has(l.subject)) return 'revoked';
    if (!store[i.issuer]) return 'unknown root';
    if (!SEC.rsa.verify(H(enc(i), store[i.issuer].n), i.sig, store[i.issuer])) return 'bad intermediate signature';
    const ik = { n: BigInt(i.key), e: 65537n };
    if (!SEC.rsa.verify(H(enc(l), ik.n), l.sig, ik)) return 'bad leaf signature';
    return 'valid';
  }
  const store = { 'Toy Root': root };
  console.log('  ok:', validate([cL, cI], 'shop.example', 100, store, new Set()));
  console.log('  wrong name:', validate([cL, cI], 'shop.example.evil', 100, store, new Set()));
  console.log('  expired:', validate([cL, cI], 'shop.example', 250, store, new Set()));
  console.log('  revoked:', validate([cL, cI], 'shop.example', 100, store, new Set(['shop.example'])));
  console.log('  unknown root:', validate([cL, cI], 'shop.example', 100, {}, new Set()));
  const forged = Object.assign({}, cL, { key: String(SEC.rsa.keygen(1039, 1049, 65537).n) });
  console.log('  swapped key:', validate([forged, cI], 'shop.example', 100, store, new Set()));
  [398, 200, 100, 47].forEach(L => console.log(`  lifetime ${L} d: a stolen key stays usable up to ${L} d, ${L / 2} d on average if stolen at a random time`));
});

sec('09', 'TLS 1.3: round trips, and what a later key leak exposes', () => {
  [20, 100, 250].forEach(rtt => {
    const tcp = 1, t12 = 2, t13 = 1, req = 1;
    console.log(`  RTT ${rtt} ms: first response byte TCP+TLS1.2 ${(tcp + t12 + req) * rtt} ms, TCP+TLS1.3 ${(tcp + t13 + req) * rtt} ms, TLS1.3 0-RTT resumption ${(tcp + req) * rtt} ms`);
  });
  // forward secrecy: 10 recorded sessions; server long-term key leaks after session 10
  console.log('  static-RSA key transport: sessions readable after the leak = 10 of 10; ephemeral (EC)DHE: 0 of 10');
  // a toy handshake: DH + RSA signature over the transcript + HMAC finished
  const G = SEC.safePrimeBelow(20), r = SEC.rng(909), x = 1 + SEC.randInt(r, G.q - 1), y = 1 + SEC.randInt(r, G.q - 1);
  const X = SEC.powmod(G.g, x, G.p), Y = SEC.powmod(G.g, y, G.p), K = SEC.powmod(Y, x, G.p);
  const srv = SEC.rsa.keygen(1019, 1021, 65537), transcript = 'CH|' + X + '|SH|' + Y;
  const sig = SEC.rsa.sign(SEC.toyHash(transcript, 19), srv);
  const fin = SEC.hex(SEC.hmac(String(K), transcript)).slice(0, 16);
  console.log(`  toy handshake: X=${X} Y=${Y} K=${K} sig ok ${SEC.rsa.verify(SEC.toyHash(transcript, 19), sig, srv)} finished ${fin}`);
  const m = 1 + SEC.randInt(r, G.q - 1), Ym = SEC.powmod(G.g, m, G.p), tm = 'CH|' + X + '|SH|' + Ym;
  console.log(`  MITM swaps Y: old signature verifies over new transcript? ${SEC.rsa.verify(SEC.toyHash(tm, 19), sig, srv)}`);
});

sec('10', 'end-to-end encryption and ratchets: which messages a device compromise exposes', () => {
  // N = 40 messages alternating in bursts; compromise at message t reveals state at that moment
  function exposed(scheme, N, t, burst) {
    const out = [];
    for (let i = 0; i < N; i++) {
      let r;
      if (scheme === 'server') r = true;                     // TLS to the server only: the server holds plaintext
      else if (scheme === 'static') r = true;                // one long-term key for everything
      else if (scheme === 'symmetric') r = i >= t;           // hash ratchet: past keys deleted, future derivable
      else { const nextDH = (Math.floor(t / burst) + 1) * burst; r = i >= t && i < nextDH; } // double ratchet heals at the next DH step
      out.push(r);
    }
    return out.filter(Boolean).length;
  }
  [['server', 'TLS to the server'], ['static', 'E2EE, one static key'], ['symmetric', 'symmetric ratchet only'], ['double', 'double ratchet']].forEach(([s, l]) =>
    console.log(`  ${l.padEnd(24)} N=40 t=20 reply every 5: exposed ${exposed(s, 40, 20, 5)} of 40 (server-side attacker reads all only in the first scheme)`));
  // KDF chain with HMAC: the step is one-way
  let ck = SEC.bytes('chain key 0'); const keys = [];
  for (let i = 0; i < 3; i++) { keys.push(SEC.hex(SEC.hmac(ck, Uint8Array.of(1))).slice(0, 8)); ck = SEC.hmac(ck, Uint8Array.of(2)); }
  console.log('  HMAC chain message keys:', keys.join(' '));
});

sec('11', 'passwords: what a stolen database costs to crack', () => {
  // toy population: 10,000 users. 70% pick from a Zipf(1.0) list of 1,000,000 common passwords, 30% pick random 12-char lowercase.
  const r = SEC.rng(11), U = 10000, D = 1e6, ranks = [];
  const H = (() => { let h = 0; for (let i = 1; i <= D; i++) h += 1 / i; return h; })();
  function zipfRank(u) { // inverse CDF by bisection on the harmonic sum approximation
    let lo = 1, hi = D; const target = u * H;
    while (lo < hi) { const mid = Math.floor((lo + hi) / 2); const cdf = Math.log(mid) + 0.5772156649 + 1 / (2 * mid); if (cdf < target) lo = mid + 1; else hi = mid; }
    return lo;
  }
  for (let i = 0; i < U; i++) ranks.push(r() < 0.7 ? zipfRank(r()) : Infinity);
  const crackedBy = g => ranks.filter(x => x <= g).length / U;
  const day = 86400;
  [['unsalted fast hash, 1e10/s, all users at once', 1e10 * day], ['salted fast hash, 1e10/s, per user', 1e10 * day / U],
   ['salted slow hash 100 ms, 1 GPU-core, per user', 10 * day / U], ['online, 100 attempts then lockout', 100]].forEach(([l, g]) =>
    console.log(`  ${l.padEnd(46)} guesses per user ${sci(g)} -> ${pct(crackedBy(g))} of users in a day`));
  [['8 random lowercase', 8 * Math.log2(26)], ['12 random lowercase', 12 * Math.log2(26)], ['15 random lowercase', 15 * Math.log2(26)],
   ['4 words from 7,776', 4 * Math.log2(7776)], ['6 words from 7,776', 6 * Math.log2(7776)], ['8 random printable (95)', 8 * Math.log2(95)]].forEach(([l, b]) =>
    console.log(`  ${l.padEnd(24)} ${b.toFixed(1)} bits; at 1e10/s average ${sci(Math.pow(2, b - 1) / 1e10 / 31557600)} years`));
});

sec('12', 'phishing: which second factors a relay defeats', () => {
  const methods = [['password only', 1], ['password + SMS/TOTP code (relayed within the window)', 1], ['password + push, approve chance a per prompt', null], ['passkey (origin-bound signature)', 0]];
  const fall = 0.1; // assumed share of targets who enter credentials on the look-alike page
  methods.forEach(([l, p]) => { if (p !== null) console.log(`  ${l.padEnd(52)} success given the user is fooled: ${p}; overall ${pct(fall * p)}`); });
  [0.05, 0.1, 0.2].forEach(a => [1, 5, 20].forEach(k => console.log(`  push fatigue a=${a} prompts=${k}: ${pct(1 - Math.pow(1 - a, k))}`)));
  console.log('  guessing a 6-digit code: 1e-6 per try; 100 tries before lockout:', sci(100 / 1e6));
  // passkey: the signature covers the origin the browser saw
  const K = SEC.rsa.keygen(1019, 1021, 65537), chal = 4242;
  const sigFake = SEC.rsa.sign(SEC.toyHash('https://bank.example.evil|' + chal, 19), K);
  console.log('  relayed passkey signature accepted by the real site?', SEC.rsa.verify(SEC.toyHash('https://bank.example|' + chal, 19), sigFake, K));
});

sec('13', 'memory-unsafe code: the 16-byte frame and the dangling pointer', () => {
  const M = SEC.machine;
  ['name', 'long', 'reuse', 'inject'].forEach(k => { const o = M.run(M.input(k), {}, 1); console.log(`  input ${k.padEnd(6)} ${M.input(k).length} bytes -> ${o.outcome}; ret ${o.ret.toString(16)}; frame after ${SEC.hex(o.after)}`); });
  console.log('  bytes from buf[0] to the return address:', M.RET, '; return address is 2 bytes');
  console.log('  heap:', JSON.stringify(SEC.heap.scenario({})));
});

sec('14', 'mitigations: per-attempt odds against a restarting service', () => {
  const M = SEC.machine, n = 51200;
  [[{}, 'none'], [{ canary: true }, 'canary'], [{ aslrBits: 4 }, 'ASLR 4 bits'], [{ aslrBits: 8 }, 'ASLR 8 bits'], [{ canary: true, aslrBits: 8 }, 'canary + ASLR 8'], [{ cfi: true }, 'CFI'], [{ boundsCheck: true }, 'bounds check']].forEach(([o, l]) => {
    const t0 = T0(); const t = M.attempts('reuse', o, n, 14);
    console.log(`  reuse input, ${l.padEnd(16)} ${n} attempts: ${JSON.stringify(t)} (${ms(t0).toFixed(0)} ms)`);
  });
  [[{}, 'none'], [{ nx: true }, 'NX']].forEach(([o, l]) => console.log(`  inject input, ${l}: ${M.run(M.input('inject'), o, 1).outcome}`));
  [8, 16, 28, 32].forEach(b => console.log(`  ASLR ${b} bits: expected attempts to hit ${sci(Math.pow(2, b - 1))}`));
});

sec('15', 'least privilege: blast radius of one compromised component', () => {
  // components and what they can touch in a monolith vs split design (toy mail service)
  const assets = ['inbox data', 'password hashes', 'signing key', 'billing records', 'outbound mail'];
  const mono = { parser: assets, web: assets, auth: assets, billing: assets };
  const split = { parser: [], web: ['inbox data', 'outbound mail'], auth: ['password hashes'], billing: ['billing records'], signer: ['signing key'] };
  ['parser', 'web', 'auth', 'billing'].forEach(c => console.log(`  compromise ${c.padEnd(8)} monolith ${mono[c].length}/5  split+sandboxed ${(split[c] || []).length}/5`));
  console.log('  expected blast radius, each component equally likely: monolith', (20 / 4).toFixed(2), ' split', ((0 + 2 + 1 + 1) / 4).toFixed(2));
  // confused deputy: ambient authority vs capability
  console.log('  confused deputy: compiler with home-files license writes to (SYSX)BILL when the user names it -> ambient: overwritten, capability: refused');
});

sec('16', 'the web: data that crosses into code', () => {
  function tokens(s) { return s.match(/'[^']*'|[A-Za-z_]+|\d+|[=*(),;]|\S/g) || []; }
  const tmpl = name => "SELECT * FROM notes WHERE owner = '" + name + "'";
  [['alice', 'plain name'], ["x' OR 'a'='a", 'quote-breaking input']].forEach(([inp, l]) => {
    const t = tokens(tmpl(inp)); console.log(`  concatenated, ${l}: ${t.length} tokens, structure changed: ${t.length !== tokens(tmpl('alice')).length}`);
  });
  console.log('  parameterised: the input is one data value whatever it contains: tokens', tokens("SELECT * FROM notes WHERE owner = ?").length, '+ 1 bound value');
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  console.log('  HTML escaping turns "<b>hi</b>" into', JSON.stringify(esc('<b>hi</b>')));
  // CSRF: the browser attaches cookies by destination; SameSite=Lax withholds them on cross-site POST
  console.log('  CSRF: cross-site POST carries cookie with SameSite=None: yes; Lax: no; with per-session token: forged request rejected');
});

sec('17', 'side channels: recovering a secret from an early-exit compare', () => {
  function attack(len, samples, constant, noise, seed) {
    const r = SEC.rng(seed), secret = Uint8Array.from({ length: len }, () => SEC.randInt(r, 256)), guess = new Uint8Array(len);
    let queries = 0;
    for (let pos = 0; pos < len; pos++) {
      let best = -1, bestT = -1;
      for (let v = 0; v < 256; v++) {
        guess[pos] = v; let t = 0;
        for (let s = 0; s < samples; s++) { t += SEC.timing.measure(secret, guess, constant, r, noise); queries++; }
        if (t > bestT) { bestT = t; best = v; }
      }
      guess[pos] = best;
    }
    let right = 0; for (let i = 0; i < len; i++) if (guess[i] === secret[i]) right++;
    return { right, queries };
  }
  [[4, 1, false, 4], [4, 5, false, 4], [8, 5, false, 4], [8, 20, false, 12], [8, 20, true, 4]].forEach(([len, s, c, nz]) => {
    const t0 = T0(), a = attack(len, s, c, nz, 17);
    console.log(`  len ${len} samples ${s} noise ${nz} ${c ? 'constant-time' : 'early-exit'}: ${a.right}/${len} bytes right with ${a.queries} queries (${ms(t0).toFixed(0)} ms); brute force 256^${len} = ${sci(Math.pow(256, len))}`);
  });
});

sec('18', 'capstone: the password manager, attacker by attacker', () => {
  const S = SEC.systems.vault, allD = {}; S.defences.forEach(d => { allD[d.id] = true; });
  S.attackers.forEach(a => {
    const none = SEC.threat.reach(S, a.start, {}).lost.map(x => x.id), all = SEC.threat.reach(S, a.start, allD).lost.map(x => x.id);
    console.log(`  ${a.label.padEnd(30)} no defences: [${none.join(', ')}]  all ten: [${all.join(', ')}]`);
  });
  // offline guessing of one vault: KDF cost and master-password entropy
  [[1e-6, 40], [0.1, 40], [0.1, 60], [1, 60]].forEach(([sec_, bits]) => console.log(`  KDF ${sec_} s/guess per core, ${bits}-bit master password, 1e4 cores: average ${sci(Math.pow(2, bits - 1) * sec_ / 1e4 / 31557600)} years`));
});
