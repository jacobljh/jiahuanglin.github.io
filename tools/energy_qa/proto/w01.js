// 01 卡诺上限: eta_C = 1 - Tc/Th (K); eta = k*eta_C; waste per 100 fuel = 100(1-eta)
// split waste: unavoidable (Carnot) = 100(1-eta_C), engineering = 100(eta_C - eta)
var K0 = 273.15;
function carnot(th, tc){ return 1 - (tc + K0)/(th + K0); }
var PRE = [ // name, Th °C, real eta (FACTS_physics §B), Th source
  ['早期蒸汽机', 100, 0.005, '示意'],
  ['核电站', 300, 0.33, '示意'],
  ['超超临界煤电', 600, 0.45, 'FACTS 600–610'],
  ['燃气联合循环', 1400, 0.62, '示意']
];
var TC = 30;
PRE.forEach(function(p){
  var ec = carnot(p[1], TC), k = p[2]/ec;
  console.log(p[0], 'Th', p[1], 'carnot', (ec*100).toFixed(1)+'%', 'real', (p[2]*100).toFixed(1)+'%', 'k', k.toFixed(3),
    'waste', (100*(1-p[2])).toFixed(1), 'unavoid', (100*(1-ec)).toFixed(1), 'eng', (100*(ec-p[2])).toFixed(1));
});
console.log('--- curve at Tc=30');
[100,200,300,400,500,600,800,1000,1200,1400,1500].forEach(function(t){ console.log(t, (carnot(t,30)*100).toFixed(1), '+100 →', ((carnot(t+100,30)-carnot(t,30))*100).toFixed(1)); });
console.log('--- Tc effect at Th=300 and 600');
[0,10,20,30,40].forEach(function(c){ console.log('Tc', c, 'Th300', (carnot(300,c)*100).toFixed(1), 'Th600', (carnot(600,c)*100).toFixed(1)); });
console.log('--- exergy of heat vs env 20 °C');
[40,100,300,600,1000].forEach(function(t){ console.log(t, (carnot(t,20)*100).toFixed(1)); });
console.log('--- heat pump ideal COP Th/(Th-Tc): 35 from 0 and -15');
[[35,0],[35,-15],[35,-6],[55,0]].forEach(function(a){ var th=a[0]+K0, tc=a[1]+K0; console.log(a, (th/(th-tc)).toFixed(2)); });
console.log('--- primary: 100 TWh elec at 33% → ', (100/0.33).toFixed(0), '; at 45% →', (100/0.45).toFixed(0), '; 62% →', (100/0.62).toFixed(0));
