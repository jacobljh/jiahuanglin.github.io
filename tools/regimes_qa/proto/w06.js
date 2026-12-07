// 06 温水集权 — prototype (node tools/regimes_qa/proto/w06.js)
// PART 1: the BIBLE spec model, to show why it had to change.
// PART 2: the model the widget uses.
var BETA = 0.85;
// ---------- PART 1: spec. π(s) = (1−s)/((1−s)+κs); C = π·0.9/(1−β) − (1−π)·4; SQ = Σβ^k(1 − min(.98, s+kΔ)); strike at first C > SQ.
function specRun(D, kap){
  var s = 0.3;
  for(var t = 0; t <= 40; t++){
    var pi = (1-s)/((1-s)+kap*s), C = pi*0.9/(1-BETA) - (1-pi)*4, SQ = 0, b = 1;
    for(var k = 0; k < 400; k++){ SQ += b*(1 - Math.min(0.98, s + k*D)); b *= BETA; }
    if(C > SQ) return 'coup@'+t;
    if(s >= 0.9) return 'cons@'+t;
    s = Math.min(0.98, s + D);
  }
  return 'hold';
}
console.log('--- PART 1 spec model (rows Δ, cols κ = 1..6): coups only at year 0 and only at κ = 1 — degenerate');
[0.005,0.01,0.02,0.05,0.1].forEach(function(D){ var r = []; for(var k = 1; k <= 6; k++) r.push((specRun(D,k)+'       ').slice(0,8)); console.log(('Δ='+D+'      ').slice(0,8), r.join('')); });

// ---------- PART 2: widget model.
// π(s,κ) = [a(1−s)]^g / ([a(1−s)]^g + [κs]^g), a = 3 (coup plotters' first-move advantage), g = 4 (decisiveness): S-shaped,
//   midpoint s = a/(a+κ): κ=1 → .75, κ=3 → .50, κ=6 → .33.
// Coup now: C = π·w/(1−β) − (1−π)·P, w = 0.6 (allies' share after a successful coup), P = 4 (purged if it fails).
// Ruler: s_t = min(CAP, 0.3 + tΔ), CAP = 0.95. Floor (submit to a fully consolidated ruler) F = (1−CAP)/(1−β) = 1/3.
// Allies: optimal stopping, V_t = max(C_t, W_t), W_t = (1−s_t) + βV_{t+1} (wait one more year, keep the option); strike at first t ≥ 1 with C_t ≥ W_t.
// Threat credible while C_t > F; first t with C_t ≤ F (and no coup before) = 个人独裁巩固. Horizon 40 years; otherwise 仍在分享.
// Military effectiveness (示意) E = 1/(1 + 0.2(κ−1)).
var A = 3, G = 4, WIN = 0.6, P = 4, CAP = 0.95, S0 = 0.3, T = 40, F = (1-CAP)/(1-BETA);
function pi(s,k){ var a = Math.pow(A*(1-s),G), b = Math.pow(k*s,G); return a/(a+b); }
function C(s,k){ var p = pi(s,k); return p*WIN/(1-BETA) - (1-p)*P; }
function run(D,k){
  var N = 400, ss = [], V = [], W = [], st = [], t;
  for(t = 0; t <= N; t++) ss.push(Math.min(CAP, S0 + t*D));
  V[N] = Math.max(C(ss[N],k), F);
  for(t = N-1; t >= 0; t--){ W[t] = (1-ss[t]) + BETA*V[t+1]; var c = C(ss[t],k); st[t] = (t >= 1 && c >= W[t]); V[t] = st[t] ? c : W[t]; }
  var coup = -1; for(t = 1; t <= T; t++) if(st[t]){ coup = t; break; }
  var close = -1; for(t = 0; t <= N; t++) if(C(ss[t],k) <= F){ close = t; break; }
  var out = coup >= 0 ? 'coup@'+coup : (close >= 0 && close <= T ? 'cons@'+close : 'hold');
  return {out:out, coup:coup, close:close, sEnd: coup >= 0 ? ss[coup] : ss[T]};
}
function safe(k){ var best = null; for(var i = 1; i <= 20; i++){ var D = i*0.005; if(run(D,k).coup < 0) best = D; } return best; }
console.log('\n--- PART 2 widget model (rows Δ, cols κ)');
var Ks = [1,1.5,2,2.5,3,3.5,4,4.5,5,5.5,6];
console.log('Δ\\κ     '+Ks.map(function(k){ return (k+'        ').slice(0,8); }).join(''));
for(var i = 1; i <= 20; i++){ var D = +(i*0.005).toFixed(3); console.log((D+'        ').slice(0,8)+Ks.map(function(k){ return (run(D,k).out+'        ').slice(0,8); }).join('')); }
console.log('monotone (coups form an upper interval of Δ at every κ):', Ks.every(function(k){ var seen = false, ok = true; for(var i = 1; i <= 20; i++){ var c = run(i*0.005,k).coup >= 0; if(seen && !c) ok = false; if(c) seen = true; } return ok; }));
console.log('safe Δ:', Ks.map(function(k){ var s = safe(k); return k+'→'+(s === null ? 'none' : (s*100).toFixed(1)+'%'); }).join('  '));
console.log('E(κ):', Ks.map(function(k){ return k+'→'+Math.round(100/(1+0.2*(k-1)))+'%'; }).join('  '));
console.log('\npresets:');
[['default 温水', 0.02, 3], ['急于求成', 0.06, 3], ['慢，但没有防政变', 0.01, 1], ['层层防政变', 0.06, 5]].forEach(function(p){
  var r = run(p[1], p[2]); console.log(p[0], 'Δ', p[1], 'κ', p[2], r.out, 'close', r.close, 'sEnd', (r.sEnd*100).toFixed(0)+'%', 'safe', safe(p[2]));
});
