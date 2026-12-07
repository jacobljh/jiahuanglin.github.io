// w08.js — prototype + self-check numbers for 08_nuclear_deterrence (第一击的诱惑). Same formulas as the lesson script.
// Crisis model (derived on the page): A fears with probability π that B is about to strike first.
//   If A waits:          expected damage to A = π·D            (D = what B's whole force does to A)
//   If A strikes first:  damage to A = s_B·D                   (only B's surviving share s_B retaliates)
//   A wants to strike first  ⇔  π·D > s_B·D  ⇔  π > s_B       (D cancels: the size of the damage drops out)
//   B likewise ⇔ π > s_A. If one side wants to, the other's fear jumps to ~1 → it wants to as well unless its own
//   force is fully survivable (s = 1). Stable ⇔ π ≤ min(s_A, s_B); margin = min(s_A, s_B) − π.
// Stability–instability panel: limited provocations with gain g ~ U[0,1] (stake units); each escalates to the big
//   war with probability e, costing Dn = 5 (示意) → undertaken iff g > e·Dn → share = clamp(1 − e·Dn, 0, 1).
'use strict';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const pc = x => (x * 100).toFixed(1) + '%';
const DN = 5;
function crisis(sA, sB, pi) {
  const aFirst = pi > sB + 1e-12, bFirst = pi > sA + 1e-12;
  const aAfter = aFirst || (bFirst && sA < 1), bAfter = bFirst || (aFirst && sB < 1);
  let who;
  if (!aFirst && !bFirst) who = '谁也不想';
  else if (aFirst && bFirst) who = '双方都想';
  else if (aFirst) who = bAfter ? 'A 先想，B 随即也想' : 'A 想';
  else who = aAfter ? 'B 先想，A 随即也想' : 'B 想';
  return { stable: !aFirst && !bFirst, margin: Math.min(sA, sB) - pi, who };
}
const prov = e => clamp(1 - e * DN, 0, 1);
console.log('== W08 presets');
for (const [lab, a, e] of [['双方都打不掉', [0.9, 0.9, 0.3], 0.1], ['双方都脆弱', [0.2, 0.2, 0.3], 0.1], ['只有 B 脆弱', [0.9, 0.2, 0.3], 0.1], ['大战越不可能', [0.9, 0.9, 0.3], 0.01], ['危机极紧 π=.95', [0.9, 0.9, 0.95], 0.1]]) {
  const r = crisis(...a); console.log(`  ${lab}: ${r.stable ? '稳定' : '不稳定'} · 余量 ${r.margin.toFixed(2)} · ${r.who} · 挑衅 ${pc(prov(e))}`);
}
for (const e of [0.3, 0.2, 0.1, 0.05, 0.01, 0.005]) console.log(`  e=${e}: 有限挑衅比例 ${pc(prov(e))}`);
// Range at extreme cost (section 1): p=.5, cA=cB → range clamps to [0,1] once cA ≥ p and cB ≥ 1−p
const range = (p, cA, cB) => [Math.max(0, p - cA), Math.min(1, p + cB)];
console.log('range p=.5 c=.1/.1', range(0.5, 0.1, 0.1), ' c=.6/.6', range(0.5, 0.6, 0.6));
// --- self-check ---
console.log('Q1 sA=.7 sB=.4 π=.5:', crisis(0.7, 0.4, 0.5));
console.log('Q1b sB→.6:', crisis(0.7, 0.6, 0.5));
console.log('Q2 e=.08 →', pc(prov(0.08)), ' e=.02 →', pc(prov(0.02)));
console.log('Q3 sA=.8 sB=.8 π=.5 →', crisis(0.8, 0.8, 0.5), '; sB→.4 →', crisis(0.8, 0.4, 0.5));
