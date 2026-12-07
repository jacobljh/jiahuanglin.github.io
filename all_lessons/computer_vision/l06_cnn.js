/* l06_cnn.js — lesson 6's two damage models on a 64 x 48 crop of the station camera (5 mm per pixel, a 320 x 240 mm
 * patch of belt where a parcel's front-left corner passes).
 *
 *   L6.crop(id, crushed, offPx, seed) -> grey image   the station's picture of one parcel (300 x 240 x 100 mm) whose
 *                       front-left corner sits offPx pixels right of the training spot (negative = further left);
 *                       crushed ones have a crushed corner of radius 60–90 mm. Rendered with packline.js.
 *   L6.layer1(grey) -> 5 maps (64 x 48)   the frozen first layer: lesson 3's Sobel filters split by sign (brightness
 *                       rising to the right, to the left, downwards, upwards; each kept only where positive: a ReLU),
 *                       and a "mid-dark" map: darker than cardboard (~138) but lighter than belt (~50), peaking at 90:
 *                       max(0, min(a − 55, 125 − a) / 35) on the 3 x 3 average a.
 *   L6.pool(maps) -> 5 maps (32 x 24)     2 x 2 max pooling, stride 2.
 *   L6.conv(P, w, b) -> {map (28 x 20), best, bx, by}   the learned 5 x 5 x 5 filter slid over every position.
 *   L6.cnnScore(grey, net) -> {p, map, bx, by, l1, pooled}   layer 1, pool, layer 2, global max, squash.
 *   L6.pixelScore(grey, net) -> p          the generic model: one knob per pixel, a weighted sum and a squash.
 *   L6.trainSet() / L6.trainPixel(set) / L6.trainCnn(set)   how the stored knobs were made (32 crops, offsets −4..+4).
 *   L6.NET  the trained knobs (pixel knobs stored as 8-bit numbers times a scale; regenerate with L6.pack).
 * Deterministic. Needs packline.js (PL).
 */
(function (root, Math, Float32Array, Float64Array) {
'use strict';
var PL = root.PL || (typeof require !== 'undefined' ? require('./packline.js') : null);
var L6 = {};
var CW = 64, CH = 48, VIEW = { x0: 80, y0: 300, w: 320, h: 240 }, K = 5, W2 = 32, H2 = 24, OW = W2 - K + 1, OH = H2 - K + 1;
L6.CW = CW; L6.CH = CH; L6.VIEW = VIEW; L6.OW = OW; L6.OH = OH; L6.K = K;
L6.RF = { input: 1, layer1: 3, pooled: 4, layer2: 12 };          // receptive fields in input pixels (see the lesson)

L6.spec = function (id, crushed, offPx) {
  var r = PL.rng(PL.hashInt(id * 13 + 3)), l = 300, w = 240;
  var p = { type: 'parcel', x: 240 + l / 2 + offPx * 5, y: 420 - w / 2, angle: 0, l: l, w: w, h: 100, seed: 1 + Math.floor(r() * 1e5),
    tone: Math.round((r() * 2 - 1) * 100) / 100, label: { u: 60, v: -50, seed: 3 }, tape: true };
  if (crushed) p.damage = { type: 'crush', where: 0.3, size: Math.round(60 + 30 * r()), seed: 1 + Math.floor(r() * 1e5) };
  return p;
};
L6.crop = function (id, crushed, offPx, seed) {
  var sc = PL.scene({ objects: [L6.spec(id, crushed, offPx)], light: PL.STATION.light });
  var sensor = {}, k;
  for (k in PL.STATION.sensor) sensor[k] = PL.STATION.sensor[k];
  sensor.seed = seed;
  return PL.gray(PL.render(sc, { w: CW, h: CH, view: VIEW, sensor: sensor }));
};

/* ── the convolutional network: frozen layer 1, pooling, one learned 5 x 5 filter, global max ── */
L6.layer1 = function (g) {
  var n = CW * CH, s = PL.sobel(g), avg = PL.blurSep(g, PL.boxRow(3)).data, maps = [], c, i;
  for (c = 0; c < 5; c++) maps.push(new Float32Array(n));
  for (i = 0; i < n; i++) {
    var gx = s.gx.data[i] / 255, gy = s.gy.data[i] / 255;
    maps[0][i] = gx > 0 ? gx : 0; maps[1][i] = gx < 0 ? -gx : 0;            // ReLU: keep only the positive part
    maps[2][i] = gy > 0 ? gy : 0; maps[3][i] = gy < 0 ? -gy : 0;
    var a = avg[i], d = Math.min(a - 55, 125 - a) / 35; maps[4][i] = d > 0 ? d : 0;   // mid-dark: darker than cardboard, lighter than belt
  }
  return maps;
};
L6.pool = function (maps) {
  return maps.map(function (m) {
    var o = new Float32Array(W2 * H2);
    for (var y = 0; y < H2; y++) for (var x = 0; x < W2; x++) {
      var i = 2 * y * CW + 2 * x;
      o[y * W2 + x] = Math.max(m[i], m[i + 1], m[i + CW], m[i + CW + 1]);   // 2 x 2 max pooling, stride 2
    }
    return o;
  });
};
L6.conv = function (P, w, b) {
  var map = new Float32Array(OW * OH), best = -1e9, bx = 0, by = 0;
  for (var y = 0; y < OH; y++) for (var x = 0; x < OW; x++) {
    var s = b;
    for (var c = 0; c < 5; c++) for (var j = 0; j < K; j++) for (var i = 0; i < K; i++)
      s += w[(c * K + j) * K + i] * P[c][(y + j) * W2 + x + i];               // the same 125 weights at every position
    map[y * OW + x] = s;
    if (s > best) { best = s; bx = x; by = y; }
  }
  return { map: map, best: best, bx: bx, by: by };
};
function squash(s) { return 1 / (1 + Math.exp(-s)); }
L6.cnnScore = function (g, net) {
  var l1 = L6.layer1(g), P = L6.pool(l1), r = L6.conv(P, net.conv, net.convBias);
  return { p: squash(r.best), map: r.map, bx: r.bx, by: r.by, l1: l1, pooled: P };
};
L6.pixelScore = function (g, net) {
  var s = net.pixelBias, w = net.pixel, d = g.data;
  for (var i = 0; i < CW * CH; i++) s += w[i] * (d[i] - 128) / 64;             // one knob per pixel
  return squash(s);
};

/* ── how the stored knobs were made (the check script reruns this) ── */
L6.trainSet = function () {
  var set = [];
  for (var i = 0; i < 32; i++) set.push({ y: i % 2, g: L6.crop(100 + i, i % 2 === 1, ((i * 5) % 9) - 4, i + 1) });
  return set;
};
L6.trainPixel = function (set, steps, lr) {
  var n = CW * CH, w = new Float64Array(n), b = 0, X = set.map(function (t) { return Float64Array.from(t.g.data, function (v) { return (v - 128) / 64; }); });
  for (var it = 0; it < (steps || 300); it++) {
    var g = new Float64Array(n), gb = 0;
    X.forEach(function (x, k) {
      var s = b, i; for (i = 0; i < n; i++) s += w[i] * x[i];
      var e = squash(s) - set[k].y; gb += e;
      for (i = 0; i < n; i++) g[i] += e * x[i];
    });
    b -= (lr || 0.05) * gb / X.length;
    for (var i2 = 0; i2 < n; i2++) w[i2] -= (lr || 0.05) * g[i2] / X.length;
  }
  return { pixel: w, pixelBias: b };
};
L6.trainCnn = function (set, steps, lr, seed) {
  var PP = set.map(function (t) { return L6.pool(L6.layer1(t.g)); }), w = new Float64Array(5 * K * K), b = 0, rr = PL.rng(seed || 66), q;
  for (q = 0; q < w.length; q++) w[q] = (rr() - 0.5) * 0.02;
  for (var it = 0; it < (steps || 300); it++) {
    var g = new Float64Array(w.length), gb = 0;
    PP.forEach(function (P, k) {
      var r = L6.conv(P, w, b), e = squash(r.best) - set[k].y; gb += e;
      for (var c = 0; c < 5; c++) for (var j = 0; j < K; j++) for (var i = 0; i < K; i++) g[(c * K + j) * K + i] += e * P[c][(r.by + j) * W2 + r.bx + i];
    });
    b -= (lr || 1) * gb / PP.length;
    for (q = 0; q < w.length; q++) w[q] -= (lr || 1) * g[q] / PP.length;
  }
  return { conv: w, convBias: b };
};
/* pack / unpack: pixel knobs as signed 8-bit numbers times a scale, base64; conv knobs as 4-decimal numbers */
L6.pack = function (pix, cnn) {
  var mx = 0, i; for (i = 0; i < pix.pixel.length; i++) mx = Math.max(mx, Math.abs(pix.pixel[i]));
  var sc = mx / 127, bytes = '';
  for (i = 0; i < pix.pixel.length; i++) bytes += String.fromCharCode((Math.round(pix.pixel[i] / sc) + 256) & 255);
  var b64 = typeof btoa !== 'undefined' ? btoa(bytes) : Buffer.from(bytes, 'latin1').toString('base64');
  return { pixel: b64, pixelScale: +sc.toPrecision(6), pixelBias: +pix.pixelBias.toFixed(4),
    conv: Array.prototype.map.call(cnn.conv, function (v) { return +v.toFixed(4); }), convBias: +cnn.convBias.toFixed(4) };
};
function b64decode(t) {                           // base64 -> a string of byte codes (no atob in every sandbox)
  var A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', out = '', buf = 0, bits = 0;
  for (var i = 0; i < t.length; i++) {
    var v = A.indexOf(t.charAt(i)); if (v < 0) continue;
    buf = (buf << 6) | v; bits += 6;
    if (bits >= 8) { bits -= 8; out += String.fromCharCode((buf >> bits) & 255); }
  }
  return out;
}
L6.unpack = function (P) {
  var raw = b64decode(P.pixel);
  var w = new Float32Array(raw.length);
  for (var i = 0; i < raw.length; i++) { var v = raw.charCodeAt(i); w[i] = (v > 127 ? v - 256 : v) * P.pixelScale; }
  return { pixel: w, pixelBias: P.pixelBias, conv: Float64Array.from(P.conv), convBias: P.convBias };
};
/* the stored knobs: L6.pack(L6.trainPixel(L6.trainSet(), 300, 0.05), L6.trainCnn(L6.trainSet(), 300, 1, 66)) */
L6.PACKED = { pixelScale: 0.00869542, pixelBias: -0.0081, convBias: -3.9919,
  conv: [-1.0596,-0.8345,-0.7204,-0.3105,-0.1199,-0.8164,-0.7782,-0.6802,-0.0841,0.0915,-0.7552,-0.5883,-0.3167,0.1327,0.2539,-0.7038,-0.0718,0.3509,0.242,0.2132,0.4515,0.228,0.4244,0.2059,0.2196,-0.1098,-0.1706,-0.1834,-0.0541,-0.081,-0.0644,-0.0599,-0.1358,-0.1058,-0.1535,0.026,0.162,-0.1049,-0.1461,-0.1888,0.0482,0.0998,-0.2171,-0.1602,-0.1533,-0.1299,-0.1863,-0.2058,-0.1018,-0.2153,-0.1308,-0.1656,-0.0903,-0.1597,-0.136,-0.0929,-0.19,-0.1169,-0.0952,-0.1267,-0.1737,-0.1298,-0.0776,-0.032,-0.0829,-0.175,-0.0614,0.1875,0.1769,0.0353,-0.0735,0.1922,0.346,0.0413,-0.0193,0.177,0.0044,-0.0223,0.0002,-0.1345,0.1127,0.0888,0.1582,-0.0653,-0.2277,0.283,0.2042,-0.0543,-0.5144,-0.6479,0.2657,-0.0836,-0.619,-0.9931,-1.0519,0.597,-0.8517,-0.8372,-0.735,-0.9575,-0.8587,-0.5924,-0.3442,-0.0835,-0.0551,-0.4093,-0.3746,-0.1881,-0.1278,-0.1788,0.5935,0.6306,0.4875,-0.0261,-0.321,2.1867,1.8863,0.9593,-0.1474,-0.5858,3.2906,2.2473,0.7962,-0.3183,-0.7434],
  pixel: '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AQIBAQECAgEBBAQD/wAEAv4AA/8BAQAAAAEDAAIBAAACAgECAAIDAgIF/wEAAf8DAAMDAQD/AAQCAwECAf4BAgIC/v///wEBAgcAAP8BAQMCAQIAAgL/AAH9AwAAAAIB/wAEAgEBAwIDBgECAQIDAAABAP8CAQL/AP4DAAMBAAEBAgEBAgAA/gD/AQMBAgEBAQICA/8AAAEAAgMBAQUBAQEAAQADAwX+AQIAAAACAwAB/wADAQIAAAAA/wIAAwACAf0CAgAAAQMCAQEBA/4CAwIBAwEEAQIC/gP/AAIBAv8B//7/AwD+AAEBAQQCAAMFAwAB/QIAAQEDAgQAAQABAgIAAP8BAgACAgMABAACAgH+BQIBAgMAB/8B/wIB//8E/gACAAMC/QABAQEA/wEA/wIBBQMBAQIBAAADAgIB/wIC/wEBAf0B/wQCAQAAAQH/AQEC/wMC/wAAAgACAv4BAAIBAf8E/gAA/wADAv8BAAL//gEAAv4BAAL/BgIDBAIBAQQBAwP+AAEBAwD+AwUBAAD/Af//AwECAQACBAEC/wICAgECA/8D/wMDAf8DAwEDAQMDAQAC/wEC/gP/AwMDAP4AAwAAAQICAQIAAgAA/wL/AAIAA/4AAAIDAAL/AAQAAQAEAAH/AgIDAwAAAQIAAv///gACBAQBAP8C/wQAAf8AAQIBAwEBAwEDAAEDAv8CAQEAAAD//gAFA/0CAgMFBQEBAwABAAIEAAMAAgMCAgAA/gABAv8C/wEFBAABAgYCAAIAAgIBAv8DAAIDAQEAAAEAAQQCAgACAgAEAwIBAAMBAv4BAv8AAwEDAAIBAgMAAQMAAQIC/wEDAQIDAQABAAMC/wEBA/8AAgICAAIDAQT/AwECAAICAQAAAQIBAgIA/wAAAQAB/gECAgEDAwEBAgECAAEBBAAAAQL+AQD/AgD+AwACAAMBAP//AgMA/wAAAAACBQACAAAAAQAFAwP/AQICAgL/AgIBAwH/AAACAQAAAQAC/gEA/QEAAwMBAAMBAAQCAQD/AgL/Af8DA/8CAAIBA/8CAgAAAwL+AQL/AgADA/8CAv7//wIB/wEBAwEAAgEAAf4BBP8AAgIAAAEAAwEAAQECAwIAAAQAA/0D//8AAAECAf8BAAIBAAADAQQBAgMABAEAAQADA/8AAgICAAMBAgADAAEFAQQBAv8DAQAAAAIDAwMDAQH+A/8B//4DAf4DAwEA/wH/AgAC/gQAAAIA/wAAAAH+AAEBA/8B/gIBAQAAAAMCAgQDAAEABP4DAAEA/wEBAAEC/gP//wAAAgIBAAICAwAC/wIBAQH+AQEA/wH+AwIAAAMB/wIA/wP/AAACAf8BAgABAv8CAgL+AQIBAwMBAAEAAwICAwIBAQICAQAAAAIAAgMA/wAAAAL//wEBBgEEAAL/AAMDAQP/AAABAgICAAEBBAQEAAQEAwACAgAAAQAAAQMCAP8A/gABAAECA/8CBP3/AgEDAQIAAwMBAP8E/wMBAQACAQMCAAAAAgQCAQEABAQBAQEBAgL+AP8AAgIAAwMC/wIDAAEBAgH/AP4BAwL//gAABAEA/wADAQH/AwAB/wT/AQIAAgQBAgEAAgEB/wECAgAGAgABAAMBA/8CAQAAAwIDAf8ABQMBAQME/wACAQEDAQICAwMCAgMBAQMCAQMCAQICAQEBAf8CAP8A/wAC' };
L6.NET = L6.unpack(L6.PACKED);

if (typeof module !== 'undefined' && module.exports) module.exports = L6;
root.L6 = L6;
})(typeof window !== 'undefined' ? window : this, Math, Float32Array, Float64Array);
