// 课 02：余量 r ← clamp(r − 花费 + 恢复, 0, 100)；大歌 21，中歌 12，慢歌 4；恢复 = 7 + 停顿秒/10；降 s 个半音，大歌花费 ×2^(−s/12)
const C={H:21,M:12,L:4};
const O={front:'HHHHHHHHMMMMMMMMLLLLLLLL',last:'LLLLLLLLMMMMMMMMHHHHHHHH',alt:'HLMHLMHLMHLMHLMHLMHLMHLM',mix:'MHLMHLMHLMHLMLMLHLMLMHHH'};
function run(o,t,s){let r=100,min=100,at=0,low=0,dead=0,tr=[];[...O[o]].forEach((x,i)=>{r=r-C[x]*(x==='H'?2**(-s/12):1)+7+t/10;r=Math.min(100,Math.max(0,r));if(r<min-1e-9){min=r;at=i+1}if(r<30)low++;if(r<=0&&!dead)dead=i+1;tr.push(r)});return{min,at,low,dead,end:r,tr}}
for(const o in O){const c={};[...O[o]].forEach(x=>c[x]=(c[x]||0)+1);console.log(o,O[o].length,JSON.stringify(c));
 for(const [t,s] of [[30,0],[30,2],[60,0],[0,0],[40,0],[20,0],[50,0],[30,1],[60,2]]){const q=run(o,t,s);console.log(' 停',t,'降',s,'最低',q.min.toFixed(1),'@',q.at,'低于30:',q.low,'见底',q.dead,'终',q.end.toFixed(1),'停顿分',(23*t/60).toFixed(1))}
 console.log('  ',run(o,30,0).tr.map(x=>Math.round(x)).join(' '))}
console.log('半音',2**(-1/12),2**(-2/12));
