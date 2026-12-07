// checks/09.js — every number lesson 09 quotes. Run: node tools/moe_qa/checks/09.js
// The model functions below are copied verbatim into the widget of 09_expert_parallelism.html.
const MOE = require('../../../all_lessons/moe/moe_lab.js');

// ---- model (same code as the widget) ----
var HW = {
  h800:  { name: 'H800 cluster', perNode: 8,  nvl: 160e9, ib: 50e9, fp8: 2 * 989e12 },
  gb200: { name: 'GB200 NVL72',  perNode: 72, nvl: 900e9, ib: 50e9, fp8: 2 * 2.5e15 }
};
function missAll(E, g, k) { var p = 1; for (var i = 0; i < k; i++) p *= (E - g - i) / (E - i); return p; } // C(E-g,k)/C(E,k)
function distinctRandom(E, groups, k) { return groups * (1 - missAll(E, E / groups, k)); }
// node-limited routing with random scores: pick the M nodes with the largest sum of their top-max(1,floor(k/M)) scores,
// then the top-k experts on those nodes. Seeded; returns mean distinct nodes and distinct GPUs per token.
function nodeLimited(E, nodes, gpus, k, M, tokens, seed) {
  var r = MOE.rng(seed), perNode = E / nodes, perGpu = E / gpus, top = Math.max(1, Math.floor(k / M));
  var s = new Float64Array(E), sumN = 0, sumG = 0;
  for (var t = 0; t < tokens; t++) {
    for (var e = 0; e < E; e++) s[e] = r();
    var nodeScore = [];
    for (var n = 0; n < nodes; n++) {
      var sl = Array.prototype.slice.call(s, n * perNode, (n + 1) * perNode).sort(function (a, b) { return b - a; });
      var v = 0; for (var j = 0; j < top; j++) v += sl[j];
      nodeScore.push([v, n]);
    }
    nodeScore.sort(function (a, b) { return b[0] - a[0]; });
    var cand = [];
    for (var m = 0; m < M; m++) { var nn = nodeScore[m][1]; for (e = nn * perNode; e < (nn + 1) * perNode; e++) cand.push(e); }
    cand.sort(function (a, b) { return s[b] - s[a]; });
    var ns = {}, gs = {};
    for (j = 0; j < k; j++) { ns[Math.floor(cand[j] / perNode)] = 1; gs[Math.floor(cand[j] / perGpu)] = 1; }
    sumN += Object.keys(ns).length; sumG += Object.keys(gs).length;
  }
  return { nodes: sumN / tokens, gpus: sumG / tokens };
}
// one MoE layer, forward, per GPU. o = {hw, T, k, d, de, ep, M, util, E}
function layer(o) {
  var hw = HW[o.hw], E = o.E, gpus = o.ep, nodes = Math.max(1, Math.ceil(gpus / hw.perNode));
  var limited = nodes > 1 && o.M < nodes, D;
  if (limited) D = nodeLimited(E, nodes, gpus, o.k, o.M, 2000, 5);
  else D = { nodes: distinctRandom(E, nodes, o.k), gpus: distinctRandom(E, gpus, o.k) };
  var remote = D.nodes * (nodes - 1) / nodes;                    // node copies that leave this node (over IB)
  var bytesDisp = 1, bytesComb = 2;                              // FP8 dispatch, BF16 combine
  var flops = o.T * o.k * 2 * 3 * o.d * o.de;                    // SwiGLU expert forward, all token-expert pairs
  var compute = flops / (hw.fp8 * o.util);
  function phase(b) {
    var ib = nodes > 1 ? o.T * remote * o.d * b / hw.ib : 0;     // one IB copy per remote node
    var nv = o.T * D.gpus * o.d * b / hw.nvl;                    // at most one NVLink copy per destination GPU
    return { ib: ib, nv: nv, t: Math.max(ib, nv) };              // the two links work at once; the slower one sets the time
  }
  var disp = phase(bytesDisp), comb = phase(bytesComb);
  return { nodes: nodes, distinctNodes: D.nodes, distinctGpus: D.gpus, remote: remote, bytesPerToken: o.k * o.d * (bytesDisp + bytesComb),
    ibBytesPerToken: remote * o.d * (bytesDisp + bytesComb), compute: compute, disp: disp, comb: comb,
    comm: disp.t + comb.t, ratio: (disp.t + comb.t) / compute, limited: limited };
}
if (typeof module !== 'undefined' && require.main === module) {
  const ms = (x) => (1000 * x).toFixed(2) + ' ms';
  // ---- section 1: memory
  const pe = 3 * 7168 * 2048;
  console.log('V3 expert params', (pe / 1e6).toFixed(2) + 'M; routed total', (58 * 256 * pe / 1e9).toFixed(1) + 'B (GB at FP8)');
  [8, 16, 32, 64].forEach(G => console.log(`  EP${G}: ${256 / G} experts/GPU/layer -> ${(256 / G * 58 * pe / 1e9).toFixed(1)} GB FP8 per GPU`));
  // ---- section 2: bytes per token per layer
  console.log('bytes/token/layer V3 (k 8, d 7168): dispatch FP8', 8 * 7168, 'combine BF16', 8 * 7168 * 2, 'total', 8 * 7168 * 3, '=', (8 * 7168 * 3 / 1024).toFixed(0) + ' KiB');
  console.log('  x 4096 tokens per GPU =', (4096 * 8 * 7168 * 3 / 1e6).toFixed(1), 'MB per GPU per layer; x 58 layers =', (58 * 4096 * 8 * 7168 * 3 / 1e9).toFixed(1), 'GB');
  // ---- section 3: distinct nodes
  const miss = missAll(256, 32, 8);
  console.log('random top-8 on 256 experts, 8 nodes: P(node missed) =', miss.toFixed(4), ' E[distinct] =', distinctRandom(256, 8, 8).toFixed(3), ' remote =', (distinctRandom(256, 8, 8) * 7 / 8).toFixed(3));
  console.log('  distinct GPUs (64 GPUs, 4 experts each):', distinctRandom(256, 64, 8).toFixed(3));
  [1, 2, 3, 4, 5, 6, 7].forEach(M => { const r = nodeLimited(256, 8, 64, 8, M, 2000, 5); console.log(`  node-limited M=${M}: distinct nodes ${r.nodes.toFixed(3)}  GPUs ${r.gpus.toFixed(3)}`); });
  console.log('  uniform-within-4-nodes formula:', (4 * (1 - missAll(128, 32, 8))).toFixed(3));
  console.log('NVLink/IB = 160/50 =', 160 / 50, ' x 4 nodes =', 4 * 160 / 50, 'experts at same cost');
  // ---- section 4: per-layer times
  const base = { hw: 'h800', T: 4096, k: 8, d: 7168, de: 2048, ep: 64, M: 4, util: 0.5, E: 256 };
  function show(lbl, o) {
    const R = layer(o);
    console.log(`${lbl}: nodes ${R.nodes} distinct nodes ${R.distinctNodes.toFixed(2)} GPUs ${R.distinctGpus.toFixed(2)} remote ${R.remote.toFixed(2)} | IB B/token ${Math.round(R.ibBytesPerToken)} | compute ${ms(R.compute)} | dispatch IB ${ms(R.disp.ib)} NVL ${ms(R.disp.nv)} | combine IB ${ms(R.comb.ib)} NVL ${ms(R.comb.nv)} | comm ${ms(R.comm)} | comm/compute ${R.ratio.toFixed(2)}`);
    return R;
  }
  show('H800 EP64 M=4 (default)', base);
  show('H800 EP64 no limit (M=8)', Object.assign({}, base, { M: 8 }));
  show('H800 EP64 M=4 util 0.25', Object.assign({}, base, { util: 0.25 }));
  show('H800 EP64 M=4 util 1.0', Object.assign({}, base, { util: 1.0 }));
  show('H800 EP8 (one node)', Object.assign({}, base, { ep: 8 }));
  show('H800 EP256 M=4', Object.assign({}, base, { ep: 256 }));
  show('H800 EP64 M=4 de 1024', Object.assign({}, base, { de: 1024 }));
  show('GB200 NVL72 EP64', Object.assign({}, base, { hw: 'gb200' }));
  show('GB200 NVL72 EP64 util 0.25', Object.assign({}, base, { hw: 'gb200', util: 0.25 }));
  // closed form for the ratio on H800 (IB-bound): remote*d*3/IB / (k*6*d*de/(fp8*u)) — independent of T and d
  const R0 = layer(base);
  console.log('closed form ratio', (R0.remote * 3 / 50e9 / (8 * 6 * 2048 / (2 * 989e12 * 0.5))).toFixed(2));
  console.log('T=1024 ratio', layer(Object.assign({}, base, { T: 1024 })).ratio.toFixed(2), ' d=4096 ratio', layer(Object.assign({}, base, { d: 4096 })).ratio.toFixed(2));
}
module.exports = { layer, distinctRandom, nodeLimited, missAll, HW };
if (require.main === module) {
  const a = layer({ hw: 'h800', T: 4096, k: 8, d: 7168, de: 2048, ep: 64, M: 4, util: 0.5, E: 256 });
  const b = layer({ hw: 'h800', T: 4096, k: 8, d: 7168, de: 2048, ep: 64, M: 8, util: 0.5, E: 256 });
  console.log('node limit cuts IB bytes by', (100 * (1 - a.ibBytesPerToken / b.ibBytesPerToken)).toFixed(1) + '%');
  [1, a.ratio, b.ratio, 0.65].forEach(r => console.log('idle share of a serial layer at ratio', r.toFixed(2), '=', (100 * r / (1 + r)).toFixed(1) + '%'));
}
