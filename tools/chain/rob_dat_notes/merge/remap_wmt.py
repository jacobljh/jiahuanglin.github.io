#!/usr/bin/env python3
"""Re-point links to world_model_training/NN_x.html at world_models/(NN+17)_x.html, from World Models lessons 1-16 (same folder,
label 'Lesson MM · Title') and from every other lesson page (label 'World Models · MM Title').  Also: step pills of lessons 1-16
become '/ 31'; lesson 16 hands on to lesson 17 and its last baton is S16-17.  Idempotent."""
import glob, os, re, sys
from pathlib import Path
REPO = Path('/Users/jacob/Desktop/Interview/jiahuanglin.github.io'); LR = REPO / 'all_lessons'
OFF = 17
A = re.compile(r'<a href="((?:\.\./)*)world_model_training/(\d\d)_([^"#]+)"([^>]*)>(.*?)</a>', re.S)
WM15_NEXT = '16 · The exam we never stopped taking: evaluation'
stats = {}

def remap(txt, same_dir):
    def sub(m):
        nn, rest, attrs, label = m.group(2), m.group(3), m.group(4), m.group(5)
        mm = int(nn) + OFF
        href = f'{mm:02d}_{rest}' if same_dir else f'../world_models/{mm:02d}_{rest}'
        ml = re.match(r'World Model Training · (\d\d) (.*)$', label, re.S)
        mb = re.match(r'(\d\d) (.*)$', label, re.S)
        if ml: lab = f'Lesson {mm} · {ml.group(2)}' if same_dir else f'World Models · {mm:02d} {ml.group(2)}'
        elif mb and same_dir: lab = f'Lesson {mm} · {mb.group(2)}'
        else: lab = label
        return f'<a href="{href}"{attrs}>{lab}</a>'
    return A.subn(sub, txt)

files = [f for f in glob.glob(str(LR / '**/*.html'), recursive=True)
         if '/world_model_training/' not in f and '/world_models/' not in f.replace('/world_models/index.html', '') + '' or
         ('/world_models/' in f and re.match(r'\d\d_', os.path.basename(f)) and int(os.path.basename(f)[:2]) <= 16)]
total = 0
for f in sorted(files):
    rel = os.path.relpath(f, LR)
    if rel in ('index.html',) or rel.endswith('/index.html'): continue          # index pages are edited by hand
    if rel.startswith('synthetic_vision/07'): continue                          # rewritten by hand
    s = open(f, encoding='utf-8').read(); orig = s
    same = rel.startswith('world_models/')
    if rel.startswith('world_models/16_'):
        i = s.index('<footer class="lesson-nav">'); j = s.index('</footer>', i) + len('</footer>')
        prev = re.search(r'<a href="15_bodies_contact_language.html">.*?</a>', s[i:j], re.S).group(0)
        s = s[:i] + ('<footer class="lesson-nav">' + prev + '<a class="next" href="17_two_seats_one_tuple.html"><span class="dir">Next</span>'
                     '<span class="ttl">17 · Two seats, one tuple</span></a></footer>') + s[j:]
        s = s.replace('data-seam="S16-x"', 'data-seam="S16-17"')
    if same:
        n = int(os.path.basename(f)[:2])
        s = re.sub(rf'<span class="step-pill">lesson {n} / 16</span>', f'<span class="step-pill">lesson {n} / 31</span>', s)
    s, k = remap(s, same)
    if s != orig:
        open(f, 'w', encoding='utf-8').write(s); stats[rel] = k; total += k
print('files changed:', len(stats), '| anchors remapped:', total)
for r, k in stats.items(): print(f'  {r}: {k}')
