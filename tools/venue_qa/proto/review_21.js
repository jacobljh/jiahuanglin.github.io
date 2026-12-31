// independent re-derivation, lesson 21 (US dollars)
const year=(n,p,m,name,house)=>n*p*m+name-house, M=x=>(x/1e4).toFixed(1)+'万';
const N=35e6,H=83.65e6,P=15000;
console.log('per head',287287/P);
for(const [k,a] of Object.entries({p0:[238,P,19,N,H],p1:[197,P,19,N,H],p2:[197,P,23,N,H],p3:[238,P,19,0,H],m13:[238,P,13,N,H],house2000:[238,P,19,N,H+2e7]}))console.log(k,M(year(...a)));
console.log('lost',M(41*P*19),'gain',M(197*P*4),'visits',197*P,'exact $',41*19/197,'+%',4/19,'any crowd: same $');
console.log('zero at m',(H-N)/(238*P),'house',M(238*P*19+N),'$1 =',238/19,'nights');
console.log('per seat',2e9/18000,4.07e8/18997,'Intuit name/yr',5e8/23,'gross per ticket Forum',154550735/1125890);
