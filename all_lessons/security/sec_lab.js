/* sec_lab.js — the shared toy for "Security and Cryptography, from first principles".
 *
 * Everything here is a TOY, built to be read and pushed until it breaks. The sizes are deliberately
 * insecure (a 32-bit block cipher, 8–26-bit groups, three-digit RSA primes, truncated hashes) so that an
 * attack that would take longer than the age of the universe on real parameters finishes in a browser
 * in a few milliseconds. Do not use any of it to protect anything. Real systems use vetted libraries.
 *
 * Contents
 *   SEC.rng(seed)            seeded PRNG (the seed is hashed and the first output discarded)
 *   SEC.bytes / str / hex / xor
 *   SEC.sha256(bytes)        real SHA-256 (FIPS 180-4), so the hash lessons can use a real primitive
 *   SEC.hmac(key, msg)       real HMAC-SHA-256 (RFC 2104)
 *   SEC.toyHash(bytes, bits) SHA-256 truncated to `bits` (≤ 32) bits: collisions become findable
 *   SEC.block                a 32-bit-block, 4-round Feistel cipher with a key of up to 32 bits (toy)
 *   SEC.ecb / cbc / ctr      modes of operation over SEC.block; SEC.toyImage() a picture with flat areas
 *   SEC.mulmod / powmod / isPrime / safePrimeBelow / dlogBrute / dlogBSGS   toy groups (p < 2^26)
 *   SEC.rsa                  textbook RSA with BigInt and tiny primes (no padding: insecure by design)
 *   SEC.threat               reachability over a threat-model graph (footholds, edges, defences, assets)
 *   SEC.systems.notes/vault  the two systems the track threat-models (lesson 1, lesson 18)
 *   SEC.machine              a 16-byte simulated stack frame with an unchecked copy, plus mitigations
 *   SEC.heap                 a 4-slot simulated heap with a dangling pointer (use-after-free)
 *   SEC.timing               a simulated early-exit compare with seeded timing noise
 * No Math.random, no Date: same seed, same picture.
 */
(function (root) {
  'use strict';
  var SEC = {};

  /* ---------- seeded randomness ---------- */
  // murmur3 finaliser: spreads consecutive small seeds over the whole 32-bit space
  function fmix32(h) {
    h = h >>> 0;
    h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b) >>> 0;
    h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0;
    h ^= h >>> 16;
    return h >>> 0;
  }
  SEC.fmix32 = fmix32;
  SEC.hashSeed = function (seed) { return fmix32(((seed >>> 0) ^ 0x9e3779b9) >>> 0); };
  SEC.rng = function (seed) {
    var a = SEC.hashSeed(seed);
    function next() { // mulberry32
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    next(); // discard the first draw
    return next;
  };
  SEC.randInt = function (r, n) { return Math.floor(r() * n); };

  /* ---------- bytes ---------- */
  SEC.bytes = function (s) {
    if (s instanceof Uint8Array) return s;
    if (Array.isArray(s)) return Uint8Array.from(s);
    var out = [];
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    return Uint8Array.from(out);
  };
  SEC.str = function (b) { var s = ''; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return s; };
  SEC.hex = function (b) { var s = ''; for (var i = 0; i < b.length; i++) s += (b[i] < 16 ? '0' : '') + b[i].toString(16); return s; };
  SEC.xor = function (a, b) { var n = Math.min(a.length, b.length), o = new Uint8Array(n); for (var i = 0; i < n; i++) o[i] = a[i] ^ b[i]; return o; };
  SEC.concat = function () {
    var n = 0, i, k; for (i = 0; i < arguments.length; i++) n += arguments[i].length;
    var o = new Uint8Array(n), p = 0;
    for (i = 0; i < arguments.length; i++) { for (k = 0; k < arguments[i].length; k++) o[p++] = arguments[i][k]; }
    return o;
  };

  /* ---------- SHA-256 (FIPS 180-4) ---------- */
  var K256 = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
  function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }
  SEC.sha256 = function (msg) {
    msg = SEC.bytes(msg);
    var len = msg.length, nBlocks = ((len + 9 + 63) >> 6), buf = new Uint8Array(nBlocks * 64);
    buf.set(msg); buf[len] = 0x80;
    var bits = len * 8;
    buf[buf.length - 4] = (bits >>> 24) & 255; buf[buf.length - 3] = (bits >>> 16) & 255;
    buf[buf.length - 2] = (bits >>> 8) & 255; buf[buf.length - 1] = bits & 255;
    buf[buf.length - 5] = Math.floor(len / 0x20000000) & 255;
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var W = new Array(64);
    for (var b = 0; b < nBlocks; b++) {
      var o = b * 64, t;
      for (t = 0; t < 16; t++) W[t] = ((buf[o + 4 * t] << 24) | (buf[o + 4 * t + 1] << 16) | (buf[o + 4 * t + 2] << 8) | buf[o + 4 * t + 3]) >>> 0;
      for (t = 16; t < 64; t++) {
        var s0 = rotr(W[t - 15], 7) ^ rotr(W[t - 15], 18) ^ (W[t - 15] >>> 3);
        var s1 = rotr(W[t - 2], 17) ^ rotr(W[t - 2], 19) ^ (W[t - 2] >>> 10);
        W[t] = (W[t - 16] + s0 + W[t - 7] + s1) >>> 0;
      }
      var a = H[0], bb = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (t = 0; t < 64; t++) {
        var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25), ch = (e & f) ^ (~e & g);
        var T1 = (h + S1 + ch + K256[t] + W[t]) >>> 0;
        var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22), mj = (a & bb) ^ (a & c) ^ (bb & c);
        var T2 = (S0 + mj) >>> 0;
        h = g; g = f; f = e; e = (d + T1) >>> 0; d = c; c = bb; bb = a; a = (T1 + T2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + bb) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }
    var out = new Uint8Array(32);
    for (var i = 0; i < 8; i++) { out[4 * i] = H[i] >>> 24; out[4 * i + 1] = (H[i] >>> 16) & 255; out[4 * i + 2] = (H[i] >>> 8) & 255; out[4 * i + 3] = H[i] & 255; }
    return out;
  };
  // HMAC-SHA-256 (RFC 2104): H((K ^ opad) || H((K ^ ipad) || text)), block size 64
  SEC.hmac = function (key, msg) {
    key = SEC.bytes(key); msg = SEC.bytes(msg);
    if (key.length > 64) key = SEC.sha256(key);
    var k = new Uint8Array(64); k.set(key);
    var ip = new Uint8Array(64), op = new Uint8Array(64);
    for (var i = 0; i < 64; i++) { ip[i] = k[i] ^ 0x36; op[i] = k[i] ^ 0x5c; }
    return SEC.sha256(SEC.concat(op, SEC.sha256(SEC.concat(ip, msg))));
  };
  // TOY: the first `bits` bits of SHA-256, as an unsigned integer. bits ≤ 32. Insecure on purpose.
  SEC.toyHash = function (msg, bits) {
    var h = SEC.sha256(msg), v = ((h[0] << 24) | (h[1] << 16) | (h[2] << 8) | h[3]) >>> 0;
    return bits >= 32 ? v : (v >>> (32 - bits));
  };

  /* ---------- a toy block cipher: 32-bit block, 4-round Feistel ---------- */
  // TOY: real block ciphers (AES) use 128-bit blocks and 128–256-bit keys. A 32-bit block repeats after
  // about 2^16 blocks and a key of ≤ 32 bits falls to brute force in seconds.
  function roundKey(key, i) { return fmix32((key >>> 0) + Math.imul(i + 1, 0x9e3779b9)) & 0xffff; }
  function F(r, k) { return fmix32(((r ^ k) & 0xffff) * 0x10001 + k) & 0xffff; }
  SEC.block = {
    rounds: 4,
    encrypt: function (x, key, rounds) {
      rounds = rounds || 4;
      var L = (x >>> 16) & 0xffff, R = x & 0xffff;
      for (var i = 0; i < rounds; i++) { var t = R; R = L ^ F(R, roundKey(key, i)); L = t; }
      return ((L << 16) | R) >>> 0;
    },
    decrypt: function (y, key, rounds) {
      rounds = rounds || 4;
      var L = (y >>> 16) & 0xffff, R = y & 0xffff;
      for (var i = rounds - 1; i >= 0; i--) { var t = L; L = R ^ F(L, roundKey(key, i)); R = t; }
      return ((L << 16) | R) >>> 0;
    }
  };
  function word(b, i) { return ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0; }
  function put(b, i, w) { b[i] = w >>> 24; b[i + 1] = (w >>> 16) & 255; b[i + 2] = (w >>> 8) & 255; b[i + 3] = w & 255; }
  function pad4(b) { var n = Math.ceil(b.length / 4) * 4, o = new Uint8Array(n); o.set(b); return o; }
  SEC.ecb = function (data, key) {
    var b = pad4(SEC.bytes(data)), o = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i += 4) put(o, i, SEC.block.encrypt(word(b, i), key));
    return o;
  };
  SEC.ecbDecrypt = function (data, key) {
    var o = new Uint8Array(data.length);
    for (var i = 0; i < data.length; i += 4) put(o, i, SEC.block.decrypt(word(data, i), key));
    return o;
  };
  SEC.cbc = function (data, key, iv) {
    var b = pad4(SEC.bytes(data)), o = new Uint8Array(b.length), prev = iv >>> 0;
    for (var i = 0; i < b.length; i += 4) { prev = SEC.block.encrypt((word(b, i) ^ prev) >>> 0, key); put(o, i, prev); }
    return o;
  };
  // CTR: keystream block j = E(nonce·2^16 + j). The same (key, nonce) gives the same keystream: never reuse it.
  SEC.keystream = function (n, key, nonce) {
    var o = new Uint8Array(Math.ceil(n / 4) * 4);
    for (var j = 0; j < o.length / 4; j++) put(o, 4 * j, SEC.block.encrypt((((nonce & 0xffff) << 16) | (j & 0xffff)) >>> 0, key));
    return o.subarray(0, n);
  };
  SEC.ctr = function (data, key, nonce) { var b = SEC.bytes(data); return SEC.xor(b, SEC.keystream(b.length, key, nonce)); };
  SEC.repeatedBlocks = function (b) { // fraction of 4-byte blocks that equal an earlier block
    var seen = {}, rep = 0, n = Math.floor(b.length / 4);
    for (var i = 0; i < n; i++) { var w = word(b, 4 * i); if (seen[w]) rep++; else seen[w] = 1; }
    return n ? rep / n : 0;
  };
  // a 48 x 32 greyscale picture of a padlock: large flat areas, so equal 4-pixel blocks are common
  SEC.toyImage = function () {
    var W = 48, H = 32, px = new Uint8Array(W * H), x, y;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var v = 230;                                                     // background
      var inBody = x >= 12 && x < 36 && y >= 14 && y < 30;
      var dx = x - 23.5, dy = y - 14, rr = Math.sqrt(dx * dx + dy * dy);
      var inShackle = y < 15 && rr >= 6.5 && rr <= 10;
      if (inShackle) v = 120;
      if (inBody) v = 40;
      if (inBody && x >= 22 && x < 26 && y >= 19 && y < 25) v = 230; // keyhole
      px[y * W + x] = v;
    }
    return { w: W, h: H, px: px };
  };

  /* ---------- toy groups: modular arithmetic with p < 2^26 ---------- */
  // products stay below 2^52, so plain doubles are exact
  SEC.mulmod = function (a, b, m) { return (a * b) % m; };
  SEC.powmod = function (b, e, m) {
    var r = 1 % m, x = b % m, mults = 0;
    while (e > 0) { if (e & 1) { r = (r * x) % m; mults++; } x = (x * x) % m; mults++; e = Math.floor(e / 2); }
    SEC.powmod.lastMults = mults;
    return r;
  };
  SEC.isPrime = function (n) {
    if (n < 2) return false; if (n % 2 === 0) return n === 2; if (n % 3 === 0) return n === 3;
    for (var i = 5; i * i <= n; i += 6) if (n % i === 0 || n % (i + 2) === 0) return false;
    return true;
  };
  // largest safe prime p = 2q + 1 below 2^bits; g = 4 generates the subgroup of prime order q
  SEC.safePrimeBelow = function (bits) {
    for (var p = Math.pow(2, bits) - 1; p > 5; p -= 2) if (SEC.isPrime(p) && SEC.isPrime((p - 1) / 2)) return { p: p, q: (p - 1) / 2, g: 4 };
    return null;
  };
  // trial exponentiation: try x = 1, 2, 3, ... until g^x = y. Returns the steps taken.
  SEC.dlogBrute = function (g, y, p, limit) {
    var v = 1; limit = limit || p;
    for (var x = 1; x <= limit; x++) { v = (v * g) % p; if (v === y) return { x: x, steps: x }; }
    return { x: -1, steps: limit };
  };
  // baby-step giant-step: about 2·sqrt(q) multiplications
  SEC.dlogBSGS = function (g, y, p, q) {
    var m = Math.ceil(Math.sqrt(q)), table = new Map(), v = 1, j, steps = 0;
    for (j = 0; j < m; j++) { if (!table.has(v)) table.set(v, j); v = (v * g) % p; steps++; }
    var gInvM = SEC.powmod(SEC.powmod(g, m, p), p - 2, p), gamma = y;
    for (var i = 0; i <= m; i++) {
      if (table.has(gamma)) return { x: i * m + table.get(gamma), steps: steps };
      gamma = (gamma * gInvM) % p; steps++;
    }
    return { x: -1, steps: steps };
  };

  /* ---------- textbook RSA with BigInt (no padding: insecure by design) ---------- */
  function bpow(b, e, m) { var r = 1n; b %= m; while (e > 0n) { if (e & 1n) r = (r * b) % m; b = (b * b) % m; e >>= 1n; } return r; }
  function egcd(a, b) { if (b === 0n) return [a, 1n, 0n]; var t = egcd(b, a % b); return [t[0], t[2], t[1] - (a / b) * t[2]]; }
  function modinv(a, m) { var t = egcd(((a % m) + m) % m, m); if (t[0] !== 1n) return null; return ((t[1] % m) + m) % m; }
  SEC.rsa = {
    keygen: function (p, q, e) {
      p = BigInt(p); q = BigInt(q); e = BigInt(e || 17);
      var n = p * q, phi = (p - 1n) * (q - 1n), d = modinv(e, phi);
      return d === null ? null : { p: p, q: q, n: n, phi: phi, e: e, d: d };
    },
    pow: function (m, e, n) { return bpow(BigInt(m), BigInt(e), BigInt(n)); },
    sign: function (h, key) { return bpow(BigInt(h) % key.n, key.d, key.n); },
    verify: function (h, s, pub) { return bpow(BigInt(s), pub.e, pub.n) === BigInt(h) % pub.n; },
    // trial division: the attacker's naive route from n back to p, q (and so to d)
    factor: function (n) {
      n = BigInt(n); var steps = 0;
      if (n % 2n === 0n) return { p: 2n, q: n / 2n, steps: 1 };
      for (var i = 3n; i * i <= n; i += 2n) { steps++; if (n % i === 0n) return { p: i, q: n / i, steps: steps }; }
      return { p: n, q: 1n, steps: steps };
    },
    modinv: modinv
  };

  /* ---------- threat-model reachability ---------- */
  // system = { footholds: [{id, label}], edges: [{from, to, via, blockedBy: [ids], requires: [ids]}],
  //            assets: [{id, label, goal: 'C'|'I'|'A', at: [foothold ids], blockedBy: [ids]}] }
  // An edge is usable when its source is held (if `from` is an array, ALL of them must be held), no defence in
  // blockedBy is on, and every defence in `requires` is on (an edge that only exists because of a design choice).
  // attacker = array of starting foothold ids; defences = object {id: true}
  SEC.threat = {
    reach: function (system, attacker, defences) {
      defences = defences || {};
      var reached = {}, via = {}, changed = true;
      attacker.forEach(function (f) { reached[f] = true; via[f] = null; });
      function on(list, all) { list = list || []; return all ? list.every(function (d) { return !!defences[d]; }) : list.some(function (d) { return !!defences[d]; }); }
      while (changed) {
        changed = false;
        system.edges.forEach(function (e) {
          var src = Array.isArray(e.from) ? e.from : [e.from];
          if (reached[e.to] || on(e.blockedBy, false) || !on(e.requires, true)) return;
          if (src.every(function (f) { return reached[f]; })) { reached[e.to] = true; via[e.to] = e; changed = true; }
        });
      }
      var lost = system.assets.filter(function (a) {
        return !on(a.blockedBy, false) && a.at.some(function (f) { return reached[f]; });
      });
      return { reached: reached, via: via, lost: lost };
    },
    path: function (res, to) {
      var p = [], f = to, guard = 0;
      while (res.via[f] && guard++ < 50) { p.unshift(res.via[f]); f = Array.isArray(res.via[f].from) ? res.via[f].from[0] : res.via[f].from; }
      return p;
    }
  };

  /* ---------- two systems the lessons threat-model ---------- */
  SEC.systems = {
    // lesson 1: a small notes app reached from a cafe
    notes: {
      footholds: [
        { id: 'internet', label: 'anyone on the internet' }, { id: 'wifi-read', label: 'reads the cafe Wi-Fi' },
        { id: 'wifi-write', label: 'reads and changes the cafe Wi-Fi' }, { id: 'laptop', label: "holds Alice's laptop" },
        { id: 'mailbox', label: "can email the admin" }, { id: 'session', label: 'acts as Alice' },
        { id: 'server', label: 'runs code on the web server' }, { id: 'admin', label: 'acts as the admin' },
        { id: 'notes-db', label: 'reads and writes the notes database' }, { id: 'auth-db', label: 'reads the password database' },
        { id: 'backup', label: 'reads the backups' }],
      edges: [
        { from: 'wifi-write', to: 'wifi-read', via: 'changing traffic includes reading it' },
        { from: 'wifi-read', to: 'session', via: "Alice's password crosses the Wi-Fi in the clear", blockedBy: ['encrypt-link'] },
        { from: 'wifi-write', to: 'session', via: 'a fake login page served over the Wi-Fi', blockedBy: ['encrypt-link'] },
        { from: 'laptop', to: 'session', via: 'a logged-in browser on an unencrypted disk', blockedBy: ['encrypt-disk'] },
        { from: 'internet', to: 'server', via: 'a bug in one of the internet-facing request handlers' },
        { from: 'mailbox', to: 'admin', via: "a phished admin password", blockedBy: ['second-factor'] },
        { from: 'server', to: 'notes-db', via: "the server's own database credentials" },
        { from: 'server', to: 'auth-db', via: 'the same credentials also open the password table', blockedBy: ['least-privilege'] },
        { from: 'server', to: 'backup', via: 'the same credentials also open the backups', blockedBy: ['least-privilege'] },
        { from: 'admin', to: 'notes-db', via: 'admin console' }, { from: 'admin', to: 'auth-db', via: 'admin console' },
        { from: 'admin', to: 'backup', via: 'admin console' }],
      assets: [
        { id: 'alice-read', label: "Alice's notes read", goal: 'C', at: ['session', 'notes-db', 'backup'] },
        { id: 'alice-changed', label: "Alice's notes changed", goal: 'I', at: ['session', 'notes-db'] },
        { id: 'all-read', label: "everyone's notes read", goal: 'C', at: ['notes-db', 'backup'] },
        { id: 'all-changed', label: "everyone's notes changed", goal: 'I', at: ['notes-db'] },
        { id: 'hashes', label: 'password database stolen', goal: 'C', at: ['auth-db', 'backup'] },
        { id: 'down', label: 'service taken down', goal: 'A', at: ['server', 'admin'] },
        { id: 'cut-off', label: 'Alice cut off at the cafe', goal: 'A', at: ['wifi-write'] }],
      attackers: [
        { id: 'eavesdropper', label: 'cafe eavesdropper', start: ['wifi-read'] },
        { id: 'meddler', label: 'cafe meddler', start: ['wifi-write'] },
        { id: 'thief', label: 'laptop thief', start: ['laptop'] },
        { id: 'stranger', label: 'stranger on the internet', start: ['internet'] },
        { id: 'phisher', label: 'phisher emailing the admin', start: ['mailbox'] },
        { id: 'everyone', label: 'all five at once', start: ['wifi-write', 'laptop', 'internet', 'mailbox'] }],
      defences: [
        { id: 'encrypt-link', label: 'encrypt the link', lesson: 9 }, { id: 'encrypt-disk', label: 'encrypt the disk', lesson: 3 },
        { id: 'second-factor', label: 'phishing-resistant second factor', lesson: 12 },
        { id: 'least-privilege', label: 'least privilege for the server', lesson: 15 }]
    },
    // lesson 18: a password manager with cloud sync
    vault: {
      footholds: [
        { id: 'internet', label: 'anyone on the internet' }, { id: 'wifi-write', label: 'controls the cafe Wi-Fi' },
        { id: 'phisher', label: 'can send the user a link' }, { id: 'page-script', label: 'runs script in a site the user visits' },
        { id: 'co-tenant', label: 'rents a VM on the same cloud host' }, { id: 'laptop-off', label: 'holds the powered-off laptop' },
        { id: 'malware', label: 'runs malware as the user, vault unlocked' }, { id: 'server', label: 'runs code on the sync server' },
        { id: 'server-db', label: 'reads the sync database' }, { id: 'server-keys', label: "holds the server's signing keys" },
        { id: 'account', label: "logs in to the user's sync account" }, { id: 'master-pw', label: 'knows the master password' },
        { id: 'blob-one', label: "has one user's encrypted vault" }, { id: 'blob-all', label: "has every user's encrypted vault" },
        { id: 'plain-one', label: "has one user's decrypted vault" }, { id: 'plain-all', label: "has every user's decrypted vault" },
        { id: 'site-cred', label: "has one site's password" }],
      edges: [
        { from: 'internet', to: 'server', via: 'a memory-safety bug in the sync API', blockedBy: ['memory-safe'] },
        { from: 'wifi-write', to: 'account', via: 'session token read off the wire', blockedBy: ['tls'] },
        { from: 'phisher', to: 'account', via: 'password and code typed into a look-alike login page', blockedBy: ['passkey'] },
        { from: 'phisher', to: 'master-pw', via: 'master password typed into a look-alike unlock page' },
        { from: 'account', to: 'blob-one', via: 'download the synced vault' },
        { from: 'server', to: 'server-db', via: "the server's database access" },
        { from: 'server', to: 'server-keys', via: 'keys kept in the server process', blockedBy: ['least-privilege'] },
        { from: 'co-tenant', to: 'server-keys', via: 'cache timing across a shared CPU', blockedBy: ['isolation'] },
        { from: 'server-keys', to: 'account', via: 'forge any session token' },
        { from: 'server-db', to: 'blob-all', via: "every user's synced vault" },
        { from: 'blob-all', to: 'blob-one', via: 'one of them' },
        { from: 'server-db', to: 'plain-all', via: 'vaults stored readable by the server', blockedBy: ['e2ee'] },
        { from: 'server', to: 'plain-all', via: 'serve tampered client code that sends keys home', requires: ['e2ee'], blockedBy: ['signed-client'] },
        { from: 'blob-all', to: 'plain-all', via: 'offline guessing of weak master passwords at scale', blockedBy: ['strong-kdf'] },
        { from: 'blob-one', to: 'plain-one', via: 'offline guessing of one master password', blockedBy: ['strong-kdf'] },
        { from: ['blob-one', 'master-pw'], to: 'plain-one', via: 'decrypt with the phished master password' },
        { from: 'laptop-off', to: 'blob-one', via: 'the vault cache on the disk' },
        { from: 'malware', to: 'plain-one', via: 'read the unlocked vault from memory' },
        { from: 'page-script', to: 'site-cred', via: 'read a field the manager auto-filled', blockedBy: ['gesture-fill'] },
        { from: 'plain-all', to: 'plain-one', via: 'one of them' },
        { from: 'plain-one', to: 'site-cred', via: 'one entry' }],
      assets: [
        { id: 'everyone', label: "every user's passwords", goal: 'C', at: ['plain-all'] },
        { id: 'one-user', label: "one user's passwords", goal: 'C', at: ['plain-one'] },
        { id: 'one-site', label: "one site's password", goal: 'C', at: ['site-cred'] },
        { id: 'tamper', label: 'vault entries silently changed', goal: 'I', at: ['server-db', 'account'], blockedBy: ['aead'] },
        { id: 'sessions', label: "users' sessions hijacked", goal: 'I', at: ['account'] },
        { id: 'down', label: 'sync service down', goal: 'A', at: ['server'] }],
      attackers: [
        { id: 'remote', label: 'remote attacker', start: ['internet'] }, { id: 'meddler', label: 'cafe meddler', start: ['wifi-write'] },
        { id: 'phisher', label: 'phisher', start: ['phisher'] }, { id: 'page', label: 'malicious page script', start: ['page-script'] },
        { id: 'tenant', label: 'cloud co-tenant', start: ['co-tenant'] }, { id: 'thief', label: 'laptop thief', start: ['laptop-off'] },
        { id: 'malware', label: 'malware on the laptop', start: ['malware'] }, { id: 'insider', label: 'insider at the sync company', start: ['server'] }],
      defences: [
        { id: 'aead', label: 'authenticated encryption of entries', lesson: 5 }, { id: 'signed-client', label: 'signed client releases', lesson: 8 },
        { id: 'tls', label: 'TLS 1.3 everywhere', lesson: 9 }, { id: 'e2ee', label: 'end-to-end encrypted sync', lesson: 10 },
        { id: 'strong-kdf', label: 'slow KDF and a long master password', lesson: 11 }, { id: 'passkey', label: 'passkey login', lesson: 12 },
        { id: 'memory-safe', label: 'memory-safe API server', lesson: 14 }, { id: 'least-privilege', label: 'keys in a separate service', lesson: 15 },
        { id: 'gesture-fill', label: 'fill only on a user gesture, on the exact origin', lesson: 16 },
        { id: 'isolation', label: 'no shared CPU with strangers', lesson: 17 }]
    }
  };

  /* ---------- the toy machine: a 16-byte stack frame ---------- */
  // frame at 0x7F00: buf[0..7] | canary[8..9] | saved frame pointer[10..11] | return address[12..13] | arg[14..15]
  // toy code: base + 0x10 = back in main (normal), base + 0x80 = grant_admin(); base = 0x1000 without ASLR,
  // 0x1000 + k·0x20 with ASLR (k drawn from aslrBits ≤ 8 bits of entropy)
  var STACK = 0x7f00;
  SEC.machine = {
    STACK: STACK, BUF: 8, CANARY: 8, SAVED_FP: 10, RET: 12, ARG: 14,
    // attacker inputs are fixed toy byte strings, built against the un-randomised layout
    input: function (kind) {
      var A = 0x41;
      if (kind === 'name') return SEC.bytes('ALICE');
      if (kind === 'long') return Uint8Array.from([A, A, A, A, A, A, A, A, A, A, A, A, A, A]);
      if (kind === 'reuse') return Uint8Array.from([A, A, A, A, A, A, A, A, 0, 0, A, A, 0x80, 0x10]); // ret := 0x1080
      if (kind === 'inject') return Uint8Array.from([0xC0, 0xDE, 0xC0, 0xDE, A, A, A, A, 0, 0, A, A, 0x00, 0x7f]); // ret := 0x7F00
      return new Uint8Array(0);
    },
    // one run of the vulnerable function on a fresh process (canary and layout drawn from the seed)
    run: function (input, opt, seed) {
      opt = opt || {}; var r = SEC.rng(seed || 1);
      var bits = Math.min(8, opt.aslrBits || 0);
      var base = 0x1000 + (bits ? SEC.randInt(r, 1 << bits) * 0x20 : 0);
      var canary = opt.canary ? (SEC.randInt(r, 65536) | 0) : 0;
      var mem = new Uint8Array(16);
      mem[8] = canary & 255; mem[9] = canary >>> 8;
      mem[10] = 0x20; mem[11] = 0x7f;                                 // saved frame pointer 0x7F20
      var ret = base + 0x10; mem[12] = ret & 255; mem[13] = ret >>> 8;
      mem[14] = 0x40; mem[15] = 0x7f;
      var before = mem.slice(), n = input.length, written = n;
      if (opt.boundsCheck && n > 8) return { outcome: 'rejected', before: before, after: before.slice(), base: base, canary: canary, written: 0, ret: ret };
      for (var i = 0; i < n && i < 16; i++) mem[i] = input[i];       // the bug: no length check
      written = Math.min(n, 16);
      var after = mem.slice(), got = mem[12] | (mem[13] << 8), out;
      if (opt.canary && (mem[8] | (mem[9] << 8)) !== canary) out = 'abort-canary';
      else if (got === base + 0x10) out = 'normal';
      else if (got === base + 0x80) out = (opt.cfi ? 'abort-cfi' : 'hijack');
      else if (got >= STACK && got < STACK + 16) out = opt.nx ? 'fault-nx' : 'runs-stack-bytes';
      else out = 'crash';
      return { outcome: out, before: before, after: after, base: base, canary: canary, written: written, ret: got };
    },
    // many independent attempts against a restarting service: how often does a fixed input win?
    attempts: function (kind, opt, n, seed) {
      var tally = {}, inp = SEC.machine.input(kind);
      for (var i = 0; i < n; i++) { var o = SEC.machine.run(inp, opt, (seed || 1) * 1000003 + i).outcome; tally[o] = (tally[o] || 0) + 1; }
      return tally;
    }
  };

  /* ---------- the toy heap: use-after-free ---------- */
  // 4 slots of 8 bytes, LIFO free list (the most recently freed slot is reused first, as many allocators do)
  SEC.heap = {
    scenario: function (opt) {
      opt = opt || {};
      var slots = [], free = [3, 2, 1, 0], log = [];
      for (var i = 0; i < 4; i++) slots.push(new Uint8Array(8));
      function alloc(tag) { var s = free.pop(); log.push('alloc ' + tag + ' → slot ' + s); return s; }
      function release(s, tag) { if (opt.quarantine) log.push('free ' + tag + ' (slot ' + s + ' quarantined)'); else free.push(s); if (!opt.quarantine) log.push('free ' + tag + ' → slot ' + s + ' back on the free list'); }
      var session = alloc('session');                                // session: [user id, role(0 user, 1 admin), ...]
      slots[session][0] = 7; slots[session][1] = 0;
      var ptr = session;                                             // the dangling pointer that outlives free()
      release(session, 'session');
      if (opt.safe) { log.push('pointer cleared by the language: later use is an error, not a read'); return { log: log, role: null, outcome: 'error-caught' }; }
      var msg = alloc('chat message');                               // attacker-controlled bytes of the same size
      slots[msg].set([7, 1, 0x41, 0x41, 0x41, 0x41, 0x41, 0x41]);
      var role = slots[ptr][1];
      log.push('later: code reads session.role through the old pointer → ' + role);
      return { log: log, role: role, outcome: role === 1 ? 'privilege-confused' : 'stale-but-harmless', reused: msg === ptr };
    }
  };

  /* ---------- the toy timing channel ---------- */
  // early-exit compare: time = base + perByte · (matching prefix length + 1) + noise; constant-time: fixed work
  SEC.timing = {
    measure: function (secret, guess, constantTime, r, noise) {
      var n = secret.length, k = 0;
      if (constantTime) k = n; else { while (k < n && secret[k] === guess[k]) k++; k = Math.min(n, k + 1); }
      var g = 0; for (var i = 0; i < 4; i++) g += r(); // approximately normal noise, mean 0
      return 100 + 10 * k + (noise === undefined ? 4 : noise) * (g - 2) * 1.7;
    }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = SEC;
  else root.SEC = SEC;
})(typeof self !== 'undefined' ? self : this);
