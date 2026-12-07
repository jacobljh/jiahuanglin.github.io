// E2: swap test.  node exp_swap.js <fix|break> <stage>   (stage in scene,look,sensor,label, or none/all)
const SV = require('../../../../all_lessons/synthetic_vision_new/street.js');
const [,, mode, stage, Nstr] = process.argv; const N=+Nstr||800;
const stages=['scene','look','sensor','label'];
const CUM={cum1:['scene'],cum2:['scene','look'],cum3:['scene','look','sensor']};
let pick={}; stages.forEach(k=>pick[k]='a');           // a = SIM0, b = REAL
if (mode==='cum') { (CUM[stage]||[]).forEach(k=>pick[k]='b'); }
if (mode==='fix') { if (stage!=='none') pick[stage]='b'; if (stage==='all') stages.forEach(k=>pick[k]='b'); }
if (mode==='break') { stages.forEach(k=>pick[k]='b'); if (stage!=='none') pick[stage]='a'; if (stage==='all') stages.forEach(k=>pick[k]='a'); }
const train=SV.hybrid(SV.SIM0,SV.REAL,pick);
const realTest=SV.makeSet(SV.REAL,1000,800000), realVal=SV.makeSet(SV.REAL,600,600000);
const m=SV.train(SV.makeSet(train,N,1)); const trainVal=SV.makeSet(train,500,700000);
const sc=SV.scoreSet(m,realTest), sv=SV.scoreSet(m,realVal);
const neg=sv.filter((_,i)=>!realVal[i].y), thr=SV.thrAtFPR(neg,0.05);
const r=(lo,hi)=>{ let k=0,n=0; realTest.forEach((s,i)=>{ if(s.y&&s.area>=lo&&s.area<hi){n++; if(sc[i]>thr)k++;} }); return +(k/n).toFixed(3); };
const svt=SV.scoreSet(m,trainVal); const thrT=SV.thrAtFPR(svt.filter((_,i)=>!trainVal[i].y),0.05); const faT=(()=>{let k=0,n=0; realTest.forEach((s,i)=>{ if(!s.y){n++; if(sc[i]>thrT)k++;} }); return +(k/n).toFixed(3);})();
const faSliverNeg=(()=>{let k=0,n=0; realTest.forEach((s,i)=>{ if(!s.y && s.area>=1){n++; if(sc[i]>thr)k++;} }); return n?+(k/n).toFixed(3):null;})();
console.log(JSON.stringify({mode,stage,N,faAtTrainThr:faT, faOnSliverNeg:faSliverNeg,auc:+SV.auc(sc.filter((_,i)=>realTest[i].y),sc.filter((_,i)=>!realTest[i].y)).toFixed(3), r6:r(6,1e9), full:r(15,1e9), partial:r(6,15), sliver:r(1,6)}));
