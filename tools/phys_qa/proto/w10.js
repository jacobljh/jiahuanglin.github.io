// proto/w10.js — prototype + arithmetic for 10_temperature (widget 「分子速度分布」 and the self-check).
// Run: node tools/phys_qa/proto/w10.js   (light, single-file)
// Model (same as the widget): Maxwell–Boltzmann speed distribution f(v) = 4π (m/2πkT)^(3/2) v² e^(−mv²/2kT).
//   k = 1.380649e-23 J/K (exact, FACTS_heat_em §10); 1 u = 1.66053906892e-27 kg (CODATA 2022, FACTS_heat_em §10).
//   Molecular masses by standard atomic weights (NOT in FACTS — 示意): H2 2.016, He 4.0026, H2O 18.015, N2 28.014, CO2 44.01 u.
//   v_p = √(2kT/m), mean = √(8kT/πm), rms = √(3kT/m); tail P(v > v*) = erfc(x) + (2x/√π) e^(−x²), x = v*/v_p.
'use strict';
var K = 1.380649e-23, U = 1.66053906892e-27;
var GAS = {H2:2.016, He:4.0026, H2O:18.015, N2:28.014, CO2:44.01};
function erfc(x){ var z = Math.abs(x), t = 1/(1 + 0.5*z); var r = t*Math.exp(-z*z - 1.26551223 + t*(1.00002368 + t*(0.37409196 + t*(0.09678418 + t*(-0.18628806 + t*(0.27886807 + t*(-1.13520398 + t*(1.48851587 + t*(-0.82215223 + t*0.17087277))))))))); return x >= 0 ? r : 2 - r; }
function sp(Mu, T){ var m = Mu*U; return {m:m, vp:Math.sqrt(2*K*T/m), mean:Math.sqrt(8*K*T/(Math.PI*m)), rms:Math.sqrt(3*K*T/m)}; }
function tail(Mu, T, vs){ var x = vs/sp(Mu, T).vp; return erfc(x) + 2*x/Math.sqrt(Math.PI)*Math.exp(-x*x); }
function e(x, d){ return x.toExponential(d === undefined ? 2 : d); }
function f(x, d){ return (+x).toFixed(d === undefined ? 0 : d); }
function show(name, g, T, vs){ var s = sp(GAS[g], T), p = tail(GAS[g], T, vs), p0 = tail(GAS[g], 300, vs), s0 = sp(GAS[g], 300);
  console.log(name, g, T + 'K', 'vp/mean/rms ' + f(s.vp) + '/' + f(s.mean) + '/' + f(s.rms), 'KE ' + e(1.5*K*T), 'P(v>' + vs + ') ' + e(p), '×' + (p/p0).toFixed(2) + ' vs 300K', 'rms ×' + (s.rms/s0.rms).toFixed(3)); }
console.log('--- presets ---');
show('p0 室温氮气 ', 'N2', 300, 1500);
show('p1 热 10%   ', 'N2', 330, 1500);
show('p2 氢气     ', 'H2', 300, 1500);
show('p3 很热     ', 'N2', 600, 1500);
console.log('--- spec checks ---');
['H2','He','H2O','N2','CO2'].forEach(function(g){ var s = sp(GAS[g], 300); console.log(g, '300K vp/mean/rms', f(s.vp), f(s.mean), f(s.rms)); });
[1000, 1500, 2000].forEach(function(vs){ var a = tail(28.014, 300, vs), b = tail(28.014, 330, vs), c = tail(28.014, 600, vs); console.log('N2 >' + vs, e(a), e(b), '×' + (b/a).toFixed(2), e(c), '×' + (c/a).toFixed(1)); });
(function(){ var m = 28.014*U, a = m/(2*K*300), s = 0, s2 = 0, dv = 0.5; for(var v = 0; v < 5000; v += dv){ var p = 4*Math.PI*Math.pow(a/Math.PI, 1.5)*v*v*Math.exp(-a*v*v)*dv; s += p; if(v >= 1000) s2 += p; } console.log('∫f =', s.toFixed(5), 'numeric tail(1000)', s2.toFixed(5), 'formula', tail(28.014, 300, 1000).toFixed(5)); })();
console.log('--- prose ---');
console.log('m(N2) = 28 u =', e(28*U, 3), 'kg; 28.014 u =', e(28.014*U, 3));
console.log('(3/2)kT at 300 K =', e(1.5*K*300, 3), 'J ; in eV', (1.5*K*300/1.602176634e-19).toFixed(4));
console.log('vrms N2 300K = √(3kT/m) =', f(Math.sqrt(3*K*300/(28*U)), 1), '(28 u) ;', f(sp(28.014, 300).rms, 1), '(28.014)');
console.log('ratio vrms/343 =', (sp(28.014,300).rms/343).toFixed(2));
console.log('T 300→330: KE +10%, vrms ×', Math.sqrt(1.1).toFixed(4));
console.log('box example: one molecule N2 at 500 m/s in a 10 cm box: hits per second on one wall = v/(2L) =', 500/(2*0.1), '; momentum per hit 2mv =', e(2*28.014*U*500));
console.log('pressure check: p = N m <v²> /(3V) with N/V for 101325 Pa at 300K: n = p/kT =', e(101325/(K*300)), 'm^-3');
console.log('collision rate mean/65 nm =', e(sp(28.014,300).mean/65e-9), '/s');
var nStep = sp(28.014,300).mean/65e-9;
[1, 60, 3600].forEach(function(t){ console.log('random walk rms after', t, 's: λ√N =', (65e-9*Math.sqrt(nStep*t)*100).toFixed(2), 'cm'); });
console.log('H2 vp 300K', f(sp(2.016,300).vp), '; He rms 300K', f(sp(4.0026,300).rms));
console.log('KE > 10kT300 at 300→330: ', (function(){ var vs = Math.sqrt(2*10*K*300/(28.014*U)); return 'v*=' + f(vs) + ' ×' + (tail(28.014,330,vs)/tail(28.014,300,vs)).toFixed(2); })());
console.log('--- self-check 10 ---');
console.log('Q1 He/N2 rms ratio √(28.014/4.0026) =', Math.sqrt(28.014/4.0026).toFixed(3), '; He rms 300K', f(sp(4.0026,300).rms), 'N2', f(sp(28.014,300).rms));
console.log('Q2 600 K: rms ×', Math.sqrt(2).toFixed(3), '=', f(sp(28.014,600).rms), 'm/s; tail(1500) ×', (tail(28.014,600,1500)/tail(28.014,300,1500)).toFixed(0));
console.log('Q3 soup: qualitative (evaporation removes the tail)');
console.log('absolute zero: 0 K = −273.15 °C; 27 °C = 300.15 K; 327 °C = 600.15 K');
