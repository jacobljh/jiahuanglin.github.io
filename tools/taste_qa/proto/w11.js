// w11.js — numbers for 11_fashion (prose, widget presets, self-check). node tools/taste_qa/proto/w11.js
// Model (changed from BIBLE §5 W11, see writer's report): N = 300; the first nb = round(b·N) people are the circle.
// Every step (Wright–Fisher, synchronous): each person with prob μ invents a brand-new style; otherwise
//   · 只有随机模仿 (no distinction): copies the style of a random person (anyone).
//   · 模仿 + 区隔: an outsider copies a random insider with prob λ, else a random outsider; insiders keep their style;
//     after the copying, insiders whose style has P(圈内 | 持有) < θ switch TOGETHER to the most-held insider style that is
//     still ≥ θ, or (if none) to one new shared style.  (BIBLE's version let each insider invent a private style → the circle
//     fragmented into ~30 one-person styles and never had a shared marker.)
// 200 neutral burn-in steps (same starting world for every preset), then 400 measured steps; KPIs pooled over seeds 1..10.
// Closed form (lesson 10's formula with a_in = 1): leave when a_out > m* = b(1−θ)/(θ(1−b)); a_out(t) = 1 − (1−λ)^t
//   ⇒ marker lasts T = ⌈ln(1 − m*)/ln(1 − λ)⌉ steps; never if b ≥ θ (m* ≥ 1).
function lcg(seed){ var s = seed>>>0; return function(){ s = (1664525*s + 1013904223)>>>0; return s/4294967296; }; }
function run(o, seed, keep){
  var N = 300, nb = Math.round(N*o.b), R = lcg(seed), next = 1, st = [], i, j, s, c, t, cnt, cin;
  for(i = 0; i < N; i++) st.push(0);
  function count(){ cnt = {}; cin = {}; for(var k = 0; k < N; k++){ cnt[st[k]] = (cnt[st[k]] || 0) + 1; if(k < nb) cin[st[k]] = (cin[st[k]] || 0) + 1; } }
  var BURN = 200, T = 400, prevTop = null, prevMark = null, ch = 0, mch = 0, dsum = 0, tr = [];
  count();
  for(t = 0; t < BURN + T; t++){
    var dist = o.dist && t >= BURN, ns = st.slice();
    for(i = 0; i < N; i++){
      if(R() < o.mu){ ns[i] = next++; continue; }
      if(dist){ if(i < nb) continue; j = R() < o.lambda ? Math.floor(R()*nb) : nb + Math.floor(R()*(N - nb)); }
      else j = Math.floor(R()*N);
      ns[i] = st[j];
    }
    st = ns; count();
    if(dist){
      var cand = -1, bc = 0, fresh = -1, moved = false;
      for(s in cin){ c = cin[s]; if(c/cnt[s] >= o.theta && c > bc){ bc = c; cand = +s; } }
      for(i = 0; i < nb; i++) if(cin[st[i]]/cnt[st[i]] < o.theta){ if(cand >= 0) st[i] = cand; else { if(fresh < 0) fresh = next++; st[i] = fresh; } moved = true; }
      if(moved) count();
    }
    if(t >= BURN){
      var top = -1, tc = 0, ms = -1, mc = 0;
      for(s in cnt) if(cnt[s] > tc){ tc = cnt[s]; top = +s; }
      for(s in cin) if(cin[s] > mc){ mc = cin[s]; ms = +s; }
      if(prevTop !== null && top !== prevTop) ch++;
      if(prevMark !== null && ms !== prevMark) mch++;
      prevTop = top; prevMark = ms;
      dsum += mc/cnt[ms];
      if(keep) tr.push({top: tc/N, xo: (cnt[ms] - mc)/(N - nb), chg: ch});
    }
  }
  return {ch: ch, mch: mch, d: dsum/T, tr: tr};
}
function sim(o){ var S = 10, ch = 0, mch = 0, d = 0; for(var s = 1; s <= S; s++){ var r = run(o, s); ch += r.ch; mch += r.mch; d += r.d; }
  var ms = o.b*(1 - o.theta)/(o.theta*(1 - o.b)), Tc = ms >= 1 ? Infinity : Math.ceil(Math.log(1 - ms)/Math.log(1 - o.lambda));
  return {turn: ch ? 4000/ch : Infinity, mlife: mch ? 4000/mch : Infinity, diag: d/S, mstar: ms, Tc: Tc}; }
function show(lab, o){ var r = sim(o); console.log(lab.padEnd(22), '第一名每 ' + r.turn.toFixed(1) + ' 步换一次 | 圈子标志撑 ' + r.mlife.toFixed(1) + ' 步 | 闭式 ' + (o.dist ? r.Tc : '—') + ' 步 (m*=' + r.mstar.toFixed(3) + ') | 平均诊断力 ' + (100*r.diag).toFixed(1) + '%'); }
var B = {dist: false, b: 0.1, theta: 0.2, lambda: 0.05, mu: 0.01};
function P(x){ return Object.assign({}, B, x); }
console.log('--- presets');
show('只有随机模仿', P({}));
show('模仿 + 区隔', P({dist: true}));
show('外人学得更快 λ=.2', P({dist: true, lambda: 0.2}));
show('大圈子 b=.3', P({dist: true, b: 0.3}));
console.log('--- sliders');
show('random μ=.002', P({mu: 0.002})); show('random μ=.05', P({mu: 0.05}));
show('dist λ=.1', P({dist: true, lambda: 0.1})); show('dist λ=.02', P({dist: true, lambda: 0.02}));
show('dist θ=.3', P({dist: true, theta: 0.3})); show('dist θ=.5', P({dist: true, theta: 0.5}));
show('dist b=.2 θ=.2', P({dist: true, b: 0.2}));
console.log('--- lesson 10 formula (P(圈内|有X) = b·a_in/(b·a_in + (1−b)·a_out))');
function diag(b, ai, ao){ return b*ai/(b*ai + (1 - b)*ao); }
console.log('b=.1 a_in=.6 a_out=.02:', (100*diag(0.1, 0.6, 0.02)).toFixed(1) + '%', ' a_out=.1:', (100*diag(0.1, 0.6, 0.1)).toFixed(1) + '%');
console.log('a_in=1, b=.1, a_out=m*=.444:', (100*diag(0.1, 1, 0.1*0.8/(0.2*0.9))).toFixed(1) + '%');
console.log('--- closed form table');
function Tc(b, th, l){ var ms = b*(1 - th)/(th*(1 - b)); return {ms: ms, T: ms >= 1 ? Infinity : Math.ceil(Math.log(1 - ms)/Math.log(1 - l))}; }
[[0.1,0.2,0.05],[0.1,0.2,0.1],[0.1,0.2,0.2],[0.1,0.3,0.05],[0.1,0.5,0.05],[0.2,0.2,0.05],[0.3,0.2,0.05]].forEach(function(a){ var r = Tc(a[0], a[1], a[2]); console.log('b=' + a[0] + ' θ=' + a[1] + ' λ=' + a[2] + ': m*=' + r.ms.toFixed(3) + ' T=' + r.T + ' (raw ' + (Math.log(1 - r.ms)/Math.log(1 - a[2])).toFixed(2) + ')'); });
console.log('--- self-check');
var r1 = Tc(0.05, 0.25, 0.1); console.log('SC1 b=.05 θ=.25 λ=.1: m*=' + r1.ms.toFixed(3) + ' T=' + r1.T + ' raw ' + (Math.log(1 - r1.ms)/Math.log(0.9)).toFixed(2));
var r2 = Tc(0.05, 0.25, 0.05); console.log('SC1b λ=.05: T=' + r2.T + ' raw ' + (Math.log(1 - r2.ms)/Math.log(0.95)).toFixed(2));
console.log('SC2 circle b=.25 θ=.25: m*=' + Tc(0.25, 0.25, 0.1).ms.toFixed(3) + '; b=.2 θ=.25: m*=' + Tc(0.2, 0.25, 0.1).ms.toFixed(3) + ' T=' + Tc(0.2, 0.25, 0.1).T);
console.log('a_out after T steps λ=.05: t=11', (1 - Math.pow(0.95, 11)).toFixed(3), ' t=12', (1 - Math.pow(0.95, 12)).toFixed(3));
// trace sanity (seed 1)
var tr = run(P({dist: true}), 1, true).tr; console.log('trace first 30 xo:', tr.slice(0, 30).map(function(x){ return x.xo.toFixed(2); }).join(' '));
// trace shape for the canvas (seed 1, first 120 measured steps): max xo before each marker switch
(function(){ var tr = run(P({dist: true}), 1, true).tr.slice(0, 120), peaks = [], mx = 0;
  for(var k = 1; k < tr.length; k++){ if(tr[k].xo < tr[k - 1].xo - 0.2){ peaks.push(mx.toFixed(2)); mx = 0; } mx = Math.max(mx, tr[k].xo); }
  console.log('seed 1 dist preset: peaks of outsider share before each drop:', peaks.join(' ')); })();
