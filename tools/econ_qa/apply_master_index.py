#!/usr/bin/env python3
"""Register 《经济的逻辑》 in all_lessons/index.html (#grp-tongshi), surgically (adapted from world_qa/apply_master_index.py).
Inserts one <article class="series" id="economics"> BEFORE the markets card (economics is the root of the finance family),
refuses to run twice, bumps the counters it can parse."""
import json, os, re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
IDX = pathlib.Path(os.environ.get('IDX_OVERRIDE') or ROOT / 'all_lessons' / 'index.html')
PLAN = json.load(open(ROOT / 'tools' / 'econ_qa' / 'lessons.json'))
N = len(PLAN['lessons']); HOURS = 8
s = IDX.read_text()
if 'id="economics"' in s:
    sys.exit('already registered')
lessons = '\n'.join(
    f'        <a class="lesson" href="economics/lessons/{l["slug"]}.html"><span class="num">{l["n"]:02d}</span>'
    f'<span><span class="lesson-title">{l["h1"]}</span><span class="path">economics/lessons/{l["slug"]}.html</span></span></a>'
    for l in PLAN['lessons'])
topics = ['没有人能安排一切', '代价是你放弃的', '边际', '比较优势', '价格是信号', '供给与需求', '弹性与税', '猪周期',
          '外部性与科斯', '公共品', '柠檬市场', '垄断', '激励与古德哈特', '拍卖与机制设计', '公司的边界', '制度',
          '货币', '银行挤兑', '通胀与预期', '明斯基', '关税与汇率', '增长', 'GDP与基尼', '读新闻的六个问题']
card = f'''    <article class="series" id="economics" data-tags="economics social-science finance policy popular-science" data-series="经济的逻辑 The Logic of Economics jingji de luoji economics popular science kepu linear thinking causal chain scarcity opportunity cost trade-off marginal MB=MC sunk cost production possibility frontier comparative advantage Ricardo gains from trade Hayek knowledge problem price signal supply demand equilibrium price control rent control minimum wage deadweight loss elasticity tax incidence pig cycle cobweb free entry economic profit rent taxi medallion externality Pigou tax Coase theorem property rights cap and trade public goods free rider commons Ostrom lighthouse adverse selection Akerlof lemons Spence signaling Rothschild Stiglitz screening monopoly Cournot HHI antitrust Schumpeter principal agent moral hazard Goodhart law multitask incentives mechanism design Vickrey second-price auction revenue equivalence reserve price Coase firm transaction cost hold-up asset specificity institutions North Acemoglu Robinson rule of law money double coincidence of wants fiat bank run Diamond Dybvig deposit insurance lender of last resort money creation inflation quantity theory Phillips curve expectations Volcker central bank credibility Minsky debt deflation fiscal multiplier tariff exchange rate current account trade deficit savings investment Solow growth ideas non-rival convergence TFP GDP Gini Lorenz Okun leaky bucket poverty Easterlin 经济学 稀缺 机会成本 边际 比较优势 价格 供求 弹性 税收归宿 竞争 外部性 科斯 公共品 信息不对称 垄断 激励 机制设计 拍卖 公司 制度 货币 银行 通胀 央行 债务 周期 关税 汇率 增长 基尼 新闻">
      <header class="series-head">
        <div>
          <span class="series-tag">new</span>
          <h2>经济的逻辑 · The Logic of Economics</h2>
          <p class="series-desc"><em>一条从「没有人在指挥，早餐却准时送到」走到「读懂任何一条经济新闻」的中文经济学通识推理线——补齐《政体的逻辑》《市场的逻辑》《财报的逻辑》《能源的逻辑》默认你已经懂的那层底座。</em>{N} 课全程用线性思维：东西不够分，所以每个选择都有代价；代价因人而异，所以要交换；交换要协调，所以有价格；价格说真话要四个前提，破了就会说谎（外部性、公共品、信息不对称、垄断），每种谎都催生一个补丁，补丁又带来新的激励问题（税、产权、合同、拍卖、公司、制度）；价格需要可信的单位与承诺，于是有钱、银行、央行，也有通胀与债务周期；账跨过国境成了贸易与汇率，拉长到百年是增长与分配。事实数字都有出处和年份，模拟器里的数字是模型的输出；对有分歧的问题（最低工资、财政乘数、中国冲击、不平等）把证据和理由都摆出来，不替任何政策站台。</p>
          <div class="topic-row">
            {''.join(f'<span class="topic">{t}</span>' for t in topics)}
          </div>
        </div>
        <div class="series-actions">
          <span class="series-count">{N} lessons</span>
          <span class="series-time">~{HOURS} h</span>
          <a class="series-link primary" href="economics/lessons/index.html">Open series →</a>
          <button class="series-toggle" type="button" aria-expanded="false" aria-controls="lessons-economics">Show all</button>
        </div>
      </header>
      <div class="lesson-list" id="lessons-economics" hidden>
{lessons}
      </div>
    </article>
'''
anchor = s.index('    <article class="series" id="markets"')
s = s[:anchor] + card + s[anchor:]
def bump(pat, f, txt):
    m = re.search(pat, txt)
    if not m:
        print('WARN: counter not found:', pat); return txt
    return txt[:m.start(1)] + f(m.group(1)) + txt[m.end(1):]
g0 = s.index('id="grp-tongshi"')
head = s[g0:g0 + 600]
head2 = bump(r'<span class="group-count">(\d+) tracks</span>', lambda v: str(int(v) + 1), head)
s = s[:g0] + head2 + s[g0 + 600:]
s = bump(r'<div class="meta">\d+ areas · (\d+) tracks', lambda v: str(int(v) + 1), s)
s = bump(r'tracks · ~([\d,]+) lessons</div>', lambda v: f'{int(v.replace(",", "")) + N:,}', s)
s = bump(r'<span class="value">(\d+)</span><span class="label">tracks</span>', lambda v: str(int(v) + 1), s)
s = bump(r'<span class="value">~(\d+)h</span><span class="label">read time</span>', lambda v: str(int(v) + HOURS), s)
IDX.write_text(s)
print('registered economics:', N, 'lessons')
