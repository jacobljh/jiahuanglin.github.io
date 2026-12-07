// variant search for w09
function mk(cfg){
  function Y(a){ return cfg.y0 + cfg.y1*Math.pow(95 - a, 2); }
  function parts(h, a, rule){
    var y = Y(a);
    var hz = cfg.k * h*h * (y/20) * (rule ? cfg.rc : 1);
    var coup = 1 - Math.pow(1 - hz, y);
    var crisis = (cfg.fl + cfg.cm*Math.pow(1-h, 2)) * (rule ? cfg.rk : 1);
    return {y:y, coup:coup, crisis:crisis, total:1-(1-coup)*(1-crisis)};
  }
  function best(a, rule){ var bh=0,bp=9; for(var i=0;i<=100;i++){var h=i/100,p=parts(h,a,rule).total; if(p<bp-1e-12){bp=p;bh=h;}} return {h:bh,p:bp}; }
  return {Y:Y, parts:parts, best:best};
}
var f = function(x){ return (x*100).toFixed(1); };
var cfgs = [
  {name:'A', y0:3, y1:0.011, k:0.04, rc:0.5, fl:0.10, cm:0.5, rk:0.35},
  {name:'B', y0:3, y1:0.011, k:0.03, rc:0.5, fl:0.10, cm:0.5, rk:0.35},
  {name:'C', y0:2, y1:0.010, k:0.04, rc:0.4, fl:0.12, cm:0.48, rk:0.3},
];
cfgs.forEach(function(c){
  var m = mk(c); console.log('cfg', c.name);
  [40,50,60,65,70,75,80,90].forEach(function(a){
    var b=m.best(a,false), r=m.best(a,true), pb=m.parts(b.h,a,false);
    console.log(' a',a,'Y',m.Y(a).toFixed(1),'| h*',b.h.toFixed(2),'P*',f(b.p),'(coup',f(pb.coup),'crisis',f(pb.crisis)+')','h0',f(m.parts(0,a,false).total),'h.9',f(m.parts(0.9,a,false).total),'h1',f(m.parts(1,a,false).total),'| rule h*',r.h.toFixed(2),'P*',f(r.p));
  });
});
