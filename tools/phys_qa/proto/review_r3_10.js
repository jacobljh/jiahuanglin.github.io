// reviewer r3: independent re-check of lesson 10 (numeric integration of MB, prose arithmetic, self-check answers)
const k=1.380649e-23,u=1.66053906892e-27;
const sp=(M,T)=>{const m=M*u;return{m,vp:Math.sqrt(2*k*T/m),mean:Math.sqrt(8*k*T/(Math.PI*m)),rms:Math.sqrt(3*k*T/m)}};
function f(m,T,v){const a=m/(2*k*T);return 4*Math.PI*Math.pow(a/Math.PI,1.5)*v*v*Math.exp(-a*v*v)}
function tailNum(M,T,vs){const m=M*u;let s=0,h=0.05;for(let v=vs;v<vs+20000;v+=h)s+=h*(f(m,T,v)+f(m,T,v+h))/2;return s}
for(const [g,M] of [['N2',28.014],['H2',2.016],['He',4.0026]]){const s=sp(M,300);console.log(g,'300K vp/mean/rms',s.vp.toFixed(1),s.mean.toFixed(1),s.rms.toFixed(1))}
const p300=tailNum(28.014,300,1500),p330=tailNum(28.014,330,1500),p600=tailNum(28.014,600,1500);
console.log('N2 P(>1500) 300',p300.toExponential(3),'330',p330.toExponential(3),'ratio',(p330/p300).toFixed(3),'600 ratio',(p600/p300).toFixed(1),' 1/p300',(1/p300).toFixed(0));
console.log('N2 P(>1000) 330/300',(tailNum(28.014,330,1000)/tailNum(28.014,300,1000)).toFixed(3));
console.log('H2 P(>1500) 300',tailNum(2.016,300,1500).toFixed(4));
{const m=28.014*u,x2=m*1500**2/(2*k*300);console.log('density ratio f330/f300 at 1500',(f(m,330,1500)/f(m,300,1500)).toFixed(3),' x^2',x2.toFixed(2))}
console.log('sqrt1.1-1',(Math.sqrt(1.1)-1).toFixed(4),' KE300',(1.5*k*300).toExponential(3));
console.log('N2 mass 28u',(28*u).toExponential(4),' 2mv',(2*4.65e-26*500).toExponential(3));
console.log('vrms with 4.65e-26',Math.sqrt(3*k*300/4.65e-26).toFixed(1),' /343',(517/343).toFixed(3));
console.log('n per m3',(101325/(k*300)).toExponential(3));
console.log('collisions/s',(476/65e-9).toExponential(3));
const N1=476/65e-9;for(const [lab,t] of [['1 s',1],['1 min',60],['1 h',3600]])console.log('rw',lab,(65e-9*Math.sqrt(N1*t)*100).toFixed(2),'cm');
console.log('H2/N2 vp',(sp(2.016,300).vp/sp(28.014,300).vp).toFixed(2));
console.log('293->313',((313.15/293.15-1)*100).toFixed(1),'%');
// self-check
console.log('SC1 sqrt(28/4)',Math.sqrt(7).toFixed(3),' He rms',sp(4.0026,300).rms.toFixed(0),' 517*sqrt7',(517*Math.sqrt(7)).toFixed(0));
console.log('SC2 rms600',sp(28.014,600).rms.toFixed(1),' sqrt2',Math.SQRT2.toFixed(3));
