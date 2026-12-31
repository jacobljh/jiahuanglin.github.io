// w02: 两个角色，各有 k 个候选。单人分 A_i、B_j ~ N(0,1)，合拍 C_ij ~ N(0,1)；一对的分 z = sqrt(1-w)*(A_i+B_j)/sqrt2 + sqrt(w)*C_ij，显示分 60+10z。
// 单人分看得准（假设），合拍只有对着试才知道。留各自前 m 名，试 m*m 对，每对 20 分钟。
function rng(seed){ var h = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; function f(){ h = (h + 0x6d2b79f5) >>> 0; var t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; } f(); return f; }
function gauss(r){ return Math.sqrt(-2*Math.log(1 - r()))*Math.cos(6.283185307*r()); }
function grid(r, k, w){ var A = [], B = [], i, j, g = [], s1 = Math.sqrt((1 - w)/2), s2 = Math.sqrt(w); for(i = 0; i < k; i++){ A.push(gauss(r)); B.push(gauss(r)); } A.sort(function(x, y){ return y - x; }); B.sort(function(x, y){ return y - x; }); for(i = 0; i < k; i++){ g.push([]); for(j = 0; j < k; j++) g[i].push(60 + 10*(s1*(A[i] + B[j]) + s2*gauss(r))); } return g; }
function best(g, m){ var bi = 0, bj = 0, i, j; for(i = 0; i < m; i++) for(j = 0; j < m; j++) if(g[i][j] > g[bi][bj]){ bi = i; bj = j; } return [bi, bj]; }
function stats(k, w, m, T){ var r = rng(4242), t, first = 0, full = 0, gain = 0, all = 0, out = 0, drop = 0; for(t = 0; t < T; t++){ var g = grid(r, k, w), b = best(g, k), c = best(g, m); if(b[0] === 0 && b[1] === 0) first++; if(b[0] === c[0] && b[1] === c[1]) full++; gain += g[c[0]][c[1]] - g[0][0]; all += g[b[0]][b[1]] - g[0][0]; if(c[0] !== 0) drop++; } return {first: first/T, full: full/T, gain: gain/T, all: all/T, drop: drop/T}; }
if (typeof module !== 'undefined' && require.main === module) {
  const p = x => (x*100).toFixed(1);
  for (const [k,w,m] of [[8,.5,1],[8,.5,2],[8,.5,3],[8,.5,4],[8,.5,5],[8,.5,8],[8,0,3],[8,.2,3],[8,.2,8],[8,.3,3],[8,.3,8],[8,.8,3],[5,.5,3],[5,.3,5]]) { const s = stats(k,w,m,20000), q=stats(k,w,m,3000); console.log(k,w,m,'first=best',p(s.first),p(q.first),'sieve finds best',p(s.full),p(q.full),'gain',s.gain.toFixed(1),q.gain.toFixed(1),'of',s.all.toFixed(1),'top甲 dropped',p(s.drop),p(q.drop),'tests',m*m,'h',(m*m/3).toFixed(1)); }
}
