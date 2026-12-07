// checks/14.js — every number lesson 14 quotes. Run: node tools/moe_qa/checks/14.js
// Part A recomputes the bill of materials independently from the config fields (official HF config.json files,
// recorded in FACTS addenda (writer 14)). Part B runs the page's own core block (/* core:begin */ … /* core:end */)
// and checks it agrees with part A. Part C reads the widget's default readouts through dom_probe.
const fs = require('fs'), path = require('path');
const G = (x) => (x / 1e9), f1 = (x) => x.toFixed(1), f2 = (x) => x.toFixed(2), f3 = (x) => x.toFixed(3);
const comma = (x) => Math.round(x).toLocaleString('en-US');

// ---------------------------------------------------------------- A. independent recompute
// moe = MoE layers, dense = dense-FFN layers (width dff), E routed, S shared, k routed top-k, d hidden, de expert width
const CFG = {
  mixtral: { name: 'Mixtral 8x7B', moe: 32, dense: 0, dff: 0, E: 8, S: 0, k: 2, d: 4096, de: 14336, att: ['gqa', 32, 8, 128], V: 32000, stated: [46.7, 12.9] },
  v3: { name: 'DeepSeek-V3', moe: 58, dense: 3, dff: 18432, E: 256, S: 1, k: 8, d: 7168, de: 2048, att: ['mla', 128, 1536, 512, 128, 64, 128], V: 129280, stated: [671, 37] },
  qwen3: { name: 'Qwen3-235B-A22B', moe: 94, dense: 0, dff: 0, E: 128, S: 0, k: 8, d: 4096, de: 1536, att: ['gqa', 64, 4, 128], V: 151936, stated: [235, 22] },
  gptoss: { name: 'gpt-oss-120b', moe: 36, dense: 0, dff: 0, E: 128, S: 0, k: 4, d: 2880, de: 2880, att: ['gqa', 64, 8, 64], V: 201088, stated: [116.8, 5.13] },
  glm45: { name: 'GLM-4.5', moe: 89, dense: 3, dff: 12288, E: 160, S: 1, k: 8, d: 5120, de: 1536, att: ['gqa', 96, 8, 128], V: 151552, stated: [355, 32] },
  k2: { name: 'Kimi K2', moe: 60, dense: 1, dff: 18432, E: 384, S: 1, k: 8, d: 7168, de: 2048, att: ['mla', 64, 1536, 512, 128, 64, 128], V: 163840, stated: [1040, 32.6] },
};
// checkpoint element counts (HF API safetensors.total of the official repos; FACTS addenda writer 14)
const CKPT = { mixtral: 46702792704, v3: 684489845504, qwen3: 235093634560, glm45: 358337791296, k2: 1026408235864 };
function attnA(a, d) {
  if (a[0] === 'mla') { const [, n, qr, kvr, nope, rope, v] = a; return d * qr + qr * n * (nope + rope) + d * (kvr + rope) + kvr * n * (nope + v) + n * v * d; }
  const [, nq, nkv, h] = a; return d * nq * h + 2 * d * nkv * h + nq * h * d;
}
function billA(c) {
  const pe = 3 * c.d * c.de, L = c.moe + c.dense;
  const routed = c.moe * c.E * pe, shared = c.moe * c.S * pe, router = c.moe * c.E * c.d;
  const attn = L * attnA(c.att, c.d), dense = c.dense * 3 * c.d * c.dff, emb = c.V * c.d;
  const total = routed + shared + router + attn + dense + 2 * emb;
  const active = c.moe * c.k * pe + shared + router + attn + dense + emb;   // input-embedding lookup excluded
  return { pe, L, routed, shared, router, attn, dense, emb, total, active, experts: routed + shared, rest: total - routed - shared };
}
const RIDGE = 989e12 / 3.35e12;
const A = {};
console.log('== per-model bill of materials (billions unless noted)');
for (const key in CFG) {
  const c = CFG[key], b = billA(c); A[key] = b;
  console.log(`${c.name}: expert 3*d*de = ${(b.pe / 1e6).toFixed(2)}M  layers ${b.L} (${c.dense} dense + ${c.moe} MoE)  attn/layer ${(attnA(c.att, c.d) / 1e6).toFixed(1)}M`);
  console.log(`   routed ${f2(G(b.routed))}  shared ${f2(G(b.shared))}  experts ${f1(G(b.experts))}  router ${f3(G(b.router))}  attention ${f2(G(b.attn))}  dense FFN ${f2(G(b.dense))}  one embedding table ${f3(G(b.emb))}  rest ${f2(G(b.rest))}`);
  console.log(`   TOTAL built ${f1(G(b.total))} (${f3(G(b.total))})  stated ${c.stated[0]}  diff ${f1(100 * (G(b.total) / c.stated[0] - 1))}%` + (CKPT[key] ? `  checkpoint ${f3(G(CKPT[key]))} (ckpt - built ${f2(G(CKPT[key] - b.total))})` : ''));
  console.log(`   ACTIVE built ${f2(G(b.active))} (+input table ${f2(G(b.active + b.emb))})  stated ${c.stated[1]}  diff ${f1(100 * (G(b.active) / c.stated[1] - 1))}% / ${f1(100 * (G(b.active + b.emb) / c.stated[1] - 1))}%`);
  console.log(`   top-down: stated total - experts = ${f1(c.stated[0] - G(b.experts))}   stated active - active experts = ${f1(c.stated[1] - G(c.moe * (c.k + c.S) * b.pe))}   active experts ${f2(G(c.moe * (c.k + c.S) * b.pe))}`);
  const fp8 = G(b.total), bf16 = 2 * fp8, mx = G(b.experts) * 4.25 / 8 + 2 * G(b.rest);
  const a2a = c.k * c.d * 3;
  console.log(`   bill: fwd GFLOPs/token ${f1(2 * G(b.active))}  weights BF16 ${f1(bf16)} GB  FP8 ${f1(fp8)} GB (${Math.ceil(fp8 / 80)} x 80 GB)  MXFP4 experts+BF16 rest ${f1(mx)} GB = ${f1(mx * 1e9 / 2 ** 30)} GiB (${Math.ceil(mx / 80)} x 80 GB)`);
  console.log(`   all-to-all bytes/token/MoE layer k*d*(1+2) = ${comma(a2a)}  x ${c.moe} layers = ${f2(a2a * c.moe / 1e6)} MB per token per forward  (${2 * c.moe} all-to-all rounds)`);
  console.log(`   E/k = ${f1(c.E / c.k)}  decode B at H100 BF16 ridge 295*E/k = ${comma(RIDGE * c.E / c.k)}  router share of active FLOPs ${f2(100 * b.router / b.active)}%  de/d ${f2(c.de / c.d)}  activation ratio ${f1(100 * b.active / b.total)}%`);
}
console.log('ridge', f1(RIDGE), 'FLOP/byte');
// DeepSeek-V3 worked example, top-down as the page writes it
{
  const b = A.v3, pe = b.pe;
  console.log('== DeepSeek-V3 worked example');
  console.log(' per MoE layer: 257 experts x', comma(pe), '=', f2(G(257 * pe)), 'B; router 256 x 7168 =', comma(256 * 7168));
  console.log(' 58 x 257 x 44.04M =', f1(G(58 * 257 * pe)), 'B; 671 - that =', f1(671 - G(58 * 257 * pe)));
  console.log(' active experts 58 x 9 x 44.04M =', f2(G(58 * 9 * pe)), '; + remainder', f1(671 - G(58 * 257 * pe)), '=', f1(G(58 * 9 * pe) + 671 - G(58 * 257 * pe)));
  console.log(' MLA projections per layer (M): q_a', f2(7168 * 1536 / 1e6), ' q_b', f2(1536 * 128 * 192 / 1e6), ' kv_a', f2(7168 * 576 / 1e6), ' kv_b', f2(512 * 128 * 256 / 1e6), ' o', f2(128 * 128 * 7168 / 1e6));
  console.log(' attention 61 x', f1(attnA(CFG.v3.att, 7168) / 1e6), 'M =', f2(G(b.attn)), '; dense 3 x 3 x 7168 x 18432 =', f2(G(b.dense)), '; embeddings 2 x 129,280 x 7168 =', f2(G(2 * b.emb)), '; routers', f2(G(b.router)));
  console.log(' bottom-up rest', f2(G(b.rest)), '-> total', f1(G(b.total)), ' active (lookup excluded)', f1(G(b.active)), ' (counting the input table too)', f1(G(b.active + b.emb)));
  // MTP module (num_nextn_predict_layers 1): one more MoE layer + attention + eh_proj (2d x d) + its own embedding and head copies
  const mtp = 257 * pe + 256 * 7168 + attnA(CFG.v3.att, 7168) + 2 * 7168 * 7168 + 2 * b.emb;
  console.log(' MTP module estimate', f2(G(mtp)), ' main + MTP', f2(G(b.total + mtp)), ' checkpoint', f2(G(CKPT.v3)), ' README: 685 = 671 + 14');
  console.log(' router FLOPs share: 256 x 7168 vs 9 experts', f2(100 * 256 * 7168 / (9 * pe)) + '%');
}
// GLM-4.5 MTP the same way
{
  const c = CFG.glm45, b = A.glm45, pe = b.pe;
  const mtp = (c.E + c.S) * pe + c.E * c.d + attnA(c.att, c.d) + 2 * c.d * c.d + 2 * b.emb;
  console.log('GLM-4.5 MTP layer estimate', f2(G(mtp)), ' main + MTP', f2(G(b.total + mtp)), ' checkpoint', f2(G(CKPT.glm45)));
  console.log('GLM-4.5 active without either embedding table', f2(G(b.active - b.emb)));
}
// Kimi K2: the warning case
{
  const b = A.k2;
  console.log('== Kimi K2: 60 x 385 x 44.04M =', f1(G(b.experts)), '; 1040 - that =', f1(1040 - G(b.experts)), '; active experts 60 x 9 =', f2(G(60 * 9 * b.pe)), '; 32.6 - that =', f1(32.6 - G(60 * 9 * b.pe)));
  console.log('   built rest', f2(G(b.rest)), ' built total', f3(G(b.total)), ' checkpoint', f3(G(CKPT.k2)), ' paper - checkpoint', f1(1040 - G(CKPT.k2)), ' checkpoint - built (M)', f1((CKPT.k2 - b.total) / 1e6), ' bias params 60 x 384 =', 60 * 384);
  console.log('   K2 vs V3 attention per layer', f1(attnA(CFG.k2.att, 7168) / 1e6), 'vs', f1(attnA(CFG.v3.att, 7168) / 1e6), 'M');
}
// gpt-oss: MXFP4 cross-check with the published checkpoint size
{
  const b = A.gptoss, mxGB = G(b.experts) * 4.25 / 8 + 2 * G(b.rest);
  console.log('== gpt-oss-120b MXFP4 build', f1(mxGB), 'GB =', f1(mxGB * 1e9 / 2 ** 30), 'GiB vs checkpoint 60.8 GiB; expert share of params', f1(100 * b.experts / b.total) + '%');
  console.log('   decode B at ridge with MXFP4 weights + BF16 math:', comma(RIDGE * 128 / 4 / (2 / (4.25 / 8))));
  // HF listing for gpt-oss-120b (read 2026-12-06): total 116,829,156,672 = BF16 2,167,371,072 + U8 114,661,785,600.
  // The U8 figure equals the routed-expert weight count exactly (logical MXFP4 parameters, not packed bytes).
  const ck = 116829156672, u8 = 114661785600, L = 36, d = 2880;
  const extra = L * 128 * (2 * 2880 + 2880) /* expert biases */ + L * (64 * 64 + 2 * 8 * 64 + d) /* q,k,v,o biases */
    + L * 64 /* attention sinks */ + L * 128 /* router bias */ + L * 2 * d + d /* norms */;
  console.log('   HF listing 116,829,156,672: U8 == routed expert weights?', u8 === b.routed, ' built + biases/sinks/norms =', comma(b.total + extra),
    ' listing - built (M)', f1((ck - b.total) / 1e6), ' of which expert biases (M)', f1(L * 128 * 8640 / 1e6));
}
// design-map numbers quoted in section 5
console.log('== map numbers: C(16,2)=120, C(64,8)=4,426,165,368 (quoted);',
  'activation ratios (stated):', [['Mixtral', 12.9 / 46.7], ['V3', 37 / 671], ['K2', 32.6 / 1040], ['gpt-oss', 5.13 / 116.8], ['Qwen3', 22 / 235], ['GLM', 32 / 355]].map(x => x[0] + ' ' + f1(100 * x[1]) + '%').join(', '));
console.log('   de/d: V3', f2(2048 / 7168), ' K2', f2(2048 / 7168), ' GLM', f2(1536 / 5120), ' Qwen3', f2(1536 / 4096), ' gpt-oss', f2(2880 / 2880), ' Mixtral', f2(14336 / 4096));

// ---------------------------------------------------------------- B. the page's own core block
const PAGE = path.join(__dirname, '../../../all_lessons/moe/14_capstone.html');
if (fs.existsSync(PAGE)) {
  const html = fs.readFileSync(PAGE, 'utf8');
  const core = html.split('/* core:begin */')[1].split('/* core:end */')[0];
  const P = new Function(core + '; return { PRESETS: PRESETS, bill: bill };')();
  let bad = 0;
  for (const key in CFG) {
    const pb = P.bill(P.PRESETS[key]), ab = A[key];
    ['total', 'active', 'experts', 'rest', 'router'].forEach(f => { if (Math.abs(pb[f] - ab[f]) > 1) { bad++; console.log('  MISMATCH', key, f, pb[f], ab[f]); } });
    if (Math.abs(pb.bRidge - RIDGE * CFG[key].E / CFG[key].k) > 1e-6 || pb.a2a !== CFG[key].k * CFG[key].d * 3) { bad++; console.log('  MISMATCH', key, 'ridge/a2a'); }
  }
  console.log('== page core agrees with the independent recompute:', bad === 0 ? 'yes' : 'NO (' + bad + ')');
  // ---------------------------------------------------------------- C. widget defaults
  const { loadPage } = require('../../chain/dom_probe.js');
  const page = loadPage(PAGE);
  if (page.problems.length) console.log('page problems:', page.problems);
  const ids = ['w14-x', 'w14-t', 'w14-a', 'w14-f', 'w14-m', 'w14-b', 'w14-c'];
  console.log('widget default readouts:', ids.map(id => id.slice(4) + '=' + page.text(id)).join('  '));
  ['k2', 'gptoss', 'glm45', 'qwen3', 'mixtral'].forEach(p => { page.set('w14-p', p); console.log('  preset', p + ':', ids.map(id => id.slice(4) + '=' + page.text(id)).join('  ')); });
}

// ---------------------------------------------------------------- D. exact residuals and shares quoted in prose
{
  const b = A.k2, norms = 61 * (7168 + 7168 + 1536 + 512) + 7168, bias = 60 * 384;
  console.log('== K2 checkpoint - built =', comma(CKPT.k2 - b.total), '; norms (61 x (2*7168+1536+512) + 7168) =', comma(norms), '+ biases', comma(bias), '=', comma(norms + bias));
  console.log('   ppm of total', f2(1e6 * (CKPT.k2 - b.total) / CKPT.k2));
}
for (const key in CFG) {
  const c = CFG[key], b = A[key];
  console.log(`${c.name}: embedding table ${f2(G(b.emb))} B; active experts share of active ${f1(100 * c.moe * (c.k + c.S) * b.pe / b.active)}%; expert share of total ${f1(100 * b.experts / b.total)}%`);
}
console.log('K2/V3 total', f2(A.k2.total / A.v3.total), ' K2/Qwen3 ridge batch', f2(48 / 16), ' gpt-oss/V3 a2a bytes', f2(34560 / 172032));
