// w11: walk to a mark in a counted number of bars (4/4). Singing caps the pace at 1.0 m/s (model value). Night-to-night pace +-10%.
function run(d,v,bpm,bars,sing){const ve=sing?Math.min(v,1):v,bar=240/bpm,t=d/ve,music=bars*bar;
 const at=u=>Math.min(d,ve*u*music);
 return{ve,t,music,short:Math.max(0,t-music),extra:Math.max(0,Math.ceil((t-music)/bar-1e-9)),gap:d-at(1),gapSlow:d-at(.9),need:Math.ceil(t/bar-1e-9),needSlow:Math.ceil(t/.9/bar-1e-9),blank:sing?0:t}}
module.exports={run};
if(require.main===module)for(const a of [[30,1.2,120,8,0],[30,2,120,8,0],[30,1.2,120,14,0],[30,1.2,120,17,1],[30,1.2,120,8,1],[30,1.2,100,8,0],[30,1.2,80,8,0],[12.2,1.2,120,8,0],[60,1.2,120,8,0]])console.log(a.join(','),JSON.stringify(run(...a),(k,v)=>typeof v==='number'?+v.toFixed(2):v));
