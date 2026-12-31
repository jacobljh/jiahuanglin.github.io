// w23.js — waterfall: fee 10% → P&A 0.5 → loan + 10% → equity → 20% premium → rest 50/50. 亿元
function wf(R,loan){const eq=1.5-loan,o={};let x=R;o.fee=.1*R;x-=o.fee;const t=(k,a)=>{o[k]=Math.min(Math.max(x,0),a);x-=o[k];};t('pa',.5);t('loan',loan*1.1);t('eq',eq);t('prem',eq*.2);o.rest=Math.max(x,0);o.inv=o.eq+o.prem+o.rest/2;o.mult=eq?o.inv/eq:NaN;return o;}
for(const l of [0,.5,1])for(const R of [.5,1,1.5,2,2.2,2.28,2.5,3,4,5]){const o=wf(R,l);console.log(l,R,Object.entries(o).map(([k,v])=>k+'='+v.toFixed(3)).join(' '));}
for(const l of [0,.5,1])console.log('loan',l,'equity whole at R=',((.5+1.1*l+1.5-l)/.9).toFixed(3));
