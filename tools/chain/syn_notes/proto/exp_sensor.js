const SV = require('../../../../all_lessons/synthetic_vision_new/street.js');
const [,, evS, readS, aeS] = process.argv; const ev=+evS, read=+readS, ae=aeS==='ae';
function pipes(){ const R=SV.clone(SV.REAL); R.sensor.ev=ev; R.sensor.read=read; if(ae) R.sensor.ae={target:0.12,maxGain:8}; return R; }
const R=pipes();
const realTest=SV.makeSet(R,800,800000), realVal=SV.makeSet(R,500,600000);
function run(trainPipe){ const m=SV.train(SV.makeSet(trainPipe,600,1)); const sc=SV.scoreSet(m,realTest), sv=SV.scoreSet(m,realVal); const thr=SV.thrAtFPR(sv.filter((_,i)=>!realVal[i].y),0.05);
  let k=0,n=0; realTest.forEach((s,i)=>{ if(s.y&&s.area>=15){n++; if(sc[i]>thr)k++;} }); let k2=0,n2=0; realTest.forEach((s,i)=>{ if(s.y&&s.area>=6&&s.area<15){n2++; if(sc[i]>thr)k2++;} });
  return {auc:+SV.auc(sc.filter((_,i)=>realTest[i].y),sc.filter((_,i)=>!realTest[i].y)).toFixed(3), full:+(k/n).toFixed(2), partial:+(k2/n2).toFixed(2)}; }
const allReal=R, noNoise=SV.clone(R); noNoise.sensor=SV.clone(SV.SIM0.sensor);
console.log(JSON.stringify({ev,read,ae,allReal:run(allReal), sensorFromSim0:run(noNoise)}));
