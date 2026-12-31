// Independent re-derivation for lessons 12 and 13 (own generator, own data structures). node tools/venue_qa/proto/review_1213.js
let st = 20261230n;
const M = (1n << 64n) - 1n;
function U(){ st = (st + 0x9E3779B97F4A7C15n) & M; let z = st; z = ((z ^ (z >> 30n)) * 0xBF58476D1CE4E5B9n) & M; z = ((z ^ (z >> 27n)) * 0x94D049BB133111EBn) & M; z ^= z >> 31n; return Number(z >> 11n) / 2 ** 53; }
function shuffle(a){ a = a.slice(); for (let i = a.length - 1; i; i--) { const j = Math.floor(U() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const team = { C: 72, K: 0, I: 36 };
function winter(R, k, f, halls){
  const busy = {}, n = { C: 0, K: 0, I: 0 }; let lost = 0;
  for (const h of halls) busy[h] = new Set(shuffle([...Array(168).keys()].map(d => d + 14)).slice(0, team[h]));
  for (let t = 0; t < R; t++) {
    const want = Math.floor(U() * (183 - k)); let done = false;
    for (const h of shuffle(halls)) {
      const starts = [...Array(2 * f + 1).keys()].map(i => want - f + i).filter(d => d >= 0 && d + k <= 182).sort((a, b) => Math.abs(a - want) - Math.abs(b - want));
      const d = starts.find(s => [...Array(k).keys()].every(q => !busy[h].has(s + q)));
      if (d !== undefined) { for (let q = 0; q < k; q++) busy[h].add(d + q); n[h] += k; done = true; break; }
    }
    if (!done) lost++;
  }
  return [n.C, n.K, n.I, lost];
}
function mean(R, k, f, halls, S = 1500){ const t = [0, 0, 0, 0]; for (let s = 0; s < S; s++) winter(R, k, f, halls).forEach((v, i) => t[i] += v / S); return t; }
const F = a => a.map(v => v.toFixed(1)).join(' / ');
for (const [R, k, f] of [[40, 2, 1], [200, 2, 1], [10, 2, 1], [40, 2, 5]]) {
  const a = mean(R, k, f, ['C', 'K']), b = mean(R, k, f, ['C', 'K', 'I']);
  console.log(`R${R} k${k} f${f}  two halls ${F(a)}  three ${F(b)}  city ${(a[0] + a[1]).toFixed(1)} -> ${(b[0] + b[1] + b[2]).toFixed(1)}  from neighbours ${(100 * (a[0] + a[1] - b[0] - b[1]) / b[2]).toFixed(1)}%`);
}
console.log('Billboard per show', 445000 / 36, 164000 / 13, 63.2e6 / 36, 23e6 / 13);
const G = 13158166, n = 55408, h = 48.7, c = 1.4e6;
console.log('price', G / n, 'rev/head', 2.7e6 / n, 'cost/head', c / n, 'margin/head', 1.3e6 / n);
console.log('split', G * .3, G * .7 * .9, G * .7 * .1, '+30%', G * 1.3 * .63);
console.log('margin', n * h - c, '2/3 people', n * 2 / 3 * h - c, '+10', n * (h + 10) - c, 'break-even', c / h, 'A/B', 5e4 * h - c, 2.5e4 * h - c);
console.log('LN AOI bn', 20.9 * .033, 3.1 * .37, 1.33 * .64, 'Barclays', 25867780 - 21226391, 'MSG rent', 44.052e6 / 82);
