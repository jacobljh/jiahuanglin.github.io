// w09 真人秀一集的素材（示意）。一天平均发生 m 件值得播的事（泊松），一台机器碰巧拍到其中一件的机会 Q=4%，C 台机器至少一台拍到 = 1-(1-Q)^C。
// 一集拍 D 天、每天 10 小时，要凑够 N=6 件；素材 = C*10*D 小时，用上 1.5 小时；一季 12 集。
const Q=0.04,HRS=10,NEED=6,EPS=12,AIR=1.5;
function model(m,C,D){const cov=1-Math.pow(1-Q,C),lam=m*D*cov;let p=Math.exp(-lam),c=p;for(let k=1;k<NEED;k++){p*=lam/k;c+=p;}
 const raw=C*HRS*D;return{cov,happen:m*D,lam,raw,used:AIR/raw,ok:1-c,season:Math.pow(1-c,EPS)};}
module.exports={model};
if(require.main===module){for(const [n,a] of [['few',[2,8,3]],['cams',[2,40,3]],['rules',[4,8,3]],['both',[4,40,3]],['both+day',[4,40,4]],['4x80',[4,80,3]],['4x20',[4,20,3]],['5x40',[5,40,3]]]){const r=model(...a);console.log(n,a.join(),'happen',r.happen,'cov',r.cov.toFixed(3),'lam',r.lam.toFixed(2),'raw',r.raw,'used',(r.used*100).toFixed(3)+'%','ok',(r.ok*100).toFixed(1),'season',(r.season*100).toFixed(1));}}
