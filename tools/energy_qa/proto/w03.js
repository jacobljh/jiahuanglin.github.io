// 03 英格兰的影子森林 — prototype
// shadow forest A(acres) = coal_t * E_COAL / (yield_t_per_acre * E_WOOD)
var E_COAL = 25.8, E_WOOD = 16;           // GJ/t: IPCC 2006 other bituminous; WNA firewood dry
var ACRE = 4046.86, YR = 31.536e6;         // m2 (definition), s/yr (8760 h)
var ENG = 32e6;                            // acres, Wrigley-derived England (~129,500 km2)
var LT = 1.016;                            // long ton -> tonne (definition)
var ANCH = [[1700, 2.5], [1800, 15], [1854, 64.7*LT], [1860, 84.0*LT], [1870, 110.4*LT], [1880, 147.0*LT], [1890, 181.6*LT], [1900, 225.2*LT]]; // Mt
var WRIG = [[1700, 2.5e6], [1750, 4.3e6], [1800, 11.2e6], [1850, 48.1e6]];
function coal(y){ // Mt, log-linear
  for(var i = 0; i < ANCH.length - 1; i++){ var a = ANCH[i], b = ANCH[i+1];
    if(y <= b[0]){ var f = (y - a[0])/(b[0] - a[0]); return a[1]*Math.pow(b[1]/a[1], f); } }
  return ANCH[ANCH.length-1][1];
}
function acres(y, yl){ return coal(y)*1e6*E_COAL/(yl*E_WOOD); }
function pForest(yl){ return yl*E_WOOD*1e9/(ACRE*YR); }
function cross(yl){ for(var y = 1700; y <= 1900; y += 0.1) if(acres(y, yl) >= ENG) return Math.round(y); return null; }
console.log('England km2', (ENG*ACRE/1e6).toFixed(0));
[1, 1.5, 2].forEach(function(yl){
  console.log('\nyield', yl, 't/acre  forest W/m2', pForest(yl).toFixed(3), ' acres per t coal', (E_COAL/(yl*E_WOOD)).toFixed(3), ' cross', cross(yl));
  [1700, 1750, 1800, 1825, 1850, 1852, 1854, 1875, 1900].forEach(function(y){
    var A = acres(y, yl); console.log('  ', y, 'coal', coal(y).toFixed(1), 'Mt  area', (A*ACRE/1e6/1e4).toFixed(2), '万km2  ratio', (A/ENG).toFixed(3));
  });
});
console.log('\nWrigley England dots ratio', WRIG.map(function(w){ return w[0] + ':' + (w[1]/ENG).toFixed(3); }).join(' '));
console.log('Wrigley check 1700 England 2.2 Mt -> Macres at 1.5:', (2.2*E_COAL/(1.5*E_WOOD)).toFixed(2));
// engines
var ENG_ETA = [['纽科门', 0.005], ['瓦特', 0.02], ['康沃尔式', 0.11], ['今天的汽轮机电站', 0.45]];
var MUSCLE = 0.25, CROP = 0.5; // muscle efficiency [~]; crops W/m2 (MacKay plants 0.5)
var humanM2perW = 1/(MUSCLE*CROP);
console.log('\nmuscle land per kW (km2)', (humanM2perW*1000/1e6).toFixed(4));
[1, 1.5, 2].forEach(function(yl){
  console.log('yield', yl);
  ENG_ETA.forEach(function(e){
    var coalT = 8760*3.6/e[1]/E_COAL/1000; // t per kW-year (MJ -> kg -> t)
    var kgPerKWh = 3.6/(e[1]*E_COAL);
    var forestKm2 = 1000/(e[1]*pForest(yl))/1e6;
    console.log('  ', e[0], 'coal t/kW-yr', coalT.toFixed(1), ' kg/kWh', kgPerKWh.toFixed(2), ' forest km2/kW', forestKm2.toFixed(4), ' x muscle', (forestKm2/(humanM2perW*1000/1e6)).toFixed(1));
  });
});
// seam arithmetic: anthracite 36.3 GJ/m3, 1 m seam (示意)
[0.095, 0.188, 0.254].forEach(function(p){ console.log('seam 1 m = forest years at', p, 'W/m2:', (36.3e9/(p*YR)).toFixed(0)); });
[1, 10].forEach(function(n){ var w = 36.3e9/(n*YR); console.log('dig 1 m seam in', n, 'yr ->', w.toFixed(0), 'W/m2 = x', (w/0.188).toFixed(0), 'forest(0.188)', ' x', (w/0.254).toFixed(0), '-', (w/0.095).toFixed(0)); });
// densities
console.log('coal/wood by mass', (25.8/16).toFixed(2), (25.8/19).toFixed(2), ' by volume anthracite/logs', (36.3/7.4).toFixed(1), '-', (36.3/5.2).toFixed(1));
// carnot reminders (from 01)
function carnot(th, tc){ return 1 - (tc + 273.15)/(th + 273.15); }
console.log('carnot 100/30', carnot(100, 30).toFixed(3), ' newcomen share of limit', (0.005/carnot(100,30)).toFixed(3), ' 600/30', carnot(600,30).toFixed(3), ' 45% share', (0.45/carnot(600,30)).toFixed(2));
// duty ratios
console.log('duty ratios watt/newcomen', (25/7).toFixed(1), ' hp/newcomen', (65/7).toFixed(1), ' eff ratio 45/0.5', 0.45/0.005);
// labourers in 1 kW
console.log('labourers per kW', (1000/75).toFixed(1));
