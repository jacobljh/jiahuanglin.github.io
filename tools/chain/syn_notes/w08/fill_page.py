#!/usr/bin/env python3
"""fill_page.py - rewrite every <span data-n="key">..</span> of the lesson 8 page with the oracle's fact, keeping the number of decimals the page shows.
   usage: python3 fill_page.py oracle_stdout.txt   (the file holds the oracle's output; its last JSON line is {"facts": {...}})"""
import json, re, sys
PAGE = '/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/synthetic_vision_new/08_the_contract_in_a_real_renderer.html'
lines = [l for l in open(sys.argv[1], encoding='utf8').read().strip().splitlines() if l.strip().startswith('{')]
facts = json.loads(lines[-1])['facts']
s = open(PAGE, encoding='utf8').read()
missing, changed = set(), 0
def fix(m):
    global changed
    key, txt = m.group(1), m.group(2)
    if key not in facts:
        missing.add(key); return m.group(0)
    t = txt.replace('−', '-')
    mm = re.fullmatch(r'-?([\d,]*)(?:\.(\d+))?', t)
    if not mm:
        print('cannot parse', key, repr(txt)); return m.group(0)
    dec = len(mm.group(2) or ''); comma = ',' in (mm.group(1) or '')
    v = float(facts[key]); a = f'{abs(v):.{dec}f}'
    if comma:
        ip, _, fp = a.partition('.'); a = f'{int(ip):,}' + ('.' + fp if fp else '')
    neg = v < 0 and float(a.replace(',', '')) != 0
    new = ('−' if neg else '') + a
    if new != txt: changed += 1
    return f'<span data-n="{key}">{new}</span>'
s2 = re.sub(r'<span data-n="([A-Za-z0-9_]+)">(.*?)</span>', fix, s, flags=re.S)
open(PAGE, 'w', encoding='utf8').write(s2)
print('filled; changed', changed, 'spans; missing facts:', sorted(missing))
