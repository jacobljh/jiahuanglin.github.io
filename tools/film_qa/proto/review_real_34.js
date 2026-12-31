// review_real_34.js — independent rebuild of lesson 34's ledger from the published rows (million USD), written from the prose.
'use strict';
const income = [79.5, 68.8, 16.5 + 9.5, 20.4, 8.2], ahead = [61, 20.1, 21.9, 18.2], add = a => a.reduce((x, y) => x + y, 0);
const tickets = 122 / 6.41, back = 6.41 / 2, IN = add(income), AH = add(ahead);
const row = (name, { t = tickets, pa = 61, make = 160, writers = 3.8 } = {}) => {
  const got = IN + (t - tickets) * back, first = AH - 61 + pa, prod = make + writers - 3.8, out = first + prod;
  console.log(name.padEnd(16), 'net', (got - out).toFixed(2), 'per $1', ((got - first) / prod).toFixed(3), 'out/ticket', (out / t).toFixed(2), 'in/ticket', (got / t).toFixed(2), 'writers/ticket', (writers / t).toFixed(2));
};
console.log('tickets', tickets.toFixed(3), 'income', IN.toFixed(1), 'ahead', AH.toFixed(1), 'left', (IN - AH).toFixed(1));
row('real'); row('no 46 s', { make: 158 }); row('P&A 0', { pa: 0 }); row('tickets x2', { t: 2 * tickets }); row('make 80', { make: 80 });
row('writers x10', { writers: 38 }); row('make 120', { make: 120 }); row('P&A half', { pa: 30.5 });
const loss = AH + 160 - IN;
console.log('extra tickets', (loss / back).toFixed(2), '=', (loss / back / tickets).toFixed(2), 'x; at 120:', ((loss - 40) / back).toFixed(2), '; all income but subsidy +', (100 * loss / (IN - 20.4)).toFixed(1) + '%');
console.log('per ticket: writers', (3.8 / tickets).toFixed(3), 'P&A', (61 / tickets).toFixed(3), 'rise', (80 / tickets).toFixed(3), 'net box office', (79.5 / tickets).toFixed(2));
console.log('rise / writers', (80 / 3.8).toFixed(1), '; x10 adds', (34.2 / 80).toFixed(2), 'of the rise; 46 s / loss', (2 / loss * 100).toFixed(1) + '%', '; gate', (160 / 14.1).toFixed(1), '; margin at 80 as % of income', (1.7 / IN * 100).toFixed(2));
