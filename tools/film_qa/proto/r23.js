// r23.js — lesson 23: 《撒哈拉》 ledger poured in a customary order (FACTS_real_before A3), million USD.
'use strict';
const COST = [['发行费', 20.1], ['P&A', 61.0], ['录像成本', 21.9], ['其他', 18.2]], PROD = 160, INT = 0.10;
function pour(R, loan) {
  let x = R; const got = COST.map(c => { const g = Math.min(x, c[1]); x -= g; return g; });
  const owed = loan * (1 + INT), bank = Math.min(x, owed); x -= bank;
  const eq = PROD - loan, back = Math.min(x, eq); x -= back;
  return { ahead: got.reduce((a, b) => a + b, 0), owed, bank, eq, back, per: back / eq, left: x, even: 121.2 + owed + eq };
}
if (require.main === module) {
  console.log('income', (79.5 + 68.8 + 16.5 + 9.5 + 20.4 + 8.2).toFixed(1), 'cost', (160 + 61 + 21.9 + 20.1 + 18.2).toFixed(1));
  for (const [R, L] of [[202.9, 0], [182.5, 0], [281.2, 0], [240, 0], [202.9, 40], [202.9, 80], [281.2, 40], [121.2, 0], [100, 0], [300, 0], [202.9, 70]]) { const p = pour(R, L); console.log(R, 'loan', L, 'ahead', p.ahead.toFixed(1), 'bank', p.bank.toFixed(1) + '/' + p.owed.toFixed(1), 'back', p.back.toFixed(1) + '/' + p.eq, 'per', p.per.toFixed(3), 'left', p.left.toFixed(1), 'even', p.even.toFixed(1), 'R-prod', (R - 160).toFixed(1)); }
  console.log('Tomb Raider', (10.2 + 12 + 65).toFixed(1), (94 - 87.2).toFixed(1), (87.2 / 94 * 100).toFixed(1) + '%', 'T3', (51.6 + 77.4 + 20 + 11).toFixed(1), (187.3 - 160).toFixed(1));
}
module.exports = { pour };
