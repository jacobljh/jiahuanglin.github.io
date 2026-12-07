#!/usr/bin/env python3
"""fillfacts.py — set every <span data-n="key">…</span> of the lesson page to the oracle's fact, with as many decimals as the placeholder has.
usage: fillfacts.py [facts.json]   (default: run the oracle and keep its last line in facts.json)"""
import json, re, subprocess, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
REPO = HERE.parents[3]
page = REPO / 'all_lessons/synthetic_vision_new/04_same_scene_other_pixels.html'
if len(sys.argv) > 1:
    facts = json.load(open(sys.argv[1]))['facts']
else:
    r = subprocess.run(['node', str(REPO / 'tools/chain/verify/syn_04_same_scene_other_pixels.js')], capture_output=True, text=True, cwd=str(REPO / 'tools/chain/verify'))
    sys.stderr.write(r.stderr[-3000:])
    last = [l for l in r.stdout.strip().splitlines() if l.strip().startswith('{')][-1]
    (HERE / 'facts.json').write_text(last)
    facts = json.loads(last)['facts']
txt = page.read_text()
missing = set()
def sub(m):
    key, body = m.group(1), m.group(2)
    if key not in facts:
        missing.add(key); return m.group(0)
    dec = len(body.split('.')[1]) if re.fullmatch(r'[-−]?\d[\d,]*\.\d+', body) else 0
    v = float(facts[key])
    s = ('%.' + str(dec) + 'f') % v
    if s.startswith('-') and float(s) == 0: s = s[1:]
    return '<span data-n="%s">%s</span>' % (key, s.replace('-', '−'))
new = re.sub(r'<span data-n="([A-Za-z0-9_]+)">(.*?)</span>', sub, txt)
page.write_text(new)
print('filled', len(re.findall(r'data-n=', new)), 'spans;', 'missing facts:', sorted(missing) if missing else 'none')
