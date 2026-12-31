// w13: Sabine T = 0.161 V/(A0 + N a). a = 0.4 m2/person mid-high, 0.1 at 125 Hz.
const K=.161;
function m(V,A0,N,a){const A=A0+N*a,T=K*V/A,T0=K*V/A0;return{A,T,T0,cut:1-T/T0,left:Math.pow(10,-6*.25/T),dB:-10*Math.log10(A/A0)}}
module.exports={m};
if(require.main===module){for(const [t,...x] of [['empty',120000,4500,0,.4],['half',120000,4500,6000,.4],['full mid',120000,4500,12000,.4],['full low',120000,4500,12000,.1],['treated empty',120000,9700,0,.4],['treated full',120000,9700,12000,.4]]){const r=m(...x);console.log(t,r.T.toFixed(2),'cut%',(100*r.cut).toFixed(0),'left%',(100*r.left).toFixed(0),'dB',r.dB.toFixed(1))}
console.log('gates',12000/660,12000/660/1.5)}
