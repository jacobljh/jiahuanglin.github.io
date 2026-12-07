// w09.js — prototype for 09_islam widget 「同一条规则，不同的白天」 + prose / self-check numbers.
// Sun geometry (math, free): δ(d) = −23.44°·cos(2π(d+10)/365); H(h) = arccos[(sin h − sin φ sin δ)/(cos φ cos δ)] clamped.
// fasting hours = [H(−0.833°) + H(−α)]/15 ; if the sun never gets α below the horizon, H(−α)=180 (model convention:
// "dawn" taken at the sun's lowest point) and the day is flagged 无黎明.  Month = 30 days (示意), drift 10.88 d/yr.
'use strict';
const r = Math.PI / 180;
function day(lat, d, a) {
  const dec = -23.44 * Math.cos(2 * Math.PI * (d + 10) / 365), L = lat * r, D = dec * r;
  const H = alt => { const c = (Math.sin(alt * r) - Math.sin(L) * Math.sin(D)) / (Math.cos(L) * Math.cos(D)); return c <= -1 ? 180 : c >= 1 ? 0 : Math.acos(c) / r; };
  const hs = H(-0.833), hd = H(-a); return { fast: (hs + hd) / 15, noDawn: hd >= 180 };
}
const YEAR = 365.2422, LUNAR = 354.367, DRIFT = YEAR - LUNAR, CYCLE = YEAR / DRIFT;
console.log('drift', DRIFT.toFixed(2), 'cycle', CYCLE.toFixed(1), 'half', (CYCLE / 2).toFixed(1));
function yearStats(lat, a) { let mn = 99, mx = 0, nd = 0, mxD = 0; for (let d = 0; d < 365; d++) { const x = day(lat, d, a); mn = Math.min(mn, x.fast); mx = Math.max(mx, x.fast); if (x.noDawn) nd++; else mxD = Math.max(mxD, x.fast); } return { mn, mx, nd, mxD }; }
function month(lat, start, a) { let s = 0, mx = 0, mn = 99, nd = 0; for (let i = 0; i < 30; i++) { const d = ((Math.round(start) - 1 + i) % 365 + 365) % 365; const x = day(lat, d, a); s += x.fast; mx = Math.max(mx, x.fast); mn = Math.min(mn, x.fast); if (x.noDawn) nd++; } return { avg: s / 30, mx, mn, nd }; }
for (const a of [18, 15]) for (const lat of [0, 21.4, 40, 51.5, 60]) { const y = yearStats(lat, a); console.log(`α=${a} lat ${lat}: ${y.mn.toFixed(1)}–${y.mx.toFixed(1)} h; no-dawn days ${y.nd}; max among dawn days ${y.mxD.toFixed(1)}`); }
// months centred on solstices (start day = centre-15) ; doy here is 1-based start
for (const lat of [0, 21.4, 51.5, 60]) {
  const su = month(lat, 172 - 15 + 1, 18), wi = month(lat, 355 - 15 + 1, 18);
  console.log(`lat ${lat}: summer month avg ${su.avg.toFixed(1)} (max ${su.mx.toFixed(1)}, nodawn ${su.nd}) | winter month avg ${wi.avg.toFixed(1)} (min ${wi.mn.toFixed(1)})`);
}
// default start for presets: day 160 (early June) ; 33-year strip at 51.5
const S0 = 160;
for (const lat of [0, 21.4, 51.5, 60]) { const m = month(lat, S0, 18); console.log(`preset start ${S0} lat ${lat}: avg ${m.avg.toFixed(1)} max ${m.mx.toFixed(1)} nodawn ${m.nd}`); }
let strip = []; for (let k = 0; k <= 33; k++) { const st = ((S0 - 1 - DRIFT * k) % 365 + 365) % 365 + 1; strip.push(month(51.5, st, 18).avg.toFixed(1)); }
console.log('51.5 strip from start 160:', strip.join(' '));
// after 17 years (half cycle), start shifts by 17*10.88 = 184.9 days
const st17 = ((S0 - 1 - DRIFT * 17) % 365 + 365) % 365 + 1; console.log('start after 17 yrs', st17.toFixed(1), 'avg 51.5', month(51.5, st17, 18).avg.toFixed(1), 'avg 0', month(0, st17, 18).avg.toFixed(1));
// self-check: 30 days * difference summer vs winter at 51.5
const su = month(51.5, 172 - 15 + 1, 18).avg, wi = month(51.5, 355 - 15 + 1, 18).avg;
console.log('Q month total hours summer', (30 * su).toFixed(0), 'winter', (30 * wi).toFixed(0), 'diff', (30 * (su - wi)).toFixed(0));
console.log('Q equator summer vs winter month', month(0, 158, 18).avg.toFixed(2), month(0, 341, 18).avg.toFixed(2));
// dawn angle effect at 51.5 summer
for (const a of [15, 16, 17, 18]) { const m = month(51.5, 158, a); const y = yearStats(51.5, a); console.log(`α=${a} 51.5 summer month avg ${m.avg.toFixed(1)}, nodawn days/yr ${y.nd}`); }
// ---- v2: no-dawn days are NOT given a fasting length (gap); averages over days with dawn only ----
function month2(lat, start, a) { let s = 0, n = 0, nd = 0, mx = 0; for (let i = 0; i < 30; i++) { const d = ((Math.round(start) - 1 + i) % 365 + 365) % 365; const x = day(lat, d, a); if (x.noDawn) nd++; else { s += x.fast; n++; mx = Math.max(mx, x.fast); } } return { avg: n ? s / n : NaN, n, nd, mx }; }
function yr2(lat, a) { let mn = 99, mx = 0, nd = 0; for (let d = 0; d < 365; d++) { const x = day(lat, d, a); if (x.noDawn) nd++; else { mn = Math.min(mn, x.fast); mx = Math.max(mx, x.fast); } } return { mn, mx, nd }; }
console.log('\n--- v2 ---');
for (const a of [18, 15]) for (const lat of [0, 21.4, 40, 51.5, 60]) { const y = yr2(lat, a); const m = month2(lat, 158, a); console.log(`α=${a} lat ${lat}: year ${y.mn.toFixed(1)}–${y.mx.toFixed(1)} nd ${y.nd} | month@158 avg ${isNaN(m.avg) ? '—' : m.avg.toFixed(1)} (dawn days ${m.n}, nd ${m.nd})`); }
for (const a of [18, 15]) { let st = []; for (let k = 0; k <= 33; k++) { const s = ((158 - 1 - DRIFT * k) % 365 + 365) % 365 + 1; const m = month2(51.5, s, a); st.push(isNaN(m.avg) ? '×' : m.avg.toFixed(1)); } console.log(`α=${a} 51.5 strip from 158:`, st.join(' ')); }
// cycle averages (34 sampled years ~ one cycle) α=15
function cycAvg(lat, a) { let s = 0, n = 0; for (let k = 0; k < 34; k++) { const st = ((158 - 1 - DRIFT * k) % 365 + 365) % 365 + 1; const m = month2(lat, st, a); if (!isNaN(m.avg)) { s += m.avg; n++; } } return s / n; }
console.log('cycle avg α=15: lat0', cycAvg(0, 15).toFixed(1), 'lat51.5', cycAvg(51.5, 15).toFixed(1));
const s17 = ((158 - 1 - DRIFT * 17) % 365 + 365) % 365 + 1; console.log('start 158 after 17 yrs ->', s17.toFixed(1), 'α=15 51.5 avg', month2(51.5, s17, 15).avg.toFixed(1), '| now', month2(51.5, 158, 15).avg.toFixed(1));
console.log('Q hours per month α=15 51.5: summer', (30 * month2(51.5, 158, 15).avg).toFixed(0), 'winter', (30 * month2(51.5, s17, 15).avg).toFixed(0));
console.log('equator month 158', month2(0, 158, 18).avg.toFixed(1), 'after 17', month2(0, s17, 18).avg.toFixed(1));
console.log('21.4 month 158 α18', month2(21.4, 158, 18).avg.toFixed(1), 'after 17', month2(21.4, s17, 18).avg.toFixed(1));
