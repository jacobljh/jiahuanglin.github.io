// Independent re-derivation for 00–03 (reviewer): enumerates or walks the money, not the lessons' closed forms.
// 00: hand out one member's month play by play.
for (const n of [100, 300, 1000, 1200]) { let singer = 0, paid = 0; for (let i = 0; i < n; i++) { paid += 1190 / n; singer += 1190 / n * 16 / 100; }
  let plays = 0, got = 0; const per = 1190 / n * .16; plays = Math.ceil(500000 / per);
  console.log('00', n, 'per fen', (1190 / n).toFixed(2), 'singer', per.toFixed(3), 'month yuan', (singer / 100).toFixed(2), 'plays for 5000', (plays / 1e4).toFixed(1) + '万', [32, 37, 16, 12, 3].map(s => (1190 / n * s / 100).toFixed(1)).join(' ')); }
// 01: enumerate every yes/no pattern and add up those where all needed parties say yes.
function all(parties, p) { let s = 0; for (let m = 0; m < 1 << parties; m++) { let q = 1, ok = true; for (let i = 0; i < parties; i++) { if (m >> i & 1) q *= p; else { q *= 1 - p; ok = false; } } if (ok) s += q; } return (s * 100).toFixed(1); }
const need = (use, excl, n) => { const who = []; if (excl) for (let i = 0; i < n; i++) who.push('w' + i); else who.push('writers'); if (use === 'play') who.push('singer', 'rec'); if (use === 'sample' || use === 'film') who.push('rec'); return who.length; };
for (const [u, e, n, p] of [['play', 0, 4, .9], ['cover', 0, 4, .9], ['film', 1, 4, .9], ['film', 1, 10, .9], ['filmnew', 1, 4, .9], ['filmnew', 0, 4, .9], ['film', 0, 10, .9], ['film', 1, 2, .8], ['film', 0, 2, .8]]) console.log('01', u, e ? '独家' : '普通', n, p, need(u, e, n), all(need(u, e, n), p));
// 02: sign contracts one at a time.
function soc(w, u, c, k) { let cash = 0, sheets = 0; for (let i = 0; i < w; i++) { cash -= c; sheets++; } for (let s = 0; s < u; s++) { cash += 365; for (let j = 0; j < k; j++) { cash -= c; sheets++; } } return [sheets, cash]; }
for (const a of [[10000, 5000, 20, 1], [10000, 500, 20, 1], [10000, 5000, 20, 5], [10000, 5000, 0, 1], [10000, 200, 20, 1]]) console.log('02', a.join(' '), 'pairs', a[0] * a[1], ...soc(...a), 'spent share', (soc(...a)[0] * a[2] / (a[1] * 365) * 100).toFixed(1));
let u = 1; while (soc(10000, u, 20, 1)[1] < 0) u++; console.log('02 break-even shops', u, 'fen per song', 36500 / 10000, 36500 / 2.4e7);
console.log('02 fees', 1.13 + .959 + .6626, 37.87 + 23.96 + 19.25 + 18.92, .025 * 40);
// 03: sell copy by copy until the cash is back.
function be(F, M, r, c) { let cash = -(F + M) * 1e4, n = 0; if (r <= c) return null; while (cash < 0) { cash += r - c; n++; } return n; }
for (const a of [[60, 40, 40, 10], [60, 60, 10, 0], [5, 60, 10, 0], [0, 60, 10, 0], [5, 0, 10, 0], [20, 40, 12, 0], [0, 40, 12, 0]]) console.log('03', a.join(' '), be(...a));
for (const n of [2000, 30000, 140000]) console.log('03 n', n, 'each', (1e6 / n + 10).toFixed(1), 'net 万', (n * 40 - n * 10 - 1e6) / 1e4);
