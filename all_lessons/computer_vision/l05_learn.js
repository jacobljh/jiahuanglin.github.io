/* l05_learn.js — lesson 5's labelled parcels and the two hand-made measurements a model learns from.
 *
 *   L5.spec(id, damaged) -> parcel object   a seeded parcel (sides 220–450 mm, any angle within ±25°, heights 80–280 mm,
 *                       a label somewhere on top); damaged ones get a crush, tear or stain of random size.
 *   L5.render(id, damaged, beltShade, seed) -> {scene, frame, marks}   the station's 160 x 120 picture of that parcel,
 *                       with 0–2 harmless print marks (logo, small text, marker note) painted on (PL.inkMarks).
 *   L5.measure(scene, frame) -> {dark, edge, belt, region}   the measurements, on the parcel's own pixels minus a
 *                       1-px rim and minus the shipping label (which lesson 4 can find):
 *                         dark = share of those pixels darker than 120 (grey);
 *                         edge = share with Sobel edge strength above 60;
 *                         belt = mean grey of the belt around the parcel.
 *                       region = Uint8Array, 1 = measured pixel, 2 = measured and dark, 3 = measured and edge, 4 = both.
 *   L5.BELT = {line: 0.040, returns: 0.075}   our line's belt and the returns line's worn, lighter belt.
 *   L5.PILE = 240 parcels (ids 5000–5239, odd = damaged); L5.WEEK1 = 120 (ids 7000–7119, odd = damaged).
 *   Every number is deterministic. Needs packline.js (PL) with the lesson-5 additions.
 */
(function (root, Math) {
'use strict';
var PL = root.PL || (typeof require !== 'undefined' ? require('./packline.js') : null);
var L5 = {};
L5.BELT = { line: 0.040, returns: 0.075 };
L5.PILE = { first: 5000, n: 240 };
L5.WEEK1 = { first: 7000, n: 120 };
L5.DARK = 120; L5.EDGE = 60;
/* 360 measured rows (dark share and edge share in units of 0.01%, belt grey x 10): L5.measure() on L5.render() for
   the 240-parcel pile, then the 120 week-1 parcels; odd positions are damaged. checks_cv/05.js re-renders every 3rd. */
L5.RAW = '0,438,512;1079,666,706;0,333,511;386,383,706;202,690,511;233,497,705;226,709,510;38,183,705;205,863,511;79,527,706;278,802,510;923,846,707;215,954,511;198,632,704;69,584,511;297,333,705;218,771,511;3490,2348,707;0,444,511;175,585,704;0,103,511;620,1010,705;165,434,512;162,834,707;286,736,511;1438,911,705;0,281,511;231,61,704;0,356,512;508,563,706;131,670,512;584,628,700;109,515,511;1071,1172,707;134,879,511;715,1225,707;375,1446,511;200,595,702;141,396,512;455,583,706;192,564,511;2840,1030,706;0,241,510;445,397,703;0,93,512;63,276,706;0,225,509;144,867,706;70,259,511;214,744,707;406,1129,511;299,1178,706;61,497,512;29,295,706;0,709,512;237,433,703;55,444,510;1071,1065,704;0,258,510;236,664,704;167,979,512;556,603,707;157,606,511;815,887,707;260,891,510;420,520,705;0,208,512;376,1040,708;0,337,512;103,369,704;75,622,511;347,432,706;70,316,511;110,356,708;0,328,511;410,1381,706;0,365,512;1306,452,703;0,666,512;59,708,707;0,269,511;106,187,705;160,633,510;500,689,706;0,396,512;303,528,707;0,473,512;477,1331,706;0,232,511;1772,715,705;0,136,511;734,839,707;0,353,512;138,284,703;144,411,509;671,1232,708;178,511,511;43,471,705;106,252,510;706,1144,707;0,356,511;616,415,706;0,352,511;46,263,705;0,195,510;764,526,704;0,583,511;28,385,704;170,708,510;27,460,704;142,773,511;2320,1280,705;517,1250,511;196,666,706;0,226,512;27,354,703;0,567,512;54,421,707;0,446,512;675,770,706;242,1176,511;52,378,706;0,59,512;286,319,704;227,991,511;534,716,704;251,1064,512;500,525,704;0,211,512;645,814,707;0,280,511;274,498,705;91,625,509;870,781,705;0,259,512;711,1401,708;160,439,511;1545,642,708;0,278,510;547,436,708;193,962,511;1058,817,703;296,883,511;351,884,706;0,130,511;1285,706,701;43,283,510;63,719,706;234,548,511;58,447,706;87,492,512;1550,568,705;98,425,508;176,604,706;0,431,511;42,356,704;0,592,512;173,419,707;279,913,508;63,376,707;0,174,510;893,629,706;95,761,511;5061,1470,708;71,601,511;3554,1501,707;0,485,510;17,646,706;0,232,512;139,715,705;0,199,512;1375,752,704;0,434,512;645,961,706;195,626,512;1322,819,703;60,547,510;346,987,705;0,276,512;159,656,704;0,219,511;119,474,708;114,389,512;1468,758,707;0,504,511;15,578,707;72,290,511;68,442,704;180,475,511;35,522,707;192,616,511;787,485,707;195,730,512;2903,731,704;0,462,512;573,705,706;0,221,510;268,867,707;0,265,508;1004,706,707;174,723,510;83,701,707;194,1009,510;122,757,707;131,485,510;568,880,707;112,505,510;50,656,706;253,617,512;490,955,706;176,634,510;429,894,706;0,260,511;432,323,708;0,235,510;687,308,704;0,125,510;342,376,700;155,557,511;767,881,706;137,608,511;423,570,705;227,706,511;201,557,706;0,352,512;39,469,706;0,257,508;3179,1525,707;0,361,511;41,161,706;88,376,510;454,761,706;0,312,511;1863,1009,706;47,333,510;246,471,703;0,386,511;588,982,707;0,377,511;76,293,707;0,143,512;1742,824,512;353,856,510;705,1396,512;378,886,510;374,1001,511;0,372,511;61,636,511;53,403,509;307,640,507;160,514,510;526,962,512;118,696,510;270,547,511;225,997,512;129,745,511;318,767,512;1055,839,509;58,347,512;383,750,512;177,473,509;525,766,510;86,763,511;280,731,511;0,160,512;1011,1377,512;0,283,512;48,523,511;306,1125,512;680,1032,511;310,1097,512;144,420,511;136,640,510;55,303,509;71,435,510;905,915,512;267,1011,512;198,768,510;183,607,511;804,768,511;67,342,510;260,532,511;369,1077,512;39,257,511;0,245,511;1621,795,512;102,321,511;664,821,511;157,445,512;686,326,511;47,355,510;103,393,511;235,677,513;351,1293,512;184,728,511;1103,942,511;0,214,511;36,440,511;0,69,509;77,243,510;133,1016,511;284,764,511;0,196,510;4303,1647,512;141,801,512;871,522,512;0,153,512;1961,1039,513;224,660,512;23,418,509;0,530,512;1618,1065,512;0,266,509;94,334,511;0,234,512;1002,564,510;104,521,510;351,257,510;315,795,511;98,182,510;391,984,512;201,275,510;268,1104,512;390,501,509;0,285,511;1122,400,508;96,482,509;1447,1496,512;80,233,510;332,608,509;0,199,513;1109,839,512;0,208,509;61,614,512;0,336,513;899,661,512;0,274,508;245,759,510;0,254,512;248,395,509;0,178,512;421,643,511;71,364,512;3539,1264,510;0,628,512;155,708,511;0,386,512;553,1312,510;0,337,511;2993,1561,512;170,589,512;998,1249,510;0,312,509;256,652,511;132,630,511;330,641,510;373,1073,510;1425,872,511;334,864,509;29,856,512';

L5.spec = function (id, damaged) {
  var r = PL.rng(PL.hashInt(id * 31 + 7));
  var a = 220 + 230 * r(), b = 180 + Math.min(a - 180, 200) * r();
  var p = { type: 'parcel', x: Math.round(340 + 120 * r()), y: Math.round(270 + 60 * r()), angle: Math.round((r() - 0.5) * 50),
    l: Math.round(a), w: Math.round(b), h: Math.round(80 + 200 * r()), seed: 1 + Math.floor(r() * 1e6),
    tone: Math.round((r() * 2 - 1) * 100) / 100,
    label: { u: Math.round((r() - 0.5) * 0.4 * a), v: Math.round((r() - 0.5) * 0.3 * b), seed: 1 + Math.floor(r() * 1e4) } };
  if (damaged) {
    var t = ['crush', 'tear', 'stain'][Math.floor(r() * 3)];
    var size = t === 'crush' ? 40 + 50 * r() : t === 'tear' ? 40 + 60 * r() : 25 + 40 * r();
    p.damage = { type: t, where: Math.round(r() * 1000) / 1000, seed: 1 + Math.floor(r() * 1e6), size: Math.round(1.4 * size) };
  }
  return p;
};

L5.render = function (id, damaged, beltShade, seed) {
  var sc = PL.scene({ objects: [L5.spec(id, damaged)], light: PL.STATION.light, belt: { shade: beltShade } });
  var rad = PL.radiance(sc, { w: 160, h: 120 });
  var marks = PL.randomMarks(id, sc, 0, 2, ['logo', 'text', 'marker']);
  PL.inkMarks(rad, sc, 0, marks);
  var sensor = {}, k;
  for (k in PL.STATION.sensor) sensor[k] = PL.STATION.sensor[k];
  sensor.seed = seed;
  return { scene: sc, frame: PL.expose(rad, sensor), marks: marks };
};

L5.measure = function (sc, fr) {
  var W = fr.w, H = fr.h, g = PL.gray(fr).data, ids = fr.ids, L = PL.labelInfo(sc, 0), mmpp = 800 / W;
  var ca = Math.cos(L.angle * Math.PI / 180), sa = Math.sin(L.angle * Math.PI / 180);
  var mag = PL.sobel({ w: W, h: H, data: g, gray: true }).mag.data, region = new Uint8Array(W * H);
  var n = 0, dark = 0, edge = 0, bs = 0, bn = 0;
  for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
    var i = y * W + x;
    if (!ids[i]) { bs += g[i]; bn++; continue; }
    if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) continue;
    if (!ids[i - 1] || !ids[i + 1] || !ids[i - W] || !ids[i + W] || !ids[i - W - 1] || !ids[i - W + 1] || !ids[i + W - 1] || !ids[i + W + 1]) continue;
    var mx = (x + 0.5) * mmpp - L.cx, my = (y + 0.5) * mmpp - L.cy, du = mx * ca + my * sa, dv = -mx * sa + my * ca;
    if (Math.abs(du) <= L.l / 2 + 8 && Math.abs(dv) <= L.w / 2 + 8) continue;     // the shipping label is not damage
    var d = g[i] < L5.DARK, e = mag[i] > L5.EDGE;
    n++; if (d) dark++; if (e) edge++;
    region[i] = d && e ? 4 : e ? 3 : d ? 2 : 1;
  }
  return { dark: dark / n, edge: edge / n, belt: bs / bn, n: n, region: region };
};

if (typeof module !== 'undefined' && module.exports) module.exports = L5;
root.L5 = L5;
})(typeof window !== 'undefined' ? window : this, Math);
