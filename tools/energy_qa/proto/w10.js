var Ee=8.76e12*3.6e6/1e12; // TJ? compute in J
var EJ=8.76e9*3.6e6; // 8.76 TWh = 8.76e9 kWh * 3.6e6 J = 3.1536e16 J
var F=[['coal',25.8e6,0.38],['oil',42.3e6,0.38],['gas',48.0e6,0.55],['natU',500e9,0.33],['enr',3900e9,0.33]];
F.forEach(function(f){console.log(f[0],(EJ/f[2]/f[1]/1000).toFixed(1),'t');});
function crf(r,n){var a=Math.pow(1+r,n);return r*a/(a-1);}function idc(r,T){return T<=1?1:(Math.pow(1+r,T)-1)/(r*T);}
function cap(K,r,T){return K*idc(r,T)*crf(r,60)/(8.76*0.9);}
[[8000,.07,5],[8000,.07,7],[8000,.07,10],[8000,.07,15],[8000,.03,7],[8000,.10,7],[8000,.10,15],[4000,.07,5],[12000,.07,12]].forEach(function(c){var a=cap(c[0],c[1],c[2]),b=cap(c[0],c[1],c[2]+1);console.log(c.join('/'),a.toFixed(1),'idcshare',(100*(1-1/idc(c[1],c[2]))).toFixed(0)+'%','+1yr',(b-a).toFixed(1));});
