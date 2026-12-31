// w07: phase-only follower. phi = lag behind the original grid. each beat: phi += A*(c*tau - k*phi). tau=2D/343. c=share crowd, k=share click, rest=band that follows the singer.
const A=0.1,N=128;
function m(D,bpm,c,k){const tau=2*D/343*1000,P=60000/bpm;let f=0,s=0;const tr=[0];for(let n=0;n<N;n++){s=A*(c*tau-k*f);f+=s;tr.push(f)}return{tau,tb:tau/P,tempo:60000/(P+s),phi:f,beats:f/P,s0:A*c*tau,max:Math.max(...tr)/P}}
const S=(...a)=>{const r=m(...a);console.log(a.join('/'),'tau',r.tau.toFixed(0),r.tb.toFixed(2)+'拍','tempo',r.tempo.toFixed(1),'lag',r.phi.toFixed(0)+'ms',r.beats.toFixed(2)+'拍','first',r.s0.toFixed(1))};
S(80,120,.5,0);S(80,120,0,0);S(80,120,.2,0);S(80,120,.2,.5);S(80,120,.1,.5);S(80,120,.1,0);S(10,120,.2,0);S(10,120,.2,.5);S(80,120,.2,.1);S(100,140,.5,0);S(80,129,.2,0);S(100,140,.5,.05);
console.log('170ms',.17*343,170/500,'5m',5/343*1000,'6dB',10**.6,'5ms m',.005*343,'58m',2*58/343);
