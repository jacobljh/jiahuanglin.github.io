#!/usr/bin/env python3
"""Coordinator tool: regenerate a master-index article's lesson list + count from its track index.
usage: sync_master_lists.py <article-id> <track index path under all_lessons> [--dry-run]
Lessons = local .html hrefs in the track index (same dir, not index.html, not stubs), in first-seen order.
Title = the lesson's <h1> text (tags stripped)."""
import re, sys, os, html
ROOT = 'all_lessons'; M = os.path.join(ROOT, 'index.html')
args = [x for x in sys.argv[1:] if x != "--dry-run"]; aid, tix = args[0], args[1]; dry = "--dry-run" in sys.argv
tdir = os.path.dirname(tix); src = open(os.path.join(ROOT, tix)).read()
seen = []
for h in re.findall(r'href="([^"#?]+\.html)"', src):
    if '/' in h or h == 'index.html' or h in seen: continue
    p = os.path.join(ROOT, tdir, h)
    if not os.path.exists(p): sys.exit(f'missing {p}')
    if 'consolidated-stub' in open(p).read(): continue
    seen.append(h)
def title(p):
    t = open(p).read(); m = re.search(r'<h1[^>]*>(.*?)</h1>', t, re.S) or re.search(r'<title>(.*?)</title>', t, re.S)
    h = re.sub(r'<span class="(tag|badge|pill)"[^>]*>.*?</span>', '', m.group(1), flags=re.S)  # drop h1 badges
    s = html.unescape(re.sub(r'<[^>]+>', '', h)).strip()
    s = re.sub(r'^\s*(Lesson\s+)?\d+[a-z]?\s*[·.:—-]\s*', '', s)
    return html.escape(' '.join(s.split()), quote=False)
rows = []
for h in seen:
    rel = f'{tdir}/{h}'; m = re.match(r'([A-Za-z]?\d+[a-z]?)', h); num = m.group(1) if m else '·'
    rows.append(f'        <a class="lesson" href="{rel}"><span class="num">{num}</span><span><span class="lesson-title">{title(os.path.join(ROOT, rel))}</span><span class="path">{rel}</span></span></a>')
m_ = open(M).read()
a = re.search(r'<article class="series" id="%s".*?</article>' % re.escape(aid), m_, re.S)
if not a: sys.exit('no article ' + aid)
art = a.group(0)
new = re.sub(r'(<div class="lesson-list"[^>]*>\n).*?(\n      </div>)', lambda mm: mm.group(1) + '\n'.join(rows) + mm.group(2), art, count=1, flags=re.S)
new = re.sub(r'<span class="series-count">\d+ lessons</span>', f'<span class="series-count">{len(rows)} lessons</span>', new, count=1)
new = re.sub(r'href="[^"]*" *(>Open series)', f'href="{tix}"\\1', new, count=1) if 'Open series' in new else new
print(aid, len(rows), 'lessons')
if not dry: open(M, 'w').write(m_.replace(art, new))
