#!/usr/bin/env python3
"""sync_play.py — wire 《从零学会做饭》 (cooking_play) into the site. Idempotent.
  --chrome : regenerate title/header/kicker/footer of cooking_play/lessons/NN_*.html
  --index  : (re)write the 第 0 部分 section in cooking/lessons/index.html from cooking_play's toc-cards
  --site   : (re)write the cooking card's lesson list in all_lessons/index.html (第 0 部分 rows + 正片 rows) and its count
"""
import os, re, sys, html
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'all_lessons'))
PD = os.path.join(ROOT, 'cooking_play/lessons'); CD = os.path.join(ROOT, 'cooking/lessons')
LESSONS = [
    ('00_orientation.html', '导览：菜谱是开环，做饭是闭环', '第一部分 · 立起闭环（为什么照着菜谱做也会翻车）'),
    ('01_knife_cuts.html', '刀与砧板：切多大，就是火候的一半', '第二部分 · 开火之前（让输入可预测，让注意力空出来）'),
    ('02_mise_timeline.html', '就位与时间线：先把注意力空出来', '第二部分 · 开火之前（让输入可预测，让注意力空出来）'),
    ('03_heat_control.html', '控火：读锅，不读表', '第三部分 · 开火之后（读食物，调旋钮）'),
    ('04_seasoning_loop.html', '调味的闭环：尝—调—再尝', '第三部分 · 开火之后（读食物，调旋钮）'),
    ('05_water_starch.html', '湿热与淀粉：米饭、面条与一锅炖', '第三部分 · 开火之后（读食物，调旋钮）'),
    ('06_troubleshooting.html', '翻车自查：从症状倒推原因', '第四部分 · 翻车与进步（从症状倒推，从练习里长出直觉）'),
    ('07_first_meal.html', '做你的第一顿饭：练习路线与闭环的记忆', '第四部分 · 翻车与进步（从症状倒推，从练习里长出直觉）'),
    ('08_meat_fish.html', '肉、禽与鱼：该快还是该慢，肌肉早就写好了', '第五部分 · 认识原材料（目标由材料决定）'),
    ('09_eggs_tofu.html', '蛋与豆腐：把液体变成一块凝胶', '第五部分 · 认识原材料（目标由材料决定）'),
    ('10_dairy_cheese.html', '奶与奶酪：同一张酪蛋白的网，化开还是结块', '第五部分 · 认识原材料（目标由材料决定）'),
    ('11_vegetables.html', '蔬菜与菌菇：先问它是植物的哪一部分', '第五部分 · 认识原材料（目标由材料决定）'),
    ('12_rice_flour.html', '米与面：一粒种子，淀粉管软硬，面筋管筋道', '第五部分 · 认识原材料（目标由材料决定）'),
    ('13_dried_goods.html', '干货：把水还回去，时间按厚度的平方算', '第五部分 · 认识原材料（目标由材料决定）'),
    ('14_oils.html', '油：冒不冒烟看精炼，多快变哈喇看脂肪酸', '第五部分 · 认识原材料（目标由材料决定）'),
    ('15_aromatics_spices.html', '葱姜蒜与香料：把香气放出来，别让它跑掉', '第六部分 · 香料与酱料（几克东西，拧动一整盘菜）'),
    ('16_chili_numbing.html', '辣与麻：不是味道，是痛觉和触觉', '第六部分 · 香料与酱料（几克东西，拧动一整盘菜）'),
    ('17_condiments.html', '酱油、醋、糖与酱：每一瓶都同时拧着好几个旋钮', '第六部分 · 香料与酱料（几克东西，拧动一整盘菜）'),
    ('18_cooking_wine.html', '料酒与酒：酒精先走，香、酸和甜留下来', '第六部分 · 香料与酱料（几克东西，拧动一整盘菜）'),
    ('19_sauces.html', '酱汁的身体：收汁、勾芡与乳化', '第六部分 · 香料与酱料（几克东西，拧动一整盘菜）'),
    ('20_pantry.html', '你的储藏柜：存得住、换得了、买得对', '第六部分 · 香料与酱料（几克东西，拧动一整盘菜）'),
    ('21_pan_materials.html', '锅的材料：同一团火，换一口锅就不一样', '第七部分 · 锅、灶与工具（把硬件变成已知量）'),
    ('22_pan_surfaces.html', '锅的表面：为什么会粘，不粘锅与开锅', '第七部分 · 锅、灶与工具（把硬件变成已知量）'),
    ('23_heat_sources.html', '灶与热源：拧一下旋钮，要多久才响应', '第七部分 · 锅、灶与工具（把硬件变成已知量）'),
    ('24_measure_tools.html', '刀、秤与温度计：把手和传感器升级', '第七部分 · 锅、灶与工具（把硬件变成已知量）'),
    ('25_smart_cookers.html', '会自己闭环的锅：电饭煲、高压锅与低温慢煮', '第七部分 · 锅、灶与工具（把硬件变成已知量）'),
]
TOTAL = len(LESSONS)
FILES = [x[0] for x in LESSONS]
BIBLE_TITLES = [x[1] for x in LESSONS]
PARTS = {n: x[2] for n, x in enumerate(LESSONS)}
def h1(t):
    m = re.search(r'<h1[^>]*>(.*?)</h1>', t, re.S); return html.unescape(re.sub(r'<[^>]+>', '', m.group(1))).strip() if m else None
def titles():
    out = {}
    for n, f in enumerate(FILES):
        p = os.path.join(PD, f)
        out[n] = (h1(open(p, encoding='utf-8').read()) if os.path.exists(p) else None) or BIBLE_TITLES[n]
    return out

SKIP = set()
def chrome():
    T = titles()
    for n, f in enumerate(FILES):
        if n in SKIP: continue
        p = os.path.join(PD, f)
        if not os.path.exists(p): print('missing', f); continue
        t = open(p, encoding='utf-8').read(); o = t; nn = '%02d' % n
        t = re.sub(r'<title>.*?</title>', '<title>%s · %s | 从零学会做饭</title>' % (nn, T[n]), t, count=1, flags=re.S)
        hdr = ('<header class="topnav"><div class="inner"><a class="crumb-link" href="../../index.html">Fundamentals</a><span class="crumb">/</span>'
               '<a class="crumb-link" href="index.html">从零学会做饭</a><span class="crumb">/</span><span class="crumb">%s</span>'
               '<span class="step-pill">第 %d 课 / 共 %d 课</span></div></header>') % (nn, n + 1, TOTAL)
        t = re.sub(r'<header class="topnav">.*?</header>', hdr, t, count=1, flags=re.S)
        t = re.sub(r'<p class="kicker">[^<]*</p>', '<p class="kicker">%s</p>' % PARTS[n], t, count=1)
        prev = ('<a href="index.html"><span class="dir">上一课</span><span class="ttl">← 课程总览</span></a>' if n == 0 else
                '<a href="%s"><span class="dir">上一课</span><span class="ttl">%02d · %s</span></a>' % (FILES[n - 1], n - 1, T[n - 1] or ''))
        nxt = ('<a class="next" href="index.html"><span class="dir">下一课</span><span class="ttl">课程总览 →</span></a>' if n == TOTAL - 1 else
               '<a class="next" href="%s"><span class="dir">下一课</span><span class="ttl">%02d · %s</span></a>' % (FILES[n + 1], n + 1, T[n + 1] or ''))
        t = re.sub(r'<footer class="lesson-nav">.*?</footer>', '<footer class="lesson-nav">%s%s</footer>' % (prev, nxt), t, count=1, flags=re.S)
        if t != o: open(p, 'w', encoding='utf-8').write(t); print('chrome updated', f)

def play_cards():
    t = open(os.path.join(PD, 'index.html'), encoding='utf-8').read()
    cards = re.findall(r'<a class="toc-card" href="(\d\d_[^"]+)">(.*?)</a>', t, re.S)
    return [(f, body) for f, body in cards]

def index_section():
    p = os.path.join(CD, 'index.html'); t = open(p, encoding='utf-8').read()
    cards = ''.join('<a class="toc-card" href="../../cooking_play/lessons/%s">%s</a>\n' % (f, b) for f, b in play_cards())
    sec = ('<!-- part0:start -->\n<h2>第 0 部分 · 从零上手（动手入门 · 先会做）</h2>\n'
           + ('<p>还不会做饭？先别急着读原理。这 %d 课是<a href="../../cooking_play/lessons/index.html">《从零学会做饭》</a>——一条「<strong>菜谱是开环，做饭是闭环</strong>」的推导线（立起闭环 → 刀工 → 就位与时间线 → 控火 → 调味 → 米饭面条与炖 → 翻车自查 → 第一顿饭与练习路线 → 肉禽鱼 → 蛋与豆腐 → 奶与奶酪 → 蔬菜菌菇 → 米与面 → 干货 → 油 → 葱姜蒜与香料 → 辣与麻 → 酱油醋糖与酱 → 料酒与酒 → 酱汁的身体 → 储藏柜 → 锅的材料 → 锅的表面 → 灶与热源 → 刀秤与温度计 → 会自己闭环的锅），是下面「烹饪的逻辑」的<strong>实践篇</strong>。零基础可以先从这里开始、边做边学；读完正片的人，这里就是第 39 课留下的那一步。</p>\n' % TOTAL)
           + '<div class="toc-grid">\n' + cards + '</div>\n<!-- part0:end -->\n')
    if '<!-- part0:start -->' in t:
        t = re.sub(r'<!-- part0:start -->.*?<!-- part0:end -->\n', lambda _: sec, t, count=1, flags=re.S)
    else:
        anchor = '<h2>第一部分 · 味道是什么（味觉的构建）</h2>'
        assert t.count(anchor) == 1; t = t.replace(anchor, sec + '\n' + anchor)
    t = re.sub(r'<span class="step-pill">[^<]*</span>', '<span class="step-pill">66 课 · 约 20 小时</span>', t, count=1)
    open(p, 'w', encoding='utf-8').write(t); print('cooking index: part 0 section synced')

DIV = '        <div class="lesson-part" style="padding:10px 14px 6px;font-weight:700;font-size:13px;color:var(--muted,#9aa);border-top:1px solid var(--border,rgba(255,255,255,.08))">%s</div>'
def site():
    p = os.path.join(ROOT, 'index.html'); t = open(p, encoding='utf-8').read()
    m = re.search(r'(<article class="series" id="cooking".*?</article>)', t, re.S); card = m.group(1)
    T = titles(); rows = [DIV % ('第 0 部分 · 从零上手（动手入门 · %d 课）' % TOTAL)]
    for n, f in enumerate(FILES):
        ttl = html.escape(T[n] or '', quote=False)
        rows.append('        <a class="lesson" href="cooking_play/lessons/%s"><span class="num">%02d</span><span><span class="lesson-title">%s</span><span class="path">cooking_play/lessons/%s</span></span></a>' % (f, n, ttl, f))
    cf = sorted(f for f in os.listdir(CD) if re.match(r'^\d\d_.*\.html$', f))
    rows.append(DIV % ('烹饪的逻辑（正片 · %d 课）' % len(cf)))
    for f in cf:
        ttl = html.escape(h1(open(os.path.join(CD, f), encoding='utf-8').read()), quote=False)
        rows.append('        <a class="lesson" href="cooking/lessons/%s"><span class="num">%s</span><span><span class="lesson-title">%s</span><span class="path">cooking/lessons/%s</span></span></a>' % (f, f[:2], ttl, f))
    new_list = '<div class="lesson-list" id="lessons-cooking" hidden>\n' + '\n'.join(rows) + '\n      </div>'
    card2 = re.sub(r'<div class="lesson-list" id="lessons-cooking" hidden>.*?\n      </div>', lambda _: new_list, card, count=1, flags=re.S)
    card2 = re.sub(r'<span class="series-count">\d+ lessons</span>', '<span class="series-count">%d lessons</span>' % (len(cf) + TOTAL), card2, count=1)
    if card2 != card: t = t.replace(card, card2); open(p, 'w', encoding='utf-8').write(t); print('site card synced: %d + %d rows' % (TOTAL, len(cf)))
    else: print('site card already in sync')

args = sys.argv[1:]
if '--skip' in args:
    i = args.index('--skip'); SKIP = set(int(x) for x in args[i + 1].split(',')); del args[i:i + 2]
for a in args:
    {'--chrome': chrome, '--index': index_section, '--site': site}[a]()
