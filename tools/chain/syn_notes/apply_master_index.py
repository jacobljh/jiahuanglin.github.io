#!/usr/bin/env python3
"""Rewrites the Synthetic Vision series card of all_lessons/index.html from tools/chain/batons_syn.json (title, count, time, lesson rows), and the hero lesson count.
Usage: apply_master_index.py [--apply]   (default: dry run, prints what it would change).  Run it at swap time (after synthetic_vision_new -> synthetic_vision)."""
import json, re, sys, html
from pathlib import Path
REPO = Path('/Users/jacob/Desktop/Interview/jiahuanglin.github.io')
IDX = REPO / 'all_lessons/index.html'
APPLY = '--apply' in sys.argv
s = IDX.read_text(encoding='utf-8')

SP = dict(id='synthetic-vision', dir='synthetic_vision', time='~7 h',
  desc="What a model learns from pictures a program drew, and how to find out whether it learned the street or only the program, built one forced step at a time on a small laboratory street. Free labels and the wall they hit; a price list for the four stages of the program (scene, light, camera, label); the camera, the light and the cases repaired from the evidence a project can actually collect; the rare case drawn on purpose; what a label means; the same contract in Blender, run for real; manifests, invariants and leaks; what a few real frames are worth; what braking changes; and what would count as proof.",
  chips=['free labels', 'the wall', 'price list', 'photon transfer', 'randomised light', 'coverage', 'importance weights', 'label contracts', 'Blender', 'invariants &amp; leaks', 'real-frame budget', 'closed-loop branching', 'proof'],
  kw=' forced chain synthetic data reality gap Shapley prices photon transfer domain randomization coverage importance sampling effective sample size amodal Blender replay invariants leakage common random numbers rule of three')
d = json.load(open(REPO / 'tools/chain/batons_syn.json'))
m = re.search(r'(<article class="series" id="%s".*?</article>)' % re.escape(SP['id']), s, re.S)
assert m, SP['id']
blk = m.group(1)
old = int(re.search(r'<span class="series-count">(\d+) lessons</span>', blk).group(1))
blk = re.sub(r'(data-series="[^"]*)"', lambda mm: mm.group(1) + SP['kw'] + '"', blk, count=1)
blk = re.sub(r'<p class="series-desc">.*?</p>', lambda mm: '<p class="series-desc">' + html.escape(SP['desc'], quote=False) + '</p>', blk, count=1, flags=re.S)
blk = re.sub(r'<div class="topic-row">.*?</div>', lambda mm: '<div class="topic-row">\n            ' + ''.join(f'<span class="topic">{c}</span>' for c in SP['chips']) + '\n          </div>', blk, count=1, flags=re.S)
blk = re.sub(r'<span class="series-count">\d+ lessons</span>', f'<span class="series-count">{d["total"]} lessons</span>', blk)
blk = re.sub(r'<span class="series-time">[^<]*</span>', f'<span class="series-time">{SP["time"]}</span>', blk)
rows = []
for L in d['lessons']:
    rows.append(f'        <a class="lesson" href="{SP["dir"]}/{L["slug"]}.html"><span class="num">{L["n"]:02d}</span><span><span class="lesson-title">{html.escape(L["title"], quote=False)}</span><span class="path">{SP["dir"]}/{L["slug"]}.html</span></span></a>')
blk = re.sub(r'(<div class="lesson-list" id="lessons-%s" hidden>\n).*?(\n      </div>)' % re.escape(SP['id']), lambda mm: mm.group(1) + '\n'.join(rows) + mm.group(2), blk, count=1, flags=re.S)
s = s.replace(m.group(1), blk)
print(f"{SP['id']}: {old} -> {d['total']} lessons")
mh = re.search(r'(\d+) areas · (\d+) tracks · ~([\d,]+) lessons', s)
if mh:
    total = int(mh.group(3).replace(',', ''))
    new_total = total - old + d['total']
    s = s.replace(mh.group(0), f'{mh.group(1)} areas · {mh.group(2)} tracks · ~{new_total:,} lessons')
    print('hero:', mh.group(0), '->', f'{mh.group(1)} areas · {mh.group(2)} tracks · ~{new_total:,} lessons')
if APPLY:
    IDX.write_text(s, encoding='utf-8'); print('applied')
else:
    print('dry run (nothing written)')
