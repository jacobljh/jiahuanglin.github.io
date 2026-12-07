#!/usr/bin/env python3
"""After a re-chain swap: rewrite the visible text of links into a track so the lesson number and title match the
file the href now points to. Handles anchor text 「…第 NN 课《old》」 / 「第 NN 课〈old〉」 / bare 「《old》」, and the
pattern 「第 NN 课<a …>《old》</a>」 / 「第 NN 课<a …>〈old〉</a>」 just before the link.
usage: fix_anchor_titles.py <track dir under all_lessons> [--dry-run]"""
import glob, os, re, sys
track = sys.argv[1].strip('/'); DRY = '--dry-run' in sys.argv
tdir = os.path.join('all_lessons', track, 'lessons')
def h1(p):
    m = re.search(r'<h1[^>]*>(.*?)</h1>', open(p, encoding='utf-8').read(), re.S)
    return re.sub(r'<[^>]+>', '', m.group(1)).strip() if m else None
info = {}
for p in glob.glob(tdir + '/[0-9]*.html'):
    if 'consolidated-stub' in open(p, encoding='utf-8').read(): continue
    f = os.path.basename(p); info[os.path.abspath(p)] = (f.split('_')[0], h1(p))
n_files = n_fix = 0
for f in glob.glob('all_lessons/**/*.html', recursive=True):
    if f.startswith(tdir) or '_next/' in f: continue
    s = open(f, encoding='utf-8').read()
    if track + '/lessons/' not in s: continue
    def tgt(href):
        p = os.path.abspath(os.path.join(os.path.dirname(f), href.split('#')[0]))
        return info.get(p)
    def fix_a(m):
        global n_fix
        pre, href, attrs, text = m.group(1), m.group(2), m.group(3), m.group(4)
        t = tgt(href)
        if not t: return m.group(0)
        num, title = t
        new = text
        if re.search(r'第\s*\d+[a-z]?\s*课', text):
            new = re.sub(r'第\s*\d+[a-z]?\s*课', '第 %s 课' % num, new)
            new = re.sub(r'([《〈])[^》〉]*([》〉])\s*$', lambda q: q.group(1) + title + q.group(2), new)
        elif re.fullmatch(r'\s*[《〈][^》〉]*[》〉]\s*', text):
            new = re.sub(r'([《〈])[^》〉]*([》〉])', lambda q: q.group(1) + title + q.group(2), text)
            pm = re.search(r'第\s*\d+[a-z]?\s*课\s*$', pre)
            if pm: pre = pre[:pm.start()] + '第 %s 课' % num
            else: new = '第 %s 课' % num + new
        if new != text or pre != m.group(1): n_fix += 1
        return '%s<a href="%s"%s>%s</a>' % (pre, href, attrs, new)
    s2 = re.sub(r'((?:第\s*\d+[a-z]?\s*课\s*)?)<a href="([^"]*%s/lessons/[0-9][^"]*)"([^>]*)>([^<]*)</a>' % re.escape(track), fix_a, s)
    if s2 != s:
        n_files += 1
        if DRY:
            for a, b in zip(s.splitlines(), s2.splitlines()):
                if a != b:
                    for x, y in zip(re.findall(r'.{0,30}<a href="[^"]*%s/lessons/[^>]*>[^<]*</a>' % track, a), re.findall(r'.{0,30}<a href="[^"]*%s/lessons/[^>]*>[^<]*</a>' % track, b)):
                        if x != y: print(f, '\n   -', re.sub(r'<a [^>]*>', '<a>', x), '\n   +', re.sub(r'<a [^>]*>', '<a>', y))
        else: open(f, 'w', encoding='utf-8').write(s2)
print(('DRY ' if DRY else '') + 'fixed %d anchors in %d files' % (n_fix, n_files))
