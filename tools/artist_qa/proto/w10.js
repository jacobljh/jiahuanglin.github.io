// 课 10 模型：每年把 x 的时间放进作品，1−x 拿去接活。名字 f 起点 1；f' = k·f + 1.2x；当年收入 = (1−x)·f
const run=(x,k,T)=>{let f=1,s=0,a=[];for(let t=0;t<T;t++){const y=(1-x)*f;s+=y;a.push([f,y]);f=k*f+1.2*x}return{s,f,a}};
const best=(k,T)=>{let b=[-1,0];for(let i=0;i<=100;i+=5){const s=run(i/100,k,T).s;if(s>b[0]+1e-9)b=[s,i]}return b};
for(const x of [0,.1,.2,.3,.4,.45,.5,.6,.8,.9,1])console.log('T10 k.7 x',x,run(x,.7,10).s.toFixed(2),'f_end',run(x,.7,10).f.toFixed(2));
for(const T of [1,2,3,4,5,7,10,15,20])console.log('T',T,'best x',best(.7,T)[1],best(.7,T)[0].toFixed(2),'x=0',run(0,.7,T).s.toFixed(2));
for(const k of [.5,.6,.7,.8,.9])console.log('k',k,'best',best(k,10));
console.log('by year x=0',run(0,.7,10).a.map(a=>a[1].toFixed(2)).join(' '));console.log('by year x=.45',run(.45,.7,10).a.map(a=>a[1].toFixed(2)).join(' '));
