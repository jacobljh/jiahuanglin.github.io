// review r1: lesson 04 — independent codon-table recount for the 42-letter invented sequence
var B='TCAG',AA='FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG',C={},q=0;
for(var a=0;a<4;a++)for(var b=0;b<4;b++)for(var c=0;c<4;c++)C[B[a]+B[b]+B[c]]=AA[q++];
var S='ATGTGGGTAGCAGTAGGTGAGCGGCTTCGCCAGGTAAGTCGG',pos=[{s:0,m:0,n:0},{s:0,m:0,n:0},{s:0,m:0,n:0}];
for(var i=0;i<42;i++)for(var k=0;k<4;k++){if(B[k]===S[i])continue;var ci=i-i%3,o=C[S.substr(ci,3)],m=S.slice(0,i)+B[k]+S.slice(i+1),n=C[m.substr(ci,3)];pos[i%3][n===o?'s':n==='*'?'n':'m']++;}
var syn=pos[0].s+pos[1].s+pos[2].s;console.log('seq: syn',syn,'/126 =',(syn/126*100).toFixed(1),'% ; by position',JSON.stringify(pos),' 3rd syn',(pos[2].s/42*100).toFixed(1));
var t={s:0,m:0,n:0,s3:0};for(var cod in C){if(C[cod]==='*')continue;for(var p=0;p<3;p++)for(k=0;k<4;k++){if(B[k]===cod[p])continue;var mm=cod.slice(0,p)+B[k]+cod.slice(p+1),key=C[mm]===C[cod]?'s':C[mm]==='*'?'n':'m';t[key]++;if(p===2&&key==='s')t.s3++;}}
console.log('table: syn',t.s,(t.s/549*100).toFixed(1),'mis',t.m,(t.m/549*100).toFixed(1),'non',t.n,(t.n/549*100).toFixed(1),'3rd syn',(t.s3/183*100).toFixed(1));
console.log('Q1: 2^4',16,'2^5',32,' Q3 per 100:',(t.s/5.49).toFixed(0),(t.n/5.49).toFixed(0),(t.m/5.49).toFixed(0),' 1-2% of 3.1e9:',3.1e9*0.01,3.1e9*0.02);
