#!/usr/bin/env python3
"""Light structural checker for 《金融的逻辑》 (all_lessons/finance/lessons), driven by tools/fin_qa/lessons.json.
usage: python3 tools/fin_qa/check.py [NN ...]   (no args = every lesson that exists; --all also reports missing files)
Errors (E) must be fixed; warnings (W) need a reason in the writer's report."""
import json, os, re, sys, html
P = json.load(open('tools/fin_qa/lessons.json')); L = P['lessons']; N = len(L)
D = 'all_lessons/finance/lessons'
OLD = ('valuation', 'financials', 'markets', 'trader', 'investing')
args = [a for a in sys.argv[1:] if not a.startswith('--')]; ALL = '--all' in sys.argv
byn = {l['n']: l for l in L}
errs = warns = 0
def E(f, m):
    global errs; errs += 1; print(f'  E {f}: {m}')
def W(f, m):
    global warns; warns += 1; print(f'  W {f}: {m}')
def text(s): return html.unescape(re.sub(r'<[^>]+>', '', s)).strip()
for i, l in enumerate(L):
    if args and l['n'] not in args: continue
    f = l['file']; p = os.path.join(D, f)
    if not os.path.exists(p):
        if ALL or args: E(f, 'missing')
        continue
    s = open(p, encoding='utf-8').read()
    prev = L[i - 1] if i else None; nxt = L[i + 1] if i + 1 < N else None
    t = re.search(r'<title>(.*?)</title>', s, re.S)
    want = f"{l['n']} · {l['title']} | 金融的逻辑"
    if not t or text(t.group(1)) != want: E(f, f'<title> should be "{want}"')
    h = re.search(r'<h1[^>]*>(.*?)</h1>', s, re.S)
    if not h or text(h.group(1)) != l['title']: E(f, f'h1 should be "{l["title"]}"')
    k = re.search(r'<p class="kicker">(.*?)</p>', s, re.S)
    if not k or text(k.group(1)) != l['part_title']: E(f, f'kicker should be "{l["part_title"]}"')
    if f'<span class="step-pill">第 {l["pos"]} 课 / 共 {N} 课</span>' not in s: E(f, f'step-pill should read 第 {l["pos"]} 课 / 共 {N} 课')
    if 'href="index.html">金融的逻辑</a>' not in s: E(f, 'topnav crumb to index.html (金融的逻辑) missing')
    if 'href="style.css"' not in s: E(f, 'must link style.css')
    ch = re.search(r'<div class="chain">(.*?)</div>', s, re.S)
    if not ch: E(f, 'no <div class="chain"> linear-position strip')
    else:
        spans = re.findall(r'<span[^>]*>(.*?)</span>\s*(?=<span|$)', ch.group(1).strip() + '', re.S)
        c = ch.group(1)
        for lab in ('被什么逼出', '本课', '逼出下一课'):
            if f'<b>{lab}</b>' not in c: E(f, f'chain lacks <b>{lab}</b>')
        if nxt and not re.search(r'→\s*%s\s*</span>' % re.escape(nxt['n']), c): E(f, f'chain 逼出下一课 must end with "→ {nxt["n"]}"')
    fn = re.search(r'<footer class="lesson-nav">(.*?)</footer>', s, re.S)
    if not fn: E(f, 'no footer.lesson-nav')
    else:
        hrefs = re.findall(r'href="([^"]+)"', fn.group(1))
        exp = ([prev['file']] if prev else []) + ([nxt['file']] if nxt else [])
        if hrefs != exp: E(f, f'footer nav hrefs {hrefs} should be {exp}')
    sc = re.search(r'<section class="self-check">(.*?)</section>', s, re.S)
    if not sc: E(f, 'no <section class="self-check">')
    else:
        nd = len(re.findall(r'<details>', sc.group(1)))
        if not 2 <= nd <= 4: E(f, f'self-check has {nd} questions (want 2–4)')
    # links
    for href in re.findall(r'(?:href|src)="([^"#?]+)', s):
        if re.match(r'(https?:|mailto:|data:|javascript:)', href): continue
        tgt = os.path.normpath(os.path.join(D, href))
        if not os.path.exists(tgt): E(f, f'broken link {href}')
        rel = os.path.relpath(tgt, 'all_lessons')
        if rel.split('/')[0] in OLD and rel.endswith('.html'): E(f, f'links into a retired track: {href} (point at the finance lesson instead)')
    # prose references to old tracks by name
    for m in re.finditer(r'《(估值的逻辑|财报的逻辑|市场的逻辑|交易的手艺|投资的逻辑)》', text(re.sub(r'<script.*?</script>', '', s, flags=re.S))):
        E(f, f'prose names a retired track {m.group(0)}'); break
    # in-chain references 第 NN 课《title》
    for m in re.finditer(r'第\s*([0-9]{2}|A[1-6])\s*课《([^》]+)》', text(s)):
        ref = byn.get(m.group(1))
        pre = text(s)[max(0, m.start() - 12):m.start()]
        if '》' in pre: continue  # another track's lesson
        if ref and m.group(2) != ref['title']: W(f, f'第 {m.group(1)} 课《{m.group(2)}》 but plan title is 《{ref["title"]}》')
    scripts = ''.join(re.findall(r'<script[^>]*>(.*?)</script>', s, re.S))
    if 'Math.random' in scripts: E(f, 'Math.random in widget (use the seeded LCG)')
    if re.search(r'\bnew Date\b|Date\.now', scripts): E(f, 'Date in widget logic')
    r1 = re.search(r'<input[^>]*type="range"[^>]*>', s)
    if r1 and 'id="' not in r1.group(0): E(f, 'first range slider has no id')
    if '<canvas' not in s: W(f, 'no canvas')
    body = text(re.sub(r'<script.*?</script>|<style.*?</style>', '', s, flags=re.S))
    if re.search(r'\$\$|\\frac|\\sum|\\\(', body): E(f, 'LaTeX in page')
    if re.search(r'TODO|FACTS|BIBLE', body): E(f, 'TODO/FACTS/BIBLE word in page')
    if l['part'] in ('6', '7', 'A') and '不是投资建议' not in body: E(f, 'parts 6, 7 and the appendix carry the 不是投资建议 boundary')
    he = len(re.findall(r'他(?![们人])', body)) - len(re.findall(r'其他|他山|吉他|排他|利他', body))
    if he > 0: W(f, f'{he} uses of 他 — check each is a named person')
    if '<!-- reviewed:v1 -->' not in s: W(f, 'missing reviewed:v1 marker')
print(f'check done: errors={errs} warnings={warns}')
sys.exit(1 if errs else 0)
