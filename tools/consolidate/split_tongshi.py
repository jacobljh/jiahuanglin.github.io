#!/usr/bin/env python3
"""Split the master index's single 通识 group into reading paths A–G and turn the sports group into path H.

Article order inside a path = reading order (path_banners.py reads it). Old anchors #grp-tongshi / #grp-sports are kept
as empty spans. Idempotent: if grp-tongshi no longer exists, it re-orders the existing grp-path-* 通识 sections instead.
Run from the repo root: python3 tools/consolidate/split_tongshi.py [--dry-run]"""
import re, sys

P = 'all_lessons/index.html'
PATHS = [
 ('reason', '🔢', '通识 A · 推理的工具',
  '想讲清任何事，先得会处理数量与不确定性。数学的第一部分（00–18）是后面所有通识路径共用的工具箱。',
  ['math']),
 ('matter', '🌌', '通识 B · 物质与能量',
  '世界由什么构成、又靠什么变化：先用物理把「什么守恒、什么在变、很多粒子加起来会怎样」三个问法立起来，再读宇宙的起源，物质如何转变，地球这台由太阳与地热驱动的机器，最后是人类怎样驾驭能量。',
  ['physics', 'cosmos', 'chemistry', 'geography', 'energy']),
 ('mind', '🧬', '通识 C · 生命与心智',
  '先问生命怎样不靠设计师就长出「设计感」（复制、变异、选择），再问在这样一具会自我调节的身体上怎样知道一种疗法有没有用（医学），再问一颗大脑怎样构造它看到的世界——然后把同一套概率与信号检测的工具，用到侦查、犯罪与「计算」的心智上。',
  ['biology', 'medicine', 'psychology', 'reconnaissance', 'criminal_psychology', 'computational-mind']),
 ('civ', '📜', '通识 D · 人类与文明',
  '心智怎样变成文化，文化怎样变成文明：先人类学（文化从哪来），再历史（文明怎样展开），再宗教（陌生人之间的信任怎样靠可信的承诺撑起来，各个传统又怎样讲自己），然后是哲学与反脆弱——对这一切的反思。',
  ['anthropology', 'history', 'religion', 'philosophy', 'antifragile']),
 ('society', '⚖️', '通识 E · 社会如何运转',
  '许多人怎样共同生活：稀缺（经济）→ 强制的理由（政治）→ 统治怎样组织与失败（政体）→ 规则（法律）→ 规则管不到时为什么会打仗（战争）→ 把这一切用到今天的世界（世界的逻辑），最后以检验一位思想者作结。',
  ['economics', 'politics', 'regimes', 'law', 'war', 'world_regions', 'liu-zhongjing']),
 ('money', '💹', '通识 F · 钱',
  '怎样给一份对未来的索取权定价：折现 → 财报 → 价值区间 → 价格怎样形成 → 价格的驱动 → 仓位与生存 → 时间与组合。原来的五门课已合并成一条 91 课的线（旧链接自动跳转）。',
  ['finance']),
 ('craft', '🍳', '通识 G · 手艺与生活',
  '把知识变成手艺：做饭、一杯饮品、一杯酒，再到作曲、电影、音乐产业、娱乐产业、艺人、演唱会、场馆、旅行与身体训练，最后问怎样判断「好」。',
  ['cooking', 'beverages', 'drinks', 'music', 'film', 'music_industry', 'show_business', 'artist', 'concert', 'venues', 'travel', 'training', 'taste']),
]
SPORTS = ('sports', '🏟️', '运动 H · 竞技的逻辑',
          ['sports-logic', 'soccer', 'hockey', 'basketball', 'baseball', 'american_football', 'tennis', 'golf', 'f1', 'snowboard'])

s = open(P, encoding='utf-8').read()
arts = {m.group(1): m.group(0) for m in re.finditer(r'    <article class="series" id="([^"]+)".*?</article>\n', s, re.S)}

def title(aid):
    return re.sub(r'<[^>]+>', '', re.search(r'<h2>(.*?)</h2>', arts[aid], re.S).group(1)).strip()

def section(key, icon, gtitle, sub, ids, extra_anchor=''):
    missing = [i for i in ids if i not in arts]
    if missing: sys.exit('missing articles: %s' % missing)
    order = ' → '.join('<a href="#%s">%s</a>' % (i, title(i).split(' · ')[0]) for i in ids)
    return ('  <section class="series-group" id="grp-path-%s">%s\n    <div class="group-head">\n'
            '      <span class="group-icon" aria-hidden="true">%s</span>\n      <h2 class="group-title">%s</h2>\n'
            '      <span class="group-count">%d tracks</span>\n    </div>\n'
            '    <p class="group-sub">%s <span class="path-order"><strong>按这个顺序读：</strong>%s。</span></p>\n'
            '    <div class="group-cards">\n%s    </div>\n  </section>\n') % (
        key, extra_anchor, icon, gtitle, len(ids), sub, order, ''.join(arts[i] for i in ids))

# the two old sections (or, on a re-run, the generated ones) span from the first 通识 section to the end of sports
start = s.find('  <section class="series-group" id="grp-tongshi">')
if start < 0: start = s.find('  <section class="series-group" id="grp-path-reason">')
end_sec = re.search(r'  <section class="series-group" id="grp-(?:sports|path-sports)">.*?\n  </section>\n', s, re.S)
assert start > 0 and end_sec and end_sec.start() > start
old = s[start:end_sec.end()]
used = set(i for p in PATHS for i in p[4]) | set(SPORTS[3])
inside = set(re.findall(r'<article class="series" id="([^"]+)"', old))
if inside != used: sys.exit('article sets differ: only old %s, only new %s' % (inside - used, used - inside))
sports_sub = re.search(r'<p class="group-sub">(.*?)</p>', end_sec.group(0), re.S).group(1)
sports_sub = re.sub(r' ?<span class="path-order">.*?</span>$', '', sports_sub, flags=re.S)
new = ''.join(section(k, ic, t, sub, ids, '<span id="grp-tongshi"></span>' if k == 'reason' else '')
              for k, ic, t, sub, ids in PATHS)
new += section(SPORTS[0], SPORTS[1], SPORTS[2], sports_sub, SPORTS[3], '<span id="grp-sports"></span>')
s = s[:start] + new + s[end_sec.end():]

# second row of path chips
chips = ('    <span class="path-nav-k">通识与运动</span>\n' +
         ''.join('    <a href="#grp-path-%s">%s</a>\n' % (k, t.split(' · ')[1]) for k, _, t, _, _ in PATHS) +
         '    <a href="#grp-path-sports">竞技的逻辑</a>\n')
s = re.sub(r'    <span class="path-nav-k">通识与运动</span>\n(?:    <a href="#grp-path-[a-z]+">[^<]*</a>\n)*', '', s)
s = s.replace('    <a href="#grp-path-systems">Systems &amp; data</a>\n  </nav>',
              '    <a href="#grp-path-systems">Systems &amp; data</a>\n' + chips + '  </nav>')
if '--dry-run' in sys.argv:
    print('dry run ok:', len(PATHS) + 1, 'sections,', len(used), 'tracks')
else:
    open(P, 'w', encoding='utf-8').write(s); print('written:', len(PATHS) + 1, 'sections,', len(used), 'tracks')
