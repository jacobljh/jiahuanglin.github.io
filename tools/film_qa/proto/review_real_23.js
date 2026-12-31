// Independent review of lesson 23: 《撒哈拉》 ledger from FACTS A3, million USD; the order is customary, not from the papers.
'use strict';
const inc = [79.5, 68.8, 16.5, 9.5, 20.4, 8.2], ahead = [20.1, 61, 21.9, 18.2], S = a => a.reduce((x, y) => x + y, 0);
const R0 = S(inc), A = S(ahead);
function per(R, prod, loan) { const left = Math.max(0, R - A), bank = Math.min(left, loan * 1.1); return { left, bankPer: loan ? bank / loan : null, perDollar: Math.min(prod - loan, left - bank) / (prod - loan), even: A + loan * 1.1 + prod - loan }; }
console.log('income', R0, 'ahead', A, 'cost', A + 160, 'over production', R0 - 160, 'net', R0 - A - 160);
for (const [n, a] of Object.entries({ real: [R0, 160, 0], nosub: [R0 - 20.4, 160, 0], loan40: [R0, 160, 40], loan70: [R0, 160, 70], r240: [240, 160, 0], cap80: [R0, 80, 0], cap80nosub: [R0 - 20.4, 80, 0] })) console.log(n, per(...a));
console.log('even/real', 281.2 / 202.9, 'Tomb Raider', 10.2 + 12 + 65, 94 - 87.2, 87.2 / 94, 'T3', 51.6 + 77.4 + 20 + 11, 187.3 - 160);
