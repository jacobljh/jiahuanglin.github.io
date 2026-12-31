// w03 quick change. Steps (s): off 12, strip 15, dress 35, shoes 12, pack 10, back 15.
// Rule: the torso has room for two pairs of hands (front/back): strip & dress x0.8 with 2. Dress waits for strip. Pack waits for dress (goes on the finished back). Shoes = feet, may run beside dress.
// n=1 all serial; n=2 both on torso, then shoes || pack; n=3 third does shoes beside dress; n=4 no room.
function rng(seed){let s=seed>>>0;s=Math.imul(s^(s>>>16),0x45d9f3b)>>>0;s=Math.imul(s^(s>>>16),0x45d9f3b)>>>0;s=(s^(s>>>16))>>>0;const f=()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296};f();return f}
function gs(r){let u=0;while(!u)u=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*r())}
function T(n,c,z){const j=i=>Math.max(.5,1+.15*z[i]);const off=12*j(0),st=15*c*j(1)*(n>1?.8:1),dr=35*c*j(2)*(n>1?.8:1),sh=12*j(3),pk=10*j(4),bk=15*j(5);
 if(n===1)return off+st+dr+sh+pk+bk; if(n===2)return off+st+dr+Math.max(sh,pk)+bk; return off+st+Math.max(dr+pk,sh)+bk}
const R=rng(303),Z=[];for(let i=0;i<4000;i++)Z.push([0,1,2,3,4,5].map(()=>gs(R)));
function run(n,c,L){let m=0,ok=0,late=0;for(const z of Z){const t=T(n,c,z);m+=t;if(t<=L)ok++;else late+=t-L}const p=ok/4000;return {nom:T(n,c,[0,0,0,0,0,0]),mean:+(m/4000).toFixed(1),p:+(100*p).toFixed(1),p6:+(100*p**6).toFixed(1),late:ok<4000?+(late/(4000-ok)).toFixed(1):0}}
module.exports={run};
if(require.main===module){for(const c of [1,.5])for(const n of [1,2,3,4])console.log('c',c,'n',n,JSON.stringify([60,75,77,80,85,90,95,100].map(L=>[L,Object.values(run(n,c,L)).join('/')])))}
