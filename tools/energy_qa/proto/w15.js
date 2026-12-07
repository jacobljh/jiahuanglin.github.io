function run(k,t0,L){var x=0,res={},sh=null,xh=null,rows=[];
 for(var t=2010;t<=2070;t++){var s=1/(1+Math.exp(-k*(t-t0)));x=x*(1-1/L)+s/L;rows.push([t,s,x]);
  if(sh===null&&s>=0.5)sh=t;if(xh===null&&x>=0.5)xh=t;}
 var r=rows.filter(function(z){return z[0]==2024||z[0]==2025||z[0]==2050||z[0]==2030;});
 return {sh:sh,xh:xh,lag:xh&&sh?xh-sh:null,r:r.map(function(z){return z[0]+':'+(100*z[1]).toFixed(1)+'/'+(100*z[2]).toFixed(1)}).join(' ')};}
console.log('world car',JSON.stringify(run(0.288,2028.8,15)));
console.log('china car',JSON.stringify(run(0.32,2024.4,15)));
console.log('china car L12',JSON.stringify(run(0.32,2024.4,12)));
console.log('coal',JSON.stringify(run(0.15,2035,40)));
console.log('heat',JSON.stringify(run(0.2,2035,20)));
