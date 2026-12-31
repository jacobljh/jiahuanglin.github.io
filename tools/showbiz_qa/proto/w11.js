// w11 合同多狠（示意）。一个满分的好苗子，名气一共值 V=1000 万元，第 t 年值前一年的 d 倍；合同签 y 年、抽 s：节目拿走 r = s*(1-d^y)。
// 被绑住本身每年再算 4% 的代价（换不了东家、接不了别的机会），节目拿不到。苗子 z 分（0..1）：上节目自己留下 z*(1-r-0.04y)，不上节目的别的路值 k*z^2。
// 肯来的最好的苗子 z* = min(1,(1-r-0.04y)/k)；节目分到 = r*z**V。
const V=1000,TIE=0.04;
function model(s,y,d,k){const g=1-Math.pow(d,y),r=s*g,keep=1-r-TIE*y,z=Math.max(0,Math.min(1,keep/k));return{g,r,keep,z,show:r*z*V,person:Math.max(0,(1-r))*z*V};}
function best(y,d,k){let b=[0,-1];for(let i=10;i<=80;i++){const v=model(i/100,y,d,k).show;if(v>b[1]+1e-9)b=[i,v];}return b;}
module.exports={model,best};
if(require.main===module){for(const a of [[.5,9,.6,.8],[.7,9,.6,.8],[.3,9,.6,.8],[.2,9,.6,.8],[.3,3,.6,.8],[.5,3,.6,.8],[.7,3,.6,.8],[.2,3,.6,.8],[.5,3,.6,1.1],[.5,9,.6,1.1],[.5,3,.6,.5],[.5,9,.6,.5],[.5,9,.85,.8],[.5,3,.85,.8]]){const r=model(...a);console.log(a.join(),Object.entries(r).map(([k,v])=>k+' '+v.toFixed(3)).join(' | '),'best',best(a[1],a[2],a[3]).join());}}
