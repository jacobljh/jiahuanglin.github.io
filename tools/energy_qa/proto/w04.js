// 04 加满一次能跑多远 — prototype
// Work per km at the wheel/shaft: W(m) = A + B*m  (MJ/km), m = total moving mass (kg)
//   car/truck: A = aero (mass-independent), B*m = rolling/accel (示意 shares)
//   plane: A = 0, B = g/(L/D) (all drag ∝ weight at cruise; 示意 L/D = 17)
// Carrier carried for range R: E = R*W(m_avg)/eta ; mass mc = E/e ; volume = E/v
//   burnable (oil, LH2 fuel-only): average mass m0 + mc/2  -> mc = R(A+B m0)/(eta e) / (1 - k/2)
//   non-burnable (battery, 700-bar H2 system, tank-dominated): m0 + mc -> mc = .../(1-k)
//   k = R*B/(eta*e); k>=1 (or k/2>=1) -> impossible: each extra kg needs more than a kg
var G = 9.81;
var VEH = {
  car:   {name:'家用车', m0:1450, A:0.2736, B:1.824e-4, fuel:'gas', budgetM:null, budgetV:null},
  truck: {name:'重型卡车', m0:40000, A:1.65, B:6.15e-5, fuel:'diesel', cargo:25000},
  plane: {name:'窄体客机', m0:60000, A:0, B:G/17*1000/1e6, fuel:'jet', budgetM:19000, budgetV:24000}
};
// B for plane: N per kg = g/(L/D); per km: *1000 m -> J/km per kg; /1e6 -> MJ/km per kg
var FUEL = {gas:{n:'汽油', e:44.3, v:32.0}, diesel:{n:'柴油', e:43.0, v:35.8}, jet:{n:'航煤', e:44.1, v:35.0}};
var ETA_OIL = {car:0.20, truck:0.35, plane:0.35};
var CAR = {
  oil:  {n:'油', burn:true},
  bat:  {n:'锂电池', e:0.612, v:1.08, eta:0.80, burn:false},
  h700: {n:'压缩氢', e:5.04, v:2.88, eta:0.48, burn:false},
  lh2:  {n:'液氢', e:120, v:8.5, eta:0.48, burn:true}
};
function calc(vk, ck, R){
  var V = VEH[vk], c = CAR[ck], e, v, eta;
  if(ck === 'oil'){ var f = FUEL[V.fuel]; e = f.e; v = f.v; eta = ETA_OIL[vk]; } else { e = c.e; v = c.v; eta = c.eta; }
  var k = R*V.B/(eta*e), den = 1 - (c.burn ? k/2 : k);
  if(den <= 0.02) return {imp:true};
  var mc = R*(V.A + V.B*V.m0)/(eta*e)/den;
  var E = mc*e; // MJ
  return {imp:false, mc:mc, E:E, kwh:E/3.6, L:E/v};
}
function show(vk, R){
  var o = calc(vk,'oil',R), s = VEH[vk].name + ' ' + R + 'km: ';
  ['oil','bat','h700','lh2'].forEach(function(ck){
    var r = calc(vk, ck, R);
    s += CAR[ck].n + (r.imp ? ' IMP' : ' ' + r.mc.toFixed(0) + 'kg ' + r.L.toFixed(0) + 'L ' + r.kwh.toFixed(0) + 'kWh x' + (r.mc/o.mc).toFixed(1)) + ' | ';
  });
  console.log(s);
}
// calibration: car per 100 km
var c1 = calc('car','oil',100), b1 = calc('car','bat',100);
console.log('car gasoline L/100km', c1.L.toFixed(2), 'kWh', c1.kwh.toFixed(1), '; EV battery kWh/100km', b1.kwh.toFixed(1), '(at 100km pack)');
var b5 = calc('car','bat',500); console.log('EV 500 km kWh/100km', (b5.kwh/5).toFixed(1));
var t1 = calc('truck','oil',100); console.log('truck diesel L/100km', t1.L.toFixed(1));
var p1 = calc('plane','oil',1000); console.log('plane kerosene kg/km @1000', (p1.mc/1000).toFixed(2));
[100,200,300,500,1000].forEach(function(R){ show('car',R); });
[200,500,800,1000,2000].forEach(function(R){ show('truck',R); });
[100,200,250,500,1000,2000,5000].forEach(function(R){ show('plane',R); });
// raw ratios
console.log('raw kg ratio gasoline/cell', (44.3/0.92).toFixed(1), 'gas/pack', (44.3/0.612).toFixed(1), 'after eta (0.2 vs 0.8)', (44.3*0.2/(0.612*0.8)).toFixed(1), 'cell after eta', (44.3*0.2/(0.92*0.8)).toFixed(1));
// limits: battery impossibility range
['car','truck','plane'].forEach(function(vk){ var V=VEH[vk]; console.log(vk,'battery k=1 at R=', (0.8*0.612/V.B).toFixed(0),'km; h700 k=1 at', (0.48*5.04/V.B).toFixed(0)); });
// plane: max battery range within MTOW budget
for(var R=100;R<=1000;R+=10){ var r=calc('plane','bat',R); if(r.imp||r.mc>19000){ console.log('plane battery max range within MTOW ≈', R-10,'km'); break; } }
for(var R2=100;R2<=9000;R2+=50){ var r2=calc('plane','oil',R2); if(r2.imp||r2.mc>19000){ console.log('plane kerosene max range within MTOW ≈', R2-50,'km'); break; } }
for(var R3=100;R3<=9000;R3+=50){ var r3=calc('plane','lh2',R3); if(r3.L>24000){ console.log('plane LH2 volume exceeds tank at ≈', R3,'km'); break; } }
for(var R4=100;R4<=9000;R4+=50){ var r4=calc('plane','oil',R4); if(r4.L>24000){ console.log('plane kerosene volume exceeds tank at ≈', R4,'km'); break; } }
