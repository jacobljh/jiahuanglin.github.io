// 第 08 课模型：100 位听众各付 10 元，七成（700 元）进池子。H 人每人听 a 次，其余（含你）每人 b 次；你只听一位歌手，且只有你听。
// share 按份额；user 按每个听众；over/under 过线的播放算两次（其余播放九成过线），你的歌手过线/没过线
const N=100,POOL=700,OK=.9;
function split(mode,H,a,b){const L=N-H;if(mode==='user')return{mine:POOL/N,heavy:POOL/N*H,per:POOL/N/b};
 const w=mode==='share'?1:1+OK,wm=mode==='over'?2:1;const h=H*a*w,l=(L-1)*b*w,me=b*wm,t=h+l+me;return{mine:POOL*me/t,heavy:POOL*h/t,per:POOL*me/t/b}}
module.exports=split;
if(require.main===module){for(const s of [[20,1000,50],[20,50,50],[20,1000,100],[20,2000,50],[40,1000,50]])for(const m of ['share','user','over','under']){const r=split(m,...s);console.log(s.join('/'),m,'mine',r.mine.toFixed(2),'heavy',r.heavy.toFixed(1),(r.heavy/7).toFixed(1)+'%','per(分)',(r.per*100).toFixed(2))}
 console.log('重度听众只听一位歌手，按份额',(700*1000/24000).toFixed(2));}
