// w25 one camera setup as a critical path (minutes; 示意)
const f=(light=25,make=20,snd=6,art=10,cam=10,reh=8,take=12)=>{const A=art+light+Math.max(cam,snd),pre=Math.max(A,make),T=pre+reh+take;return {A,T,perDay:+(600/T).toFixed(2),wan:T*2000/1e4,slackMake:Math.max(0,A-make)}};
console.log('base',f());console.log('make/2',f(25,10));console.log('light/2',f(12.5));console.log('fx makeup 60',f(25,60));console.log('fx makeup 30',f(25,30));console.log('snd 12',f(25,20,12));
console.log('shots per setup needed',(1800/(60*600/65)).toFixed(2));
