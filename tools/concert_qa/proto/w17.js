// w17: segment d, hoard k, join phase, outages; delay=k*d+phase, slack=delay-d
function rng(seed){var h=seed>>>0;h=Math.imul(h^(h>>>16),0x45d9f3b);h=Math.imul(h^(h>>>16),0x45d9f3b);h=(h^(h>>>16))>>>0;var f=function(){h=(1664525*h+1013904223)>>>0;return h/4294967296;};f();return f;}
var T=600;
var OUT=(function(){var R=rng(17),a=[],i;for(i=0;i<8;i++)a.push({t:40+i*70+30*R(),u:0.25+0.6*R()});a[4].u=1;return a;})();
function sim(d,k,wait,J,h){
  var ph=wait?0:d/2,S=0,n=0,ev=[],m;
  for(m=0;;m++){
    var done=(m+1)*d,A=done,i;if(done>T)break;
    for(i=0;i<OUT.length;i++){var a=OUT[i].t,b=a+OUT[i].u*J;if(done>=a&&done<b)A=b;}
    var nd=ph+k*d+m*d+S;
    if(A>nd+1e-9){ev.push([nd,A]);n++;S+=A-nd;}
  }
  var d0=k*d+ph;return{d0:d0+h,slack:d0-d,n:n,S:S,d1:d0+h+S,ev:ev};
}
module.exports={sim,OUT};
if(require.main===module){
 console.log(OUT.map(o=>o.t.toFixed(0)+':'+o.u.toFixed(2)).join(' '));
 for(const a of [[4,3,0,8,0],[4,1,0,8,0],[4,1,1,8,0],[4,2,0,8,0],[6,3,0,8,0],[1,3,0,8,0],[1,12,0,8,0],[4,3,0,16,0],[4,5,0,16,0],[4,1,0,16,0],[4,3,0,0,0],[4,3,0,8,10],[4,1,1,0,0]]){const x=sim(...a);console.log(a.join(','),'delay',x.d0,'slack',x.slack,'stalls',x.n,x.S.toFixed(1),'end',x.d1.toFixed(1))}
}
