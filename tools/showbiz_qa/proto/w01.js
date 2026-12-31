// w01: 邀约随机到来（每年 lam 次，指数间隔），一次只接一部，每部占 L 天；手上的活 d 天内能收尾，就让新剧组等一等，否则推掉。
// d=0 时有准确解：开工份额 = 推掉份额 = a/(1+a)，a = lam*L/365。d>0 用长跑模拟（固定种子）。
function rng(seed){ var h = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; function f(){ h = (h + 0x6d2b79f5) >>> 0; var t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; } f(); return f; }
function longrun(lam, L, d, years){ var r = rng(77), t = 0, free = 0, end = years*365, n = 0, ref = 0, busy = 0; for(;;){ t += -Math.log(1 - r())*365/lam; if(t >= end) break; n++; if(free - t <= d){ free = Math.max(free, t) + L; busy += L; } else ref++; } return {busy: busy/end, ref: ref/n}; }
function year(lam, L, d, seed){ var r = rng(seed*1000 + 5), t = -365, free = -365, jobs = [], refs = [], waits = 0; for(;;){ t += -Math.log(1 - r())*365/lam; if(t >= 365) break; if(free - t <= d){ var s = Math.max(free, t); if(s > t && t >= 0) waits++; free = s + L; jobs.push([s, free]); } else if(t >= 0) refs.push(t); }
  var day = [], i, k; for(i = 0; i < 365; i++){ day[i] = 0; for(k = 0; k < jobs.length; k++) if(i + 0.5 >= jobs[k][0] && i + 0.5 < jobs[k][1]) day[i] = 1; }
  var idle = 0, run = 0, best = 0; for(i = 0; i < 365; i++){ if(!day[i]){ idle++; run++; best = Math.max(best, run); } else run = 0; }
  return {day: day, refs: refs, idle: idle, gap: best, acc: jobs.filter(function(j){ return j[0] >= 0 && j[0] < 365; }).length, waits: waits}; }
if (typeof module !== 'undefined' && require.main === module) {
  for (const [l, L, d] of [[12,20,0],[24,20,0],[12,5,0],[12,60,0],[48,5,0],[12,20,5],[12,20,10],[12,20,15],[12,20,19],[24,20,10]]) { const a = l*L/365, x = longrun(l, L, d, 20000); let g=0; for (let s=1;s<=400;s++) g+=year(l,L,d,s).gap; console.log(l, L, d, 'exact d0', (a/(1+a)*100).toFixed(1), 'sim busy', (x.busy*100).toFixed(1), 'ref', (x.ref*100).toFixed(1), 'days', Math.round(365*x.busy), 'offered', l*L, 'avg longest gap', Math.round(g/400)); }
  for (let s=1;s<=12;s++){ const y=year(12,20,0,s); console.log(s, 'idle', y.idle, 'gap', y.gap, 'acc', y.acc, 'ref', y.refs.length); }
}
