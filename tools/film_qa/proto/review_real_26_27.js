// Independent rebuild for lessons 26 and 27, from the prose only (万美元). node tools/film_qa/proto/review_real_26_27.js
console.log('26 差额范围', 1400-800, 1600-800, '取', (1400+1600)/2-800);
for (const [name,n,paid] of [['遗落',700,2000],['一半',350,2000],['索尼克',800,500],['撒哈拉',0,200]])
  console.log(name,'低/中/高',[1,3.5,6].map(u=>u*n).join('/'),'中值减花费',3.5*n-paid);
console.log('索尼克 占预算%',(500/9000*100).toFixed(2),(500/8500*100).toFixed(2),'每镜头美元',5e6/800,' 自测', Math.ceil(200/6),Math.ceil(200/1));
const kept=6, spent=100-kept, x=kept/spent;
console.log('27 归零 %',(x*100).toFixed(2),'每几天多一天',(1/x).toFixed(1),'6.4% 后',(600-9400*.064).toFixed(1));
for (const m of [3,4,5,20]) console.log(m,'个月',120*m,160*m,'EBITDA 年数',(120*m/600).toFixed(2),(160*m/600).toFixed(2));
console.log('归零月数',600/160,600/120,' 创始人合计',2400/600,3000/600,'年  导演剪辑周',138/2/5,' ILM 英国 %',(900/8530*100).toFixed(1),(8530/900).toFixed(1));
