// spec_check1b.js — fixes for W01 (reference toggle), W04 (survival), W06 (convex strictness cost). node tools/rel_qa/proto/spec_check1b.js
'use strict';
const f2 = x => x.toFixed(2), f1 = x => x.toFixed(1), pc = x => (x * 100).toFixed(1) + '%';

console.log('=== W01 with reference toggle (祭祖 counts / not) ===');
const cases = [[1,1,1,1,1,1,1],[1,0,1,1,1,1,1],[1,0,1,1,1,1,0],[1,0,1,0,0,0,0],[0,0,1,1,1,0,1],[0,0,1,1,0,0,1],[0,0,0,1,0,1,1],[0,0,0,0,0,0,0],[0,0,0,1,1,1,1],[1,0,1,1,1,1,0]];
const names = 'ABCDEFGHIJ';
for (const cIs of [1, 0]) {
  const ref = [1, 1, cIs, 0, 0, 0, 0, 0, 0, 1];
  let best = 99, bestK = [];
  for (let k = 1; k <= 7; k++) { let e = 0; cases.forEach((f, i) => { const inc = f.reduce((a, b) => a + b) >= k ? 1 : 0; if (inc !== ref[i]) e++; }); if (e < best) { best = e; bestK = [k]; } else if (e === best) bestK.push(k); }
  console.log(`祭祖算宗教=${cIs}: best multi-dim errors ${best} at k=${bestK}`);
}

console.log('\n=== W04 v2: survival S(share) ===');
function S(share) { return 1 / (1 + Math.exp(-(share - 0.65) / 0.05)); }
function w04(s, q, phi, wcMax = 20, woMax = 12) {
  const cC = s * (1 - phi), fC = Math.max(0, Math.min(1, 1 - cC / wcMax)), fO = Math.max(0, Math.min(1, 1 - s / woMax));
  const nC = 100 * q * fC, nO = 100 * (1 - q) * fO, n = nC + nO, share = n > 0 ? nC / n : 0, surv = n > 0 ? S(share) : 0;
  const EwC = fC > 0 ? (Math.min(wcMax, cC) + wcMax) / 2 : 0;   // E[W_C | W_C >= cost]
  const netC = fC > 0 ? EwC * surv - cC : 0;
  return { nC, nO, n, share, surv, netC, cC };
}
for (const [q, phi] of [[0.5, 0.6], [0.5, 0], [0.7, 0.6], [0.3, 0.6]]) {
  let best = { s: 0, v: -1e9 };
  for (let s = 0; s <= 30; s += 0.25) { const x = w04(s, q, phi); if (x.nC > 0 && x.netC > best.v) best = { s, v: x.netC }; }
  console.log(`q=${q} phi=${phi}: best s* ${best.s} netC ${f2(best.v)}`);
  for (const s of [0, 3, 6, 9, 12, 15, 20, 25]) { const x = w04(s, q, phi); console.log(`   s=${String(s).padStart(2)} members ${f1(x.n)} (C ${f1(x.nC)} O ${f1(x.nO)}) share ${pc(x.share)} survive ${pc(x.surv)} netC ${f2(x.netC)}`); }
}

console.log('\n=== W06 v2: u = G*Q*r - σ^a*(c0 + C*w) ===');
function w06(sig, G, C, c0, a, Npop = 1000) {
  let Q = 0.5, mem = 0;
  for (let it = 0; it < 400; it++) {
    let sr = 0, cnt = 0;
    for (let i = 0; i < Npop; i++) { const w = (i + 0.5) / Npop, r = 1 - w * (1 - sig), u = G * Q * r - Math.pow(sig, a) * (c0 + C * w); if (u >= 0) { sr += r; cnt++; } }
    const nQ = cnt ? sr / cnt : 0; mem = cnt; if (Math.abs(nQ - Q) < 1e-10) break; Q = 0.5 * Q + 0.5 * nQ;
  }
  let su = 0; for (let i = 0; i < Npop; i++) { const w = (i + 0.5) / Npop, r = 1 - w * (1 - sig), u = G * Q * r - Math.pow(sig, a) * (c0 + C * w); if (u >= 0) su += u; }
  return { Q, mem, avgU: mem ? su / mem : 0, totU: su / Npop, part: mem * Q / Npop };
}
for (const [G, C, c0, a] of [[2, 2, 0.6, 1], [2, 2, 0.8, 2], [2, 3, 0.8, 2], [2, 2.5, 1.0, 2]]) {
  let bA = { s: 0, v: -1 }, bT = { s: 0, v: -1 };
  for (let s = 0; s <= 1.0001; s += 0.02) { const x = w06(s, G, C, c0, a); if (x.avgU > bA.v) bA = { s, v: x.avgU }; if (x.totU > bT.v) bT = { s, v: x.totU }; }
  console.log(`G=${G} C=${C} c0=${c0} a=${a}: best σ(avg member) ${bA.s.toFixed(2)} → ${f2(bA.v)}; best σ(total) ${bT.s.toFixed(2)} → ${f2(bT.v)}`);
  for (const s of [0, 0.2, 0.4, 0.6, 0.8, 1.0]) { const x = w06(s, G, C, c0, a); console.log(`   σ=${s.toFixed(1)} members ${x.mem} Q ${f2(x.Q)} avgU ${f2(x.avgU)} totU ${f2(x.totU)} participation-mass ${f2(x.part)}`); }
}
