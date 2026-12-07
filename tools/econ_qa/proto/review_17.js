// review_17.js — independent re-derivation of lesson 17's widget (Diamond–Dybvig-style run), by a unit-by-unit LEDGER simulation.
// Setup per 1 of deposits: cash l; project (1-l) units, each worth R at t=2 or ell if liquidated at t=1. Deposit promise 1 (either date).
// x of depositors queue at t=1 (each asks 1). Bank pays from cash first, then sells project units (each sale yields ell cash).
// First-come-first-served: depositors served in line order until money runs out. Waiters split whatever is left at t=2 pro rata.
// We do NOT use the lesson's closed forms to compute payoffs; we move money around in a ledger, then compare with the closed forms.
function ledger(x, l, ell, R) {
  let cash = l, proj = 1 - l, paid = 0, demand = x;
  // serve runners in unit steps of 1e-4 (fine-grained first-come-first-served)
  const step = 1e-4; let served = 0, fullServed = 0;
  for (let q = 0; q < demand - 1e-12; q += step) {
    const d = Math.min(step, demand - q);
    let need = d;
    const fromCash = Math.min(cash, need); cash -= fromCash; need -= fromCash;
    if (need > 1e-15) { // sell project units: each unit sold gives ell cash
      const units = Math.min(proj, need / ell); proj -= units; const got = units * ell; need -= got;
    }
    const delivered = d - Math.max(0, need);
    paid += delivered; if (need <= 1e-12) fullServed += d;
  }
  const runAvg = x > 0 ? paid / x : 1;
  // t=2: waiters get leftover cash + project*R, pro rata over (1-x)
  const left = cash + proj * R;
  const wait = x < 1 - 1e-12 ? left / (1 - x) : NaN;
  return { runAvg, wait, paid, cash, proj, left };
}
function closed(x, l, ell, R) {
  const xc = l + ell * (1 - l);
  const run = x <= xc + 1e-12 ? 1 : xc / x;
  let wait;
  if (x >= 1 - 1e-12) wait = NaN;
  else if (x > xc + 1e-12) wait = 0;
  else { const cl = Math.max(0, l - x), s = Math.max(0, x - l), P = Math.max(0, (1 - l) - s / ell); wait = (cl + P * R) / (1 - x); }
  return { run, wait };
}
function xrun(l, ell, R) { return ell >= 1 ? Infinity : (R * (1 - l) + R * l / ell - 1) / (R / ell - 1); }

let maxErr = 0, worst = null;
const grids = [];
for (const l of [0, 0.05, 0.1, 0.2, 0.5, 0.6]) for (const ell of [0.4, 0.5, 0.65, 0.7, 0.9, 1.0]) for (const R of [1.1, 1.3, 1.6]) grids.push([l, ell, R]);
for (const [l, ell, R] of grids) for (let i = 0; i <= 99; i++) {
  const x = i / 100 + 0.005; if (x >= 1) continue;
  const a = ledger(x, l, ell, R), b = closed(x, l, ell, R);
  const e1 = Math.abs(a.runAvg - b.run), e2 = Math.abs(a.wait - b.wait);
  const e = Math.max(e1, isNaN(e2) ? 0 : e2); if (e > maxErr) { maxErr = e; worst = [l, ell, R, x, a, b]; }
}
console.log('max |ledger - closed form| over', grids.length, 'parameter sets x 100 x-points =', maxErr.toExponential(2));
if (maxErr > 1e-3) console.log('WORST', JSON.stringify(worst));

// crossing point: find x where wait crosses 1 (bisection on the closed form AND on the ledger), compare with xrun formula
function crossLedger(l, ell, R) {
  let lo = l, hi = Math.min(0.9999, l + ell * (1 - l) - 1e-6);
  if (ledger(lo + 1e-9, l, ell, R).wait < 1) return lo;
  for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (ledger(m, l, ell, R).wait >= 1) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
for (const [name, l, ell, R, f] of [['default', .2, .7, 1.3, .10], ['liquid', .5, .9, 1.2, .10], ['mismatch', .1, .5, 1.3, .15], ['svb', .05, .65, 1.1, .05]]) {
  const xr = xrun(l, ell, R), xc = l + ell * (1 - l);
  console.log(name.padEnd(9), 'x_run formula', xr.toFixed(4), 'ledger-bisect', crossLedger(l, ell, R).toFixed(4), '| x_crit', xc.toFixed(4), '| maturity value', (l + (1 - l) * R).toFixed(3), '| wait(f)=', closed(f, l, ell, R).wait.toFixed(3));
}
// numbers quoted in prose (default)
const d = [.2, .7, 1.3];
console.log('default waiter payoffs at 10/30/48/50/70/76%:', [.1, .3, .48, .5, .7, .76].map(x => closed(x, ...d).wait.toFixed(3)).join(' | '), ' run(100%)=', closed(1, ...d).run.toFixed(3), '(limit x->1 run = x_crit =', (d[0] + d[1] * (1 - d[0])).toFixed(3) + ')');
console.log('ell=1: x_run =', xrun(.2, 1, 1.3), '; wait at x=.5,.9:', closed(.5, .2, 1, 1.3).wait.toFixed(3), closed(.9, .2, 1, 1.3).wait.toFixed(3));
// SVB preset
{
  const l = .05, ell = .65, R = 1.1, f = .05, c = .06, x = .25;
  const xb = f + (1 - f) * (1 - c);
  console.log('SVB preset: x_run', xrun(l, ell, R).toFixed(4), 'x_crit', (l + ell * (1 - l)).toFixed(4), 'x_bad', xb.toFixed(4), '| at x=25%: run', closed(x, l, ell, R).run.toFixed(3), 'wait', closed(x, l, ell, R).wait.toFixed(3));
}
// default f=10% with c=6%
console.log('default f=10%, coverage 6% -> x_bad =', (0.1 + 0.9 * 0.94).toFixed(4));
// insurance cost: c*f*(1-run) + c*(1-f)*max(0,1-wait)
function cost(l, ell, R, f, c) {
  const xb = f + (1 - f) * (1 - c), run = closed(xb, l, ell, R).run, wait = closed(xb, l, ell, R).wait;
  return { xb, run, wait, cost: c * f * (1 - run) + c * (1 - f) * Math.max(0, 1 - (isNaN(wait) ? 0 : wait)) };
}
console.log('cost at default f=10% c=6% (at x_bad):', JSON.stringify(cost(.2, .7, 1.3, .1, .06)));
console.log('cost SVB f=5% c=6%:', JSON.stringify(cost(.05, .65, 1.1, .05, .06)));
console.log('cost mismatch f=15% c=100%:', JSON.stringify(cost(.1, .5, 1.3, .15, 1)));

// Equilibrium audit by best-response check (independent of the lesson's rule "x_bad > x_run"):
// Patient depositor, given others' queue share x (uninsured patient all run, or all wait), compares run vs wait.
function equilibria(l, ell, R, f, c) {
  const out = [];
  const xGood = f; const xBad = f + (1 - f) * (1 - c);
  // good: patient uninsured wait -> queue = f (insured and impatient only). Best response: wait iff wait(f) >= run(f)
  const g = closed(xGood, l, ell, R); const goodEq = c >= 1 - 1e-12 || g.wait >= g.run - 1e-9;
  // bad: all uninsured patient run -> queue = xBad. Best response: run iff run(xBad) >= wait-if-deviate; deviator's wait payoff computed at x = xBad - (tiny)
  const b = closed(Math.min(xBad, 1 - 1e-9), l, ell, R); const badEq = c < 1 - 1e-12 && b.run >= b.wait - 1e-9 && xBad > f + 1e-12;
  return { goodEq, badEq, xGood, xBad };
}
console.log('eq default (no ins, f=10%):', JSON.stringify(equilibria(.2, .7, 1.3, .1, 0)));
console.log('eq ell=1 (no ins):', JSON.stringify(equilibria(.2, 1, 1.3, .1, 0)));
console.log('eq mismatch f=15%:', JSON.stringify(equilibria(.1, .5, 1.3, .15, 0)));
console.log('eq liquid f=10%:', JSON.stringify(equilibria(.5, .9, 1.2, .1, 0)));
console.log('eq svb f=5% c=6%:', JSON.stringify(equilibria(.05, .65, 1.1, .05, .06)));
console.log('eq full ins:', JSON.stringify(equilibria(.1, .5, 1.3, .15, 1)));
// Is there any parameter set where x_run < f (good eq fails) in slider ranges?
let bad = 0, tot = 0;
for (let l = 0; l <= 0.6001; l += .05) for (let ell = .4; ell <= 1.0001; ell += .05) for (let R = 1.1; R <= 1.6001; R += .05) for (let f = .05; f <= .3001; f += .05) { tot++; if (xrun(l, ell, R) < f) bad++; }
console.log('slider grid: combos where good equilibrium fails (x_run < f):', bad, 'of', tot);
