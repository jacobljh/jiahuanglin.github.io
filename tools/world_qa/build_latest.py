#!/usr/bin/env python3
"""Render the 「最新状况」 box of each world_regions lesson from tools/world_qa/facts/latest.json.
The box sits between <!-- latest:start --> and <!-- latest:end -->; on first run it is inserted right before the
lesson's anchor (e.g. "<h2>五、"). Run from the repo root: python3 tools/world_qa/build_latest.py"""
import json, os, re, html
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA = json.load(open(os.path.join(ROOT, 'tools/world_qa/facts/latest.json'), encoding='utf-8'))
LDIR = os.path.join(ROOT, 'all_lessons/world_regions/lessons')

def render(n, e):
    y, m, d = (int(x) for x in e['asof'].split('-'))
    lis = ''.join('<li>%s<span class="src">（%s）</span></li>' % (it['text'], html.escape(it['src'])) for it in e['items'])
    return ('<!-- latest:start -->\n<div class="callout latest" data-asof="%s"><div class="label">最新状况（截至 %d 年 %d 月 %d 日）</div>'
            '<ul>%s</ul></div>\n<!-- latest:end -->' % (e['asof'], y, m, d, lis))

def main():
    for n, e in DATA['lessons'].items():
        f = [x for x in os.listdir(LDIR) if x.startswith(n + '_')][0]
        p = os.path.join(LDIR, f); t = open(p, encoding='utf-8').read(); box = render(n, e)
        if '<!-- latest:start -->' in t:
            t2 = re.sub(r'<!-- latest:start -->[\s\S]*?<!-- latest:end -->', lambda m: box, t)
        else:
            assert t.count(e['anchor']) == 1, (f, e['anchor'])
            t2 = t.replace(e['anchor'], box + '\n\n' + e['anchor'])
        if t2 != t: open(p, 'w', encoding='utf-8').write(t2); print('updated', f)
        else: print('unchanged', f)

if __name__ == '__main__':
    main()
