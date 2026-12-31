// w03: 一个角色，中间人一次报 k 个名字。第 i 个名字合适的机会 p_i = p0*0.8^i（先报最合适的）。
// 剧组听不听：open = (1-g)*0.5 + g*h，h = 过去报的名字里合适的比例（长期等于 p_i 的平均）；g = 剧组有多看重过去准不准。
// 听了以后，只要有一个合适就用上一个（角色只有一个）。
function model(k, p0, g){ var s = 0, none = 1, i, p; for(i = 0; i < k; i++){ p = p0*Math.pow(0.8, i); s += p; none *= 1 - p; } var h = s/k, open = (1 - g)*0.5 + g*h; return {hit: h, open: open, any: 1 - none, used: open*(1 - none), look: k/(1 - none)}; }
function peak(p0, g){ var b = 1, k; for(k = 2; k <= 12; k++) if(model(k, p0, g).used > model(b, p0, g).used + 1e-9) b = k; return b; }
if (typeof module !== 'undefined' && require.main === module) {
  for (const [p0,g] of [[.6,1],[.6,.8],[.6,.5],[.6,0],[.3,1],[.9,1]]) { console.log('p0',p0,'g',g,'peak',peak(p0,g)); for (let k=1;k<=12;k++){const m=model(k,p0,g); console.log('  ',k,'hit',(m.hit*100).toFixed(1),'open',(m.open*100).toFixed(1),'any',(m.any*100).toFixed(1),'used/100',(m.used*100).toFixed(1),'look',m.look.toFixed(1));} }
}
