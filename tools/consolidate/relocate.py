#!/usr/bin/env python3
"""Copy lessons to new paths and recompute every relative href/src inside the copies.
Usage (from repo root): python3 tools/consolidate/relocate.py <mapping.json>
mapping.json: {"old/path.html": "new/path.html", ...} (paths under all_lessons). Links inside a copied file that point to another
file in the mapping are pointed at that file's new path; all other relative links are recomputed from the new location.
The originals are left in place (apply_moves.py later turns them into stubs). Prints a list of links that do not resolve."""
import json, os, re, sys, shutil
ROOT = 'all_lessons'
M = {os.path.normpath(k): os.path.normpath(v) for k, v in json.load(open(sys.argv[1])).items()}
broken = []
for old, new in M.items():
    src, dst = os.path.join(ROOT, old), os.path.join(ROOT, new)
    h = open(src, encoding='utf-8').read()
    def fix(m):
        attr, url = m.group(1), m.group(2)
        if re.match(r'^(https?:|mailto:|#|data:|javascript:)', url): return m.group(0)
        path, frag = (url.split('#', 1) + [''])[:2]
        if not path: return m.group(0)
        tgt = os.path.normpath(os.path.join(os.path.dirname(old), path))
        tgt = M.get(tgt, tgt)
        if not os.path.exists(os.path.join(ROOT, tgt)) and tgt not in M.values(): broken.append((new, url))
        rel = os.path.relpath(os.path.join(ROOT, tgt), os.path.dirname(dst))
        return '%s="%s%s"' % (attr, rel, '#' + frag if frag else '')
    h = re.sub(r'\b(href|src)="([^"]+)"', fix, h)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    open(dst, 'w', encoding='utf-8').write(h)
print('relocated', len(M), 'files; unresolved links:', len(broken))
for b in broken[:20]: print('  ', b)
