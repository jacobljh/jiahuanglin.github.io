// review_r4: recompute prose + self-check numbers for biology 17–20 (light probe)
const L = Math.log, YR = 365.25;
function fs(R0, v){ v = v||0; if(R0*(1-v) <= 1) return 0; let z = 1-v; for(let i=0;i<500;i++) z = (1-v)*(1-Math.exp(-R0*z)); return z; }
function sweep(s, p0, p1){ return L((p1/(1-p1))/(p0/(1-p0)))/L(1+s); }
console.log('--17');
console.log('thr R0=2,4,15,1.3', 1-1/2, 1-1/4, 1-1/15, 1-1/1.3);
console.log('final R0=2', fs(2), 'R0=3', fs(3), 'R0=4 v=.6', fs(4,.6), 'R0=2 v=.4', fs(2,.4), 'R0=15 v=.9', fs(15,.9));
console.log('peak I R0=3 (analytic)', 1-1/3-L(3)/3, ' R0=2', 1-1/2-L(2)/2);
const t17 = sweep(0.5, 1e-6, 0.99); console.log('antibiotic sweep', t17, Math.ceil(t17), 'gens ->', Math.ceil(t17)*20/60, 'h');
console.log('--18');
const D = 1e-9, KU = 25/Math.sqrt(500);
[1e-5, 1e-3, 1e-2, 0.1, 1, 1.5].forEach(x => console.log('diff', x, 'm', x*x/(2*D), 's =', x*x/(2*D)/86400, 'd =', x*x/(2*D)/86400/YR, 'yr'));
console.log('KU', KU, 'C fibre 0.2/1.5 um', KU*Math.sqrt(.2), KU*Math.sqrt(1.5), 'Abeta 6-12', 36, 72, 'Adelta', 6, 30, 'Aalpha', 78, 120);
console.log('1 m: unmyel 1um', 1/KU, 's; squid', 1/25, 's; myel 10um', 1/60, 's; ratio', 60/25, 'area', (500/10)**2);
console.log('unmyel for 60 m/s', (60/KU)**2, 'um; for 100', (100/KU)**2, '; myel for 25', 25/6, 'for 100', 100/6);
console.log('selfcheck 10 cm myel', 0.1/60*1000, 'ms');
console.log('--19');
const H = (Nb,tb,n,m)=>{ let h=[0.75]; for(let k=1;k<=n;k++){ let x=h[k-1]*Math.pow(1-1/(2*Nb),tb); if(m) x=(1-m)*x+m*h[k-1]; h.push(x);} return h; };
let a=H(50,3,30); console.log('mid', a[10], a[20], a[30], a[30]/.75, 1-Math.pow(a[30]/.75,1/30));
console.log('small', H(25,5,30)[30], H(25,5,30)[30]/.75, 'big', H(250,5,30)[30]/.75, 'm.3', H(25,5,30,.3)[30]/.75);
console.log('Q1', 0.995**20, 0.995**40, 'Q3', 0.95**10);
console.log('generations 300k/50k/70k', 3e5/26.9, 5e4/26.9, 7e4/26.9);
console.log('--20');
[0.01,0.1,0.5,0.05].forEach(s => { const g = Math.ceil(sweep(s,.01,.99)); console.log('s',s,'g',sweep(s,.01,.99),g,'bact d',g*20/1440,'B yr',g*.5/YR,'fly yr',g*14/YR,'human yr',g*26.9); });
console.log('ratio', 26.9*YR*1440/20);
const u=(s,N)=>(1-Math.exp(-2*s))/(1-Math.exp(-4*N*s));
console.log('fix N=1e4 s=1%', u(.01,1e4), 'neutral', 1/2e4, 'ratio', u(.01,1e4)/(1/2e4), '; N=50', u(.01,50), 'neutral', 1/100);
console.log('4N N=1e4 in human yr', 4e4*26.9);
