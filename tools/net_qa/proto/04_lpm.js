// proto 04: longest-prefix match with a binary trie on a small table.
function ip(s) { return s.split('.').reduce((a, x) => a * 256 + +x, 0) >>> 0; }
const table = [['0.0.0.0/0', 'A (default)'], ['10.0.0.0/8', 'B'], ['10.1.0.0/16', 'C'], ['10.1.2.0/24', 'D'], ['192.168.0.0/16', 'E'], ['192.168.4.0/22', 'F']];
const root = {};
table.forEach(([p, hop]) => { const [a, l] = p.split('/'); let n = root; const x = ip(a); for (let i = 0; i < +l; i++) { const b = (x >>> (31 - i)) & 1; n = n[b] = n[b] || {}; } n.hop = hop; n.pfx = p; });
function lookup(s) { let n = root, best = root.hop ? root : null, steps = 0; const x = ip(s); for (let i = 0; i < 32 && n; i++) { const b = (x >>> (31 - i)) & 1; n = n[b]; steps++; if (n && n.hop) best = n; } return { hop: best.hop, pfx: best.pfx, steps }; }
['10.1.2.3', '10.1.9.9', '10.200.0.1', '192.168.5.7', '192.168.8.1', '8.8.8.8'].forEach(a => { const r = lookup(a); console.log(a, '->', r.pfx, r.hop, 'trie steps', r.steps); });
console.log('2^32 =', 2 ** 32, ' /24 holds', 2 ** 8, ' /22 holds', 2 ** 10);
