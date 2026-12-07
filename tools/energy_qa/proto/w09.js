var E0=42;
function run(B,d,plat){var cum=0,yr=null,tenth=null,C2100=0,path=[];
 for(var k=0;k<75;k++){var Y=2026+k;var e=plat&&k<5?E0:E0*Math.pow(1-d,plat?k-5+ (k>=5?1:0):k);
  if(plat&&k>=5)e=E0*Math.pow(1-d,k-4);
  var prev=cum;cum+=e;if(yr===null&&cum>B)yr=Y;if(tenth===null&&e<=E0*0.1)tenth=Y;path.push(cum);}
 return {yr:yr,C:cum,dT:0.45*cum/1000,lo:0.27*cum/1000,hi:0.63*cum/1000,tenth:tenth};}
[[130,0,0],[130,0.05,0],[130,0.10,0],[170,0.05,0],[1100,0.0,0],[1100,0.03,0],[1100,0.05,0],[1100,0.05,1],[1100,0.07,0],[130,0.33,0]].forEach(function(c){var r=run(c[0],c[1],c[2]);console.log(c.join('/'),JSON.stringify(r));});
