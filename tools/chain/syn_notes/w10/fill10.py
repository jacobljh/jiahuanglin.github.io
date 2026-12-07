#!/usr/bin/env python3
"""fill10.py — renders w10/page.tpl.html into all_lessons/synthetic_vision_new/10_a_little_reality.html.
@@WIDGET@@ -> widget.html (with @@CORE@@ = verbatim blocks of l10_reality.js / l10_view.js, HTML-escaped), @@TRY@@ -> try.html.
[[key|d]]  ->  <span data-n="key">value with d decimals</span>, the value being the oracle's fact (w10/facts.json; thousands separated, Unicode minus).
{{S09-10}} / {{S10-11}} -> the baton text of tools/chain/batons_syn.json, HTML-escaped.  Prints every key that is missing from the facts."""
import json, re, html, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
LES = ROOT / 'all_lessons/synthetic_vision_new'
facts = json.loads((HERE / 'facts.json').read_text())
bat = json.loads((ROOT / 'tools/chain/batons_syn.json').read_text())['batons']

def block(src, start):
    """the lines of the function or statement that starts at the first line beginning with `start`, up to the closing line"""
    lines = (LES / src).read_text().splitlines()
    i = next(k for k, l in enumerate(lines) if l.startswith(start))
    j = i
    if not lines[i].rstrip().endswith(('};', '});')):
        j = next(k for k in range(i + 1, len(lines)) if lines[k] in ('};', '  };', '}'))
    # include a single-line comment right above, if there is one
    pre = [lines[i - 1]] if i > 0 and lines[i - 1].lstrip().startswith('/*') and lines[i - 1].rstrip().endswith('*/') else []
    return pre + lines[i:j + 1]

CORE = [
    ('l10_reality.js', 'L.wilson = '),
    ('l10_reality.js', 'L.certify = '),
    ('l10_reality.js', 'L.bestSplit = '),
    ('l10_reality.js', 'L.realEq = '),
    ('l10_reality.js', 'L.mix = '),
    ('l10_reality.js', 'L.framesBefore = '),
    ('l10_reality.js', 'L.noDetectBeta = '),
]
core = '\n\n'.join('\n'.join(block(s, st)) for s, st in CORE)

tpl = (HERE / 'page.tpl.html').read_text()
widget = (HERE / 'widget.html').read_text().replace('@@CORE@@', html.escape(core, quote=False))
tryp = (HERE / 'try.html').read_text().strip() if (HERE / 'try.html').exists() else 'TRY'
tpl = tpl.replace('@@WIDGET@@', widget).replace('@@TRY@@', tryp)

missing, used = [], set()
def fmt(v, d):
    s = f"{abs(v):,.{d}f}"
    return ('−' + s) if v < 0 and float(s.replace(',', '')) != 0 else s
def rep(m):
    k, d = m.group(1), int(m.group(2))
    if k not in facts:
        missing.append(k); return m.group(0)
    used.add(k)
    return f'<span data-n="{k}">{fmt(facts[k], d)}</span>'
out = re.sub(r'\[\[([A-Za-z0-9_]+)\|(\d+)\]\]', rep, tpl)
out = re.sub(r'\{\{(S\d\d-\d\d)\}\}', lambda m: html.escape(bat[m.group(1)], quote=False), out)
dst = LES / '10_a_little_reality.html'
dst.write_text(out)
unused = sorted(set(facts) - used)
print(f'wrote {dst} ({len(out.encode())} bytes); {len(used)} facts used; missing: {sorted(set(missing))}')
if '--unused' in sys.argv: print('unused facts:', unused)
