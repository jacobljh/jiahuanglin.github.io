// 01: votes needed = song side (n if 独家/买断, 1 if 普通许可, 第十四条) + performer + recording owner; chance p^votes
const U={play:[1,1,1],cover:[1,0,0],sample:[1,0,1],film:[1,0,1],filmnew:[1,0,0]};
const f=(u,n,all,p)=>{const v=(all?n:1)+U[u][1]+U[u][2];return [v,(100*p**v).toFixed(1)]};
for(const a of [['play',4,0,.9],['cover',4,0,.9],['film',4,1,.9],['film',4,0,.9],['film',10,1,.9],['film',1,1,.9],['filmnew',4,1,.9],['filmnew',1,1,.9],['filmnew',4,0,.9],['sample',4,0,.9],['film',4,1,.8]])console.log(a.join(' '),f(...a));
