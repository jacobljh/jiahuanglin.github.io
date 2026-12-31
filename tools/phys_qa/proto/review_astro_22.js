// Independent review of lesson 22.
const h=6.62607015e-34,c=299792458,k=1.380649e-23,e=1.602176634e-19,p=(...a)=>console.log(...a);const A=h*c/k*1e6;
const B=(um,T)=>2*h*c*c/(um*1e-6)**5/Math.expm1(A/um/T), S=5.670374e-8;
p('hc/k',A,'kT300 eV',300*k/e,'306',306*k/e);
for(const x of [.1,1,5,10,20])p('x',x,(x/Math.expm1(x)*100).toPrecision(3)+'%');
let a=4,b=6;for(let i=0;i<60;i++){const m=(a+b)/2;5*(1-Math.exp(-m))-m>0?a=m:b=m;}p('peak x',a,A/a);
for(const T of [5772,306,293,2.725,30,1e7,280,40,45,100,1e4])p('T',T,'peak um',2897.77/T,'sT4',S*T**4);
p('person',1.7*S*306**4,1.7*S*293**4,1.7*S*(306**4-293**4));
p('green eV',1239.84/550,'x306',A/.55/306,Math.exp(-A/.55/306),'x280',A/.55/280,Math.exp(-A/.55/280));
p('visible T',2898/.7,2898/.4,'Jansky T',2898/14.6e6, 2.725/(2898/14.6e6));
p('X 1nm',1239.84,'300nm',1239.84/300,'vis',1239.84/700,1239.84/400,'10um',.123984,'1cm',1.23984e-4);
p('280/45 T4',(280/45)**4,'10um ratio',B(10,280)/B(10,45),A/10/280,A/10/45);
p('28.5um',A/28.5/45,A/28.5/6.4);
const R=(l,Tm,T)=>.05*B(l,Tm)/(1e-3*B(l,T));
p('sun',R(.5,280,5772),'person',R(9.47,280,306),'dust280',R(25,280,100),'dust45',R(25,45,100),'dust40',R(25,40,100),'dust39',R(25,39,100));
p('sun 290nm',2898/.29,(1e4/5772)**4,'2um 300->600',B(2,600)/B(2,300),A/2/300);
// fraction of sunlight 0.4-0.7um and T^4 integral
let v=0,t=0;for(let i=0;i<200000;i++){const l=.1+i*1e-3*.5,d=B(l,5772)*5e-4;t+=d;if(l>=.4&&l<=.7)v+=d;}p('sun visible share',v/t);
