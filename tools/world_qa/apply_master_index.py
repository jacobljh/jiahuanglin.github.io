#!/usr/bin/env python3
"""Register 《世界的逻辑》 in all_lessons/index.html (#grp-tongshi), surgically.

Re-reads the file at run time (another session may be editing it), refuses to run twice,
inserts one <article class="series" id="world_regions"> after the last card in #grp-tongshi,
and bumps the counters it can parse (group count, header meta, hero stats).
"""
import json, os, re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
IDX = pathlib.Path(os.environ.get('IDX_OVERRIDE') or ROOT / 'all_lessons' / 'index.html')
PLAN = json.load(open(ROOT / 'tools' / 'world_qa' / 'lessons.json'))
N = len(PLAN['lessons'])
HOURS = 9

s = IDX.read_text()
if 'id="world_regions"' in s:
    sys.exit('already registered')

lessons = '\n'.join(
    f'        <a class="lesson" href="world_regions/lessons/{l["slug"]}.html"><span class="num">{l["n"]:02d}</span>'
    f'<span><span class="lesson-title">{l["h1"]}</span><span class="path">world_regions/lessons/{l["slug"]}.html</span></span></a>'
    for l in PLAN['lessons'])

topics = ['地理发牌，历史出牌', '热河海墙邻', '农马经船旗', '权钱人盟', '同一手牌，不同打法', '能重新统一的大地',
          '季风的赌局', '不收税的国家', '画出来的边界', '咽喉的钥匙', '用纵深换安全', '海路便宜几十倍',
          '土地、自由与人手', '海拔、温度与蚊子', '读一张卡片']
card = f'''    <article class="series" id="world_regions" data-tags="geography history politics humanities popular-science" data-series="世界的逻辑 The Logic of the World shijie de luoji world regions countries geography culture politics history popular science kepu linear thinking causal chain 地理发牌 历史出牌 热河海墙邻 农马经船旗 权钱人盟 同一手牌不同打法 China Korea Japan Southeast Asia South Asia Central Asia Mongolia Afghanistan Iran Arabia Gulf Levant Egypt North Africa Turkey Balkans Central Eastern Europe Russia Ukraine Mediterranean Western Europe Mexico Caribbean South America West Africa Sahel East Africa Southern Africa North America Oceania Hu line reunification natural experiment Hispaniola sakoku Zomia monsoon Malacca strait rentier state Sykes-Picot Nile water budget Bosporus Montreux convergence strategic depth Diocletian freight Tilly fragmentation Domar Sokoloff Engerman commodity cycle Chile rain belt malaria highlands river network distance tyranny V-Dem 中国 朝鲜半岛 日本 东南亚 南亚 中亚 伊朗 阿拉伯 黎凡特 埃及 土耳其 中东欧 俄罗斯 地中海 西欧 拉美 非洲 北美 大洋洲">
      <header class="series-head">
        <div>
          <span class="series-tag">new</span>
          <h2>世界的逻辑 · The Logic of the World</h2>
          <p class="series-desc"><em>一条从你脚下出发、绕世界一圈的中文国家与地区通识推理线——地理、历史、文化、政治放在同一张卡片上读；《地理的逻辑》《人类与文明简史》《政治的逻辑》的姊妹篇。</em>{N} 课全程用线性思维：先造三件工具（地理发牌：热、河、海、墙、邻；历史出牌：农、马、经、船、旗；今天的牌面：权、钱、人、盟），再从中国出发一站接一站走过 22 个地区，每一站都被上一站没答完的问题逼出来，每一站留下一个机制和一个会算的小实验；每站只讲那一带的几个大国，争议地区按「控制—各方立场—裁决与承认」中性陈述。收官把一路的工具压成一张卡片：同一手牌，常常打出完全不同的结局。</p>
          <div class="topic-row">
            {''.join(f'<span class="topic">{t}</span>' for t in topics)}
          </div>
        </div>
        <div class="series-actions">
          <span class="series-count">{N} lessons</span>
          <span class="series-time">~{HOURS} h</span>
          <a class="series-link primary" href="world_regions/lessons/index.html">Open series →</a>
          <button class="series-toggle" type="button" aria-expanded="false" aria-controls="lessons-world_regions">Show all</button>
        </div>
      </header>
      <div class="lesson-list" id="lessons-world_regions" hidden>
{lessons}
      </div>
    </article>
'''

g0 = s.index('id="grp-tongshi"')
g1 = s.index('</section>', g0)
last = s.rindex('</article>', g0, g1) + len('</article>\n')
s = s[:last] + card + s[last:]

def bump(pat, f, txt):
    m = re.search(pat, txt)
    if not m:
        print('WARN: counter not found:', pat); return txt
    return txt[:m.start(1)] + f(m.group(1)) + txt[m.end(1):]

# group count inside #grp-tongshi only
g0 = s.index('id="grp-tongshi"')
head = s[g0:g0 + 600]
head2 = bump(r'<span class="group-count">(\d+) tracks</span>', lambda v: str(int(v) + 1), head)
s = s[:g0] + head2 + s[g0 + 600:]
s = bump(r'<div class="meta">\d+ areas · (\d+) tracks', lambda v: str(int(v) + 1), s)
s = bump(r'tracks · ~([\d,]+) lessons</div>', lambda v: f'{int(v.replace(",", "")) + N:,}', s)
s = bump(r'<span class="value">(\d+)</span><span class="label">tracks</span>', lambda v: str(int(v) + 1), s)
s = bump(r'<span class="value">~(\d+)h</span><span class="label">read time</span>', lambda v: str(int(v) + HOURS), s)
IDX.write_text(s)
print('registered world_regions:', N, 'lessons')
