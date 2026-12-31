// w26 three routes for one background; 万元, every constant 假设. cost = F + c*n + m*(p*early + (1-p)*late)
const R={loc:[40,9,3,120],green:[100,8,2,10],led:[260,4,5,35]};
const C=(k,n,m,p)=>{const [F,c,a,b]=R[k];return +(F+c*n+m*(p*a+(1-p)*b)).toFixed(1)};
const show=(n,m,p)=>{const o=Object.keys(R).map(k=>[k,C(k,n,m,p)]).sort((a,b)=>a[1]-b[1]);console.log(`n=${n} m=${m} p=${p}`,o.map(x=>x.join(' ')).join(' | '))};
show(60,0,1);show(20,0,1);show(20,1,1);show(60,6,.8);show(60,6,.2);show(60,6,.5);show(60,6,1);show(60,6,0);show(20,6,.8);show(100,6,.2);show(60,12,.8);
let win={loc:0,green:0,led:0},T=0;for(let n=10;n<=120;n+=5)for(let m=0;m<=12;m++)for(let p=0;p<=1.001;p+=.05){const o=Object.keys(R).sort((a,b)=>C(a,n,m,p)-C(b,n,m,p))[0];win[o]++;T++}console.log('win share',win,T);
console.log('n=60 m=6 LED=green at p',(25-80/6)/22,' m=0 loc=led at n',220/5);
