#!/usr/bin/env python3
"""Level-2 consolidation: apply every move listed in tools/consolidate/moves/*.json.

Each moves file is a JSON list of {"from": "<path under all_lessons>", "to": "<path under all_lessons>[#anchor]", "why": "..."}.
'to' must already exist with its final content (a merged or moved lesson). This script then:
  1. replaces each 'from' file with a redirect stub (meta refresh + canonical + a visible link), so old URLs keep working;
  2. rewrites every href/src in every .html under all_lessons (and tools/epub/*.py path strings) that resolves to a 'from'
     path so it points at the 'to' path instead (relative paths recomputed per file; #fragments on the old link are dropped
     when the move has its own anchor);
  3. prints a report. --dry-run shows what would change.
Run from the repo root, only when no other process is editing lessons."""
import glob, json, os, re, sys
ROOT = 'all_lessons'
DRY = '--dry-run' in sys.argv
moves = {}
for mf in sorted(glob.glob('tools/consolidate/moves/*.json')):
    for m in json.load(open(mf)):
        src, dst = os.path.normpath(m['from']), m['to']
        if src in moves and moves[src] != dst:
            sys.exit('conflicting moves for %s: %s vs %s (%s)' % (src, moves[src], dst, mf))
        moves[src] = dst
# resolve chains a->b->c
def final(p):
    seen = set()
    while os.path.normpath(p.split('#')[0]) in moves and p not in seen:
        seen.add(p); p = moves[os.path.normpath(p.split('#')[0])]
    return p
moves = {k: final(v) for k, v in moves.items()}
bad = [d for d in moves.values() if not os.path.exists(os.path.join(ROOT, d.split('#')[0]))]
if bad: sys.exit('targets missing: %s' % bad)
STUB = ('<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><title>Moved</title>\n'
        '<meta http-equiv="refresh" content="0; url={rel}">\n<link rel="canonical" href="{rel}">\n<meta name="robots" content="noindex">\n</head>\n'
        '<body><!-- consolidated-stub --><p>This lesson moved to <a href="{rel}">{rel}</a> when the library\'s tracks were consolidated.</p></body></html>\n')
changed_files, rewrites = 0, 0
for f in glob.glob(ROOT + '/**/*.html', recursive=True):
    rel_f = os.path.relpath(f, ROOT)
    if os.path.normpath(rel_f) in moves: continue
    h = open(f, encoding='utf-8', errors='ignore').read()
    if '<!-- consolidated-stub -->' in h: continue
    def fix(m):
        global rewrites
        attr, url = m.group(1), m.group(2)
        if re.match(r'^(https?:|mailto:|#|data:|javascript:)', url): return m.group(0)
        path, frag = (url.split('#', 1) + [''])[:2]
        if not path: return m.group(0)
        tgt = os.path.normpath(os.path.join(os.path.dirname(rel_f), path))
        if tgt not in moves: return m.group(0)
        dst = moves[tgt]; dpath, dfrag = (dst.split('#', 1) + [''])[:2]
        new = os.path.relpath(os.path.join(ROOT, dpath), os.path.dirname(f))
        frag = dfrag or ''
        rewrites += 1
        return '%s="%s%s"' % (attr, new, '#' + frag if frag else '')
    h2 = re.sub(r'\b(href|src)="([^"]+)"', fix, h)
    if h2 != h:
        changed_files += 1
        if not DRY: open(f, 'w', encoding='utf-8').write(h2)
for src, dst in moves.items():
    f = os.path.join(ROOT, src)
    rel = os.path.relpath(os.path.join(ROOT, dst.split('#')[0]), os.path.dirname(f)) + ('#' + dst.split('#')[1] if '#' in dst else '')
    if not DRY:
        os.makedirs(os.path.dirname(f), exist_ok=True)
        open(f, 'w', encoding='utf-8').write(STUB.format(rel=rel))
print('%s: %d moves, %d links rewritten in %d files' % ('DRY RUN' if DRY else 'APPLIED', len(moves), rewrites, changed_files))
# epub volume map mentions
for py in glob.glob('tools/epub/*.py'):
    t = open(py).read()
    hits = [s for s in moves if s in t]
    if hits: print('  tools/epub/%s mentions moved paths (update by hand): %s' % (os.path.basename(py), hits[:5]))
