// w10 照着抄还是买模式（示意）。一季制作费 1 亿元。没做红就换一档再来：平均先赔 (1-p)/p 季，红了的那档一共做 S 季。
// 抄 = (1-pc)/pc + S；买 = (1+f)*((1-pl)/pl + S)；两边打平的授权费 f* = 抄/((1-pl)/pl+S) - 1。
function model(pc,pl,f,S){const a=(1-pc)/pc,b=(1-pl)/pl,copy=a+S,buy=(1+f)*(b+S);return{failC:a,failL:b,copy,buy,fee:f*(b+S),fmax:copy/(b+S)-1,tries:1/pc};}
module.exports={model};
if(require.main===module){for(const a of [[.3,.45,.08,1],[.3,.45,.08,4],[.3,.45,.08,10],[.3,.45,.3,1],[.3,.45,.3,4],[.45,.45,.08,1],[.45,.45,.08,4],[.3,.33,.08,1],[.3,.32,.08,1],[.3,.5,.08,1],[.2,.4,.08,1],[.2,.4,.2,4]]){const r=model(...a);console.log(a.join(),Object.entries(r).map(([k,v])=>k+' '+v.toFixed(3)).join(' | '));}}
