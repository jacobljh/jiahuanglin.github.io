#!/usr/bin/env python3
"""Coordinator tool: regenerate a master-index article's lesson list + count from its track index.
usage: sync_master_lists.py <article-id> <track index path under all_lessons> [--dry-run]
         [--extra <second track index> --extra-label '<label with {n}>' --main-label '<label with {n}>' [--extra-first]]
Lessons = local .html hrefs in the track index (same dir, not index.html, not stubs), in first-seen order.
Title = the lesson's <h1> text (tags stripped).
With --extra (e.g. a *_play practice track), the card lists two parts, each under a lesson-part heading; {n} in a
label is replaced by that part's lesson count, and the series-count covers both. --extra-first puts it on top."""
import re, sys, os, html
ROOT = 'all_lessons'; M = os.path.join(ROOT, 'index.html')
argv = sys.argv[1:]; opts = {}
for k in ('--extra', '--extra-label', '--main-label'):
    if k in argv: i = argv.index(k); opts[k] = argv[i + 1]; del argv[i:i + 2]
dry = '--dry-run' in argv; extra_first = '--extra-first' in argv
args = [x for x in argv if not x.startswith('--')]; aid, tix = args[0], args[1]
PART = ('        <div class="lesson-part" style="padding:10px 14px 6px;font-weight:700;font-size:13px;'
        'color:var(--muted,#9aa);border-top:1px solid var(--border,rgba(255,255,255,.08))">%s</div>')

def title(p):
    t = open(p).read(); m = re.search(r'<h1[^>]*>(.*?)</h1>', t, re.S) or re.search(r'<title>(.*?)</title>', t, re.S)
    h = re.sub(r'<span class="(tag|badge|pill)"[^>]*>.*?</span>', '', m.group(1), flags=re.S)  # drop h1 badges
    s = html.unescape(re.sub(r'<[^>]+>', '', h)).strip()
    s = re.sub(r'^\s*(Lesson\s+)?\d+[a-z]?\s*[·.:—-]\s*', '', s)
    return html.escape(' '.join(s.split()), quote=False)

def rows_for(ix):
    tdir = os.path.dirname(ix); src = open(os.path.join(ROOT, ix)).read(); seen = []
    for h in re.findall(r'href="([^"#?]+\.html)"', src):
        if '/' in h or h == 'index.html' or h in seen: continue
        p = os.path.join(ROOT, tdir, h)
        if not os.path.exists(p): sys.exit(f'missing {p}')
        if 'consolidated-stub' in open(p).read(): continue
        seen.append(h)
    out = []
    for h in seen:
        rel = f'{tdir}/{h}'; m = re.match(r'([A-Za-z]?\d+[a-z]?)', h); num = m.group(1) if m else '·'
        out.append(f'        <a class="lesson" href="{rel}"><span class="num">{num}</span><span><span class="lesson-title">'
                   f'{title(os.path.join(ROOT, rel))}</span><span class="path">{rel}</span></span></a>')
    return out

main = rows_for(tix); total = len(main); body = main
if '--extra' in opts:
    ex = rows_for(opts['--extra']); total += len(ex)
    a = [PART % opts['--main-label'].replace('{n}', str(len(main)))] + main
    b = [PART % opts['--extra-label'].replace('{n}', str(len(ex)))] + ex
    body = b + a if extra_first else a + b
m_ = open(M).read()
a = re.search(r'<article class="series" id="%s".*?</article>' % re.escape(aid), m_, re.S)
if not a: sys.exit('no article ' + aid)
art = a.group(0)
# (?:.*?\n)?? also matches a list with no rows yet; without it an empty list silently stayed empty.
new, hit = re.subn(r'(<div class="lesson-list"[^>]*>\n)(?:.*?\n)??(      </div>)', lambda mm: mm.group(1) + '\n'.join(body) + '\n' + mm.group(2), art, count=1, flags=re.S)
if not hit: sys.exit('no lesson-list in ' + aid)
new = re.sub(r'<span class="series-count">\d+ lessons</span>', f'<span class="series-count">{total} lessons</span>', new, count=1)
new = re.sub(r'href="[^"]*" *(>Open series)', f'href="{tix}"\\1', new, count=1) if 'Open series' in new else new
print(aid, total, 'lessons' + (f' ({len(main)} + {total - len(main)})' if '--extra' in opts else ''))
if not dry: open(M, 'w').write(m_.replace(art, new))
