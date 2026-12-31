// w17: 每 100 句「我自己也在用」。没收钱的 90% 是真心；收了钱的 t 是真心；q 收钱占比；d 收钱的人里照标的占比。
function f(q,d,t){const u=1-q,h=q*(1-d);const B=(u*.9+h*t)/(u+h);return {B,lost:.9-B,tempt:B-t,hidden:h/(u+h),marked:q*d};}
module.exports=f;
if(require.main===module){
for(const [n,x] of Object.entries({全不标:[.5,0,.4],一半照标:[.5,.5,.4],全都标:[.5,1,.4],收钱更多:[.8,0,.4],q20:[.2,0,.4],八成照标:[.5,.8,.4]}))console.log(n,f(...x));
const one=(50*.9+.4)/51;console.log('一个人偷偷不标',one,'自己多',one-.4,'每个说真话的少',.9-one,'合计',50*(.9-one));}
