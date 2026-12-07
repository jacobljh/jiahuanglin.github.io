// 独立重算第 00 课：12 节点铅笔供应网（p_v = Σ a_uv p_u + (1 − Σ a_uv)，冲击源价格 = 1 + x(1−替代)）
var names=['杉木','石墨','黏土','铜','锌','菜籽油','锯木厂','铅芯厂','黄铜厂','橡皮厂','铅笔厂','文具店'];
var IN={6:[[0,.55]],7:[[1,.30],[2,.15]],8:[[3,.45],[4,.15]],9:[[5,.50]],10:[[6,.28],[7,.12],[8,.07],[9,.05]],11:[[10,.50]]};
function solve(s,xe){ var p=[]; for(var i=0;i<12;i++){ if(i===s){p[i]=1+xe;continue;} if(!IN[i]){p[i]=1;continue;} var sum=0,sh=0; IN[i].forEach(function(e){sum+=e[1]*p[e[0]];sh+=e[1];}); p[i]=sum+(1-sh);} return p; }
for(var s=0;s<6;s++){ var p=solve(s,1), moved=0; for(var i=0;i<12;i++) if(i!==s && Math.abs(p[i]-1)>1e-4) moved++;
  console.log(names[s],'x=100%: 文具店 +'+((p[11]-1)*100).toFixed(2)+'%','稀释比',((p[11]-1)*100).toFixed(2)+'%','moved',moved,'路径', p.map(function(v){return ((v-1)*100).toFixed(1);}).join(' ')); }
// 替代 50%
var p=solve(0,0.5); console.log('杉木 100% 替代50% -> 文具店', ((p[11]-1)*100).toFixed(2));
// 线性：价格变化 = 沿所有路径 占比乘积和
function pathProd(s){ var tot=0; (function rec(n,acc){ if(n===11){tot+=acc;return;} for(var d in IN){ IN[d].forEach(function(e){ if(e[0]===n) rec(+d,acc*e[1]); }); } })(s,1); return tot; }
for(s=0;s<6;s++) console.log(names[s],'路径乘积和',pathProd(s).toFixed(4));
// 每个节点的成本占比之和 <1 ?
for(var d in IN){ var sh=0; IN[d].forEach(function(e){sh+=e[1];}); console.log(names[d],'上游占比和',sh.toFixed(2)); }
