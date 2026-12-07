const SV = require('../../../../all_lessons/synthetic_vision_new/street.js');
const auc=(set,sc)=>SV.auc(sc.filter((_,i)=>set[i].y), sc.filter((_,i)=>!set[i].y));
const realTest = SV.makeSet(SV.REAL, 2500, 800000);
const N = 3000;
const tr = SV.makeSet(SV.REAL, N, 1);
function run(label, bank, o){
  const t0=Date.now(); const m = SV.train(tr, Object.assign({bank}, o||{})); const sc = SV.scoreSet(m, realTest);
  // by visible width bin
  const bins=[[1,2],[2,3],[3,5],[5,8],[8,20]];
  const neg = sc.filter((_,i)=>!realTest[i].y); const thr = SV.thrAtFPR(neg, 0.05);
  const rec = bins.map(([a,b])=>{ let k=0,n=0; realTest.forEach((s,i)=>{ if(s.y && s.wvis>=a && s.wvis<b){n++; if(sc[i]>thr)k++;} }); return (k/Math.max(1,n)).toFixed(2)+'('+n+')'; });
  console.log(label.padEnd(28),'AUC',auc(realTest,sc).toFixed(3),'rec@5%fpr by wvis',rec.join(' '), (Date.now()-t0)+'ms');
}
run('bank 4x12 (dim 96)', SV.BANK);
run('bank 4x32 (dim 256)', SV.bank(11,[3,5,9,15],32));
run('bank 6x24 widths 3..31', SV.bank(11,[3,5,7,11,17,31],24));
run('bank 4x12 lam 0.1', SV.BANK, {lam:0.1});
run('bank 4x12 nneg 30', SV.BANK, {nneg:30});
