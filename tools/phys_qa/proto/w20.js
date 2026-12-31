// w20.js — 课 20 原型与算术。Run: node tools/phys_qa/proto/w20.js
// 一 因为桶把方向混在一起，所以问：最简单的分方向办法是什么？→ 小孔：方向→位置，可是孔小则暗、孔大则糊
// 二 因为小孔不能又亮又清楚，所以问：一大片光怎样落到同一点？→ 第 15 课：很多条路都是「最快」，就只能一样快；同时到
// 三 因为条件是「同时」，所以问：什么形状满足它？→ z = r²/4f，只有抛物面；球面在 D200 f1000 边上只差 1.6 µm
// 四 因为一个方向归一个点了，所以问：别的方向落在哪里、像有多大？→ f·θ；像太小 → 目镜 f/fe，出瞳 D/M
// 五 动手：差 1.6 µm 要不要紧？遮掉一半会怎样？→ 每一小块镜子都画出整幅像
// 六 因为玻璃透镜也能让光同时到齐，所以问：为什么大望远镜都用镜子？→ n 随颜色变，焦点差 1.6%；托得住背面
// 七 因为镜子胜出，所以问：要磨多准？→ 波前 λ/14；哈勃差 2.2 µm；拼接镜面 → 完美镜子 + 高倍目镜 = 无限细节？→ 21
'use strict';
const P=(...a)=>console.log(...a);const LAM=.55e-3; // mm
function samples(){const o=[];for(let i=0;i<20;i++)for(let j=0;j<40;j++){const r=Math.sqrt((i+.5)/20),a=(j+.5)/40*2*Math.PI;o.push([r*Math.cos(a),r*Math.sin(a)]);}return o;}
const PUP=samples();
// 单条光线：镜面 z = c r²/(1+√(1−(1+K)c²r²))，c = 1/(2f)，用反射定律 d' = d − 2(d·n)n（不假设焦点）
function ray(r,f,K){const c=1/(2*f),q=Math.sqrt(1-(1+K)*c*c*r*r),z=c*r*r/(1+q),s=c*r/q,nn=1+s*s;const or=-2*s/nn,oz=1-2*s*s/nn-0; // 入射 (0,−1)；n=(−s,1)/√nn
  const dr=0-2*(-1)*(1/nn)*(-s),dz=-1-2*(-1)*(1/nn);return{z,dr,dz};}
function edgeOf(b){ // 一侧遮掉面积比 b：保留 x < x0
  if(b<=0)return 1;let lo=-1,hi=1;for(let i=0;i<60;i++){const m=(lo+hi)/2,seg=(Math.acos(m)-m*Math.sqrt(1-m*m))/Math.PI;seg>b?lo=m:hi=m;}return lo;}
function calc(D,f,K,b,mode){const x0=mode===0?edgeOf(b):1,rmax=mode===1?Math.sqrt(1-b):1,pts=[];let rm=0,kept=0;
  for(const [u,v] of PUP){const rr=Math.hypot(u,v);if(mode===0&&u>x0)continue;if(mode===1&&rr>rmax)continue;kept++;const r=rr*D/2,q=ray(r,f,K);
    const s=q.dr/q.dz, y0=r+s*(f-q.z); pts.push([y0*u/rr,y0*v/rr,s*u/rr,s*v/rr]);}
  const n=pts.length,m=[0,0,0,0];pts.forEach(p=>p.forEach((x,i)=>m[i]+=x/n));let cv=0,vr=0;pts.forEach(p=>{cv+=(p[0]-m[0])*(p[2]-m[2])+(p[1]-m[1])*(p[3]-m[3]);vr+=(p[2]-m[2])**2+(p[3]-m[3])**2;});
  const dz=vr>0?-cv/vr:0;let ss=0;const spot=pts.map(p=>[p[0]+p[2]*dz-m[0]-m[2]*dz,p[1]+p[3]*dz-m[1]-m[3]*dz]);spot.forEach(p=>ss+=p[0]**2+p[1]**2);
  // 光程差：对着镜心焦点 z=f，边缘（保留部分的最外圈）与中心之差
  const re=rmax*D/2,qe=ray(re,f,K),opd=(f-qe.z)+Math.hypot(re,f-qe.z)-2*f;
  return{rms:Math.sqrt(ss/n)*1e3,dz,opd:opd*1e3,waves:Math.abs(opd)/LAM,bright:kept/PUP.length,exact:1-b,airy:1.22*LAM*f/(D*rmax)*1e3};}
module.exports={calc,ray};
if(require.main===module){
for(const a of [[200,1000,0,0,0],[200,1000,-1,0,0],[200,1000,-1,.5,0],[200,2000,0,0,0],[114,900,0,0,0],[200,1000,-.5,0,0],[200,1000,0,.5,1],[200,1000,0,.75,1],[200,1000,0,.5,0],[300,400,0,0,0]]){const r=calc(...a);P(a.join(','),'rms',r.rms.toFixed(2),'dz mm',r.dz.toFixed(3),'opd um',r.opd.toFixed(3),'waves',r.waves.toFixed(2),'bright',r.bright.toFixed(3),'airy',r.airy.toFixed(2));}
const sag=(r,f,K)=>ray(r,f,K).z;P('sag par',sag(100,1000,-1).toFixed(5),'sph',sag(100,1000,0).toFixed(5),'diff um',((sag(100,1000,0)-sag(100,1000,-1))*1e3).toFixed(3),'waves',((sag(100,1000,0)-sag(100,1000,-1))/LAM).toFixed(2));
P('equal path check',[0,30,60,100].map(r=>{const z=r*r/4000;return((1000-z)+Math.hypot(r,1000-z)).toFixed(6);}).join(' '));
const rad=31/60*Math.PI/180;P('moon f1000',(1000*rad).toFixed(2),'f5030',(5030*rad).toFixed(1),'sun f3000 at 31.9? 28mm->deg',(28/3000*180/Math.PI).toFixed(3));
P('pinhole: 1 mm vs 200 mm',(200)**2,' pinhole blur moon 9.0/1');
P('mag 1000/10',100,'exit 200/100 = 2; 1000/25 = 40, exit 5; 800/10 = 80, exit',100/80);
P('BK7: blue f',(1000*.5168/.5224).toFixed(1),'red f',(1000*.5168/.5143).toFixed(1),'diff',(1000*.5168/.5143-1000*.5168/.5224).toFixed(1),'; blur dia D100 f1000 at mid focus mm',(16/2*.1).toFixed(2), ' angular "',(0.8/1000*206265).toFixed(0));
P('550/14',(550/14).toFixed(0),'hubble 2.2/.55',2.2/.55,'path waves',4.4/.55,' .9^2',.81, 'zeiss ratio',5030/300);
P('dust 1mm on 200mm area frac',(1/200)**2);
}
// 自测与正文：min 倍数使出瞳 ≤ 7 mm：100/7 = 14.3；200/2000 边高 100²/8000 = 1.25 mm；球面 R=2000 边高 2.50156 mm
