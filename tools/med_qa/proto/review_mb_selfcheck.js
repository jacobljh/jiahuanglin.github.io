// reviewer mb: recompute self-check answers for 05-08
function ppv(p,se,sp){var o=p/(1-p)*se/(1-sp);return o/(1+o);}
function miss(p,se,sp){return (1-se)*p/((1-se)*p+sp*(1-p));}
console.log('05 Q1 PPV@50%', (ppv(0.5,0.9,0.91)*100).toFixed(1));
console.log('05 Q2 rapid 0.5%', (ppv(0.005,0.55,0.996)*100).toFixed(1), (miss(0.005,0.55,0.996)*100).toFixed(2), '30%', (ppv(0.3,0.55,0.996)*100).toFixed(1), (miss(0.3,0.55,0.996)*100).toFixed(1), 'LR', (0.55/0.004).toFixed(1), (0.45/0.996).toFixed(2));
console.log('06 Q2 overdx', (140/200*100), 'deaths', 100-40);
var r=Math.pow(2,-4/8),pk=[];for(var n=1;n<=5;n++)pk.push((3*(1-Math.pow(r,n))/(1-r)).toFixed(2));
console.log('07 Q1 r',r.toFixed(3),'R',(1/(1-r)).toFixed(2),'peaks',pk.join(','),'5th dose at h',4*4);
console.log('07 Q2', 4*16+'-'+5*16+'h', (Math.pow(2,-5)*100).toFixed(1)+'%');
console.log('07 Q3 ratio', (3/(1-Math.pow(2,-0.5))/6).toFixed(2));
console.log('08 Q1 bound 1/'+1200/3, 'P>=1', ((1-Math.pow(0.9999,1200))*100).toFixed(1));
console.log('08 Q2', (1e5*1e-4/Math.sqrt(1e5*1e-3)).toFixed(1), (1e7*1e-4/Math.sqrt(1e7*1e-3)).toFixed(1));
