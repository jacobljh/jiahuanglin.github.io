// Independent review of lesson 22: reads the 28 films from the FACTS table (not from the lesson or r22.js).
'use strict';
const fs = require('fs'), path = require('path');
const md = fs.readFileSync(path.join(__dirname, '../facts/FACTS_real_before.md'), 'utf8');
const films = [...md.matchAll(/^\| (\d{4}-\d\d-\d\d) \| ([^|]+) \| ([\d.]+) \| ([\d.]+) \|/gm)].map(m => ({ d: m[1], t: m[2].trim(), b: +m[3], g: +m[4] }));
const M = 35.9, sum = a => a.reduce((x, y) => x + y, 0), f1 = x => x.toFixed(1);
films.forEach(f => f.v = f.g / 2 - f.b - M);
console.log('n', films.length, 'budget', f1(sum(films.map(f => f.b))), 'outlay', f1(sum(films.map(f => f.b + M))), 'total', f1(sum(films.map(f => f.v))));
const s = [...films].sort((a, b) => b.v - a.v), pos = s.filter(f => f.v > 0), neg = s.filter(f => f.v < 0);
console.log('pos', pos.length, f1(sum(pos.map(f => f.v))), 'neg', neg.length, f1(sum(neg.map(f => f.v))));
console.log(s.map((f, i) => (i + 1) + ' ' + f.t + ' ' + f1(f.v)).join(' | '));
for (const k of [0, 2, 5]) console.log('without', k, 'total', f1(sum(s.slice(k).map(f => f.v))), 'mean', f1(sum(s.slice(k).map(f => f.v)) / (28 - k)));
console.log('break-even marketing', f1(sum(films.map(f => f.g / 2 - f.b)) / 28));
let c = 0; console.log('running', films.map((f, i) => (i + 1) + ' ' + f.t + ' ' + f1(c += f.v)).join(' | '));
// exact counts by a recursive map, keyed by integer sum (0.05 million)
function exact(vals) { let D = [new Map([[0, 1]])]; for (const x of vals.map(v => Math.round(v * 20))) { for (let k = D.length - 1; k >= 0; k--) { D[k + 1] = D[k + 1] || new Map(); for (const [a, w] of D[k]) D[k + 1].set(a + x, (D[k + 1].get(a + x) || 0) + w); } } return D.map(m => { let n = 0, t = 0; for (const [a, w] of m) { t += w; if (a < 0) n += w; } return n / t; }); }
// drawing with repeats: convolution of the one-film distribution
function repeat(vals, n) { let m = new Map([[0, 1]]); const v = vals.map(x => Math.round(x * 20)); for (let i = 0; i < n; i++) { const q = new Map(); for (const [a, w] of m) for (const x of v) q.set(a + x, (q.get(a + x) || 0) + w / v.length); m = q; } let p = 0; for (const [a, w] of m) if (a < 0) p += w; return p; }
for (const k of [0, 2, 5]) { const v = s.slice(k).map(f => f.v), e = exact(v); console.log('drop', k, 'no repeats', [1, 5, 10, 20, v.length].map(n => n + ':' + (100 * e[n]).toFixed(2)).join(' '), '| repeats', [1, 5, 10, 20, 28, 50].map(n => n + ':' + (100 * repeat(v, n)).toFixed(1)).join(' ')); }
const seq = ['The Dark Knight', 'The Dark Knight Rises', 'The Hangover Part II', 'The Hangover Part III', 'Wrath of the Titans'], S = films.filter(f => seq.includes(f.t));
console.log('sequels', S.length, f1(sum(S.map(f => f.v))), 'others', f1(sum(films.filter(f => !seq.includes(f.t)).map(f => f.v))));
