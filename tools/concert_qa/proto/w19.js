// w19: 一首歌（25 个动作，四分钟），三种观众。公式原样取自 w00、w14、w17、w18。
const {P}=require('./w14.js'),{sim}=require('./w17.js'),{q}=require('./w18.js');
const SONG=240,T=600,N=25;
// 第 17 课的十分钟里，随便放一首四分钟的歌，整首不碰上卡顿的机会
function smooth(k,J){const ev=sim(4,k,0,J,0).ev;let ok=0,n=0;for(let s=0;s<=T-SONG;s++){n++;if(!ev.some(v=>v[0]<s+SONG&&v[1]>s))ok++;}return ok/n;}
const MIC=[[1,.002],[2,.002],[2,.0002]];
function all(e,c,b,k,m,J=8){const hall=Math.pow(1-e*(1-c),N)*(1-P(.02,...MIC[b])),live=hall*smooth(k,J),film=q(hall,2,m);return{hall,live,film};}
module.exports={all,smooth};
if(require.main===module){
 for(const J of [8,16])for(const k of [1,2,3,4,5])console.log('J',J,'k',k,'smooth',smooth(k,J).toFixed(3),'stalls',sim(4,k,0,J,0).ev.map(v=>v[0].toFixed(0)+'-'+v[1].toFixed(1)).join(' '));
 for(const a of [[.01,0,0,1,0],[.01,.9,2,1,0],[.01,.9,2,3,0],[.01,.9,2,3,1],[.0001,.9,2,1,1],[.01,0,0,3,1],[.01,0,0,1,1],[.001,0,0,1,0],[.01,.5,1,2,.5]]){const r=all(...a);console.log(JSON.stringify(a),Object.entries(r).map(([k,v])=>k+' '+(100*v).toFixed(1)).join('  '));}
}
