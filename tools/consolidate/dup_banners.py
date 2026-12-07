#!/usr/bin/env python3
"""Level-1 consolidation: put a 'same topic elsewhere' banner on every lesson that duplicates another track.
Idempotent: re-running replaces the banner between <!-- dup-banner --> markers. Run from the repo root.
The first entry of each cluster is the fullest treatment and is labelled 'full version'."""
import os, re, sys
ROOT = 'all_lessons'
C = [
 [('cs336/lessons/01_tokenization.html', 'CS336 · 01 Tokenization — BPE derived from raw bytes'),
  ('llm_from_scratch/lessons/01_tokenization.html', 'Build a GPT · 01 Tokenization — code-first'),
  ('interview_questions/deep_learning/07_tokenization.html', 'Deep-learning interview digest · Tokenization')],
 [('cs336/lessons/02_transformer.html', 'CS336 · 02 The Transformer, from scratch'),
  ('cs336/lessons/03_modern_recipe.html', 'CS336 · 03 The modern recipe (RMSNorm, RoPE, SwiGLU, GQA)'),
  ('llm_from_scratch/lessons/07_transformer_block.html', 'Build a GPT · 07 The transformer block — code-first'),
  ('llm_from_scratch/lessons/08_gpt_and_generation.html', 'Build a GPT · 08 The GPT model and generation'),
  ('interview_questions/deep_learning/06_transformer_block.html', 'Deep-learning interview digest · Transformer block')],
 [('llm_from_scratch/lessons/05_self_attention.html', 'Build a GPT · 05 Self-attention with trainable weights'),
  ('llm_from_scratch/lessons/06_causal_multihead.html', 'Build a GPT · 06 Causal and multi-head attention'),
  ('interview_questions/deep_learning/04_attention.html', 'Deep-learning interview digest · Attention')],
 [('cs336/lessons/03_modern_recipe.html', 'CS336 · 03 The modern recipe (RoPE section)'),
  ('interview_questions/deep_learning/05_positional_encodings.html', 'Deep-learning interview digest · Positional encodings')],
 [('cs336/lessons/04_training.html', 'CS336 · 04 Training — AdamW, schedule, stability'),
  ('interview_questions/deep_learning/02_optimizers.html', 'Deep-learning interview digest · Optimizers')],
 [('cs336/lessons/12_scaling_laws.html', 'CS336 · 12 Scaling laws'),
  ('interview_questions/deep_learning/08_scaling_laws.html', 'Deep-learning interview digest · Scaling laws')],
 [('moe/index.html', 'Mixture of Experts, from first principles — the 14-lesson track'),
  ('cs336/lessons/10_moe.html', 'CS336 · 10 Mixture of Experts — one-lesson overview'),
  ('system_ml/lessons/09_expert_parallel.html', 'Distributed training · 09 Expert parallelism'),
  ('interview_questions/deep_learning/12_moe.html', 'Deep-learning interview digest · MoE')],
 [('modern_gpu/lessons/11_flash_attention_algorithm.html', 'Modern GPU · 11 FlashAttention-4, the algorithm'),
  ('modern_gpu/lessons/12_flash_attention_choreography.html', 'Modern GPU · 12 FlashAttention-4, the choreography'),
  ('triton_kernels/lessons/12_flash_attention.html', 'Triton · 12 Write FlashAttention in Triton'),
  ('gpu_kernels/29_flash_attention_backward.html', 'GPU kernels · 29 FlashAttention backward'),
  ('llm_serving/05_attention_kernels_for_serving.html', 'LLM Serving · 05 Attention kernels for serving'),
  ('cs336/lessons/07_kernels.html', 'CS336 · 07 Kernels — fusion and FlashAttention')],
 [('system_ml/lessons/05_fsdp.html', 'Distributed training · 05 FSDP / ZeRO'),
  ('system_ml/lessons/04_ddp.html', 'Distributed training · 04 Data parallel (DDP)'),
  ('cs336/lessons/08_data_parallel.html', 'CS336 · 08 Data parallelism — DDP → ZeRO → FSDP')],
 [('system_ml/lessons/12_3d_parallelism.html', 'Distributed training · 12 3D / nD parallelism'),
  ('system_ml/lessons/06_tensor_parallel.html', 'Distributed training · 06 Tensor parallel'),
  ('system_ml/lessons/07_pipeline_parallel.html', 'Distributed training · 07 Pipeline parallel'),
  ('cs336/lessons/09_model_parallel.html', 'CS336 · 09 Model parallelism — tensor, pipeline, the 3D mesh'),
  ('ml_system_design/lessons/07c_scaling_ladder.html', 'ML system design · 07c The scaling ladder')],
 [('llm_serving/15_disaggregation.html', 'LLM Serving · 15 Prefill/decode disaggregation'),
  ('kubernetes_genai/lessons/10_disaggregated_serving.html', 'GenAI on Kubernetes · 10 Disaggregated serving')],
]
# system design (method + interview angle) <-> data-intensive systems (theory), pairwise
SD = {'04_data_modeling_storage': ['03_storage_engines_logs_btrees', '04_storage_engines_lsm_columnar'],
      '07_partitioning': ['11_partitioning_rebalancing'],
      '08_replication': ['08_replication_leader_lag_failover', '09_replication_quorums_conflicts'],
      '09_consistency_cap': ['16_consistency_causality_linearizability'],
      '10_consensus_coordination': ['17_consensus_coordination_verification'],
      '11_async_messaging': ['14_messaging_idempotency_transaction_boundary', '19_stream_processing'],
      '12_distributed_transactions': ['13_transactions_isolation', '14_messaging_idempotency_transaction_boundary']}
def ttl(p):
    t = re.search(r'<title>(.*?)</title>', open(os.path.join(ROOT, p), errors='ignore').read(), re.S)
    return re.sub(r'\s+', ' ', t.group(1).split('|')[0]).strip() if t else p
for sd, dd in SD.items():
    C.append([('data_intensive_systems/lessons/%s.html' % d, 'Data-intensive systems · ' + ttl('data_intensive_systems/lessons/%s.html' % d)) for d in dd] +
             [('system_design/%s.html' % sd, 'System design · ' + ttl('system_design/%s.html' % sd))])

related = {}
for cl in C:
    for i, (p, _) in enumerate(cl):
        lst = related.setdefault(p, [])
        for j, (q, lab) in enumerate(cl):
            if q != p and q not in [x[0] for x in lst]:
                lst.append((q, lab, j == 0))
STYLE = 'margin:14px 0 18px;padding:10px 14px;border-left:3px solid #8a8f98;background:rgba(127,127,127,.08);border-radius:4px;font-size:14px;line-height:1.55'
STUB = '<!-- consolidated-stub -->'
missing, done = [], 0
# strip banners from pages no longer in any cluster (and never touch redirect stubs)
import glob
for f in glob.glob(ROOT + '/**/*.html', recursive=True):
    if os.path.relpath(f, ROOT) in related: continue
    h = open(f, encoding='utf-8', errors='ignore').read()
    if '<!-- dup-banner -->' in h and STUB not in h:
        open(f, 'w', encoding='utf-8').write(re.sub(r'\n?<!-- dup-banner -->.*?<!-- /dup-banner -->', '', h, flags=re.S)); print('stripped', f)
for p, lst in related.items():
    f = os.path.join(ROOT, p)
    if not os.path.exists(f) or STUB in open(f, errors='ignore').read(2000):
        missing.append(p); continue
    items = []
    for q, lab, full in lst:
        if not os.path.exists(os.path.join(ROOT, q)) or STUB in open(os.path.join(ROOT, q), errors='ignore').read(2000):
            missing.append(q); continue
        rel = os.path.relpath(os.path.join(ROOT, q), os.path.dirname(f))
        items.append('<a href="%s">%s</a>%s' % (rel, lab, ' <em>(full version)</em>' if full else ''))
    if not items: continue
    banner = ('<!-- dup-banner --><div class="dup-banner" style="%s"><strong>Same topic elsewhere in the library.</strong> ' % STYLE
              + ' · '.join(items) + '</div><!-- /dup-banner -->')
    h = open(f, encoding='utf-8').read()
    h = re.sub(r'\n?<!-- dup-banner -->.*?<!-- /dup-banner -->', '', h, flags=re.S)
    m = re.search(r'<p class="subtitle"[^>]*>.*?</p>', h, re.S) or re.search(r'</h1>', h)
    if not m:
        print('no anchor', p); continue
    h = h[:m.end()] + '\n' + banner + h[m.end():]
    open(f, 'w', encoding='utf-8').write(h); done += 1
print('banners:', done, 'missing:', sorted(set(missing)))
