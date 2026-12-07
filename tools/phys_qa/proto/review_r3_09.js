// reviewer r3: independent re-check of lesson 09 (RK4, dt 0.2 ms, same model formulas) + prose arithmetic
const G=9.80665,M=0.0459,R=0.02135,A=Math.PI*R*R,RHO=1.2;
function acc(vx,vy,w){const v=Math.hypot(vx,vy),S=R*Math.abs(w)/v,kD=0.5*RHO*(0.22+0.6*S)*A/M,kL=Math.sign(w)*0.5*RHO*0.5*(1-Math.exp(-3*S))*A/M;return[-kD*v*vx-kL*v*vy,-G-kD*v*vy+kL*v*vx]}
function fly(v0,deg,rpm){const w=rpm*2*Math.PI/60,th=deg*Math.PI/180,dt=2e-4;let s=[0,0,v0*Math.cos(th),v0*Math.sin(th)],t=0;
 const f=(s)=>{const a=acc(s[2],s[3],w);return[s[2],s[3],a[0],a[1]]};
 while(t<30){const k1=f(s),k2=f(s.map((x,i)=>x+dt/2*k1[i])),k3=f(s.map((x,i)=>x+dt/2*k2[i])),k4=f(s.map((x,i)=>x+dt*k3[i]));const n=s.map((x,i)=>x+dt/6*(k1[i]+2*k2[i]+2*k3[i]+k4[i]));if(n[1]<0){const fr=s[1]/(s[1]-n[1]);return{R:s[0]+(n[0]-s[0])*fr,T:t+dt*fr}}s=n;t+=dt}}
for(const [d,r] of [[38,0],[11,0],[11,2700],[11,9000],[11,-3000],[22,2700]]){const o=fly(75,d,r);console.log(`75 m/s ${d}° ${r} rpm: R ${o.R.toFixed(1)} m, T ${o.T.toFixed(2)} s`)}
let b0={d:0,R:0},b1={d:0,R:0};for(let d=4;d<=50;d++){const a=fly(75,d,0).R,b=fly(75,d,2700).R;if(a>b0.R)b0={d,R:a};if(b>b1.R)b1={d,R:b}}
console.log('best no spin',b0,'best 2700',b1);
console.log('vac 38°',(75*75*Math.sin(76*Math.PI/180)/G).toFixed(1),'vac 11°',(75*75*Math.sin(22*Math.PI/180)/G).toFixed(1));
{const w=2700*2*Math.PI/60,S=R*w/75,kL=0.5*RHO*0.5*(1-Math.exp(-3*S))*A/M;console.log('lift/weight at launch 2700',(kL*75*75/G).toFixed(3))}
console.log('588/0.05',588/0.05,'588/1e-4',588/1e-4,'60*9.81',60*9.81);
console.log('10 m water',1000*9.81*10,'atm column',(101325/(1000*G)).toFixed(3),'3 m',1000*9.81*3,'frac',(29430/101325).toFixed(3),'per cm2',101325/1e4);
console.log('q 40 m/s',0.5*1.2*1600,'frac atm',(960/101325*100).toFixed(2),'%','kg eq',(960/9.81).toFixed(1));
console.log('20 m abs',101325+1000*G*20,'atm',((101325+1000*G*20)/101325).toFixed(3));
