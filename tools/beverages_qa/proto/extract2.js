// v2: rate k = pi^2 D f(T) / r^2, f(T) = exp(-EA*(1/T - 1/366.15)) empirical (cold ~1/80 of 93C, Fuller&Rao 6-7h equilibrium)
var EA = 6440;
function f(Tc){ return Math.exp(-EA*(1/(Tc+273.15) - 1/366.15)); }
function gate(c,Tc){ var x=Math.max(0,Math.min(1,(Tc-20)/73)); return c.g20+(1-c.g20)*x; }
var COFFEE=[ {n:'咖啡因',A:1.2,D:3.0e-10,g20:1.0},{n:'酸与糖',A:6.5,D:3.0e-10,g20:0.7},{n:"苦味物",A:7.0,D:1.1e-10,g20:0.85},{n:"重的大分子",A:14.0,D:4.0e-11,g20:0.6}];
var TEA=[ {n:"鲜",A:4.0,D:9.0e-11,g20:0.95},{n:"咖啡因",A:3.5,D:6.7e-11,g20:0.6},{n:"儿茶素",A:18,D:4.0e-11,g20:0.4},{n:"重",A:10,D:1.5e-11,g20:0.35}];
function run(cls,r,T,t){ var R=r/1000, out=[], ey=0; cls.forEach(function(c){ var k=Math.PI*Math.PI*c.D*f(T)/(R*R); var F=(1-Math.exp(-k*t))*gate(c,T); out.push(F); ey+=c.A*F;}); return {ey:ey,F:out}; }
function show(lbl,cls,r,T,t){ var o=run(cls,r,T,t); console.log(lbl.padEnd(22),'EY',o.ey.toFixed(1),o.F.map(function(x){return (x*100).toFixed(0)}).join(' / ')); }
console.log('f(20)',f(20).toFixed(4),'f(80)',f(80).toFixed(3),'f(100)',f(100).toFixed(3));
show('pour 0.35 93 3min',COFFEE,0.35,93,180);
show('esp 0.15 93 27s',COFFEE,0.15,93,27);
show('press 0.5 93 4min',COFFEE,0.5,93,240);
show('cold 0.5 20 7h',COFFEE,0.5,20,7*3600);
show('cold 0.5 20 12h',COFFEE,0.5,20,12*3600);
show('cold 0.5 20 22h',COFFEE,0.5,20,22*3600);
show('fine .175 93 3min',COFFEE,0.175,93,180);
show('fine .15 93 10min',COFFEE,0.15,93,600);
show('coarse .5 93 1min',COFFEE,0.5,93,60);
show('pour 0.35 87 3min',COFFEE,0.35,87,180);
console.log('-- tea (whole leaf r=0.5)');
[30,180,300,900].forEach(function(t){ show('tea 100C '+t+'s',TEA,0.5,100,t); });
show('tea 80C 3min',TEA,0.5,80,180);
show('tea 50C 2min',TEA,0.5,50,120);
show('tea 80C 2min',TEA,0.5,80,120);
show('tea cold 4C 8h',TEA,0.5,4,8*3600);
show('teabag .15 100 3min',TEA,0.15,100,180);
console.log('-- presets');
show('esp .13 93 27s',COFFEE,0.13,93,27);
show('esp .13 93 25s',COFFEE,0.13,93,25);
show('press .42 93 4min',COFFEE,0.42,93,240);
show('cold .5 20 16h',COFFEE,0.5,20,16*3600);
show('pour .35 93 3min',COFFEE,0.35,93,180);
show('pour half .175',COFFEE,0.175,93,180);
show('pour 80C',COFFEE,0.35,80,180);
show('pour 87C 3.5min',COFFEE,0.35,87,210);
