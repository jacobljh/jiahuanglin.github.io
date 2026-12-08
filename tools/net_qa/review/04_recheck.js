// Independent recheck of lesson 04 numbers (reviewer). node tools/net_qa/review/04_recheck.js
function p(k, v) { console.log(k.padEnd(46), v); }
function ip(s) { var a = s.split('.').map(Number); return ((a[0] * 256 + a[1]) * 256 + a[2]) * 256 + a[3]; }
p('2^32', Math.pow(2, 32));
p('192.168.5.7 int/hex', ip('192.168.5.7') + ' / ' + ip('192.168.5.7').toString(16));
p('192.168.5.7 bin', ip('192.168.5.7').toString(2).padStart(32, '0').replace(/(.{8})/g, '$1 '));
p('20/1500', (100 * 20 / 1500).toFixed(2) + '%');
[8, 12, 16, 22, 24, 25].forEach(function (n) { p('/' + n + ' size', Math.pow(2, 32 - n)); });
// /22 range
var b = ip('192.168.4.0'); p('/22 last', [b + 1023].map(function (x) { return [x >>> 24, (x >>> 16) & 255, (x >>> 8) & 255, x & 255].join('.'); })[0]);
// LPM by brute force (no trie): match = first len bits equal; also count distinct trie nodes on the path
var T = [['0.0.0.0', 0, 'A'], ['10.0.0.0', 8, 'B'], ['10.1.0.0', 16, 'C'], ['10.1.2.0', 24, 'D'], ['10.1.2.128', 25, 'H'], ['172.16.0.0', 12, 'G'], ['192.168.0.0', 16, 'E'], ['192.168.4.0', 22, 'F']];
function bits(x, n) { return x.toString(2).padStart(32, '0').slice(0, n); }
var nodes = new Set(); T.forEach(function (r) { var s = bits(ip(r[0]), r[1]); for (var i = 1; i <= s.length; i++) nodes.add(s.slice(0, i)); });
['10.1.2.3', '10.1.2.200', '10.1.9.9', '10.200.0.1', '172.20.1.1', '172.40.0.1', '192.168.5.7', '192.168.7.255', '192.168.8.1', '8.8.8.8'].forEach(function (a) {
  var x = bits(ip(a), 32), m = T.filter(function (r) { return x.slice(0, r[1]) === bits(ip(r[0]), r[1]); }).sort(function (u, v) { return v[1] - u[1]; });
  var vis = 0; while (vis < 32 && nodes.has(x.slice(0, vis + 1))) vis++;
  p('LPM ' + a, m[0][0] + '/' + m[0][1] + ' -> ' + m[0][2] + '; matches ' + m.length + '; nodes ' + vis + '; 8-bit reads ' + Math.ceil(vis / 8) + '; covers ' + Math.pow(2, 32 - m[0][1]));
});
// withdraw /24 for 10.1.2.3
p('10.1.2.3 without /24', '10.1.0.0/16 (by inspection of the table: /25 does not match bit 24 = 0)');
p('ns per 1500B at 10G, 100G', 12000 / 10 + ', ' + 12000 / 100);
p('Mpps at 10G, 100G', (10e9 / 12000 / 1e6).toFixed(3) + ', ' + (100e9 / 12000 / 1e6).toFixed(3));
p('32 reads x 50 ns, 4 reads', 32 * 50 + ', ' + 4 * 50);
p('addresses per entry (1.045M mid, 1.04M, 1.05M)', [1045000, 1040000, 1050000].map(function (n) { return (Math.pow(2, 32) / n).toFixed(0); }).join(', '));
p('TTL max routers', 255);
// fragmentation
var data = 4000 - 20, per = Math.floor((1500 - 20) / 8) * 8, off = 0, fr = [];
while (off < data) { var len = Math.min(per, data - off); fr.push([len, off / 8, off + len < data ? 1 : 0]); off += len; }
p('fragments [data, offset/8, MF]', JSON.stringify(fr));
p('bytes on wire', data + 20 * fr.length);
p('1-0.99^3', (100 * (1 - Math.pow(0.99, 3))).toFixed(2) + '%');
p('prefixes per AS (1.045M/77.9k)', (1045000 / 77900).toFixed(1));
