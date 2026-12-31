const F=[["BB",150,356.8],["SR",232,391.1],["LW",75,72.8],["Ant",45,49.6],["Beer",17.5,20.2],["Marsh",65,43.5],["300",60,454.2],["10k",105,269.1],["TDK",185,1010.1],["Watch",138,187.0],["O&R",18,27.1],["Hang",35,465.5],["Wild",100,99.1],["Ninja",50,62.2],["Clash",125,493.2],["Hex",47,11],["Incep",160,826.9],["Town",37,152.6],["Due",65,211.7],["Sucker",75,89.8],["H2",80,586.8],["Wrath",150,305.3],["TDKR",230,1082.2],["Jack",195,197.7],["42",31,97.5],["H3",103,362],["MoS",225,668],["PR",190,411.1]];
F.sort((a,b)=>b[2]/b[1]-a[2]/a[1]);const T=F.slice(0,14),Bm=F.slice(14);
for(const M of [0,35.9]){const v=f=>f[2]/2-f[1]-M,m=a=>a.reduce((s,f)=>s+v(f),0),o=a=>a.reduce((s,f)=>s+f[1]+M,0),neg=a=>a.filter(f=>v(f)<0).length;
console.log('M',M,'top',m(T).toFixed(1),neg(T),o(T),'bot',m(Bm).toFixed(1),neg(Bm),o(Bm));
for(const A of [.5,.617,.7,.8,1]){const tot=A*m(T)+(1-A)*m(Bm),out=A*o(T)+(1-A)*o(Bm);console.log(A,'total',tot.toFixed(1),'per',(tot/14).toFixed(1),'loss',((A*neg(T)+(1-A)*neg(Bm))/14*100).toFixed(1),'outlay',out.toFixed(0),'win stopped%',(1-A))}}
// 花多少钱才停仍比全拍划算（A = 61.7%，扣宣发）；基准准头
{const M=35.9,v=f=>f[2]/2-f[1]-M,m=a=>a.reduce((s,f)=>s+v(f),0),a=m(T),b=m(Bm);console.log('停掉的上限(百万)',((.617*a+.383*b)-(a+b))/14,'c=1 时准头下限',(a+b+14-b)/(a-b),'全拍',a+b,'先付',F.reduce((s,f)=>s+f[1]+M,0));}
