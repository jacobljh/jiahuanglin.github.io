// review_16: independent re-derivation of lesson 16's splitter, in whole yuan first and shares last. node tools/musicbiz_qa/proto/review_16.js
// Ticket: walk one night's cash (12,000 seats, 600 yuan). Playback: hand out 1,000,000 yuan by the UK 2021 table. Loan: equal fee for recording and song.
const r1 = v => Math.round(v * 10 + 1e-6) / 10;
const pot = 1e6, uk = { platform: 0.32, label: 0.37, singer: 0.16, writers: 0.12, publisher: 0.03 };
if (Math.abs(Object.values(uk).reduce((a, b) => a + b) - 1) > 1e-9) throw new Error('UK table does not sum to 1');
const recording = pot * (uk.label + uk.singer);
const deals = { average: pot * uk.singer / recording, record: 0.20, distribution: 0.85, own: 1 };
for (const [k, s] of Object.entries(deals)) console.log('play', k, 'singer', r1(recording * s / pot * 100), 'rest of recording', r1(recording * (1 - s) / pot * 100), '| loan singer', r1(50 * s));
for (const n of [1, 4, 5, 10]) console.log('writers', n, 'play', r1(pot * uk.writers / n / pot * 100), 'loan', r1(50 * uk.writers / (uk.writers + uk.publisher) / n));
for (const pct of [40, 60, 75, 88, 90, 100]) {
  const sold = 12000 * pct / 100, takings = sold * 600, left = takings * 0.85 - 4.5e6 - 1e6;
  console.log('night', pct + '%', 'artist', r1(4.5e6 / takings * 100), 'costs', r1(1e6 / takings * 100), 'promoter', r1(left / takings * 100), 'yuan', left);
}
console.log('break-even', r1(5.5e6 / 0.85 / (12000 * 600) * 100) + '%');
// singer per play, plays for 5,000 yuan, ticket in plays
const play = 11.9 / 300; console.log('singer fen/play', (play * 0.16 * 100).toFixed(2), 'plays for 5000', Math.round(5000 / (play * 0.16)), '748 yuan in 4-fen plays', 748 / 0.04);
// lesson 07 figures used in section seven, and the record deal at 30% instead of 20%
const own = R => R - 30, dist = (R, d) => 0.85 * R * d - 30, rec = (R, m, s) => 40 + Math.max(0, s * R * m - 200);
console.log('07 R=100', own(100), dist(100, 1.5), rec(100, 5, 0.2), rec(100, 5, 0.3), '| R=20', own(20), dist(20, 1.5), rec(20, 5, 0.2));
for (const s of [0.2, 0.3]) console.log('m needed at R=100, share', s, ((dist(100, 1.5) - 40 + 200) / (s * 100)).toFixed(1));
console.log('upload fee / average self-releasing income', (24.99 / 244 * 100).toFixed(1) + '%', '| break-even copies, no recording fee', 60 / 10 + ' 万');
