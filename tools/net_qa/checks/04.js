// checks/04.js — every number lesson 04 (many networks: IP) quotes. Run: node tools/net_qa/checks/04.js
'use strict';

// ---- the widget's model, copied verbatim from the page's script ----
var TABLE = [['0.0.0.0/0', 'A'], ['10.0.0.0/8', 'B'], ['10.1.0.0/16', 'C'], ['10.1.2.0/24', 'D'], ['10.1.2.128/25', 'H'],
  ['172.16.0.0/12', 'G'], ['192.168.0.0/16', 'E'], ['192.168.4.0/22', 'F']];
var ADDRS = ['10.1.2.3', '10.1.2.200', '10.1.9.9', '10.200.0.1', '172.20.1.1', '172.40.0.1', '192.168.5.7', '192.168.7.255', '192.168.8.1', '8.8.8.8'];
function ip(s) { return s.split('.').reduce(function (a, x) { return a * 256 + +x; }, 0) >>> 0; }
function bitAt(x, i) { return (x >>> (31 - i)) & 1; }
function build(on) {                              // binary trie of the enabled prefixes
  var root = { d: 0 };
  TABLE.forEach(function (row, k) {
    if (!on[k]) return;
    var p = row[0].split('/'), x = ip(p[0]), len = +p[1], n = root;
    for (var i = 0; i < len; i++) { var b = bitAt(x, i); n = n[b] = n[b] || { d: i + 1 }; }
    n.pfx = row[0]; n.hop = row[1]; n.len = len;
  });
  return root;
}
function lookup(root, s) {                        // walk the address's bits; remember the last prefix passed
  var x = ip(s), n = root, best = root.pfx ? root : null, matches = root.pfx ? [root.pfx] : [], path = [root];
  for (var i = 0; i < 32; i++) {
    var c = n[bitAt(x, i)];
    if (!c) break;
    n = c; path.push(n);
    if (n.pfx) { best = n; matches.push(n.pfx); }
  }
  return { best: best, matches: matches, path: path, visited: path.length - 1, reads8: Math.ceil((path.length - 1) / 8) };
}
// ---- end of the widget's model ----

var all = TABLE.map(function () { return true; });
console.log('widget, full table:');
ADDRS.forEach(function (a) {
  var r = lookup(build(all), a), len = r.best ? r.best.len : -1;
  console.log(`  ${a} -> ${r.best ? r.best.pfx + ' via ' + r.best.hop : 'no route'}; matches ${r.matches.join(', ')}; nodes visited ${r.visited}; 8-bit reads ${r.reads8}; prefix covers ${Math.pow(2, 32 - len).toLocaleString('en-US')} addresses`);
});
var no24 = all.slice(); no24[3] = false;
console.log('widget, 10.1.2.0/24 withdrawn:');
['10.1.2.3', '10.1.2.200'].forEach(function (a) { var r = lookup(build(no24), a); console.log(`  ${a} -> ${r.best.pfx} via ${r.best.hop}; nodes visited ${r.visited}`); });
var noDef = all.slice(); noDef[0] = false;
{ var r = lookup(build(noDef), '8.8.8.8'); console.log('widget, default withdrawn: 8.8.8.8 ->', r.best ? r.best.pfx : 'no route (dropped)'); }
{ var t0 = process.hrtime.bigint(); for (var k = 0; k < 1000; k++) ADDRS.forEach(function (a) { lookup(build(all), a); }); console.log(`widget timing: 10,000 build+lookup ${(Number(process.hrtime.bigint() - t0) / 1e6).toFixed(0)} ms`); }

// §1/§2 addresses
console.log('§2 2^32 =', (2 ** 32).toLocaleString('en-US'));
console.log('§2 192.168.5.7 =', ip('192.168.5.7').toLocaleString('en-US'), '= 0x' + ip('192.168.5.7').toString(16), '=', ip('192.168.5.7').toString(2).padStart(32, '0').replace(/(.{8})/g, '$1 ').trim());
console.log('§2 IPv4 header min 5 x 32-bit words =', 5 * 4, 'bytes; max 15 words =', 15 * 4, 'bytes; on 1,500 B packet', (100 * 20 / 1500).toFixed(2) + '%; TTL 8 bits max', 2 ** 8 - 1, '; total length 16 bits max', 2 ** 16 - 1);
// §3 prefixes
[32, 25, 24, 22, 16, 12, 8, 0].forEach(function (n) { console.log(`§3 /${n} holds ${Math.pow(2, 32 - n).toLocaleString('en-US')} addresses`); });
console.log('§3 a /16 contains', 2 ** (24 - 16), '/24s; a /22 contains', 2 ** (24 - 22), '/24s');
console.log('§3 192.168.4.0/22 runs from 192.168.4.0 to 192.168.' + (4 + 3) + '.255');
console.log('§3 10.1.2.128/25 runs from 10.1.2.128 to 10.1.2.255');
// §4 line rate
[[10, 1500], [100, 1500]].forEach(function ([G, B]) { var t = B * 8 / (G * 1e9); console.log(`§4 ${B} B at ${G} Gbit/s: ${(t * 1e9).toFixed(0)} ns per packet = ${(1 / t / 1e6).toFixed(3)} million packets/s`); });
var memNs = 50;
console.log(`§4 suppose ${memNs} ns per memory read: 1-bit trie worst case 32 reads = ${32 * memNs} ns; 8-bit strides 4 reads = ${4 * memNs} ns; 8-bit stride node has ${2 ** 8} slots`);
// §5 real table
var lo = 1040000, hi = 1050000;
console.log(`§5 addresses per routing entry: ${(2 ** 32 / hi).toFixed(0)} to ${(2 ** 32 / lo).toFixed(0)}; flat table would be ${(2 ** 32 / hi).toFixed(0)}x larger at least`);
// §6 fragmentation
function frag(total, mtu) { var hdr = 20, data = total - hdr, per = Math.floor((mtu - hdr) / 8) * 8, out = [], off = 0; while (data > 0) { var d = Math.min(per, data); out.push([d, off / 8, data - d > 0 ? 1 : 0]); off += d; data -= d; } return out; }
var fr = frag(4000, 1500);
console.log('§6 4,000 B datagram over MTU 1,500: fragments (data bytes, offset in 8-byte units, MF):', JSON.stringify(fr), '; bytes on wire', fr.reduce(function (s, f) { return s + f[0] + 20; }, 0));
console.log('§6 P(lose datagram) with 1% loss per fragment, 3 fragments:', (100 * (1 - Math.pow(0.99, 3))).toFixed(2) + '%');
console.log('§6 13-bit offset x 8 bytes covers', (2 ** 13 * 8).toLocaleString('en-US'), 'bytes');
