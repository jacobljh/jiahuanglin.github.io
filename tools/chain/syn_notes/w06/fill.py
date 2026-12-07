#!/usr/bin/env python3
"""fill.py — rewrite the digits of every <span data-n="key">…</span> in the lesson page from the oracle's facts (keeps the number of decimals shown).
usage: fill.py facts.json page.html [--dry]"""
import json, re, sys
facts = json.load(open(sys.argv[1]))['facts']
path = sys.argv[2]
page = open(path, encoding='utf-8').read()
missing, changed = set(), 0
def fmt(v, shown):
    s = shown.replace(',', '').replace('−', '-').strip()
    dec = len(s.split('.')[1]) if '.' in s else 0
    comma = ',' in shown
    body = f"{abs(v):,.{dec}f}" if comma else f"{abs(v):.{dec}f}"
    if float(body.replace(',', '')) == 0: return body
    return ('−' if v < 0 else '') + body
def repl(m):
    global changed
    key, shown = m.group(1), m.group(2)
    if key not in facts:
        missing.add(key); return m.group(0)
    new = fmt(facts[key], shown)
    if new != shown: changed += 1
    return f'<span data-n="{key}">{new}</span>'
out = re.sub(r'<span data-n="([^"]+)">([^<]*)</span>', repl, page)
print('missing keys:', sorted(missing)); print('digits changed:', changed)
if '--dry' not in sys.argv: open(path, 'w', encoding='utf-8').write(out)
