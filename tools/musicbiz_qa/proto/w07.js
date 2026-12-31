// 第 07 课模型：三种合约下歌手到手（万元）。R = 靠自己能带来的录音收入（平台分走以后）
// 自己上架：全留，自付录音 30；发行合约：收入 ×d，歌手留 85%，自付录音 30；
// 唱片合约：收入 ×m，厂牌先付 200（录音 30 + 预付歌手 40 + 推广 130），歌手的两成先抵 200，抵完再拿；抵不完不用退。
const REC=30,ADV=40,LAB=200,DS=.85,LS=.2;
function deals(R,d,m){const self=R-REC,dist=DS*d*R-REC,roy=Math.max(0,LS*m*R-LAB),lab=ADV+roy,firm=m*R-LAB-roy,best=Math.max(self,dist);
 const cross=best<=ADV?null:(best-ADV+LAB)/(LS*R);return{self,dist,lab,firm,cross}}
module.exports=deals;
if(require.main===module){
 for(const a of [[20,1.5,5],[100,1.5,5],[100,1.5,15],[100,1.1,5],[0,1.5,5],[60,1.5,5],[30,1.5,5],[50,1.5,5],[55,1.5,5],[200,1.5,12]]){const r=deals(...a);console.log(a.join('/'),Object.entries(r).map(([k,v])=>k+'='+(v===null?'已领先':v.toFixed(2))).join(' '));
  // 钱守恒：歌手 + 厂牌 = 总收入 − 录音 30 − 推广 130
  const chk=r.lab+r.firm-(a[2]*a[0]-160);if(Math.abs(chk)>1e-9)throw Error('leak')}
 console.log('发行至少要多带来',(1/DS).toFixed(4),'抽两成时',(1/.8).toFixed(3),'预付款领先发行合约的 R 上限',((ADV+REC)/(DS*1.5)).toFixed(1));
}
