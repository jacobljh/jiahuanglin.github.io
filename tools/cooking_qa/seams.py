#!/usr/bin/env python3
"""seams.py — print every lesson's 下一步 next to the following lesson's subtitle + 线性回顾,
and check that each 下一步 names the right next lesson (→ 第 NN 课《title》).
usage: python3 tools/cooking_qa/seams.py [--dir DIR] [N ...]   (default dir: 《烹饪的逻辑》; default: all lessons)"""
import os, re, sys, html
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'all_lessons', 'cooking', 'lessons')
if len(sys.argv) > 2 and sys.argv[1] == '--dir': D = sys.argv[2]; sys.argv = [sys.argv[0]] + sys.argv[3:]
files = sorted(f for f in os.listdir(D) if re.match(r'^\d\d_.*\.html$', f))
def txt(s): return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', s))).strip()
def get(t, pat):
    m = re.search(pat, t, re.S); return txt(m.group(1)) if m else '（缺）'
L = {}
for f in files:
    t = open(os.path.join(D, f), encoding='utf-8').read()
    n = int(f[:2])
    L[n] = dict(f=f, h1=get(t, r'<h1[^>]*>(.*?)</h1>'), sub=get(t, r'<p class="subtitle">(.*?)</p>'),
                rev=get(t, r'<div class="label">线性回顾</div>(.*?)</div>'),
                nxt=get(t, r'<div class="label">下一步</div>(.*?)</div>'),
                take=get(t, r'一句话带走</div>(.*?)</div>'))
want = [int(a) for a in sys.argv[1:]] or sorted(L)
bad = 0
for n in want:
    if n + 1 not in L: continue
    a, b = L[n], L[n + 1]
    head = b['h1'].split('：')[0]
    m = re.search(r'第\s*(\d{1,2})\s*课\s*《([^》]*)》', a['nxt'])
    ok = bool(m) and int(m.group(1)) == n + 1 and m.group(2).split('：')[0] == head
    if not ok: bad += 1
    print('=' * 100)
    print('%02d → %02d  %s   [%s]' % (n, n + 1, b['h1'], 'OK' if ok else 'CHECK: 下一步 does not name 第 %02d 课《%s》' % (n + 1, b['h1'])))
    print('  下一步(%02d): %s' % (n, a['nxt'][:600]))
    print('  副标题(%02d): %s' % (n + 1, b['sub'][:420]))
    print('  回顾(%02d):   %s' % (n + 1, b['rev'][:300]))
print('\nseams needing a look:', bad)
