// 独立重算第 02 课：咖啡店开到几点（不读课文里的脚本，按规格自己写一遍）
var BASE = {7:130,8:160,9:150,10:120,11:120,12:160,13:160,14:90,15:90,16:90,17:110,18:110,19:110,20:70,21:55,22:35,23:25};
function run(eve, wage, R){
  var cum=[0], mg={}, mb={}, mc={};
  for(var h=7;h<=23;h++){
    mb[h]=BASE[h]*(h>=17?eve:1); mc[h]=40*(h>=20?wage:1)+10; mg[h]=mb[h]-mc[h];
    cum[h-6]=cum[h-7]+mg[h];
  }
  var pi={}, av={}, tS=9, tA=9;
  for(var T=9;T<=24;T++){ pi[T]=cum[T-7]-R; av[T]=pi[T]/(T-7); }
  for(T=10;T<=24;T++){ if(pi[T]>pi[tS]+1e-9) tS=T; if(av[T]>av[tA]+1e-9) tA=T; }
  // 并列检查
  var ties=[], tiesA=[];
  for(T=9;T<=24;T++){ if(Math.abs(pi[T]-pi[tS])<1e-9) ties.push(T); if(Math.abs(av[T]-av[tA])<1e-9) tiesA.push(T); }
  // 暴力：所有子集里最优？(只允许从7点连续营业到T-1)——再确认 argmax 与逐小时 MB>MC 规则一致
  return {mg:mg, pi:pi, av:av, tS:tS, tA:tA, ties:ties, tiesA:tiesA, best:pi[tS], atA:pi[tA]};
}
function show(name, e,w,R){ var r=run(e,w,R); console.log(name, 'eve',e,'wage',w,'R',R,'| tS',r.tS,'pi*',r.best,'| tA',r.tA,'pi(tA)',r.atA,'gap',r.best-r.atA,'| avgmax',r.av[r.tA].toFixed(2),'| ties',r.ties.join(','),'/',r.tiesA.join(',')); return r; }
var b=show('基准',1,1,200);
console.log('基准 T=24 利润', b.pi[24], '最后一小时边际', b.mg[23]);
console.log('基准 mg', JSON.stringify(b.mg));
show('夜班加倍',1,2,200); show('房租翻倍',1,1,400); show('晚间旺',1.5,1,200); show('房租0',1,1,0);
// 表格(第二节)
var r0=run(1,1,0), s=0; for(var h=7;h<=13;h++){ s+=r0.mg[h]; console.log(h,'边际',r0.mg[h],'累计',s,'平均',(s/(h-6)).toFixed(2)); }
// 全网格：R 不改变 tS；总利润最优>0；并列情况
var bad=0, ties=0, neg=0, n=0, singleCross=true;
for(var e=0.5;e<=1.5001;e+=0.1) for(var w=1;w<=2.5001;w+=0.1) for(var R=0;R<=400;R+=20){
  n++; var r=run(+e.toFixed(1),+w.toFixed(1),R), r0_=run(+e.toFixed(1),+w.toFixed(1),0);
  if(r.tS!==r0_.tS) bad++;
  if(r.ties.length>1) ties++;
  if(r.best<=0) neg++;
  // 逐小时规则: 最早的使 mg<=0 的小时 => 打烊时间；检查与 argmax 一致
  var first=24; for(var h=7;h<=23;h++){ if(r.mg[h]<=1e-9){first=h;break;} }
  // 之后是否还有正的?
  for(h=first+1;h<=23;h++) if(r.mg[h]>1e-9) singleCross=false;
}
console.log('grid n',n,'tS 随房租变化的格数',bad,'并列最优格数',ties,'最优利润<=0 的格数',neg,'单交叉',singleCross);
// 房租对 tA 的影响
[0,100,200,300,400].forEach(function(R){ var r=run(1,1,R); console.log('R',R,'tA',r.tA,'tS',r.tS); });
