// w16: 一起做一个月 100 份。分开：个人 P = 100·m·a，公司 C = 100·(1−m)·b。P+C<100 时，谈成的分法 = 各拿退路 + 多出来的一半；否则分开更好。
function f(m,a,b,w){const P=100*m*a,C=100*(1-m)*b,S=100-P-C;const deal=S>=0;return {P,C,S,deal,me:deal?P+S/2:P,co:deal?C+S/2:C,merit:!deal?'分开':w*100<P?'个人会走':(1-w)*100<C?'公司会走':'两边都坐得住'};}
module.exports=f;
if(require.main===module){
for(const [n,x] of Object.entries({刚开张:[.2,.4,.8,.5],走红以后:[.7,.9,.4,.5],公司有了别的脸:[.7,.9,.9,.5],分开更好:[.8,1.25,.6,.5]}))console.log(n,f(...x));
for(const w of [.3,.5,.62,.63,.7,.88,.89])console.log('红 w',w,f(.7,.9,.4,w).merit);
for(let m=0;m<=1.001;m+=.1)console.log(m.toFixed(1),f(m,.9,.4,.5).me.toFixed(1));}
