// 09 exclusives: 100 listeners, fee 10, 70% to rights, platform keeps 3 per listener. Two platforms.
// one grabs: s listeners move; both grab: paying listeners change by d; each grabber pays guarantee F on top.
const FEE=10,KEEP=3,N=100;
function game(s,F,d){const c={
 '共享/共享':[N/2*KEEP,N/2*KEEP,N],'独家/共享':[(N/2+s)*KEEP-F,(N/2-s)*KEEP,N],
 '共享/独家':[(N/2-s)*KEEP,(N/2+s)*KEEP-F,N],'独家/独家':[(N+d)/2*KEEP-F,(N+d)/2*KEEP-F,N+d]};
 const alone=s*KEEP, vs=(s+d/2)*KEEP; // gain from grabbing if other shares / grabs
 const ne=[];if(F>=alone)ne.push('都不抢');if(F<alone&&F>=vs)ne.push('一家抢');if(F<vs)ne.push('都抢');
 return {c,alone,vs,ne};}
function rights(k,x,F,d){return (k==='独家/独家'?(N+d):N)*(FEE-KEEP)+F*k.split('独家').length-F}
for(const [t,s,F,d] of [['都抢',20,30,-10],['抬价',20,50,-10],['更贵',20,70,-10],['借歌',8,30,-4],['买两份',20,20,20],['s=30',30,30,-10]]){
 const g=game(s,F,d);console.log(t,JSON.stringify(g.c),'门槛',g.alone,g.vs,g.ne.join('+'));
 for(const k in g.c){const tot=g.c[k][0]+g.c[k][1]+rights(k,0,F,d);if(Math.abs(tot-g.c[k][2]*FEE)>1e-9)console.log('BAD identity',k,tot);}
 console.log('  版权方',Object.keys(g.c).map(k=>k+rights(k,0,F,d)).join(' '));}
// region share over s 0..40,F 0..100 at d=-10
let cnt={};for(let s=0;s<=40;s+=2)for(let F=0;F<=100;F+=5){const k=game(s,F,-10).ne.join('+');cnt[k]=(cnt[k]||0)+1}console.log(cnt);
