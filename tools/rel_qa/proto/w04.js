// w04.js — prototype for 04_costly_ritual widget 「门槛与公社的存亡」 (discrete 100 applicants) + prose/self-check numbers.
'use strict';
const WC = 20, WO = 12;
function S(share) { return 1 / (1 + Math.exp(-(share - 0.65) / 0.05)); }
function model(s, q, phi) {
  const nCt = Math.round(100 * q), nOt = 100 - nCt, felt = s * (1 - phi);
  let nC = 0, sumC = 0, nO = 0;
  for (let i = 0; i < nCt; i++) { const w = WC * (i + 0.5) / nCt; if (w >= felt) { nC++; sumC += w; } }
  for (let i = 0; i < nOt; i++) { const w = WO * (i + 0.5) / nOt; if (w >= s) nO++; }
  const n = nC + nO, share = n ? nC / n : 0, surv = n ? S(share) : 0;
  const net = nC ? (sumC / nC) * surv - felt : 0;
  return { nC, nO, n, share, surv, net, felt };
}
function best(q, phi) { let b = { s: 0, v: -1e9 }; for (let i = 0; i <= 120; i++) { const s = i * 0.25, m = model(s, q, phi); if (m.nC > 0 && m.net > b.v + 1e-12) b = { s, v: m.net }; } return b; }
const pc = x => (x * 100).toFixed(1) + '%';
for (const [q, phi] of [[0.5, 0.6], [0.5, 0], [0.7, 0.6], [0.3, 0.6]]) {
  const b = best(q, phi); console.log(`q=${q} phi=${phi}: s*=${b.s} net ${b.v.toFixed(2)}`);
  for (const s of [0, 3, 6, 9, 10, 11, 12, 15, 20, 25]) { const m = model(s, q, phi); console.log(`   s=${s}: C ${m.nC} O ${m.nO} share ${pc(m.share)} surv ${pc(m.surv)} net ${m.net.toFixed(2)}`); }
}
