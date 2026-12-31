// w12: 8 departments, 28 pairs. Own-room faults W0=8*12=96, between-faults B0=28*3=84. T hours, share x spent together.
// Own rooms run in parallel: W=96 e^(-s/20). One joint pass = 5 h (run + notes + fix); it finds 25% of the between-faults left, scaled by how well the parts are known (1-W/96).
// A change made after the last pass touches one department = 7 pairs; 2 of the 7 break (model) and nobody has seen them.
function run(T,x,k){const s=T*(1-x),n=Math.floor(T*x/5+1e-9),W=96*Math.exp(-s/20),q=.25*(1-W/96),B=84*Math.pow(1-q,n)+2*k;return{s,n,W,first:n?84*q:0,B,tot:W+B}}
function best(T,k){let b=null;for(let p=0;p<=90;p+=5){const r=run(T,p/100,k);if(!b||r.tot<b.tot-1e-9)b=Object.assign({p},r)}return b}
module.exports={run,best};
if(require.main===module){for(const T of [40,100,200])for(const p of [0,10,20,30,40,50,60,70,80,90])console.log(T,p,Object.values(run(T,p/100,0)).map(v=>v.toFixed(1)).join(' '));for(const T of [40,60,100,150,200])console.log('best',T,JSON.stringify(best(T,0)))}
