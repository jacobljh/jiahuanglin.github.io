// independent re-derivation for lessons 00 and 01
const M=423850436,t=M/2330295;
console.log('MSG per night',2330295/152,'price',t,'Sphere',2022432/124,411806654/2022432,'K',194105758/2507613,'K/MSG',194105758/M,'diff',2507613-2330295);
console.log('PA gross',9*55000*181.9/1e8,9*55000*181.9/M,'price to match',M/(9*55000),'nights',M/(55000*181.9),'ratio',55000/21000,55000/19812,'nights ratio',152/9);
console.log('coldplay',96079/2,'K shows',2507613/20000);
const ppl=922640+707331,R=120422570,op=74467306,int=45007784;
console.log('Barclays',ppl,ppl/177,R/ppl,R-op-int,(R-op-int)/ppl,'sponsor/person',55943905/ppl,'minus1',(R-op-int-ppl)/1e4);
console.log('selfcheck',150,120*12000/1e4);
// torus-free analytic: neighbours among C seats
for(const [n,C] of [[10000,18000],[10000,80000],[16566,18000],[16566,80000],[8000,20000],[8000,10000],[40000,80000]]){
 // hypergeometric exact P(0 of 8)
 let p=1;for(let i=0;i<8;i++)p*=(C-n-i)/(C-1-i);
 console.log(n,C,'occ',(n/C).toFixed(4),'mean',(8*(n-1)/(C-1)).toFixed(3),'alone',(p*100).toFixed(3)+'%');}
console.log('clippers',18946/20000,16566/18000,16566/18946-1,18946/19079,16566/18300);
console.log('mccarrick',.22/.39,.15/.29);
// independent simulation, multiple seeds, own geometry 82 rows x 976
let s=12345;const rnd=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};for(let i=0;i<9;i++)rnd();
for(const [n,Rr,K] of [[10000,40,450],[10000,80,1000]]){let sm=0,al=0,c=0;for(let k=0;k<20;k++){const o=new Uint8Array(Rr*K);let q=0;while(q<n){const j=Math.floor(rnd()*o.length);if(!o[j]){o[j]=1;q++}}
 for(let r=1;r<Rr-1;r++)for(let x=0;x<K;x++)if(o[r*K+x]){let v=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(a||b)v+=o[(r+a)*K+(x+b+K)%K];sm+=v;c++;if(!v)al++}}
 console.log('sim',n,Rr*K,(sm/c).toFixed(3),(al/c*100).toFixed(2)+'%')}
