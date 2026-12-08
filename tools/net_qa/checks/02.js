// checks/02.js — every number lesson 02 (frames and bit errors) quotes. Run: node tools/net_qa/checks/02.js
'use strict';
const NET = require('../../../all_lessons/networking/netsim.js');
const hex = (a) => a.map(b => b.toString(16).padStart(2, '0')).join(' ');

// ---- the widget's model, copied verbatim from the page's script ----
var CT = (function () { var t = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t.push(c >>> 0); } return t; })();
function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CT[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function inet(b) { var s = 0; for (var i = 0; i < b.length; i += 2) { s += (b[i] << 8) + (b[i + 1] || 0); s = (s & 0xffff) + (s >>> 16); } return (~s) & 0xffff; }
function parity(b) { var p = 0; for (var i = 0; i < b.length; i++) { var x = b[i]; x ^= x >> 4; x ^= x >> 2; x ^= x >> 1; p ^= x & 1; } return p; }
function flip(g, bit) { g[bit >> 3] ^= 1 << (7 - (bit & 7)); }
function trial(r, mode, n) {
  var f = [], g, i, marks = [], words = [];
  for (i = 0; i < 64; i++) f.push(Math.floor(r() * 256));
  g = f.slice();
  if (mode === 'bits') {
    var used = {};
    while (marks.length < n) { var b = Math.floor(r() * 512); if (!used[b]) { used[b] = 1; marks.push(b); flip(g, b); } }
  } else if (mode === 'burst') {
    var st = Math.floor(r() * (512 - n + 1));
    for (var q = st; q < st + n; q++) if (q === st || q === st + n - 1 || r() < 0.5) { flip(g, q); marks.push(q); }
  } else {
    var ws = []; for (i = 0; i < 32; i++) ws.push(i);
    for (i = 31; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = ws[i]; ws[i] = ws[j]; ws[j] = t; }
    for (i = 0; i < 2 * Math.min(n, 16); i += 2) {
      var a = ws[i], c = ws[i + 1], h0 = g[2 * a], h1 = g[2 * a + 1];
      g[2 * a] = g[2 * c]; g[2 * a + 1] = g[2 * c + 1]; g[2 * c] = h0; g[2 * c + 1] = h1; words.push(a, c);
    }
  }
  var changed = false; for (i = 0; i < 64; i++) if (f[i] !== g[i]) { changed = true; break; }
  return { f: f, g: g, marks: marks, words: words, changed: changed,
    par: parity(f) === parity(g), ck: inet(f) === inet(g), crc: crc32(f) === crc32(g) };
}
function sweep(mode, n) {
  var r = NET.rng('w02|' + mode + '|' + n), out = { trials: 0, par: 0, ck: 0, crc: 0, firstCk: -1 };
  for (var t = 0; t < 20000; t++) {
    var x = trial(r, mode, n);
    if (!x.changed) continue;
    out.trials++; out.par += x.par; out.ck += x.ck; out.crc += x.crc;
    if (x.ck && out.firstCk < 0) out.firstCk = t;
  }
  return out;
}
// ---- end of the widget's model ----

// §1 stuffing
function stuff(bytes) { const o = [0x7e]; for (const b of bytes) { if (b === 0x7e || b === 0x7d) o.push(0x7d, b ^ 0x20); else o.push(b); } o.push(0x7e); return o; }
function unstuff(fr) { const o = []; for (let i = 1; i < fr.length - 1; i++) { if (fr[i] === 0x7d) { o.push(fr[++i] ^ 0x20); } else o.push(fr[i]); } return o; }
const ex = [0x41, 0x7e, 0x42, 0x7d, 0x43];
console.log('§1 stuff', hex(ex), '->', hex(stuff(ex)), ' unstuffed back:', hex(unstuff(stuff(ex))));
console.log('§1 0x7e ^ 0x20 = 0x' + (0x7e ^ 0x20).toString(16), ' 0x7d ^ 0x20 = 0x' + (0x7d ^ 0x20).toString(16));
console.log(`§1 random payload: fraction stuffed 2/256 = ${(100 * 2 / 256).toFixed(2)}%; on 1,500 B expect ${(1500 * 2 / 256).toFixed(1)} extra bytes; worst case (all 7e/7d) 1,500 -> ${3000} bytes (x2)`);
{ const r = NET.rng('stuff-check'); let extra = 0, tot = 0; for (let k = 0; k < 2000; k++) { const p = []; for (let i = 0; i < 1500; i++) p.push(Math.floor(r() * 256)); extra += stuff(p).length - 1502; tot += 1500; }
  console.log(`§1 seeded check over 2,000 random 1,500 B payloads: ${(100 * extra / tot).toFixed(2)}% extra`); }
console.log(`§1 length field 1500 = 0x${(1500).toString(16)}; flip bit 10 (value 1024) -> ${1500 ^ 1024} = 0x${(1500 ^ 1024).toString(16)}`);

// §2 redundancy
console.log(`§2 random garbage passes a k-bit check with prob 2^-k: k=1 ${(50).toFixed(0)}%, k=16 1/${2 ** 16} = ${(100 / 2 ** 16).toFixed(4)}%, k=32 1/${(2 ** 32).toLocaleString('en-US')}`);
console.log(`§2 BER 1e-9 (supposed), 12,000-bit frame damaged with prob ${(1 - Math.pow(1 - 1e-9, 12000)).toExponential(2)}`);

// §3 Internet checksum worked example
{ const w = [0xF0F0, 0x1234, 0xABCD]; let s = 0; const steps = [];
  for (const x of w) { s += x; steps.push(s.toString(16)); s = (s & 0xffff) + (s >>> 16); steps.push('fold ' + s.toString(16)); }
  const ck = (~s) & 0xffff;
  let v = 0; for (const x of w.concat([ck])) { v += x; v = (v & 0xffff) + (v >>> 16); }
  console.log(`§3 words f0f0 1234 abcd: ${steps.join(', ')}; checksum = ~${s.toString(16)} = ${ck.toString(16)}; receiver sum incl. checksum = ${v.toString(16)}`);
  const bytes = [0xF0, 0xF0, 0x12, 0x34, 0xAB, 0xCD]; console.log('§3 inet() of those bytes =', inet(bytes).toString(16));
  const sw = [0x12, 0x34, 0xF0, 0xF0, 0xAB, 0xCD]; console.log('§3 swapped words -> inet =', inet(sw).toString(16), '(same), crc32', crc32(bytes).toString(16), 'vs', crc32(sw).toString(16));
}
// §3 exact 2-bit analysis: a pair of flips cancels iff same bit column, different words, opposite original values
{ const r = NET.rng('pairs'); let miss = 0, pairs = 0, predicted = 0;
  for (let fr = 0; fr < 10; fr++) {
    const f = []; for (let i = 0; i < 64; i++) f.push(Math.floor(r() * 256));
    const base = inet(f), bit = (b) => (f[b >> 3] >> (7 - (b & 7))) & 1;
    for (let a = 0; a < 512; a++) for (let b = a + 1; b < 512; b++) {
      const g = f.slice(); flip(g, a); flip(g, b); pairs++;
      if (inet(g) === base) miss++;
      if ((a & 15) === (b & 15) && bit(a) !== bit(b)) predicted++;
    }
  }
  console.log(`§3 exhaustive over all ${pairs / 10} bit pairs of 10 seeded 64 B frames: checksum misses ${(100 * miss / pairs).toFixed(3)}%, rule predicts ${(100 * predicted / pairs).toFixed(3)}%, expectation (31/511)·(1/2) = ${(100 * 31 / 511 / 2).toFixed(3)}% ≈ 1/32 = ${(100 / 32).toFixed(3)}%`);
}

// §4 CRC by hand: generator x^3 + x + 1 (1011), message 1101
function polysteps(bits, gen) { const b = bits.slice(), out = []; for (let i = 0; i + gen.length <= b.length; i++) if (b[i]) { for (let j = 0; j < gen.length; j++) b[i + j] ^= gen[j]; out.push(b.join('')); } return out; }
console.log('§4 long division steps of 1101000 by 1011:', polysteps([1, 1, 0, 1, 0, 0, 0], [1, 0, 1, 1]).join(' -> '));
function polymod(bits, gen) { const b = bits.slice(); for (let i = 0; i + gen.length <= b.length; i++) if (b[i]) for (let j = 0; j < gen.length; j++) b[i + j] ^= gen[j]; return b.slice(b.length - gen.length + 1); }
{ const gen = [1, 0, 1, 1], msg = [1, 1, 0, 1]; const rem = polymod(msg.concat([0, 0, 0]), gen); const cw = msg.concat(rem);
  console.log(`§4 1101 + 000 mod 1011 -> remainder ${rem.join('')}; codeword ${cw.join('')}; receiver remainder ${polymod(cw, gen).join('')}`);
  const bad = cw.slice(); bad[2] ^= 1; console.log(`§4 flip bit 3 of codeword: ${bad.join('')} -> remainder ${polymod(bad, gen).join('')}`);
  const e = [1, 0, 1, 1, 0, 0, 0]; const bad2 = cw.map((x, i) => x ^ e[i]); console.log(`§4 error pattern = generator itself 1011000: ${bad2.join('')} -> remainder ${polymod(bad2, gen).join('')} (missed)`);
}
console.log('§4 crc32("123456789") =', crc32([...Buffer.from('123456789')]).toString(16));
{ const g = 0x104C11DB7; let terms = 0; for (let i = 0; i <= 32; i++) if (Math.floor(g / 2 ** i) % 2) terms++; console.log('§4 CRC-32 generator terms:', terms, terms % 2 ? '(odd, so g(1) = 1: x+1 is not a factor)' : '(even)'); }

// widget sweeps (prose and prompts quote these)
[['bits', 1], ['bits', 2], ['bits', 3], ['bits', 4], ['burst', 16], ['burst', 17], ['burst', 32], ['burst', 40], ['swap', 1]].forEach(([m, n]) => {
  const t0 = process.hrtime.bigint(); const s = sweep(m, n); const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  console.log(`widget ${m} n=${n}: trials ${s.trials}; missed parity ${s.par} (${(100 * s.par / s.trials).toFixed(2)}%), checksum ${s.ck} (${(100 * s.ck / s.trials).toFixed(3)}%), CRC-32 ${s.crc}; first checksum miss at example ${s.firstCk < 0 ? 'none' : s.firstCk + 1}; ${ms.toFixed(0)} ms`);
});
// widget worst-case timing: every setting
{ const t0 = process.hrtime.bigint(); let worst = 0; for (const m of ['bits', 'burst', 'swap']) for (let n = 1; n <= 40; n++) { const a = process.hrtime.bigint(); sweep(m, n); worst = Math.max(worst, Number(process.hrtime.bigint() - a) / 1e6); }
  console.log(`widget timing: slowest single setting ${worst.toFixed(0)} ms; all 120 settings ${(Number(process.hrtime.bigint() - t0) / 1e6).toFixed(0)} ms`); }

// §6 costs: overhead and frame size
console.log(`§6 4-byte check on 1,500 B payload: ${(100 * 4 / 1500).toFixed(2)}%; 2 flag bytes + 4 check: ${(100 * 6 / 1500).toFixed(2)}%`);
const H = 12;
function eff(P, p) { return P / (P + H) * Math.pow(1 - p, 8 * (P + H)); }
function best(p) { const a = -8 * Math.log(1 - p); return (-H + Math.sqrt(H * H + 4 * H / a)) / 2; }
[1e-9, 1e-6, 1e-5].forEach(p => {
  console.log(`§6 H=${H} B, BER ${p}: efficiency P=64 ${(100 * eff(64, p)).toFixed(1)}%, P=512 ${(100 * eff(512, p)).toFixed(1)}%, P=1500 ${(100 * eff(1500, p)).toFixed(1)}%, P=9000 ${(100 * eff(9000, p)).toFixed(1)}%; best P ≈ ${best(p).toFixed(0)} B (sqrt(H/8p) = ${Math.sqrt(H / (8 * p)).toFixed(0)}) giving ${(100 * eff(best(p), p)).toFixed(1)}%; frame loss at 1,500 B ${(100 * (1 - Math.pow(1 - p, 8 * 1512))).toFixed(3)}%`);
});
