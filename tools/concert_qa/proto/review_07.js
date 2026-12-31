// Independent re-derivation for lesson 07: closed forms (geometric series), no loop.
// phi' = phi + A(c tau - k phi) => phi_n = (c/k) tau (1-(1-Ak)^n); k=0 => phi_n = n A c tau.
const A=.1,N=128;
function f(D,bpm,c,k){const tau=2*D/343*1e3,P=6e4/bpm,q=1-A*k;
 const lag=k?c/k*tau*(1-q**N):N*A*c*tau, last=A*c*tau*q**(N-1);
 console.log(`D${D} ${bpm}BPM c${c} k${k}: tau ${tau.toFixed(0)} = ${(tau/P).toFixed(2)} beat, tempo ${(6e4/(P+last)).toFixed(1)}, lag ${lag.toFixed(0)} ms = ${(lag/P).toFixed(2)} beat`)}
[[80,120,.5,0],[80,120,0,0],[80,120,.2,0],[80,120,.2,.5],[80,120,.1,.5],[10,120,.1,0],[80,140,.2,.5]].forEach(a=>f(...a));
console.log('one beat at BPM',(6e4/(160/343*1e3)).toFixed(1),'| 170ms',(.17*343).toFixed(1),'m',(170/500).toFixed(2),'beat | 5m',(5/.343).toFixed(1),'| 200m',(200/.343).toFixed(0),'| 77ms',(77*.343).toFixed(1),'m | 60m',(60/.343).toFixed(0),(60/.343/600).toFixed(2),(120/.343).toFixed(0),(120/.343/600).toFixed(2),'| +6dB x',(10**.6).toFixed(2),'| 5ms',(5*.343).toFixed(2),'m');
