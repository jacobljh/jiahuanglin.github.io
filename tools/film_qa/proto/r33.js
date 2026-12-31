// r33.js — 真片的两笔钱，再问「如果」制作便宜了会怎样。单位：百万美元。
const F = { sahara:[160,61], knives:[40,50], getout:[4.5,77], para:[0.015,15] };
for (const [k,[f,m]] of Object.entries(F)) for (const x of [1,.1]) { const a=f*x, t=a+m;
  console.log(k, 'x'+x, {make:a, mkt:m, sum:+t.toFixed(4), share:+(m/t*100).toFixed(2), saved:+((1-t/(f+m))*100).toFixed(2), slates:+((f+m)/t).toFixed(3), films470:Math.round(470*(f+m)/t)}); }
console.log('制作差', 160/0.015, '宣发差', 61/15, '若按 45 万', 160/0.45);
const b={一般:24.4,布景:24.1,外景:20.1,演员:18.9,故事:14.1,分队:13.6,部门:13.0,后期:10.3,特效:7.3,其他:14.3};
const hit=['布景','外景','分队','后期','特效'], sum=a=>a.reduce((s,k)=>s+b[k],0), all=sum(Object.keys(b)), t=sum(hit);
console.log({all,t,rest:all-t,after:+(all-.9*t).toFixed(1),drop:+(.9*t/all*100).toFixed(1),out:+(281.2-.9*t).toFixed(1),net:+(202.9-281.2+.9*t).toFixed(1),netWithDept:+(202.9-281.2+.9*(t+13)).toFixed(1),netZero:+(202.9-281.2+t).toFixed(1),mktBefore:61/(all+61),mktAfter:61/(all-.9*t+61)});
console.log('市场', {avg:518.32/470, exNezha:(518.32-154.46)/469, hit:51/470, nezha:154.46/518.32, short:1055/221900, iron:51.2/(1.8/7), cn501:501-474, dom:[423-368,(423-368)/423]});
