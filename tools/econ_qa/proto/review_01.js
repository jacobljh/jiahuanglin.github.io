// 独立重算第 01 课：十块地的生产可能性边界
var N=10, w=[], c=[], i;
for(i=0;i<N;i++){ w.push(20-1.6*i); c.push(4+2.2*i); }
function pt(x, m){ m=m||1; var k=Math.min(N-1,Math.floor(x+1e-9)), f=x-k, W=0,C=0;
  for(i=0;i<k;i++) W+=w[i]*m; for(i=k+1;i<N;i++) C+=c[i];
  if(x>=N){ W=0; for(i=0;i<N;i++) W+=w[i]*m; return {W:W,C:0,i:-1}; }
  W+=f*w[k]*m; C+=(1-f)*c[k]; return {W:W,C:C,i:k,marg:c[k]/(w[k]*m)}; }
var Cmax=pt(0).C, Wmax=pt(10).W;
console.log('Cmax',Cmax,'Wmax',Wmax,'Wmax*1.3',Wmax*1.3);
console.log('c/w', w.map(function(_,j){return (c[j]/w[j]).toFixed(3);}).join(' '), '| 4.25/0.2=', 4.25/0.2);
[2,4,5,8,9].forEach(function(x){ var p=pt(x), avg=(Cmax-p.C)/p.W; console.log('x',x,'W',p.W.toFixed(2),'C',p.C.toFixed(2),'marg',p.marg&&p.marg.toFixed(3),'avg',avg.toFixed(4),'ratio',(p.marg/avg).toFixed(3),'低估',(1-avg/p.marg).toFixed(3)); });
// 浪费点
var p=pt(5); var wp={W:0.8*p.W,C:0.8*p.C}; console.log('waste',wp);
// frontier lookup
function V(k,m){ var W=0,C=0; for(i=0;i<k;i++) W+=w[i]*(m||1); for(i=k;i<N;i++) C+=c[i]; return [W,C]; }
function clothAt(W,m){ for(var k=0;k<N;k++){ var a=V(k,m),b=V(k+1,m); if(W<=b[0]+1e-12){ var f=(W-a[0])/(b[0]-a[0]); return a[1]+f*(b[1]-a[1]); } } return 0; }
console.log('同样小麦多织布', clothAt(wp.W)-wp.C);
// 技术进步：旧小麦 84 → 布
console.log('tech: 84 wheat cloth', clothAt(84,1.3), '(旧 97.0)', '新小麦', 84*1.3);
// 暴力验证：任意顺序给定小麦产量下的最大布 = 按 c/w 升序分配
// 随机排列
var best=-1; function perm(a,k){ if(k===a.length){ // 小麦 84 目标：按排列顺序分配
    var W=0,C=0; for(var t=0;t<a.length;t++){} return; } }
// 简单检验：对 x=5 块，所有 C(10,5) 选法里达到 W>=84 的最大 C
var bestC=-1, cnt=0;
for(var mask=0;mask<1024;mask++){ var W=0,C=0; for(i=0;i<N;i++){ if(mask>>i&1) W+=w[i]; else C+=c[i]; } if(W>=84-1e-9){ cnt++; if(C>bestC) bestC=C; } }
console.log('子集暴力 W>=84 的最大布', bestC, '(PPF 给 97.0)');
var avgAt5=(Cmax-pt(5).C)/pt(5).W; console.log('avgAt5',avgAt5);
// 艾森豪威尔 / 个人选择表
var s={movie:6,party:8,job:7,nap:5}; console.log('opportunity cost movie',Math.max(s.party,s.job,s.nap),'party',Math.max(s.movie,s.job,s.nap),'job',Math.max(s.movie,s.party,s.nap),'nap',Math.max(s.movie,s.party,s.job));
// Arkes-Blumer
console.log('4.11-3.32',(4.11-3.32).toFixed(2),'4.11-3.29',(4.11-3.29).toFixed(2),'n',18+19+17, 60-6);
