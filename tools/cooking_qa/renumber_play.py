#!/usr/bin/env python3
"""renumber_play.py — RECORD of the 2026-10-05 renumber (kept as a template; re-running it now would double-shift).
To insert lessons again: edit OLD2NEW / NEW_FILES, run --dry, read every change, then --apply, then sync_play.py --chrome.
Original purpose: insert 5 lessons into 《从零学会做饭》 (21 → 26).
Map: 00–09 same · NEW 10 · old 10 → 11 · NEW 12 13 14 · old 11 12 13 → 15 16 17 · NEW 18 · old 14 15 → 19 20 · old 16–20 → 21–25
usage: --dry (print changes) | --apply (git mv + rewrite, then create stubs)"""
import os, re, sys, subprocess, collections
PD = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'all_lessons', 'cooking_play', 'lessons'))
REPO = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OLD2NEW = {**{i: i for i in range(10)}, 10: 11, 11: 15, 12: 16, 13: 17, 14: 19, 15: 20, 16: 21, 17: 22, 18: 23, 19: 24, 20: 25}
NEW_FILES = {10: '10_dairy_cheese.html', 12: '12_rice_flour.html', 13: '13_dried_goods.html', 14: '14_oils.html', 18: '18_cooking_wine.html'}
old_files = sorted(f for f in os.listdir(PD) if re.match(r'^\d\d_.*\.html$', f))
FILEMAP = {f: '%02d%s' % (OLD2NEW[int(f[:2])], f[2:]) for f in old_files}
REF_RE = re.compile(r'第([0-9\s、，,/／–—\-和与及至到]{1,30}?)课')
HREF_RE = re.compile(r'href="(\d\d_[A-Za-z0-9_]+\.html)(#[^"]*)?"')
changes = []
def is_logic(t, m):
    back = t[max(0, m.start() - 200):m.start()]
    if 'perceive' in t[m.end():m.end() + 40]: return True
    i = back.rfind('烹饪的逻辑'); j = back.rfind('cooking/lessons/')
    k = max(back.rfind('</a>'), back.rfind('。'), back.rfind('；'), back.rfind('<br>'), back.rfind('（第'))
    return (i >= 0 and i > k) or (j >= 0 and j > back.rfind('</a>'))
def remap_refs(t, fname):
    out = []; last = 0
    for m in REF_RE.finditer(t):
        if re.match(r'\s*/\s*共', t[m.end():m.end() + 8]): continue
        if is_logic(t, m): continue
        def one(d):
            s = d.group(0); o = int(s)
            if o > 20: return s
            n = OLD2NEW[o]; return ('%02d' % n) if len(s) == 2 else str(n)
        new = '第' + re.sub(r'\d{1,2}', one, m.group(1)) + '课'
        if new != m.group(0):
            changes.append((fname, m.group(0), new, re.sub(r'<[^>]+>', '', t[max(0, m.start() - 40):m.start()]).replace('\n', ' ')))
            out.append(t[last:m.start()]); out.append(new); last = m.end()
    out.append(t[last:]); return ''.join(out)
def remap_hrefs(t, fname):
    def h(m):
        f = m.group(1)
        if f in FILEMAP and FILEMAP[f] != f:
            changes.append((fname, f, FILEMAP[f], 'href')); return 'href="%s%s"' % (FILEMAP[f], m.group(2) or '')
        return m.group(0)
    return HREF_RE.sub(h, t)
def remap_ids(t, f):
    o = int(f[:2]); n = OLD2NEW[o]
    if o == n: return t
    c = len(re.findall(r'\bw%02d-' % o, t))
    if c: changes.append((f, 'w%02d-' % o, 'w%02d-' % n, 'ids ×%d' % c))
    return re.sub(r'\bw%02d-' % o, 'w%02d-' % n, t)
mode = sys.argv[1] if len(sys.argv) > 1 else '--dry'
newc = {}
for f in old_files + ['index.html']:
    t = open(os.path.join(PD, f), encoding='utf-8').read()
    t = remap_hrefs(t, f); t = remap_refs(t, f)
    if f != 'index.html': t = remap_ids(t, f)
    newc[f] = t
if mode == '--dry':
    for c in changes: print('%-26s %-14s → %-14s  %s' % c)
    print('TOTAL', len(changes), collections.Counter(c[0] for c in changes))
    sys.exit(0)
assert mode == '--apply'
# phase 1: write new content in place, then git mv old → tmp → final
for f, t in newc.items(): open(os.path.join(PD, f), 'w', encoding='utf-8').write(t)
moves = [(f, FILEMAP[f]) for f in old_files if FILEMAP[f] != f]
for a, b in moves: subprocess.check_call(['git', 'mv', os.path.join(PD, a), os.path.join(PD, 'tmp__' + b)], cwd=REPO)
for a, b in moves: subprocess.check_call(['git', 'mv', os.path.join(PD, 'tmp__' + b), os.path.join(PD, b)], cwd=REPO)
print('moved', len(moves), 'files; refs/hrefs/ids changed:', len(changes))
