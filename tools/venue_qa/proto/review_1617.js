// independent re-derivation, lessons 16 and 17 (units: 万美元)
const R=9743,P=6853,C=R-P;
for(const w of [1,1.5,3,3.5]){const u=R/(81*w+284);console.log('w',w,'only game days',(81*w*u-C).toFixed(0),'other days share',(284*u/R).toFixed(3));}
console.log('margins',P/R,5110/63510,'per home game',35780/81,'12 fewer',5110-12*35780/81,'104 days',R*104/365-C,'days to cover',C/R*365);
const D=3752,rows=[4830,2820,690,1900,1260],S=rows.reduce((a,b)=>a+b);
console.log('tax rows sum',S,'growth',S/3500-1,'published',12250/3500-1);
for(const T of [12250,S])console.log('T',T,'x',T/D,'55%',T*55/95/D,'25%',T*25/95/D,'half',T/2/D,'break-even %',D/T*95);
console.log('cover',6345/D,'fall 2025',1-D/6345,'fall 2030',1-4142/6345,'2820 at 0.88% => $/visitor',2820/.0088/95,'visitor share',95/(81.8*1.27),'out of town',100/160);
