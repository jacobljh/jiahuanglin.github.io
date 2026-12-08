// Independent recheck of lesson 02 numbers (reviewer). Run from repo root: node tools/net_qa/review/02_recheck.js
var NET = require('../../../all_lessons/networking/netsim.js');
function p(k, v) { console.log(k.padEnd(48), v); }
// --- section 1
p('1500 hex', (1500).toString(16));
p('1500 with bit 10 flipped', 1500 ^ 1024);
// stuffing
function stuff(b) { var o = [0x7e]; b.forEach(function (x) { if (x === 0x7e || x === 0x7d) o.push(0x7d, x ^ 0x20); else o.push(x); }); o.push(0x7e); return o; }
p('stuff 41 7e 42 7d 43', stuff([0x41, 0x7e, 0x42, 0x7d, 0x43]).map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join(' '));
p('2/256 %', (200 / 256).toFixed(3));
p('extra bytes per 1500', (1500 * 2 / 256).toFixed(2));
var r0 = NET.rng('reviewer-stuff'), tot = 0, ex = 0;
for (var k = 0; k < 2000; k++) for (var i = 0; i < 1500; i++) { var x = Math.floor(r0() * 256); tot++; if (x === 0x7e || x === 0x7d) ex++; }
p('my seeded stuffing fraction (2000x1500)', (100 * ex / tot).toFixed(3) + '%');
// --- section 2
p('P(damaged 12000 bits @1e-9)', (1 - Math.pow(1 - 1e-9, 12000)).toExponential(3));
p('2^-16, 2^-32', [Math.pow(2, 16), Math.pow(2, 32)].join(', '));
// --- section 3 checksum: my own one's-complement via mod 65535
function ocsum(b) { var t = 0; for (var i = 0; i < b.length; i += 2) t += b[i] * 256 + (b[i + 1] || 0); var s = t % 65535; if (s === 0 && t > 0) s = 65535; return s; }
function cks(b) { return 0xffff - ocsum(b); }
var ex3 = [0xf0, 0xf0, 0x12, 0x34, 0xab, 0xcd];
p('checksum of f0f0 1234 abcd', cks(ex3).toString(16));
p('receiver sum incl. check', ocsum(ex3.concat([cks(ex3) >> 8, cks(ex3) & 255])).toString(16));
p('reordered words', cks([0xab, 0xcd, 0xf0, 0xf0, 0x12, 0x34]).toString(16));
p('2-bit rule 31/511/2', (100 * 31 / 511 / 2).toFixed(4) + '%');
// exhaustive per-frame rule in ten frames of my own seed
var miss = 0, pairs = 0;
for (var fr = 0; fr < 10; fr++) {
  var rr = NET.rng('reviewer-frame-' + fr), f = []; for (i = 0; i < 64; i++) f.push(Math.floor(rr() * 256));
  var base = cks(f);
  for (var a = 0; a < 512; a++) for (var b = a + 1; b < 512; b++) {
    var g = f.slice(); g[a >> 3] ^= 128 >> (a & 7); g[b >> 3] ^= 128 >> (b & 7); pairs++; if (cks(g) === base) miss++;
  }
}
p('exhaustive 2-bit miss, my 10 frames', (100 * miss / pairs).toFixed(3) + '%');
// --- CRC: my own bitwise reflected CRC-32
function crc(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) { c ^= b[i]; for (var k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1)); } return (c ^ 0xFFFFFFFF) >>> 0; }
p('crc32("123456789")', crc(Array.from(Buffer.from('123456789'))).toString(16));
// hand division over GF(2)
function rem(bits, gen) { var a = bits.split('').map(Number), gg = gen.split('').map(Number); for (var i = 0; i + gg.length <= a.length; i++) if (a[i]) for (var j = 0; j < gg.length; j++) a[i + j] ^= gg[j]; return a.slice(a.length - gg.length + 1).join(''); }
p('1101000 mod 1011', rem('1101000', '1011'));
p('1101001 mod 1011', rem('1101001', '1011'));
p('1111001 mod 1011', rem('1111001', '1011'));
p('1101001 xor 1011000', (parseInt('1101001', 2) ^ parseInt('1011000', 2)).toString(2).padStart(7, '0') + ' rem ' + rem('0110001', '1011'));
var terms = [0, 1, 2, 4, 5, 7, 8, 10, 11, 12, 16, 22, 23, 26, 32];
var poly = 0; terms.forEach(function (t) { if (t < 32) poly += Math.pow(2, t); });
p('FCS-32 terms / poly hex', terms.length + ' / ' + poly.toString(16));
// --- the widget's 20,000-trial table, replaying the widget's draw order with my own checks
function trialSet(mode, n) {
  var r = NET.rng('w02|' + mode + '|' + n), T = 0, par = 0, ck = 0, cr = 0;
  for (var t = 0; t < 20000; t++) {
    var f = [], i; for (i = 0; i < 64; i++) f.push(Math.floor(r() * 256));
    var g = f.slice(), flips = 0;
    function fl(bit) { g[bit >> 3] ^= 128 >> (bit & 7); flips++; }
    if (mode === 'bits') { var used = {}, m = 0; while (m < n) { var bb = Math.floor(r() * 512); if (!used[bb]) { used[bb] = 1; m++; fl(bb); } } }
    else if (mode === 'burst') { var st = Math.floor(r() * (512 - n + 1)); for (var q = st; q < st + n; q++) if (q === st || q === st + n - 1 || r() < 0.5) fl(q); }
    else { var ws = []; for (i = 0; i < 32; i++) ws.push(i); for (i = 31; i > 0; i--) { var j = Math.floor(r() * (i + 1)), tmp = ws[i]; ws[i] = ws[j]; ws[j] = tmp; }
      for (i = 0; i < 2 * Math.min(n, 16); i += 2) { var A = ws[i], C = ws[i + 1], h0 = g[2 * A], h1 = g[2 * A + 1]; g[2 * A] = g[2 * C]; g[2 * A + 1] = g[2 * C + 1]; g[2 * C] = h0; g[2 * C + 1] = h1; } }
    var diff = 0, pf = 0; for (i = 0; i < 64; i++) { var d = f[i] ^ g[i]; if (d) diff = 1; while (d) { pf ^= d & 1; d >>= 1; } }
    if (!diff) continue;
    T++; if (pf === 0) par++; if (cks(f) === cks(g)) ck++; if (crc(f) === crc(g)) cr++;
  }
  return T + ' trials; parity ' + par + ' (' + (100 * par / T).toFixed(3) + '%), checksum ' + ck + ' (' + (100 * ck / T).toFixed(3) + '%), crc ' + cr;
}
[['bits', 1], ['bits', 2], ['bits', 3], ['bits', 4], ['burst', 16], ['burst', 17], ['burst', 32], ['swap', 1], ['bits', 32], ['burst', 1]].forEach(function (s) { p('table ' + s.join(' '), trialSet(s[0], s[1])); });
// --- section 6
p('4/1500, 6/1500', (400 / 1500).toFixed(3) + '%, ' + (600 / 1500).toFixed(3) + '%');
var H = 12;
[1e-9, 1e-6, 1e-5].forEach(function (pe) {
  var row = [64, 512, 1500, 9000].map(function (P) { return (100 * P / (P + H) * Math.pow(1 - pe, 8 * (P + H))).toFixed(1) + '%'; });
  var best = 0, bp = 0; for (var P = 1; P < 200000; P++) { var e = P / (P + H) * Math.pow(1 - pe, 8 * (P + H)); if (e > best) { best = e; bp = P; } }
  p('eff p=' + pe, row.join(' ') + ' best P ' + bp + ' sqrt ' + Math.sqrt(H / (8 * pe)).toFixed(0) + ' lost1500 ' + (100 * (1 - Math.pow(1 - pe, 8 * 1512))).toFixed(3) + '%');
});
