// w19: per-viewer share = (F+M)/N ; copy cost c per viewer (assumption: 2000 元 per DCP / 2 万人 = 0.1 元)
'use strict';
const c=2000/20000;
for(const [nm,F,M] of [['小',0.1,0.05],['雾港',1.5,0.5],['大',10,5]]){
  console.log(nm,'total',F+M,'亿; people for 42元 (万):',((F+M)*1e4/42).toFixed(1));
  for(const N of [10,100,1000,3000]) console.log('  N',N,'万 share',((F+M)*1e4/N).toFixed(2),'copies total 万元',(N*c).toFixed(1),'as % of all',(100*N*c/((F+M)*1e4+N*c)).toFixed(3));
}
console.log('budget shares',[3500,7200,2500,1800].map(x=>(x/150).toFixed(1)+'%').join(' '),'sum',3500+7200+2500+1800);
console.log('day 30 spent (主创已付清):',3500+30*120,'left',15000-3500-3600);
console.log('film copies 3000x2000=',3000*2000,' dcp ',3000*100,' HP',(29.2/315.9*100).toFixed(1)+'%');
console.log('ratio Odyssey/Ama at 7:',2.5e8*7/1.4e7);
