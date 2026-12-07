#!/usr/bin/env python3
"""Level-1 consolidation: on each track's index page, say which reading path it belongs to and what comes before/after.
Reads the paths from all_lessons/index.html (sections id="grp-path-*", article order = reading order). Idempotent."""
import os, re
ROOT = 'all_lessons'
s = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
STYLE = 'margin:14px 0 18px;padding:10px 14px;border-left:3px solid #2a6fdb;background:rgba(42,111,219,.07);border-radius:4px;font-size:14px;line-height:1.55'
n = 0
for sec in re.finditer(r'<section class="series-group" id="(grp-path-[a-z]+)">(.*?)\n  </section>', s, re.S):
    gid, body = sec.group(1), sec.group(2)
    gtitle = re.search(r'group-title">(.*?)</h2>', body).group(1)
    tracks = [(m.group(2), re.search(r'<h2>(.*?)</h2>', m.group(3)).group(1), re.search(r'class="series-link primary" href="([^"]+)"', m.group(3)).group(1))
              for m in re.finditer(r'<article class="series" id="([^"]+)"[^>]*>(?=(.*?)</article>)', body, re.S) for _ in [0]
              for m in [re.match(r'<article class="series" id="([^"]+)"[^>]*>()(.*?)</article>', body[m.start():], re.S)]]
    for i, (aid, name, href) in enumerate(tracks):
        f = os.path.join(ROOT, href)
        if not os.path.exists(f): print('missing', f); continue
        def link(j):
            return '<a href="%s">%s</a>' % (os.path.relpath(os.path.join(ROOT, tracks[j][2]), os.path.dirname(f)), tracks[j][1])
        zh = bool(re.search('[\u4e00-\u9fff]', gtitle))
        if zh:
            parts = ['<strong>%s</strong>，第 %d / %d 门。' % (gtitle, i + 1, len(tracks))]
            if i > 0: parts.append('前一门：' + link(i - 1) + '。')
            if i < len(tracks) - 1: parts.append('后一门：' + link(i + 1) + '。')
            parts.append('<a href="%s#%s">全部阅读路径</a>' % (os.path.relpath(os.path.join(ROOT, 'index.html'), os.path.dirname(f)), gid))
        else:
            parts = ['<strong>%s</strong>, track %d of %d.' % (gtitle, i + 1, len(tracks))]
            if i > 0: parts.append('Before this: ' + link(i - 1) + '.')
            if i < len(tracks) - 1: parts.append('After this: ' + link(i + 1) + '.')
            parts.append('<a href="%s#%s">All paths</a>' % (os.path.relpath(os.path.join(ROOT, 'index.html'), os.path.dirname(f)), gid))
        banner = '<!-- path-banner --><div class="path-banner" style="%s">%s</div><!-- /path-banner -->' % (STYLE, ' '.join(parts))
        h = open(f, encoding='utf-8').read()
        h = re.sub(r'\n?<!-- path-banner -->.*?<!-- /path-banner -->', '', h, flags=re.S)
        m = re.search(r'<p class="subtitle"[^>]*>.*?</p>', h, re.S) or re.search(r'</h1>', h)
        if not m: print('no anchor', f); continue
        h = h[:m.end()] + '\n' + banner + h[m.end():]
        open(f, 'w', encoding='utf-8').write(h); n += 1
print('path banners:', n)
