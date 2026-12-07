// 05 层层传达 — prototype. Budget 100 sent down L layers of agents (示意).
// Per layer, of the money passing through: leak λ = λ0(1−m) (captured/pocketed), inspection cost κ·m² (paid to inspectors).
// Report travels up: each layer inflates by δ = δ0(1−m).
// Rotation & avoidance toggle: λ0 × 0.6 (less local capture) but local effectiveness × 0.85 (less local knowledge).
// Real effect at the base E = 100 · r^L · eff, r = 1 − λ − κm². Reported = E · (1+δ)^L.
// SPEC (BIBLE): κ = 0.08 charged as a flat L·κ·m² off the top → m* sits at the slider cap (0.9) for L ≤ 3 and FALLS with L
//   (the per-layer saving shrinks as less money is left while the per-layer bill is fixed) — corner + backwards lesson.
// FIX: inspectors are paid out of the money passing through each layer (κ·m² of the flow), κ = 0.15 →
//   m* = λ0/(2κ) = 0.5 (0.3 with rotation), interior and the same for any L; the GAIN from monitoring grows with L.
var LAM0 = 0.15, DEL0 = 0.10, KAP = 0.15, ROT_L = 0.6, ROT_E = 0.85;
function run(L, m, rot){
  var l0 = rot ? LAM0*ROT_L : LAM0, eff = rot ? ROT_E : 1;
  var lam = l0*(1-m), del = DEL0*(1-m), cost = KAP*m*m, r = 1 - lam - cost;
  var flow = 100, leak = 0, insp = 0, rows = [];
  for(var i = 1; i <= L; i++){ leak += flow*lam; insp += flow*cost; flow *= r; rows.push(flow); }
  var E = flow*eff, dist = Math.pow(1+del, L), rep = E*dist;
  return {E:E, rep:rep, dist:dist, insp:insp, leak:leak, lost:flow*(1-eff), flow:flow, rows:rows};
}
function argmax(fn){ var best = -1, bm = 0; for(var k = 0; k <= 900; k++){ var m = k/1000, v = fn(m); if(v > best + 1e-12){ best = v; bm = m; } } return bm; }
function opt(L, rot){ return argmax(function(m){ return run(L, m, rot).E; }); }
function optRep(L, rot){ return argmax(function(m){ return run(L, m, rot).rep; }); }
function show(L, m, rot){
  var o = run(L, m, rot);
  console.log('L', L, 'm', m.toFixed(2), rot ? 'ROT' : '   ', '| 落到基层', o.E.toFixed(1), '看到', o.rep.toFixed(1), '失真', o.dist.toFixed(2) + 'x',
    '监督', o.insp.toFixed(1), '漏', o.leak.toFixed(1), '本地损失', o.lost.toFixed(1), '| sum', (o.E + o.insp + o.leak + o.lost).toFixed(2),
    '| m*', opt(L, rot).toFixed(3), 'm*rep', optRep(L, rot).toFixed(3));
}
console.log('-- spec version for reference (κ=0.08, flat L·κ·m²):');
for(var L0 = 1; L0 <= 8; L0++){
  var ms = argmax(function(m){ var lam = LAM0*(1-m); return Math.pow(1-lam, L0) - L0*0.08*m*m; });
  console.log('  spec L', L0, 'm*', ms.toFixed(3));
}
console.log('-- sweep L at m = 0 / 0.5 / 0.9, rotation off/on');
[1,2,3,4,5,6,8].forEach(function(L){ [0, 0.5, 0.9].forEach(function(m){ show(L, m, false); show(L, m, true); }); });
console.log('-- rotation break-even L at given m (on beats off from this L)');
[0, 0.2, 0.3, 0.5, 0.7, 0.9].forEach(function(m){
  var be = '-'; for(var L = 1; L <= 8; L++){ if(run(L, m, true).E > run(L, m, false).E){ be = L; break; } }
  console.log('  m', m, 'rotation pays from L =', be);
});
console.log('-- each at own optimum: off m*=0.5 vs on m*=0.3');
for(var L = 1; L <= 8; L++) console.log('  L', L, 'off', run(L, 0.5, false).E.toFixed(1), 'on', run(L, 0.3, true).E.toFixed(1));
console.log('-- defaults & hint path');
show(5, 0, false); show(5, 0.5, false); show(5, 0.9, false); show(5, 0.5, true); show(5, 0, true); show(8, 0, false); show(8, 0, true); show(2, 0, true); show(2, 0, false); show(1, 0, false);
console.log('-- monitoring gain vs L (m=0.5 vs m=0)');
for(var L2 = 1; L2 <= 8; L2++){ var a = run(L2, 0, false).E, b = run(L2, 0.5, false).E; console.log('  L', L2, a.toFixed(1), '->', b.toFixed(1), '+' + (b - a).toFixed(1), 'x' + (b/a).toFixed(2)); }
