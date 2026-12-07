function lam(h, base){ var g=function(mu,s){return Math.exp(-0.5*Math.pow((h-mu)/s,2));}; return base*(0.25+0.9*g(12.3,0.9)+0.75*g(15.5,1.2)+0.35*g(19,1.3)); }
// Sakasegawa approx for G/G/c: Wq = rho^(sqrt(2(c+1))-1)/(c(1-rho)) * s * (ca2+cs2)/2
function run(base, c, s, cs, patience){
  var mu = 3600/s, cap = c*mu, Q=0, dt=1/60, arr=0, served=0, lost=0, maxW=0, peakRho=0;
  for(var h=8; h<22-1e-9; h+=dt){
    var L = lam(h, base), rho = Math.min(0.995, L/cap); peakRho=Math.max(peakRho, L/cap);
    var wq = Math.pow(rho, Math.sqrt(2*(c+1))-1)/(c*(1-rho)) * (s/60) * (1+cs*cs)/2; // minutes
    if(L >= cap*0.995) Q += (L-cap*0.995)*dt; else Q = Math.max(0, Q - (cap*0.995-L)*dt);
    var W = wq + Q/cap*60 + s/60;  // total minutes from order to cup
    var a = L*dt; arr += a;
    var give = W > patience ? Math.min(0.9, (W-patience)/patience) : 0;
    lost += a*give; served += a*(1-give); maxW = Math.max(maxW, W);
  }
  return {cap:cap, arr:arr, served:served, lost:lost, maxW:maxW, peakRho:peakRho};
}
var P=15;
[['手工 2人 90s cs1',70,2,90,1.0],['手工 3人 90s cs1',70,3,90,1.0],['标准化 2人 60s cs.4',70,2,60,0.4],['标准化 2人 60s cs1',70,2,60,1.0],['高峰更猛 base90 标准化 2人60s',90,2,60,0.4],['base90 3人60s',90,3,60,0.4]].forEach(function(r){
  var o=run(r[1],r[2],r[3],r[4],P); console.log(r[0].padEnd(28),'cap',o.cap.toFixed(0),'peakρ',o.peakRho.toFixed(2),'arr',o.arr.toFixed(0),'lost',o.lost.toFixed(0),'maxW',o.maxW.toFixed(1)+'min');
});
