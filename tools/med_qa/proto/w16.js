// w16.js — prototype for lesson 16 「现在做，还是等等看」 (node tools/med_qa/proto/w16.js)
// Same model as spec_check3.js decide(): continuous hazards, dx = 0.05, horizon age 110.
// operative mortality m = min(0.9, m50·2^((age−50)/10)); background μ(x) = c + a2·e^{(ln2/8)x} (lesson 11 rich preset, c .0005, a2 4e-5);
// watch: hazard μ + h0; surgery: start at 1 − m, hazard μ + h1 (h1 = 0.01); quality weight qS on post-surgery years; watch years weight 1.
'use strict';
var C = 0.0005, A2 = 4e-5, B2 = Math.LN2/8, H1 = 0.01, DX = 0.05, END = 110;
function decide(age, m50, h0, qS){
  var m = Math.min(0.9, m50*Math.pow(2, (age - 50)/10)), lw = 1, ls = 1 - m, x = age, LYw = 0, LYs = 0, mb, lw2, ls2;
  while(x < END - 1e-9){ mb = C + A2*Math.exp(B2*x); lw2 = lw*Math.exp(-(mb + h0)*DX); ls2 = ls*Math.exp(-(mb + H1)*DX); LYw += (lw + lw2)/2*DX; LYs += (ls + ls2)/2*DX; lw = lw2; ls = ls2; x += DX; }
  var be = h0 > H1 ? Math.log(1/(1 - m))/(h0 - H1) : null;
  return {m: m, LYw: LYw, LYs: LYs, gain: LYs - LYw, qgain: LYs*qS - LYw, be: be};
}
function show(lab, age, m50, h0, qS){ var d = decide(age, m50, h0, qS); console.log(lab.padEnd(34), 'm', (100*d.m).toFixed(1)+'%', 'LYw', d.LYw.toFixed(2), 'LYs', d.LYs.toFixed(2), 'gain', d.gain.toFixed(2), 'qgain', d.qgain.toFixed(2), 'breakeven', d.be === null ? '—' : d.be.toFixed(1)); return d; }
[50,60,70,80,85,90].forEach(function(a){ show('age '+a, a, 0.01, 0.03, 1); });
show('60 qS .95', 60, 0.01, 0.03, 0.95);
show('80 qS .95', 80, 0.01, 0.03, 0.95);
show('80 m50 2%', 80, 0.02, 0.03, 1);
show('85 h0 .06', 85, 0.01, 0.06, 1);
show('80 h0 .06 (self-check)', 80, 0.01, 0.06, 1);
show('70 qS .9', 70, 0.01, 0.03, 0.9);
show('50 qS .9', 50, 0.01, 0.03, 0.9);
show('50 qS .8', 50, 0.01, 0.03, 0.8);
// zero-crossing age (gain) for default
function cross(m50, h0, qS, key){ var prev = null; for(var a = 40; a <= 95; a += 0.1){ var g = decide(a, m50, h0, qS)[key]; if(prev !== null && prev > 0 && g <= 0) return a.toFixed(1); prev = g; } return 'none'; }
console.log('gain crosses zero at age (default)', cross(0.01, 0.03, 1, 'gain'));
console.log('qgain crosses zero, qS .95', cross(0.01, 0.03, 0.95, 'qgain'));
console.log('gain crosses zero, m50 2%', cross(0.02, 0.03, 1, 'gain'));
console.log('gain crosses zero, h0 .06', cross(0.01, 0.06, 1, 'gain'));
// self-check: break-even arithmetic 70 y: m 4%, h0−h1 0.02
console.log('break-even 70y', (Math.log(1/0.96)/0.02).toFixed(2));
// 85: survival to break-even (6 y) on watch arm
(function(){ var age = 85, lw = 1, x = age; while(x < age + 6 - 1e-9){ var mb = C + A2*Math.exp(B2*x); lw *= Math.exp(-(mb + 0.03)*DX); x += DX; } console.log('85: watch survival at break-even (6y)', (100*lw).toFixed(0)+'%'); })();
(function(){ var age = 50, lw = 1, x = age; while(x < age + 10 - 1e-9){ var mb = C + A2*Math.exp(B2*x); lw *= Math.exp(-(mb)*DX); x += DX; } console.log('50: background-only survival 10y', (100*lw).toFixed(1)+'%'); })();
// PIVOT / ProtecT arithmetic
console.log('PIVOT 171/364', (171/364*100).toFixed(1), '183/367', (183/367*100).toFixed(1), 'diff', (49.9-47.0).toFixed(1));
console.log('ProtecT AM 545+553+545', 545+553+545, ' 133/545', (133/545*100).toFixed(1), ' 51/545', (51/545*100).toFixed(1), '26/553', (26/553*100).toFixed(1));
