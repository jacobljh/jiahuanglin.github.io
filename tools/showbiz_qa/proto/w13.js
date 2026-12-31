// w13: 一条视频的「真本事」p = 给所有人看，每一百人里几个点赞。第一批 n 人，满一成点赞就进下一批，人数乘十；一共三关（n, 10n, 100n），全过到 1000n 人。
// 每一关点赞数是二项分布；第一关用反函数抽出真实个数，后两关按过关机会抽。
function lgam(n){ var s = 0, i; for(i = 2; i <= n; i++) s += Math.log(i); return s; }
function pass(n, p){ // P(X >= n/10)
  var k0 = Math.ceil(n*0.1 - 1e-9), lp = Math.log(p), lq = Math.log(1 - p), l = n*lq, s = 0, k;
  for(k = 0; k < k0; k++){ s += Math.exp(l); l += Math.log((n - k)/(k + 1)) + lp - lq; } return Math.max(0, 1 - s); }
function rng(seed){ var a = (Math.imul(seed ^ 0x9e3779b9, 2654435761) ^ (seed >>> 7)) >>> 0; function r(){ a = (a + 0x6D2B79F5) >>> 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0)/4294967296; } r(); return r; }
function draw(n, p, u){ var lp = Math.log(p), lq = Math.log(1 - p), l = n*lq, s = 0, k = 0; for(;;){ s += Math.exp(l); if(s >= u || k >= n) return k; l += Math.log((n - k)/(k + 1)) + lp - lq; k++; } }
function runs(n, p, N, seed){ var r = rng(seed), out = [], P2 = pass(10*n, p), P3 = pass(100*n, p), i; for(i = 0; i < N; i++){ var u = r(), v = r(), w = r(), x = draw(n, p, u), f = x*10 < n ? 0 : v >= P2 ? 1 : w >= P3 ? 2 : 3; out.push({x: x, f: f}); } return out; }
if (typeof module !== 'undefined' && require.main === module) {
  for (const n of [100,300,1000,3000]) for (const p of [.05,.08,.09,.10,.11,.12,.15]) { const a=pass(n,p),b=pass(10*n,p),c=pass(100*n,p); const o=runs(n,p,200,13); const f=[0,0,0,0]; o.forEach(q=>f[q.f]++);
    console.log(n,p,'pass',(a*100).toFixed(1),(b*100).toFixed(1),(c*100).toFixed(1),'all3',(a*b*c*100).toFixed(1),'fates',f.join('/'),'first ten',o.slice(0,10).map(q=>q.x).join(','),'min/max',Math.min(...o.map(q=>q.x)),Math.max(...o.map(q=>q.x)),'week5',(100*(1-Math.pow(1-a,5))).toFixed(1)); }
  for (let s=1;s<=30;s++){ const f=p=>{const q=[0,0,0,0];runs(300,p,200,s).forEach(z=>q[z.f]++);return q.join('/')}; console.log('seed',s,f(.09),f(.10),f(.11)); }
}
if (typeof module !== 'undefined' && require.main === module) {
  console.log('--- seed 11'); for (const [n,p] of [[300,.09],[300,.1],[300,.11],[3000,.09],[3000,.1],[3000,.11],[100,.1]]) { const o=runs(n,p,200,11), f=[0,0,0,0]; o.forEach(q=>f[q.f]++); console.log(n,p,f.join('/'),'min/max',Math.min(...o.map(q=>q.x)),Math.max(...o.map(q=>q.x)),o.slice(0,12).map(q=>q.x+':'+q.f).join(' ')); }
  const a=pass(300,.09), b=pass(300,.11); console.log('9 beats 11', a*(1-b), '11 beats 9', b*(1-a), 'week5 9%', 1-Math.pow(1-a,5), 'years', 1e8*15/86400/365);
}
