// w10: fitness-fatigue (Banister form). 56 training days at 10/day, show on the evening of day 57 (one day after the last session).
// A session k days before the show is worth e^(-k/42) - 2 e^(-k/tg). Last D days are multiplied by m.
function run(m,D,tg){let f=0,g=0;for(let k=1;k<=56;k++){const w=10*(k<=D?m:1);f+=w*Math.exp(-k/42);g+=w*Math.exp(-k/tg)}return{f,g:2*g,r:f-2*g}}
const cross=tg=>Math.log(2)/(1/tg-1/42),peak=tg=>Math.log(2*42/tg)/(1/tg-1/42);
module.exports={run,cross,peak};
if(require.main===module){const s=x=>Object.values(x).map(v=>v.toFixed(0)).join('/');
for(const [m,D] of [[1,7],[1.5,7],[.5,7],[.5,14],[.5,21],[.3,7],[.3,14],[1.5,14]])console.log(m,D,'tau7',s(run(m,D,7)),'tau4',s(run(m,D,4)),'tau12',s(run(m,D,12)));
for(const t of [4,7,10,12])console.log('tau',t,'cross',cross(t).toFixed(1),'peak',peak(t).toFixed(1));
for(const k of [1,3,5,6,7,14,21])console.log(k,(10*Math.exp(-k/42)).toFixed(1),(20*Math.exp(-k/7)).toFixed(1),(10*(Math.exp(-k/42)-2*Math.exp(-k/7))).toFixed(1))}
