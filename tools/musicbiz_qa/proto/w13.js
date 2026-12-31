// 第 13 课模型（示意）：授权费 F（万元）、观众 V（万人）、看完去搜的比例 s、头一年每个新听众带来 2 元、每年留下 k → 一共 2/(1−k) 元。
// 剧组最多肯出 = 备选歌要价 + 20 万；要价更高就换歌，一分没有。对照：高价小片 50 万、100 万观众（同样的 s、k）。
const Y1=2,PREM=20,RF=50,RV=100;
function run(F,V,s,k,alt){const w=Y1/(1-k),cap=alt+PREM,ok=F<=cap,later=ok?V*s*w:0,fee=ok?F:0,ref=RF+RV*s*w;return{w,cap,ok,fee,later,tot:fee+later,ref,need:Math.max(0,(ref-F)/(s*w))}}
module.exports=run;
if(require.main===module)for(const a of [[10,3000,.01,.6,40],[0,3000,.01,.6,40],[10,3000,.001,.6,40],[70,3000,.01,.6,40],[60,3000,.01,.6,40],[10,3000,.01,.8,40],[10,900,.01,.6,40],[10,3000,.01,0,40],[10,500,.02,.6,40]])console.log(a.join(' '),JSON.stringify(run(...a)));
