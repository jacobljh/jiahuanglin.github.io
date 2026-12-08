// test_lab.js — node test for all_lessons/security/sec_lab.js. Run: node tools/sec_qa/proto/test_lab.js
'use strict';
const SEC = require('../../../all_lessons/security/sec_lab.js');
const crypto = require('crypto');
let fails = 0;
function ok(cond, msg) { if (!cond) { fails++; console.log('FAIL ' + msg); } else console.log('ok   ' + msg); }

// seeded rng: consecutive seeds give unrelated first draws
const first = [1, 2, 3, 4, 5].map(s => SEC.rng(s)());
ok(new Set(first.map(x => x.toFixed(3))).size === 5 && Math.max(...first) - Math.min(...first) > 0.2, 'rng: hashed seeds spread first draws ' + first.map(x => x.toFixed(3)).join(' '));
ok(SEC.rng(7)() === SEC.rng(7)(), 'rng: deterministic');

// SHA-256 and HMAC against node crypto (FIPS 180-4 "abc" vector included)
ok(SEC.hex(SEC.sha256('abc')) === 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad', 'sha256("abc") matches the FIPS 180-4 example');
for (const m of ['', 'a'.repeat(55), 'a'.repeat(56), 'a'.repeat(64), 'the quick brown fox'.repeat(20)]) {
  ok(SEC.hex(SEC.sha256(m)) === crypto.createHash('sha256').update(m).digest('hex'), 'sha256 len ' + m.length);
}
for (const [k, m] of [['key', 'The quick brown fox jumps over the lazy dog'], ['k'.repeat(100), 'msg'], ['', '']]) {
  ok(SEC.hex(SEC.hmac(k, m)) === crypto.createHmac('sha256', k).update(m).digest('hex'), 'hmac key len ' + k.length);
}
ok(SEC.toyHash('abc', 16) === 0xba78 && SEC.toyHash('abc', 32) === 0xba7816bf, 'toyHash truncates SHA-256');

// toy block cipher: a permutation; decrypt inverts encrypt; modes
let inv = true; const r = SEC.rng(11);
for (let i = 0; i < 2000; i++) { const x = (r() * 4294967296) >>> 0, k = (r() * 4294967296) >>> 0; if (SEC.block.decrypt(SEC.block.encrypt(x, k), k) !== x) inv = false; }
ok(inv, 'block: decrypt(encrypt(x)) = x for 2000 random (x, key)');
const seen = new Set(); for (let x = 0; x < 65536; x++) seen.add(SEC.block.encrypt(x, 12345));
ok(seen.size === 65536, 'block: injective on 65,536 inputs');
const msg = SEC.bytes('attack at dawn, attack at dawn!!');
ok(SEC.str(SEC.ctr(SEC.ctr(msg, 99, 5), 99, 5)) === SEC.str(msg), 'ctr is its own inverse');
ok(SEC.str(SEC.ecbDecrypt(SEC.ecb(msg, 99), 99)) === SEC.str(msg), 'ecb decrypt inverts');
const img = SEC.toyImage();
const ecbRep = SEC.repeatedBlocks(SEC.ecb(img.px, 0xBEEF)), plainRep = SEC.repeatedBlocks(img.px);
const ctrRep = SEC.repeatedBlocks(SEC.ctr(img.px, 0xBEEF, 1)), cbcRep = SEC.repeatedBlocks(SEC.cbc(img.px, 0xBEEF, 77));
ok(Math.abs(ecbRep - plainRep) < 1e-12 && ctrRep < 0.01 && cbcRep < 0.01, `image repeats: plain ${(100 * plainRep).toFixed(1)}%, ECB ${(100 * ecbRep).toFixed(1)}%, CBC ${(100 * cbcRep).toFixed(2)}%, CTR ${(100 * ctrRep).toFixed(2)}%`);

// toy groups
for (const b of [8, 12, 16, 20, 24]) {
  const G = SEC.safePrimeBelow(b);
  ok(G && SEC.isPrime(G.p) && SEC.isPrime(G.q) && SEC.powmod(G.g, G.q, G.p) === 1, `safe prime below 2^${b}: p=${G.p}, q=${G.q}, g=4 has order q`);
}
const G20 = SEC.safePrimeBelow(20), x = 123457 % G20.q, y = SEC.powmod(G20.g, x, G20.p);
const bf = SEC.dlogBrute(G20.g, y, G20.p), bs = SEC.dlogBSGS(G20.g, y, G20.p, G20.q);
ok(SEC.powmod(G20.g, bf.x, G20.p) === y && SEC.powmod(G20.g, bs.x, G20.p) === y, `dlog p=${G20.p}: brute ${bf.steps} steps, BSGS ${bs.steps} steps`);
const A = SEC.powmod(G20.g, 1111, G20.p), B = SEC.powmod(G20.g, 2222, G20.p);
ok(SEC.powmod(B, 1111, G20.p) === SEC.powmod(A, 2222, G20.p), 'DH: both sides derive the same key');

// textbook RSA
const K = SEC.rsa.keygen(61, 53, 17);
ok(K.n === 3233n && K.phi === 3120n && K.d === 2753n, 'rsa: n=3233, phi=3120, d=2753');
ok(SEC.rsa.pow(SEC.rsa.pow(65, K.e, K.n), K.d, K.n) === 65n && SEC.rsa.pow(65, 17, 3233) === 2790n, 'rsa: 65 -> 2790 -> 65');
ok(SEC.rsa.verify(123, SEC.rsa.sign(123, K), K) && !SEC.rsa.verify(124, SEC.rsa.sign(123, K), K), 'rsa: sign / verify / tamper');
ok(SEC.rsa.factor(3233n).p === 53n, 'rsa: trial division factors 3233');

// threat reachability
const sys = { footholds: [], edges: [{ from: 'a', to: 'b', blockedBy: ['d1'] }, { from: 'b', to: 'c' }],
  assets: [{ id: 'x', at: ['c'] }, { id: 'y', at: ['a'], blockedBy: ['d2'] }] };
ok(SEC.threat.reach(sys, ['a'], {}).lost.length === 2 && SEC.threat.reach(sys, ['a'], { d1: true, d2: true }).lost.length === 0, 'threat: defences cut edges and assets');

// toy machine
const M = SEC.machine;
ok(M.run(M.input('name'), {}, 1).outcome === 'normal', 'machine: 5-byte name returns normally');
ok(M.run(M.input('long'), {}, 1).outcome === 'crash', 'machine: 14 bytes of A crash');
ok(M.run(M.input('reuse'), {}, 1).outcome === 'hijack', 'machine: crafted 14 bytes redirect to grant_admin');
ok(M.run(M.input('reuse'), { canary: true }, 1).outcome === 'abort-canary', 'machine: canary catches it');
ok(M.run(M.input('inject'), {}, 1).outcome === 'runs-stack-bytes' && M.run(M.input('inject'), { nx: true }, 1).outcome === 'fault-nx', 'machine: NX stops stack execution');
ok(M.run(M.input('reuse'), { boundsCheck: true }, 1).outcome === 'rejected', 'machine: bounds check rejects');
const t8 = M.attempts('reuse', { aslrBits: 8 }, 25600, 3);
ok((t8.hijack || 0) > 50 && (t8.hijack || 0) < 160, 'machine: ASLR 8 bits, 25,600 attempts -> ' + (t8.hijack || 0) + ' hijacks (expect ~100)');

// heap
ok(SEC.heap.scenario({}).outcome === 'privilege-confused' && SEC.heap.scenario({ safe: true }).outcome === 'error-caught' && SEC.heap.scenario({ quarantine: true }).outcome !== 'privilege-confused', 'heap: UAF confuses role; safe and quarantine do not');

// timing
const rt = SEC.rng(5), sec = SEC.bytes('K7'), t0 = SEC.timing.measure(sec, SEC.bytes('A0'), false, rt, 0), t1 = SEC.timing.measure(sec, SEC.bytes('K0'), false, rt, 0);
ok(t1 - t0 === 10 && SEC.timing.measure(sec, SEC.bytes('A0'), true, rt, 0) === SEC.timing.measure(sec, SEC.bytes('K7'), true, rt, 0), 'timing: early exit leaks one step per matching byte; constant time does not');

console.log(fails ? `${fails} FAILED` : 'all passed');
process.exit(fails ? 1 : 0);
