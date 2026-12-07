var nodes=['杉木','石墨','黏土','铜','锌','菜籽油','锯木厂','铅芯厂','黄铜厂','橡皮厂','铅笔厂','文具店'];
var idx={}; nodes.forEach(function(n,i){idx[n]=i});
var edges={ '锯木厂':{'杉木':0.55}, '铅芯厂':{'石墨':0.30,'黏土':0.15}, '黄铜厂':{'铜':0.45,'锌':0.15}, '橡皮厂':{'菜籽油':0.5},
 '铅笔厂':{'锯木厂':0.28,'铅芯厂':0.12,'黄铜厂':0.07,'橡皮厂':0.05}, '文具店':{'铅笔厂':0.5} };
var order=['杉木','石墨','黏土','铜','锌','菜籽油','锯木厂','铅芯厂','黄铜厂','橡皮厂','铅笔厂','文具店'];
function prop(shockNode,x,s){ var p={}; order.forEach(function(n){ if(!edges[n]){p[n]=1; return;} var sum=0, sh=0; for(var u in edges[n]){ sh+=edges[n][u]; var pu=1+(1-s)*(p[u]-1); sum+=edges[n][u]*pu;} p[n]=sum+(1-sh); if(n===shockNode)p[n]*=1; }); return p;}
function run(shock,x,s){ var p={}; order.forEach(function(n){ if(n===shock){p[n]=1+x; return;} if(!edges[n]){p[n]=1;return;} var sum=0,sh=0; for(var u in edges[n]){ sh+=edges[n][u]; var pu=1+(1-s)*(p[u]-1); sum+=edges[n][u]*pu;} p[n]=sum+(1-sh);}); return p;}
['杉木','石墨','铜','菜籽油'].forEach(function(n){ var p=run(n,0.5,0); var q=run(n,0.5,0.5); console.log(n,'+50% -> final', ((p['文具店']-1)*100).toFixed(2)+'%', 'with subst 0.5:', ((q['文具店']-1)*100).toFixed(2)+'%');});
