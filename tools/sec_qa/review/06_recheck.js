// Exemplar review, lesson 06: recompute every number the page quotes, independently of checks/06.js.
// Only the secret draws come from the toy's seeded generator (SEC.rng, as the page uses it); primes, powers,
// multiplication counts and both discrete-log searches are written here.
'use strict';
const path = require('path');
const SEC = require(path.join(__dirname, '../../../all_lessons/security/sec_lab.js'));

const fmt = (n) => n.toLocaleString('en-US');
// --- section 1 ---
for (const n of [10, 1000, 1e6]) console.log('pairs n=' + n, fmt(n * (n - 1) / 2));
console.log('2048-bit exponent, at most 2b =', 2 * 2048);

// --- arithmetic in BigInt-free doubles (p < 2^26 so products < 2^52) ---
function isPrime(n) { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; }
function safePrime(bits) { for (let p = 2 ** bits - 1; p > 5; p--) if (isPrime(p) && isPrime((p - 1) / 2)) return p; }
function pow(b, e, m) { // square-and-multiply counting every modular multiplication
  let r = 1, x = b % m, mults = 0;
  for (; e > 0; e = Math.floor(e / 2)) { if (e % 2) { r = (r * x) % m; mults++; } x = (x * x) % m; mults++; }
  return { v: r, mults };
}
function brute(g, y, p) { let v = 1; for (let x = 1; x < p; x++) { v = (v * g) % p; if (v === y) return x; } }
function bsgs(g, y, p, q) { // baby steps m = ceil(sqrt q), then giant steps by g^-m; count every multiplication in both loops
  const m = Math.ceil(Math.sqrt(q)), T = new Map(); let v = 1, steps = 0;
  for (let j = 0; j < m; j++) { if (!T.has(v)) T.set(v, j); v = (v * g) % p; steps++; }
  const ginvm = pow(pow(g, m, p).v, p - 2, p).v; let c = y;
  for (let i = 0; i <= m; i++) { if (T.has(c)) return { x: i * m + T.get(c), steps }; c = (c * ginvm) % p; steps++; }
}

// --- section 3: hand example ---
const hp = 23, hg = 5;
console.log('hand: A =', pow(hg, 6, hp).v, 'B =', pow(hg, 15, hp).v, 'KA =', pow(19, 6, hp).v, 'KB =', pow(8, 15, hp).v);
let ord = 1; while (pow(hg, ord, hp).v !== 1) ord++; console.log('order of 5 mod 23:', ord, '(page: all 22 exponents)');

// --- section 4: toy group runs (page: SEC.rng(1000*seed + bits), a,b,m = 1 + randInt(q-1)) ---
function run(bits, seed) {
  const p = safePrime(bits), q = (p - 1) / 2, g = 4, r = SEC.rng(1000 * seed + bits);
  const draw = () => 1 + Math.floor(r() * (q - 1));
  const a = draw(), b = draw(), m = draw();
  const A = pow(g, a, p), B = pow(g, b, p).v, M = pow(g, m, p).v;
  const bs = bsgs(g, A.v, p, q), bf = brute(g, A.v, p);
  if (bs.x !== a || bf !== a) throw new Error('log mismatch at ' + bits);
  let o = 1, t = g; while (t !== 1) { t = (t * g) % p; o++; }
  return { p, q, gOrder: o, a, b, m, A: A.v, B, M, mults: A.mults, K: pow(B, a, p).v, Kb: pow(A.v, b, p).v,
    KA: pow(M, a, p).v, KMA: pow(A.v, m, p).v, KB: pow(M, b, p).v, KMB: pow(B, m, p).v, bf, bs: bs.steps };
}
const d = run(16, 1);
console.log('default 16-bit seed 1:', JSON.stringify(d));
console.log('order of g = q?', d.gOrder === d.q);
console.log('table (seed 1): bits | p | mults | brute | bsgs');
const rows = {};
for (const bits of [8, 10, 12, 14, 16, 18, 20, 22, 24]) {
  const R = run(bits, 1); rows[bits] = R;
  console.log(bits, '|', fmt(R.p), '|', R.mults, '|', fmt(R.bf), '|', fmt(R.bs), '| ratio bf/mults', (R.bf / R.mults).toFixed(0));
}
for (const [x, y] of [[8, 12], [12, 16], [16, 20], [20, 24]]) console.log('x4 bits', x, '->', y, 'bsgs ratio', (rows[y].bs / rows[x].bs).toFixed(2), 'brute ratio', (rows[y].bf / rows[x].bf).toFixed(2));
console.log('24-bit brute in millions', (rows[24].bf / 1e6).toFixed(1));

// --- D&H 200-bit arithmetic ---
console.log('200-bit: 2b =', 400, ' 2^100 =', (2 ** 100).toExponential(3));
// --- size gap to X25519 ---
console.log('log2((2^255-19)/p24) =', (255 - Math.log2(rows[24].p)).toFixed(4));
// --- seeds 1..9 sanity: every slider setting runs and the MITM keys differ from the honest key ---
let bad = 0; for (let s = 1; s <= 9; s++) for (const bits of [8, 10, 12, 14, 16, 18, 20, 22, 24]) {
  const R = run(bits, s); if (R.K !== R.Kb || R.KA !== R.KMA || R.KB !== R.KMB) bad++;
}
console.log('seed sweep 1..9 x 9 sizes: consistency failures =', bad);

// --- widget, at every setting the prose names (table rows at seed 1, default, Mallory at default) ---
const { loadPage } = require(path.join(__dirname, '../../chain/dom_probe.js'));
const pg = loadPage(path.join(__dirname, '../../../all_lessons/security/06_key_agreement_in_public.html'));
const IDX = { 8: 0, 10: 1, 12: 2, 14: 3, 16: 4, 18: 5, 20: 6, 22: 7, 24: 8 };
const keys = ['w06-bits-v', 'w06-pv', 'w06-k', 'w06-hw', 'w06-bf', 'w06-bs', 'w06-ratio'];
const line = () => keys.map((k) => pg.text(k)).join(' | ');
console.log('widget initial:', line());
let mism = 0;
for (const bits of [8, 12, 16, 20, 24]) {
  const t0 = process.hrtime.bigint(); pg.set('w06-seed', 1); pg.set('w06-bits', IDX[bits]);
  const ms = Number(process.hrtime.bigint() - t0) / 1e6, R = rows[bits];
  const want = [bits + ' bits', String(R.p), R.K + ' = ' + R.K, R.mults + ' multiplications', fmt(R.bf) + ' steps', fmt(R.bs) + ' steps'];
  const got = keys.slice(0, 6).map((k) => pg.text(k));
  const ok = want.every((w, i) => w === got[i]); if (!ok) mism++;
  console.log('widget', bits, ok ? 'agree' : 'DISAGREE', '|', line(), '|', ms.toFixed(0) + ' ms');
}
pg.set('w06-bits', IDX[16]); pg.check('w06-mitm', true);
console.log('widget Mallory at default:', line(), '| want Alice', d.KA, '≠ Bob', d.KB);
if (pg.text('w06-k') !== 'Alice ' + d.KA + ' ≠ Bob ' + d.KB) mism++;
pg.check('w06-mitm', false);
const t1 = process.hrtime.bigint(); pg.set('w06-seed', 9); console.log('seed 9 full-table time', (Number(process.hrtime.bigint() - t1) / 1e6).toFixed(0), 'ms');
console.log('widget mismatches:', mism);
