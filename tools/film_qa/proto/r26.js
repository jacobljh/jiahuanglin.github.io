// r26 — 课 26 回本线：n 个镜头 × 单价（1–6 万美元，2007 年从业者区间）对 那笔钱 F（万美元）。node tools/film_qa/proto/r26.js
const P=[1,3.5,6];
for(const [k,n,F] of [['遗落战境 差 700 个，如果 F=2000',700,2000],['只算一半',350,2000],['刺猬索尼克 F<=500',800,500],['撒哈拉 46 秒 F>200',0,200]])
  console.log(k,'值',P.map(p=>n*p).join('/'),'每镜头',n?(F/n).toFixed(2):'—','差额@3.5',n*3.5-F,F<=n&&n?'怎么算都划算':F>=6*n?'怎么算都不划算':'要看单价');
console.log('F=2000 回本要几个镜头',P.map(p=>Math.ceil(2000/p)).join('/'),' 200 万要几个',P.map(p=>Math.ceil(200/p)).join('/'));
console.log('索尼克 占预算',(5/90*100).toFixed(1),(5/85*100).toFixed(1),'% 占从头做',P.map(p=>(500/(800*p)*100).toFixed(0)+'%').join('/'));
console.log('撒哈拉 每秒(万)',(200/46).toFixed(1));
