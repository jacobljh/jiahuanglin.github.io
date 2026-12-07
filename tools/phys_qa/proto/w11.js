// w11.js — prototype + self-check arithmetic for lesson 11 熵（《物理的逻辑》）.
// run: node tools/phys_qa/proto/w11.js
// Model A (exact): two Einstein solids, N_A and N_B oscillators sharing q identical quanta.
//   Ω(N, q) = C(q + N − 1, q) (stars and bars); P(q_A) ∝ Ω(N_A, q_A)·Ω(N_B, q − q_A).
// Model B (simulation): seeded LCG; each step picks a random oscillator; if it holds a quantum, the quantum
//   hops to a random oscillator (symmetric proposal ⇒ every microstate equally likely in the long run).
'use strict';
const f = (x, d = 3) => (Math.abs(x) >= 1e5 || (Math.abs(x) < 1e-3 && x !== 0)) ? x.toExponential(d) : x.toFixed(d);
const hr = s => console.log('\n=== ' + s);

function lgam(x) { // Lanczos (same as widget)
  var c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  var y = x, tmp = x + 5.5; tmp -= (x + 0.5) * Math.log(tmp); var ser = 1.000000000190015;
  for (var j = 0; j < 6; j++) ser += c[j] / ++y; return -tmp + Math.log(2.5066282746310005 * ser / x);
}
function lnOmega(N, q) { return lgam(q + N) - lgam(q + 1) - lgam(N); }
function exact(NA, NB, q) {
  var ln = [], mx = -Infinity, i;
  for (i = 0; i <= q; i++) { var v = lnOmega(NA, i) + lnOmega(NB, q - i); ln.push(v); if (v > mx) mx = v; }
  var p = [], Z = 0; for (i = 0; i <= q; i++) { p.push(Math.exp(ln[i] - mx)); Z += p[i]; }
  var mode = 0, mean = 0, v2 = 0; for (i = 0; i <= q; i++) { p[i] /= Z; if (p[i] > p[mode]) mode = i; mean += i * p[i]; }
  for (i = 0; i <= q; i++) v2 += p[i] * (i - mean) * (i - mean);
  var k0 = Math.ceil(0.75 * q - 1e-9), tmx = -Infinity; for (i = k0; i <= q; i++) if (ln[i] > tmx) tmx = ln[i];
  var ts = 0; for (i = k0; i <= q; i++) ts += Math.exp(ln[i] - tmx);
  var lnZ = mx + Math.log(Z), log10Tail = (tmx + Math.log(ts) - lnZ) / Math.LN10;
  return { p: p, mode: mode, mean: mean, sd: Math.sqrt(v2), log10Tail: log10Tail, pAll: Math.exp(ln[q] - lnZ) };
}
function lcg(seed) { var s = seed >>> 0; return function () { s = (Math.imul(1664525, s) + 1013904223) >>> 0; return s / 4294967296; }; }
function sim(NA, NB, q, seed) {
  var N = NA + NB, e = new Int32Array(N), i; for (i = 0; i < q; i++) e[i % NA]++;
  var R = lcg(seed), qa = q, steps = 200 * N + 40000, back = 0, after = 0;
  for (var s = 0; s < steps; s++) {
    var from = Math.floor(R() * N);
    if (e[from] > 0) { var to = Math.floor(R() * N); e[from]--; e[to]++; if (from < NA && to >= NA) qa--; else if (from >= NA && to < NA) qa++; }
    if (s >= steps / 2) { after++; if (qa >= 0.75 * q) back++; }
  }
  return { final: qa, backFrac: back / after, steps: steps };
}

hr('stars and bars, N = 3');
for (const q of [0, 1, 2, 3, 6]) console.log(`Ω(3,${q}) =`, Math.round(Math.exp(lnOmega(3, q))));
console.log('Ω(4,3) =', Math.round(Math.exp(lnOmega(4, 3))), ' Ω(2,4) =', Math.round(Math.exp(lnOmega(2, 4))));

hr('two 3-oscillator blocks, q = 6: table of §三');
{ let tot = 0; const rows = []; for (let a = 0; a <= 6; a++) { const w = Math.round(Math.exp(lnOmega(3, a))) * Math.round(Math.exp(lnOmega(3, 6 - a))); rows.push(`${a}:${Math.round(Math.exp(lnOmega(3, a)))}×${Math.round(Math.exp(lnOmega(3, 6 - a)))}=${w}`); tot += w; }
  console.log(rows.join('  '), ' total', tot, ' C(11,6)=', Math.round(Math.exp(lgam(12) - lgam(7) - lgam(6))));
  console.log('P(all in A)=28/462=', f(28 / 462, 4), ' P(qA≥5)=(63+28)/462=', f(91 / 462, 4), ' P(qA=3)=', f(100 / 462, 4)); }

hr('presets (exact + MC, seed 12345)');
const P = [['6 个粒子', 3, 3, 6], ['20 个', 10, 10, 20], ['600 个', 300, 300, 600], ['大小不等', 100, 300, 400], ['3000+3000', 3000, 3000, 6000], ['50+50', 50, 50, 100], ['100+100', 100, 100, 200]];
for (const [nm, a, b, q] of P) { const r = exact(a, b, q), m = sim(a, b, q, 12345);
  console.log(`${nm} (${a}+${b}, q=${q}): mode ${r.mode} mean ${f(r.mean, 2)} sd ${f(r.sd, 2)} sd/mean ${f(r.sd / r.mean, 3)} log10 P(qA≥¾q) ${f(r.log10Tail, 3)} → P ${f(Math.pow(10, r.log10Tail), 3)} ; P(all in A) ${f(r.pAll, 4)} ; MC final ${m.final}, late-time frac ${f(m.backFrac, 4)}`); }

hr('extrapolate log10 P(qA≥¾q) per oscillator (equal halves, q = N)');
{ const r1 = exact(300, 300, 600), r2 = exact(3000, 3000, 6000); console.log('per oscillator:', f(r1.log10Tail / 600, 5), f(r2.log10Tail / 6000, 5), ' → N = 1e23:', f(r2.log10Tail / 6000 * 1e23, 2)); }

hr('temperature as dS/dq (§四)');
{ const dS = (N, q) => lnOmega(N, q + 1) - lnOmega(N, q);
  const a = dS(300, 450), b = dS(300, 150); console.log('300+300 at qA=450: dS_A/dq', f(a, 3), 'k ; dS_B/dq', f(b, 3), 'k ; net per quantum A→B', f(b - a, 3), 'k');
  console.log('large-N formula ln((q+N)/q): A', f(Math.log(750 / 450), 3), ' B', f(Math.log(450 / 150), 3));
  console.log('kT/ε: A', f(1 / a, 2), ' B', f(1 / b, 2));
  const m = dS(300, 300); console.log('at the mode 300: dS/dq', f(m, 3), ' (both equal)'); }

hr('entropy numbers');
const k = 1.380649e-23;
console.log('k ln 100 =', f(Math.log(100), 3), 'k =', f(k * Math.log(100), 3), 'J/K ; ln 462 =', f(Math.log(462), 3));
console.log('kT ln2 at 300 K =', f(k * 300 * Math.LN2, 3), 'J');

hr('Carnot (§七) + self-check');
const carnot = (th, tc) => 1 - tc / th;
console.log('600/300:', f(100 * carnot(600, 300), 1) + '%', ' 600/280:', f(100 * carnot(600, 280), 1) + '%', ' 640/300:', f(100 * carnot(640, 300), 1) + '%');
console.log('derivation case Qh = 1000 J, 600 K → 300 K: ΔS_hot −', f(1000 / 600, 3), 'J/K; min Qc', f(1000 * 300 / 600, 1), 'J; Wmax', f(1000 - 500, 1), 'J');
// fridge: remove 100 J from 275 K, dump into 300 K
{ const Qc = 100, Tc = 275, Th = 300, W = Qc * (Th / Tc - 1); console.log('fridge min work for 100 J at 275 K→300 K:', f(W, 2), 'J ; dumped', f(Qc + W, 2), 'J ; ΔS cold −', f(Qc / Tc, 4), ' ΔS hot +', f((Qc + W) / Th, 4)); }
// self-check Q3: 2+2 oscillators, 4 quanta
{ let tot = 0, rows = []; for (let a = 0; a <= 4; a++) { const w = (a + 1) * (4 - a + 1); rows.push(w); tot += w; } console.log('2+2, q=4 products', rows.join(','), 'total', tot, ' P(all in A)=', f(5 / tot, 4), ' P(2/2)=', f(9 / tot, 4)); }

hr('§四 exact one-quantum move A(450→449), B(150→151)');
{ const a = lnOmega(300, 450) - lnOmega(300, 449), b = lnOmega(300, 151) - lnOmega(300, 150);
  console.log('A loses one: ΔlnΩ_A = −' + f(a, 3), ' B gains one: +' + f(b, 3), ' net', f(b - a, 3), ' kT/ε A', f(1 / a, 2), ' B', f(1 / b, 2));
  const m = lnOmega(300, 301) - lnOmega(300, 300); console.log('at 300/300 slope', f(m, 3)); }
