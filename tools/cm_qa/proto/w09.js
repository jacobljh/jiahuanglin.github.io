// w09.js — prototype for 09_language_llm widget 「一个词有多意外」 + self-check numbers.
// Same model as spec_check2 W09: CORPUS copied verbatim; n-gram with context k (0/1/2), add-α smoothing, vocabulary + 1 for unknowns.
var CORPUS = [
  '我 在 咖啡 里 加 了 奶 和 糖', '你 在 茶 里 加 了 奶 和 糖', '阿明 在 咖啡 里 加 了 糖', '我 在 粥 里 加 了 盐',
  '我 在 汤 里 加 了 盐 和 葱', '我 洗 了 衣服 和 袜子', '我 买 了 鞋 和 袜子', '我 在 抽屉 里 找 到 了 袜子',
  '咖啡 里 加 了 奶', '我 喝 了 咖啡', '我 喝 了 茶', '奶 和 糖 都 加 了', '我 在 面 里 加 了 葱 和 盐', '我 在 咖啡 里 加 了 奶'
].map(function (s) { return ('<s> ' + s + ' </s>').split(' '); });
function ngram(k, alpha) {
  var counts = {}, ctx = {}, V = {};
  CORPUS.forEach(function (w) { for (var i = 1; i < w.length; i++) { V[w[i]] = 1; var c = w.slice(Math.max(0, i - k), i).join(' '); counts[c + '|' + w[i]] = (counts[c + '|' + w[i]] || 0) + 1; ctx[c] = (ctx[c] || 0) + 1; } });
  var nV = Object.keys(V).length + 1;
  return { nV: nV, ctx: ctx, counts: counts, P: function (hist, w) { var c = hist.slice(Math.max(0, hist.length - k)).join(' '); return ((counts[c + '|' + w] || 0) + alpha) / ((ctx[c] || 0) + alpha * nV); }, key: function (hist) { return hist.slice(Math.max(0, hist.length - k)).join(' '); } };
}
function surp(sentence, k, alpha) {
  var w = ('<s> ' + sentence).split(' '), M = ngram(k, alpha), out = [];
  for (var i = 1; i < w.length; i++) out.push({ w: w[i], s: -Math.log2(M.P(w.slice(0, i), w[i])), seen: M.ctx[M.key(w.slice(0, i))] || 0 });
  var m = out.reduce(function (a, b) { return a + b.s; }, 0) / out.length;
  return { out: out, mean: m, ppl: Math.pow(2, m), nV: M.nV };
}
var BASE = '我 在 咖啡 里 加 了 奶 和 ';
[0.1, 0.01, 1].forEach(function (a) {
  ['糖', '袜子', '盐'].forEach(function (end) {
    [0, 1, 2].forEach(function (k) { var r = surp(BASE + end, k, a), L = r.out[r.out.length - 1]; console.log('α ' + a + ' k ' + k + ' ' + end + ': last ' + L.s.toFixed(2) + ' (ctx seen ' + L.seen + ') mean ' + r.mean.toFixed(2) + ' ppl ' + r.ppl.toFixed(2) + (a === 0.1 && end === '糖' ? '  | ' + r.out.map(function (o) { return o.w + ' ' + o.s.toFixed(2); }).join(' ') : '')); });
  });
});
console.log('vocab+1 =', surp(BASE + '糖', 0, 0.1).nV);
// self-check numbers
console.log('SC1: −log2(1/8) =', (-Math.log2(1 / 8)).toFixed(2), ' −log2(1/2) =', (-Math.log2(1 / 2)).toFixed(2), ' −log2(1/64) =', (-Math.log2(1 / 64)).toFixed(2));
console.log('SC2: 2^1.13 =', Math.pow(2, 1.13).toFixed(2), ' 2^3.92 =', Math.pow(2, 3.92).toFixed(2));
