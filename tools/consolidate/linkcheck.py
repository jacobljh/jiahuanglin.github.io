#!/usr/bin/env python3
"""Check every relative href/src in the given html files (or dirs) resolves. Usage: linkcheck.py <file|dir> ..."""
import os, re, sys, glob
files = []
for a in sys.argv[1:]:
    files += glob.glob(os.path.join(a, '**/*.html'), recursive=True) if os.path.isdir(a) else [a]
bad = 0
for f in files:
    h = open(f, encoding='utf-8', errors='ignore').read()
    h = re.sub(r'<script[\s\S]*?</script>|<pre[\s\S]*?</pre>', '', h)
    for u in re.findall(r'\b(?:href|src)="([^"]+)"', h):
        if re.match(r'^(https?:|mailto:|#|data:|javascript:)', u): continue
        p = u.split('#')[0].split('?')[0]
        if p and not os.path.exists(os.path.normpath(os.path.join(os.path.dirname(f), p))):
            bad += 1; print('BROKEN', f, '->', u)
print('%d files, %d broken links' % (len(files), bad))
