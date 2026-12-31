// Independent check for lesson 24 (written from the prose, not from the page code).
// Binomial by dynamic programming; each slip costs half a day.
const dist=(D,p)=>{let a=[1];for(let d=0;d<D;d++){const b=Array(a.length+1).fill(0);a.forEach((v,k)=>{b[k]+=v*(1-p);b[k+1]+=v*p;});a=b;}return a;};
const within=(D,p,days)=>dist(D,p).reduce((s,v,k)=>k/2<=days+1e-9?s+v:s,0);
const atLeast=(D,p,days)=>dist(D,p).reduce((s,v,k)=>k/2>=days?s+v:s,0);
console.log('Titanic mean',138*.2/2,'10%',within(138,.2,13.8).toFixed(3),'13%',within(138,.2,17.94).toFixed(3),'>=22 p.2',atLeast(138,.2,22).toExponential(2),'p.3',atLeast(138,.3,22).toFixed(3));
console.log('Jaws 15% reserve',within(55,.2,8.25).toFixed(3));
for(const [n,D,A] of [['Jaws',55,159],['Jaws65',65,159],['Waterworld',96,150]])
  console.log(n,'late',A-D,'| max, overrun days clean',D/2,'| max, overrun days slip too',D/.5-D,'| work per day needed',(D/A).toFixed(3),'| p needed',(2*(1-D/A)).toFixed(2));
console.log('Raiders 73 clean days 1 in',Math.round(1/.8**73));
