// review_03.js — independent re-derivation of the lesson-03 widget (reviewer's check, not the writer's prototype)
// usage: node tools/econ_qa/proto/review_03.js
const fs = require('fs');
const html = fs.readFileSync('all_lessons/economics/lessons/03_comparative_advantage.html', 'utf8');
const js = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const src = js.slice(js.indexOf('function auto'), js.indexOf('function hoursText'));
const W = new Function(src + '; return {auto, model, atPrice};')();

// exact planner: max X s.t. fish = coconut = X, hours a (Alex fish), b (Sam fish) in [0,8]
function planner(fA, cA, fB, cB) {
  const F = (a, b) => fA * a + fB * b, C = (a, b) => cA * (8 - a) + cB * (8 - b);
  const cand = [[0,0],[0,8],[8,0],[8,8]];
  // F=C on edges: a fixed -> solve b ; b fixed -> solve a
  for (const a of [0, 8]) { const b = (cA*(8-a) + 8*cB - fA*a) / (fB + cB); if (b >= 0 && b <= 8) cand.push([a, b]); }
  for (const b of [0, 8]) { const a = (cB*(8-b) + 8*cA - fB*b) / (fA + cA); if (a >= 0 && a <= 8) cand.push([a, b]); }
  let best = 0; for (const [a, b] of cand) best = Math.max(best, Math.min(F(a, b), C(a, b)));
  return best;
}
let n = 0, bad = 0, maxGain = 0, tOver = 0;
for (let fA = 1; fA <= 12; fA++) for (let cA = 1; cA <= 12; cA++) for (let fB = 1; fB <= 12; fB++) for (let cB = 1; cB <= 12; cB++) {
  n++;
  const m = W.model(fA, cA, fB, cB), X = planner(fA, cA, fB, cB), a0 = W.auto(fA, cA) + W.auto(fB, cB);
  const same = cA * fB === cB * fA;
  const exp = same ? a0 : X;
  if (Math.abs(m.X - exp) > 1e-9) { bad++; if (bad < 5) console.log('X mismatch', fA, cA, fB, cB, m.X, exp); }
  if (!same && Math.abs(planner(fA, cA, fB, cB) - a0 - m.gain) > 1e-9) { bad++; console.log('gain mismatch', fA, cA, fB, cB); }
  if (!same) {
    if (8*(m.P[m.H].c + m.P[m.L].c)/(m.P[m.H].f + m.P[m.H].c) > 8) tOver++;
    // trade checks over the range
    for (const u of [0, 0.25, 0.5, 0.75, 1]) {
      const p = m.pLo + u*(m.pHi - m.pLo), r = W.atPrice(m, p);
      const Hp = m.prod[m.H], Lp = m.prod[m.L];
      const Hfish = Hp.fish - r.y, Hcoc = Hp.coc + p*r.y, Lfish = Lp.fish + r.y, Lcoc = Lp.coc - p*r.y;
      if (Math.abs(Hfish - Hcoc) > 1e-9 || Math.abs(Lfish - Lcoc) > 1e-9 || Math.abs(Hfish - r.cH) > 1e-9 || Math.abs(Lfish - r.cL) > 1e-9) { bad++; if (bad < 8) console.log('balance fail', fA, cA, fB, cB, u); }
      if (r.cH < m.a[m.H] - 1e-9 || r.cL < m.a[m.L] - 1e-9) { bad++; if (bad < 8) console.log('worse than autarky inside range', fA, cA, fB, cB, u); }
      if (r.y < -1e-9 || Lcoc < -1e-9 || Hcoc < -1e-9) { bad++; }
    }
    // outside range somebody loses
    const lo = W.atPrice(m, m.pLo * 0.95), hi = W.atPrice(m, m.pHi * 1.05);
    if (!(lo.cL < m.a[m.L] + 1e-12 && lo.cH > m.a[m.H] - 1e-12)) { /* below lo: H loses, so lo.cH < a_H */ }
    if (!(lo.cH < m.a[m.H] - 1e-12)) { bad++; console.log('p<lo should hurt H', fA, cA, fB, cB); }
    if (!(hi.cL < m.a[m.L] - 1e-12)) { bad++; console.log('p>hi should hurt L', fA, cA, fB, cB); }
    maxGain = Math.max(maxGain, m.gain);
  }
}
console.log('combos', n, 'bad', bad, 'cases with t>8:', tOver, 'max gain', maxGain.toFixed(3));

// default + presets quoted in the prose
function show(name, v) {
  const m = W.model(...v);
  const [p1, p2, p3] = [m.pLo, null, m.pHi];
  const out = {};
  for (const [k, p] of [['lo', m.pLo], ['hi', m.pHi]]) { const r = W.atPrice(m, p); out[k] = [r.cH, r.cL].map(x => +x.toFixed(2)); }
  // equal split
  const y = (m.hF - m.lF - m.a[m.H] + m.a[m.L]) / 2, ps = m.D / y - 1;
  const rm = W.atPrice(m, ps);
  console.log(name, 'oc', m.oc.map(x => +x.toFixed(3)), 'range', m.pLo.toFixed(3), m.pHi.toFixed(3), 'auto', m.a.map(x => +x.toFixed(2)), 'X', m.X.toFixed(2), 'gain', m.gain.toFixed(2),
    'hours(fish)', m.tF.map(x => +x.toFixed(3)), 'p_mid', ps.toFixed(3), 'H,L eat @mid', rm.cH.toFixed(2), rm.cL.toFixed(2), 'H=', m.H);
}
show('default', [6,3,2,2]); show('Alex x2', [12,6,2,2]); show('gap', [10,4,2,3]);
// the "one hour move" identity and t = 40/9
console.log('t default', 40/9, 'X', 6*40/9, 'Sam move gain', 2*(1-0.5));
// Ricardo arithmetic
console.log('Ricardo OC cloth', 100/120, 90/80, 'saves', 120-100, 90-80);
// price-taking check (default): H fully specialises at p>oc_H; fish market cannot clear except at p=oc_H
(function(){
  const fA=6,cA=3,fB=2,cB=2; // H = Alex (oc .5), L = Sam
  for (const p of [0.5, 0.6, 0.8, 1.0]) {
    // H: if p>0.5 all fish: 48 fish, eats x each with x + p^-1... budget in fish: x(1+1/p)=48 -> x
    const supplyIfSpecialised = p > 0.5 ? 48 - 48*p/(1+p) : null; // H net fish supply
    const demandL = 16/(1+p); // L: all coconuts 16, eats x fish & x coc: x + p x = 16
    console.log('p', p, 'H net fish supply if full-fish', supplyIfSpecialised && supplyIfSpecialised.toFixed(2), 'L fish demand', demandL.toFixed(2));
  }
})();
