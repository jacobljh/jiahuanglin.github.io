// 课 00：N 个动作，每个出错概率 e，被人接住的比例 c
const P0=(N,e)=>Math.pow(1-e,N), P1=(N,e,c)=>Math.pow(1-e*(1-c),N);
for(const [N,w,c] of [[600,10,0],[600,1,0],[600,10,.9],[600,1,.9],[1000,10,0],[1000,10,.9],[600,10,.5],[300,10,0],[600,100,.9],[600,100,.99],[600,50,.9]]){
 const e=w/1e4;console.log(N,w+'/1e4','c',c,'全对',(100*P0(N,e)).toFixed(2),'看不见',(100*P1(N,e,c)).toFixed(2),'错',(N*e).toFixed(2),'看见',(N*e*(1-c)).toFixed(3));}
console.log('real cues spacing s',7200/3500,'last row delay',80/343,'cm at arm',1.7/80*60);
