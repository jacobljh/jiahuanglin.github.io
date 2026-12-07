#!/usr/bin/env python3
"""Rewrites the two series blocks (robot-model-training, embodied-training-data) of all_lessons/index.html from the batons files, and the hero lesson count.
Usage: apply_master_index.py [--apply]   (default: dry run, prints what it would change)"""
import json, re, sys, html
from pathlib import Path
REPO = Path('/Users/jacob/Desktop/Interview/jiahuanglin.github.io')
IDX = REPO / 'all_lessons/index.html'
APPLY = '--apply' in sys.argv
s = IDX.read_text(encoding='utf-8')

SPEC = {
 'rob': dict(id='robot-model-training', dir='robot_model_training', time='~7 h',
   desc="The engineering of the inverse map p(a|o,g), built one forced step at a time on a small simulated bench. Why a clone that copies the expert to a few percent still loses a third of its runs, why the loop makes the cost grow as the square of the horizon, labels on the policy's own states, why the mean of two good routes is a collision, committing to chunks, targets instead of velocities, the coverage law for how much data, other bodies, video without actions, what a camera cannot see, simulation, a score as the only teacher, two clocks, the training recipe, and the evaluation you can afford.",
   chips=['copy vs success', 'compounding error', 'DAgger', 'action chunks', 'coverage law', 'cross-embodiment', 'contact &amp; force', 'sim gap', 'evaluation power'],
   kw=' forced chain behaviour cloning copy error closed loop square of the horizon coverage law exchange two clocks forgetting evaluation power Wilson interval'),
 'dat': dict(id='embodied-training-data', dir='embodied_training_data', time='~4 h',
   desc="What the training of a robot model eats, priced on the same bench. Every source of data in one unit (the hours of your own robot's demonstrations that an hour of it replaces), then in dollars, with two rankings that disagree; how fast the next hour is worth less; whether a stock of corrections keeps its value (it does, and what runs out is the supply of failures to correct); when a fleet of working robots pays for its supervisors; how to spend a budget as a sequence; what a dataset is worth once duplicates and bad batches are counted; the bill for moving the bits; and the one procedure that says what to buy next.",
   chips=['exchange rates', 'prices &amp; the ledger', 'diminishing returns', 'shelf life', 'the flywheel', 'allocation', 'effective hours', 'decode bound'],
   kw=' exchange rate effective hours Kish flywheel take-off supervisors shelf life allocation instrument decode bound NVDEC pipeline utilisation'),
}
old_counts = {}
for key, sp in SPEC.items():
    d = json.load(open(REPO / f'tools/chain/batons_{key}.json'))
    m = re.search(r'(<article class="series" id="%s".*?</article>)' % re.escape(sp['id']), s, re.S)
    assert m, sp['id']
    blk = m.group(1)
    old_counts[key] = int(re.search(r'<span class="series-count">(\d+) lessons</span>', blk).group(1))
    # attributes: keep data-tags, extend data-series
    blk = re.sub(r'(data-series="[^"]*)"', lambda mm: mm.group(1) + sp['kw'] + '"', blk, count=1)
    blk = re.sub(r'<p class="series-desc">.*?</p>', '<p class="series-desc">' + html.escape(sp['desc'], quote=False) + '</p>', blk, count=1, flags=re.S)
    blk = re.sub(r'<div class="topic-row">.*?</div>', '<div class="topic-row">\n            ' + ''.join(f'<span class="topic">{c}</span>' for c in sp['chips']) + '\n          </div>', blk, count=1, flags=re.S)
    blk = re.sub(r'<span class="series-count">\d+ lessons</span>', f'<span class="series-count">{d["total"]} lessons</span>', blk)
    blk = re.sub(r'<span class="series-time">[^<]*</span>', f'<span class="series-time">{sp["time"]}</span>', blk)
    rows = []
    for L in d['lessons']:
        rows.append(f'        <a class="lesson" href="{sp["dir"]}/{L["slug"]}.html"><span class="num">{L["n"]:02d}</span><span><span class="lesson-title">{html.escape(L["title"], quote=False)}</span><span class="path">{sp["dir"]}/{L["slug"]}.html</span></span></a>')
    blk = re.sub(r'(<div class="lesson-list" id="lessons-%s" hidden>\n).*?(\n      </div>)' % re.escape(sp['id']), lambda mm: mm.group(1) + '\n'.join(rows) + mm.group(2), blk, count=1, flags=re.S)
    s = s.replace(m.group(1), blk)
    print(f"{sp['id']}: {old_counts[key]} -> {d['total']} lessons")
# hero count
m = re.search(r'(\d+) areas · (\d+) tracks · ~([\d,]+) lessons', s)
total = int(m.group(3).replace(',', ''))
new_total = total - sum(old_counts.values()) + json.load(open(REPO/'tools/chain/batons_rob.json'))['total'] + json.load(open(REPO/'tools/chain/batons_dat.json'))['total']
s = s.replace(m.group(0), f'{m.group(1)} areas · {m.group(2)} tracks · ~{new_total:,} lessons')
print('hero:', m.group(0), '->', f'{m.group(1)} areas · {m.group(2)} tracks · ~{new_total:,} lessons')
if APPLY: IDX.write_text(s, encoding='utf-8'); print('applied')
else: print('dry run (nothing written)')
