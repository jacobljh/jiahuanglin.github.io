// w00: 你的一分钟值多少（示意）。一分钟的钱 = 千次价/1000 × 每小时条数/60；一季 12 期 × 90 分钟 = 1080 分钟
const MIN = 12 * 90;
function m(v, cpm, ads, cost) { // v 万人, cpm 元, ads 条/小时, cost 万元
  const mine = cpm / 1000 * ads / 60, inc = mine * v, cm = cost / MIN; // inc, cm 万元
  return { 厘: +(mine * 1000).toFixed(2), 全季值元: +(mine * MIN).toFixed(2), 这分钟收万: +inc.toFixed(2), 这分钟花万: +cm.toFixed(2), 要几万人: Math.round(cm / mine) };
}
for (const a of [[500, 20, 20, 5000], [1000, 20, 20, 5000], [1000, 20, 10, 5000], [1000, 20, 20, 40000], [300, 40, 15, 5000]]) console.log(a.join(), m(...a));
console.log('快手 元/分钟', 815e8 / (4.102e8 * 365 * 126), '一天201分钟', 201 * 815e8 / (4.102e8 * 365 * 126), '1亿元要人分钟(亿)', 1e8 / (815e8 / (4.102e8 * 365 * 126)) / 1e8);
console.log('视频 每千次', 3700115.55 / 1e9 * 1000, '每分钟成本', 3.5e6 / 25);
