#!/usr/bin/env python3
"""Generate a forced-chain track index from lessons.json + a parts spec. Coordinator tool.
usage: build_track_index.py serving|rl"""
import json, sys, html
CFG = {
 'serving': dict(dir='all_lessons/llm_serving', lj='tools/serving_qa/lessons.json',
  title='LLM Serving, from first principles', crumb='LLM Serving', hours='~9h',
  desc='LLM Serving, from first principles: a 19-lesson forced chain from the decode workload to a full serving stack — KV cache, paging, batching, scheduling, prefix reuse, speculative decoding, disaggregation and MoE serving.',
  subtitle='One track that replaces the separate vLLM, SGLang and serving-kernel tracks. It starts from what decoding costs and ends with a serving stack you can size on paper: each lesson exists because the previous one left a problem it could not solve.',
  seed='A trained model answers one token at a time and must remember everything it has read. How do you serve thousands of such conversations at once on a few GPUs, quickly and cheaply?',
  who='An engineer who knows how a decoder-only Transformer generates text (attention, the KV cache idea, sampling) and the roofline model. <a href="../llm_from_scratch/lessons/index.html">Build a GPT</a> and <a href="../cs336/lessons/18_inference.html">CS336 lesson 18</a> are enough.',
  parts=[('Part I · The memory problem','What decoding costs, and why the KV cache decides how many requests fit.',1,5),
         ('Part II · Scheduling','Batching, the token budget, preemption and prefix reuse: keeping the GPU full.',6,9),
         ('Part III · Beyond one step','Where the cache lives, the engine loop, and making each step produce more or better tokens.',10,13),
         ('Part IV · Scale','Many GPUs, disaggregation, MoE, many models, fewer bits, and the whole stack.',14,19)],
  end='Take a model, a GPU budget and a traffic mix, and size a serving deployment on paper: KV memory per request, batch that fits, prefill/decode split, parallelism, the speedup speculation can buy and the precision to serve in — and explain which engine feature answers which bottleneck.'),
 'rl': dict(dir='all_lessons/rl_for_llms', lj='tools/rlllm_qa/lessons.json',
  title='RL for LLMs, from first principles', crumb='RL for LLMs', hours='~10h',
  desc='RL for LLMs, from first principles: a 20-lesson forced chain from the sequence policy gradient to the post-training recipes of frontier reasoning models — GRPO and its fixes, rewards, data, the RL system, async training, mismatch and on-policy distillation.',
  subtitle='The LLM half of the old reinforcement-learning track, rebuilt as one chain and brought up to date. It starts where a pretrained model stops and ends with the recipe frontier reports describe: each lesson exists because the previous one left a problem it could not solve.',
  seed='A pretrained model can already produce good answers sometimes. How do you make it produce them more often, using only a signal that says which answers were good, without breaking what it already knows?',
  who='An engineer who knows the policy gradient and PPO from <a href="../reinforcement_learning/lessons/index.html">Classical RL</a> (or is willing to take them on trust), and how an LLM samples text and is fine-tuned (<a href="../llm_from_scratch/lessons/index.html">Build a GPT</a>).',
  parts=[('Part I · The objective','From one reward per answer to a stable update: the policy gradient, baselines, staying close, and the GRPO fixes.',1,6),
         ('Part II · Signal and data','Where rewards come from, when you can skip RL, and which prompts and starting points make RL work.',7,12),
         ('Part III · The system','Generation dominates the cost: the RL system, its throughput, going async, and the mismatch that follows.',13,17),
         ('Part IV · The frontier','Agents, distillation, and the full recipe.',18,20)],
  end='Read a frontier post-training report and explain each choice in it — the objective, the reward, the data, the system layout and its throughput — and design a small RL run with its budget on paper.'),
}
c = CFG[sys.argv[1]]; L = json.load(open(c['lj'])); n = len(L)
def card(i, e):
    return (f'  <a class="toc-card" href="{e["file"]}">\n    <div class="num">{i:02d}</div>\n    <div>\n'
            f'      <div class="ttl">{html.escape(e["short"])}</div>\n      <div class="sum">{html.escape(e["thisStep"])}</div>\n    </div>\n  </a>\n')
parts = ''.join(f'<h2>{t}</h2>\n<p>{b}</p>\n<div class="toc-grid">\n' + ''.join(card(i, L[i-1]) for i in range(a, z+1)) + '</div>\n' for t, b, a, z in c['parts'])
assert sum(z-a+1 for _,_,a,z in c['parts']) == n
out = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="{c['desc']}">
<title>{c['title']}</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<header class="topnav"><div class="inner"><a class="crumb-link" href="../index.html">Fundamentals</a><span class="crumb">/</span><span class="crumb">{c['crumb']}</span><span class="crumb">/</span><span class="crumb">index</span><span class="step-pill">{n} lessons · {c['hours']} read</span></div></header>
<main>

<h1>{c['title']}</h1>
<p class="subtitle">{c['subtitle']}</p>

<div class="callout">
  <div class="label">The seed question</div>
  {c['seed']}
</div>

<div class="callout">
  <div class="label">Who this is for</div>
  {c['who']}
</div>

<div class="callout source-note">
  <div class="label">How this track is built</div>
  <strong>(1) A chain, not a survey.</strong> Every lesson opens with the problem the previous one could not solve and closes by naming the next. <strong>(2) Checked numbers.</strong> Every number about a real system comes from its paper, documentation or source code, and every computed number is re-derived by a script. <strong>(3) One widget per lesson</strong>, deterministic, that lets you push the lesson's one idea until it breaks.
</div>

{parts}
<div class="callout ok"><div class="label">What you can do at the end</div>{c['end']}</div>

<footer class="lesson-nav"><a href="../index.html"><span class="dir">Back</span><span class="ttl">All lessons</span></a><a class="next" href="{L[0]['file']}"><span class="dir">Start</span><span class="ttl">01 · {html.escape(L[0]['short'])}</span></a></footer>
</main>
</body>
</html>
'''
open(c['dir'] + '/index.html', 'w').write(out); print('wrote', c['dir'] + '/index.html', n)
