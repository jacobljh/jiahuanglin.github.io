#!/usr/bin/env python3
"""ledger.py — count evidence badges per lesson for the finale (19_synthesis).

Counts distinct badge keys per lesson (a study badged twice in one lesson counts once; legend-* keys are skipped)
and in the whole series (distinct keys). Prints a table; with --write, replaces the HTML between
<!--LEDGER:begin--> and <!--LEDGER:end--> in 19_synthesis.html with a .trade-table (never hand-write these numbers).

usage: python3 tools/crim_qa/ledger.py [--final] [--write]
"""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
plan = json.load(open(os.path.join(HERE, 'lessons.json'), encoding='utf-8'))
d = os.path.join(ROOT, plan['dirFinal'] if '--final' in sys.argv else plan['dir'])
RX = re.compile(r'<span class="ev ev-([abcd])" data-k="([^"]+)">')
rows, allk = [], {}
for l in plan['lessons']:
    p = os.path.join(d, l['slug'] + '.html')
    if not os.path.exists(p):
        continue
    ks = {}
    for g, k in RX.findall(open(p, encoding='utf-8').read()):
        if k.startswith('legend-'):
            continue
        ks[k] = g.upper(); allk[k] = g.upper()
    c = {x: sum(1 for v in ks.values() if v == x) for x in 'ABCD'}
    rows.append((l['n'], l['h1'], c))
tot = {x: sum(1 for v in allk.values() if v == x) for x in 'ABCD'}
for n, h, c in rows:
    print(f'{n:02d} A{c["A"]} B{c["B"]} C{c["C"]} D{c["D"]}  {h}')
print(f'series (distinct keys): {len(allk)}  ' + ' '.join(f'{x}{tot[x]}' for x in 'ABCD'))
if '--write' in sys.argv:
    p = os.path.join(d, '19_synthesis.html')
    s = open(p, encoding='utf-8').read()
    body = ['<table class="trade-table">', '<thead><tr><th>课</th><th>A</th><th>B</th><th>C</th><th>D</th></tr></thead>', '<tbody>']
    for n, h, c in rows:
        if n == 19:
            continue
        body.append(f'<tr><td>第 {n:02d} 课《{h}》</td><td>{c["A"]}</td><td>{c["B"]}</td><td>{c["C"]}</td><td>{c["D"]}</td></tr>')
    body.append(f'<tr><td><strong>全系列（不重复计）</strong></td><td>{tot["A"]}</td><td>{tot["B"]}</td><td>{tot["C"]}</td><td>{tot["D"]}</td></tr>')
    body += ['</tbody>', '</table>']
    new, k = re.subn(r'<!--LEDGER:begin-->[\s\S]*?<!--LEDGER:end-->', '<!--LEDGER:begin-->\n' + '\n'.join(body) + '\n<!--LEDGER:end-->', s)
    if not k:
        sys.exit('19_synthesis.html has no <!--LEDGER:begin--> … <!--LEDGER:end--> markers')
    open(p, 'w', encoding='utf-8').write(new)
    print('wrote ledger into', p)
