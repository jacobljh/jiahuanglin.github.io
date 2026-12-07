// merit-order dispatch prototype for energy 07
function shape(h){ // two-peak daily profile, max ~1
  return 0.80 + 0.13*Math.cos(2*Math.PI*(h-19.5)/24) + 0.07*Math.cos(4*Math.PI*(h-10.5)/24);
}
var SH=[];for(var h=0;h<24;h++)SH.push(shape(h));var mx=Math.max.apply(null,SH),mn=Math.min.apply(null,SH);
function demand(h,peak){return peak*SH[h]/mx;}
function solar(h,cap){var x=h+0.5;if(x<6||x>18)return 0;return cap*Math.sin(Math.PI*(x-6)/12);}
// fleet: name, GW, mcLo, mcHi (元/度, 示意)
function fleet(coalOut){return [
 {k:'nuc',gw:20,lo:0.05,hi:0.05,must:true},
 {k:'hyd',gw:10,lo:0.0,hi:0.0,must:true},
 {k:'coal',gw:50-(coalOut?10:0),lo:0.25,hi:0.40},
 {k:'ccgt',gw:20,lo:0.45,hi:0.55},
 {k:'peak',gw:15,lo:0.90,hi:1.30}];}
function run(peak,cap,coalOut){
  var F=fleet(coalOut),rows=[],pmax=0,pmin=9,peakH=0,shortH=0,curt=0,ramp=0,prevNet=null;
  for(var h=0;h<24;h++){
    var d=demand(h,peak),s=solar(h,cap),rem=d,row={d:d,disp:{},price:0,short:0};
    // must-run first
    rem-=20;row.disp.nuc=20;rem-=10;row.disp.hyd=10;
    var su=Math.min(s,Math.max(0,rem));row.disp.sol=su;curt+=s-su;rem-=su;
    var price= s-su>0.01?0:(rem<=0.001?0.05:null);
    var net=d-s;if(prevNet!==null)ramp=Math.max(ramp,net-prevNet);prevNet=net;
    for(var i=2;i<F.length;i++){var u=F[i],g=Math.min(u.gw,Math.max(0,rem));row.disp[u.k]=g;
      if(g>0.001){price=u.lo+(u.hi-u.lo)*g/u.gw;if(u.k==='peak')peakH++;}rem-=g;}
    if(rem>0.001){row.short=rem;shortH++;price=5;}
    if(price===null)price=0.05;
    row.price=price;pmax=Math.max(pmax,price);pmin=Math.min(pmin,price);rows.push(row);
  }
  return {rows:rows,pmax:pmax,pmin:pmin,peakH:peakH,shortH:shortH,curt:curt,ramp:ramp};
}
var cases=[[100,0,0],[100,40,0],[100,80,0],[120,40,0],[100,40,1],[112,0,0],[115,40,1]];
cases.forEach(function(c){var r=run(c[0],c[1],c[2]);
 console.log(c.join('/'),'pmax',r.pmax.toFixed(2),'pmin',r.pmin.toFixed(2),'peakH',r.peakH,'shortH',r.shortH,'curt',r.curt.toFixed(1),'ramp',r.ramp.toFixed(1),
 'prices',r.rows.map(function(x){return x.price.toFixed(2)}).join(' '));});
console.log('shape min/max',mn/mx, SH.map(function(x){return (x/mx).toFixed(2)}).join(' '));
