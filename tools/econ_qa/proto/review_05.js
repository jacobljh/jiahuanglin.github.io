// review_05.js — independent re-derivation of the lesson-05 widget (reviewer's check).
// Compares the page's KPI strings against a from-scratch computation on a deterministic grid of states.
const { execFileSync } = require('child_process');
const FILE = 'all_lessons/economics/lessons/05_supply_demand.html';
function mine(pol, pc, da, dc) {
  const a = 120 + da, c = -20 + dc, ps = (a - c) / 2, qs = (a + c) / 2;
  const bind = (pol === 'cap' && pc < ps) || (pol === 'floor' && pc > ps);
  const P = bind ? pc : ps;
  const Qd = Math.max(0, a - P), Qs = Math.max(0, c + P), Qt = Math.min(Qd, Qs);
  // direct integration of the diagram (NOT the closed forms the page uses)
  let cs = 0, psur = 0, dwl = 0; const N = 20000, dq = qs / N;
  for (let i = 0; i < N; i++) {
    const q = (i + 0.5) * dq, pd = a - q, pS = q - c;
    if (q < Qt) { cs += (pd - P) * dq; psur += (P - pS) * dq; } else dwl += (pd - pS) * dq;
  }
  return { ps, qs, P, Qt, gap: Qd - Qs, cs, psur, dwl, tot: qs * qs, bind };
}
function run(acts) { return execFileSync('node', ['tools/cooking_qa/kpi.js', FILE, ...acts], { encoding: 'utf8' }).trim().split('\n').pop(); }
function grab(line, key) { const m = line.match(new RegExp('(?:^|\\| |\\] )' + key + '=([^|]*)')); return m ? m[1].trim() : null; }
let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
let bad = 0, n = 0;
const cases = [['none', 50, 0, 0], ['cap', 50, 0, 0], ['floor', 85, 0, 0], ['none', 50, 0, -30], ['cap', 90, 0, 0], ['floor', 40, 0, 0]];
for (let i = 0; i < 60; i++) cases.push([['cap', 'floor', 'none'][Math.floor(rnd() * 3)], 20 + Math.floor(rnd() * 101), Math.floor(rnd() * 81) - 40, Math.floor(rnd() * 61) - 40]);
for (const [pol, pc, da, dc] of cases) {
  const acts = ['click:w05-pol-' + pol, 'set:w05-pc=' + pc, 'set:w05-da=' + da, 'set:w05-dc=' + dc];
  const line = run(acts), m = mine(pol, pc, da, dc); n++;
  const eq = grab(line, 'eq'), now = grab(line, 'now'), dwl = grab(line, 'dwl'), sur = grab(line, 'sur'), gap = grab(line, 'gap');
  const f = x => { const r = Math.round(x); return Math.abs(x - r) < 0.05 ? String(r) : x.toFixed(1); };
  const exp = { eq: f(m.ps) + ' · ' + f(m.qs), now: f(m.P) + ' · ' + f(m.Qt), dwl: f(m.dwl) + '（' + Math.round(100 * m.dwl / m.tot) + '%）', sur: f(m.cs) + ' · ' + f(m.psur) };
  // tolerance: numeric integration is ~1e-6 off -> compare numerically
  const num = s => s.split(/[^\d.\-−]+/).filter(Boolean).map(x => +x.replace('−', '-'));
  const ok = (got, e) => { const g = num(got), x = num(e); return g.length === x.length && g.every((v, k) => Math.abs(v - x[k]) <= 0.11); };
  if (!ok(eq, exp.eq) || !ok(now, exp.now) || !ok(dwl, exp.dwl) || !ok(sur, exp.sur) || /NaN|undefined|Infinity/.test(line)) { bad++; console.log('MISMATCH', pol, pc, da, dc, '\n  page', eq, '|', now, '|', dwl, '|', sur, '\n  mine', JSON.stringify(exp)); }
  // identity: with optimistic allocation CS + PS + DWL = Q*^2
  if (Math.abs(m.cs + m.psur + m.dwl - m.tot) > 1e-2) { bad++; console.log('identity fails', pol, pc, da, dc); }
}
console.log('states checked', n, 'bad', bad);
// lesson prose numbers
const q = mine('cap', 50, 0, 0); console.log('rent cap 50: Qt', q.Qt, 'gap', q.gap, 'DWL', q.dwl.toFixed(1), 'CS', q.cs.toFixed(0), 'PS', q.psur.toFixed(0), 'random CS', 0.5 * q.Qt * 70, 'lost', 2500 - 0.5 * q.Qt * 70 - q.psur);
const w = mine('floor', 85, 0, 0); console.log('wage floor 85: Qt', w.Qt, 'gap', w.gap, 'DWL', w.dwl.toFixed(1));
const h = mine('none', 50, 0, -30); console.log('harvest: p*', h.ps, 'Q*', h.qs, 'total', h.tot);
for (const t of [10, 20]) console.log('t', t, 70 - 40 * Math.pow(0.75, t), 70 + 40 * Math.pow(0.75, t));
// small market in section 2
const B = [90, 80, 70, 62, 50], S = [30, 40, 50, 58, 70];
for (const p of [40, 75, 60]) console.log('p', p, 'buyers', B.filter(x => x >= p).length, 'sellers', S.filter(x => x <= p).length);
console.log('p=60 CS', B.filter(x => x >= 60).reduce((s, x) => s + x - 60, 0), 'PS', S.filter(x => x <= 60).reduce((s, x) => s + 60 - x, 0));
console.log('cap 50: best buyers', [90, 80, 70].reduce((s, x) => s + x - 50, 0), 'PS', S.filter(x => x <= 50).reduce((s, x) => s + 50 - x, 0), ' random buyers', [50, 62, 70].reduce((s, x) => s + x - 50, 0));
console.log('IGM 33/38', (33 / 38 * 100).toFixed(1), ' 13/34,12/34,9/34', [13, 12, 9].map(x => (x / 34 * 100).toFixed(1)));
