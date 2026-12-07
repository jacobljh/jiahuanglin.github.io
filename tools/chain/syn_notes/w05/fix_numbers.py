#!/usr/bin/env python3
"""fix_numbers.py — rewrites every <span data-n="key">..</span> of page_template.html to the oracle fact (same number of decimals as shown); prints the changes."""
import json, re, sys
from pathlib import Path
here = Path(__file__).parent
F = json.loads(Path(here / 'oracle_out.json').read_text())['facts']
tpl = (here / 'page_template.html').read_text(encoding='utf-8')
changes = []; missing = set()
def fmt(old, v):
    neg = old.startswith('−') or old.startswith('-')
    body = old.lstrip('−-')
    dec = len(body.split('.')[1]) if '.' in body else 0
    commas = ',' in body
    s = f'{abs(v):.{dec}f}'
    if commas or abs(v) >= 10000:
        ip, _, fp = s.partition('.'); s = f'{int(ip):,}' + ('.' + fp if fp else '')
    if v < 0 and round(abs(v), dec) != 0: s = '−' + s
    return s
def sub(m):
    key, inner = m.group(1), m.group(2)
    if re.search(r'<', inner): return m.group(0)
    if key not in F: missing.add(key); return m.group(0)
    new = fmt(inner, float(F[key]))
    if new != inner: changes.append((key, inner, new))
    return f'<span data-n="{key}">{new}</span>'
out = re.sub(r'<span data-n="([^"]+)">([^<]*)</span>', sub, tpl)
if '--write' in sys.argv: (here / 'page_template.html').write_text(out, encoding='utf-8')
print('missing keys:', sorted(missing))
seen = set()
for k, a, b in changes:
    if (k, a, b) in seen: continue
    seen.add((k, a, b)); print(f'{k}: {a} -> {b}')
print(len(changes), 'spans change;', len(seen), 'distinct')
