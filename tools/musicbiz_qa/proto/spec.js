const P=(...a)=>console.log(...a);
for(const [w,u] of [[1000,1000],[10000,5000]])P('02 pairwise',w*u,'via society',w+u);
// 04 portfolio: each signing costs 1, 10% pay 12x, else 0.2
function port(n,p=.1,h=12,l=.2){let c=1,pr=0,f=1;const lf=[0];for(let i=1;i<=n;i++)lf[i]=lf[i-1]+Math.log(i);for(let k=0;k<=n;k++){const q=Math.exp(lf[n]-lf[k]-lf[n-k]+k*Math.log(p)+(n-k)*Math.log(1-p));if(k*h+(n-k)*l<n)pr+=q}return pr}
P('04 mean',.1*12+.9*.2);for(const n of [1,5,10,20,50,100])P('04 P(loss)',n,port(n).toFixed(3));
// 07 deals: units revenue R (万) ; self 100%-dist15%, cost self 30; label pays 200, artist 20% after recoup; label multiplies reach x5
for(const R of [20,50,100,200,400]){const self=.85*R-30,lab=Math.max(0,.2*(5*R)-200);P('07 R',R,'self',self.toFixed(0),'label',lab.toFixed(0))}
// 08 pro rata vs user centric: 100 users pay 10; heavy user streams 1000, light 50
{const heavy=20,light=80,a=1000,b=50;const tot=heavy*a+light*b,pool=100*10*.7;P('08 light user own artist gets prorata',(pool*b/tot).toFixed(2),'usercentric',(10*.7).toFixed(2),'share to others',(1-b/tot*100).toFixed(3))}
// 10 arms race: Tullock contest n players prize V: spend each V(n-1)/n^2
for(const n of [2,10,50])P('10 tullock total spend share',n,((n-1)/n).toFixed(2));
// 11 promoter: capacity 12000, price 600, fixed cost
{const cap=12000,p=600,net=.85;for(const g of [350,450,500]){const fixed=g+100;P('11 guarantee万',g,'break-even occ',(fixed*1e4/(cap*p*net)).toFixed(3))}}
// 14 perpetuity decline 3%: price multiple 1/(r+d)
for(const r of [.04,.06,.08,.1])P('14 r',r,'multiple',(1/(r+.02)).toFixed(1));
// 15 double margin: from film; integrated .25 vs .1875
