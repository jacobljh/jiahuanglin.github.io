// Independent review of 19-21 on the real-film versions. Data parsed from the FACTS tables, not from the lessons.
'use strict';
const fs=require('fs'),path=require('path');
const md=fs.readFileSync(path.join(__dirname,'../facts/FACTS_real_before.md'),'utf8');
const sum=a=>a.reduce((x,y)=>x+y,0);
// 20: top-100 table (dollars) and the 200 array
const T=[...md.matchAll(/\| (\d+) \| ([^|]+) \| ([\d,]{9,}) /g)].map(m=>[+m[1],m[2].trim(),+m[3].replace(/,/g,'')/1e6]).sort((a,b)=>a[0]-b[0]);
const V=JSON.parse(md.match(/\n`(\[423\.95[^\]]*\])`/)[1]),TOT=8656.870762,N=670;
console.log('table',T.length,'array',V.length,'max |table-array|',Math.max(...T.map(r=>Math.abs(r[2]-V[r[0]-1]))).toFixed(4),'sorted',V.every((v,i)=>!i||v<=V[i-1]));
const mean=TOT/N;console.log('mean',mean,'>=mean',V.filter(v=>v>=mean).length,'below',N-V.filter(v=>v>=mean).length,((N-V.filter(v=>v>=mean).length)/N*100).toFixed(2)+'%','top67',(sum(V.slice(0,67))/TOT*100).toFixed(2),'top10',(sum(V.slice(0,10))/TOT*100).toFixed(2),'rest',TOT-sum(V),(TOT-sum(V))/470,'mean/1.75',mean/1.75);
const html=fs.readFileSync(path.join(__dirname,'../../../all_lessons/film/lessons/20_nobody_knows.html'),'utf8');
const NM=html.match(/var NM = "([^"]+)"/)[1].split('|');console.log('names',NM.length);console.log(NM.map((n,i)=>T[i][0]+' '+T[i][1]+' => '+n).join('\n'));
const LV=JSON.parse(html.match(/var V = (\[[^\]]+\])/)[1]);console.log('lesson array same',JSON.stringify(LV)===JSON.stringify(V));
// 21
const F=[...md.matchAll(/^\| (\d{4}-\d\d-\d\d) \| ([^|]+) \| ([\d.]+) \| ([\d.]+) \|/gm)].map(m=>({t:m[2].trim(),b:+m[3],g:+m[4]}));
F.sort((a,b)=>b.g/b.b-a.g/a.b);
const h21=fs.readFileSync(path.join(__dirname,'../../../all_lessons/film/lessons/21_development.html'),'utf8');
const LF=eval(h21.match(/FILMS = (\[\[[\s\S]*?\]\])\s*\.map/)[1]);
console.log('films',F.length,LF.length,'same numbers',F.every(f=>LF.some(l=>l[1]===f.b&&l[2]===f.g)));
console.log('order',F.map((f,i)=>i+1+' '+f.t+' '+(f.g/f.b).toFixed(2)).join(', '));
function model(A,c,M,k){const v=f=>f.g*k-f.b-M,U=F.slice(0,14),D=F.slice(14),p=i=>i<14?A:1-A;
 const all=sum(F.map(v)),mu=sum(F.map((f,i)=>p(i)*v(f)-(1-p(i))*c)),cost=sum(F.map((f,i)=>p(i)*(f.b+M)+(1-p(i))*c)),allc=sum(F.map(f=>f.b+M));
 const sd=Math.sqrt(sum(F.map((f,i)=>p(i)*(1-p(i))*(v(f)+c)**2))),neg=sum(F.map((f,i)=>v(f)<0?p(i):0))/14;
 return{all,allc,gross:mu+sum(F.map((f,i)=>(1-p(i))*c)),mu,cost,sd,neg,negAll:F.filter(f=>v(f)<0).length,brk:(sum(F.map((f,i)=>p(i)*v(f)))-all)/14};}
const s=o=>Object.entries(o).map(([k,x])=>k+' '+(+x).toFixed(3)).join('  ');
for(const [A,c,M,k] of [[.5,1,35.9,.5],[.617,1,35.9,.5],[.617,12,35.9,.5],[1,1,35.9,.5],[.617,1,0,.5],[.617,1,20,.5],[.617,1,30,.5],[.617,1,45,.5],[.617,1,54,.5],[.617,1,35.9,.45],[.617,1,35.9,.55],[.58,1,35.9,.5],[.65,1,35.9,.5]])console.log(`A${A} c${c} M${M} k${k} | `,s(model(A,c,M,k)));
// one pass of the filter: exact distribution by convolution (0.05 million grid)
{const M=35.9,A=.617,v=f=>f.g/2-f.b-M;let m=new Map([[0,1]]);F.forEach((f,i)=>{const p=i<14?A:1-A,a=Math.round(v(f)*20),b=-20,q=new Map();for(const[x,w]of m){q.set(x+a,(q.get(x+a)||0)+w*p);q.set(x+b,(q.get(x+b)||0)+w*(1-p));}m=q;});
 const all=Math.round(sum(F.map(v))*20);let ge=0,neg=0,mu=0;const e=[...m].sort((a,b)=>a[0]-b[0]);let c=0;const q={};for(const[x,w]of e){mu+=x*w;if(x>=all)ge+=w;if(x<0)neg+=w;for(const p of[.1,.25,.5,.75,.9])if(c<p&&c+w>=p)q[p]=x/20;c+=w;}
 console.log('one pass: mean',mu/20,'P(net>=all)',ge.toFixed(4),'P(net<0)',neg.toFixed(4),'quantiles',JSON.stringify(q));}
// 21: the study's own error pattern (Eliashberg et al. 2007, Table 4: low 34/40 stopped, high 16/41 passed), profit per dollar, seeds
{const M=35.9,v=f=>f.g/2-f.b-M,go=(h,l,c,m)=>{let n=0,o=0,p=0;F.forEach((f,i)=>{const q=i<14?h:l;n+=q*(f.g/2-f.b-m)-(1-q)*c;o+=q*(f.b+m)+(1-q)*c;p+=q});return `pass ${p.toFixed(2)} net ${n.toFixed(1)} paid ${o.toFixed(1)} cents ${(100*n/o).toFixed(1)}`};
 console.log('all',go(1,1,0,M));console.log('61.7 c1',go(.617,.383,1,M));console.log('61.7 c12',go(.617,.383,12,M));console.log('61.7 c17',go(.617,.383,17,M),'| c17.5',go(.617,.383,17.5,M));console.log('Table 4 pattern',go(16/41,6/40,1,M));
 for(const m of [0,30,45,54])console.log('M',m,'all',go(1,1,0,m),'| sieve',go(.617,.383,1,m),'| Table 4',go(16/41,6/40,1,m));
 console.log('Sahara per viewer, production only',160/(122/6.41));}
