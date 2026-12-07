#!/usr/bin/env python3
"""fixnums.py PAGE FACTS.json — rewrite every <span data-n="key">TEXT</span> so that TEXT is the oracle's fact rounded to the digits TEXT already shows (the validator's rule)."""
import re, sys, json
page, facts = sys.argv[1], json.load(open(sys.argv[2]))['facts']
s = open(page, encoding='utf-8').read()
miss = []
def fmt(m):
    key, txt = m.group(1), m.group(2)
    if key not in facts: miss.append(key); return m.group(0)
    mm = re.match(r'^([-−+]?)(\d[\d,]*)(?:\.(\d+))?(.*)$', txt, re.S)
    if not mm: miss.append(key + ' (no number in ' + txt + ')'); return m.group(0)
    sign, ip, dp, rest = mm.groups(); d = len(dp) if dp else 0
    v = float(facts[key]); body = f'{abs(v):.{d}f}'
    if ',' in ip or abs(v) >= 10000:
        a, _, b = body.partition('.'); a = f'{int(a):,}'; body = a + ('.' + b if b else '')
    neg = v < 0 and float(body.replace(',', '')) != 0
    sg = ('−' if (sign == '−' or not sign) else '-') if neg else ''
    return '<span data-n="%s">%s%s%s</span>' % (key, sg, body, rest)
s2 = re.sub(r'<span data-n="([A-Za-z0-9_]+)">(.*?)</span>', fmt, s, flags=re.S)
open(page, 'w', encoding='utf-8').write(s2)
print('keys not in facts:', sorted(set(miss)))
