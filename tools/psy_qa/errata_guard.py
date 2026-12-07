#!/usr/bin/env python3
"""errata_guard.py — fail if any lesson (spine or sidecar) still quotes a number that a publisher correction superseded.
Every pattern below was found in a FACTS file as the ORIGINALLY PRINTED value and replaced after reading the correction notice
(see STATE.md 'ERRATA / RETRACTION SWEEP'). Run before the swap and again at the end:  python3 tools/psy_qa/errata_guard.py"""
import glob, os, re, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PATTERNS = [
    ('Szucs & Ioannidis 2017 (corrected power 0.12/0.46/0.78)', r'0\.12[、,，/ 和]+0\.44|0\.44[、,，/ 和]+(?:和 )?0\.73'),
    ('Macnamara 2014 (corrigendum: 24/23/20/5/1%, overall 14%)', r'26%（游戏|游戏 ?26%|21%（音乐|不到 ?1%（职业|解释.{0,6}12%'),
    ('Gawronski 2017 (corrected IAT stability .53 / racial .39)', r'(?:内隐|IAT)[^。]{0,60}r ?[=＝] ?\.54'),
    ('Mertens 2022 (corrected: 447 effects / 212 publications / d = 0.43)', r'214 篇|455 个效应量|2,149,683|合并 d ?[=＝] ?0\.45|−0\.48 到 1\.39|62\.5%'),
    ('Buyalskaya 2023 (corrected: 68–78 d)', r'122.{0,3}226|4 到 7 个月|4–7 个月'),
    ('Fredrickson & Losada correction (text now read)', r'全文没找到|更正声明（'),
    ('Sellier 2019 corrigendum (text now read)', r'没读到内容'),
]
bad = 0
files = sorted(glob.glob(os.path.join(ROOT, 'all_lessons', 'psychology*', 'lessons', '[0-9][0-9]_*.html')))
for f in files:
    t = open(f, encoding='utf-8').read()
    t = re.sub(r'<script.*?</script>', '', t, flags=re.S)
    t = re.sub(r'<[^>]+>', '', t)
    for name, pat in PATTERNS:
        for m in re.finditer(pat, t):
            bad += 1
            print(f'{os.path.relpath(f, ROOT)}: {name}: …{t[max(0, m.start()-40):m.end()+40]!r}')
# sentence-level net for the Macnamara 2014 range, whatever the phrasing (old: 26/21/18/4/<1% and overall 12%; corrected: 24/23/20/5/1% and 14%)
MAC_KEYS = ('Macnamara', '刻意练习', '练习解释', '练习只能解释', '练习能解释')
MAC_OLD = re.compile(r'26 ?%|21 ?%|18 ?%|12 ?%|不到 ?1 ?%|<\s?1 ?%|少于 ?1 ?%|低于 ?1 ?%')
for f in files:
    t = open(f, encoding='utf-8').read()
    t = re.sub(r'<script.*?</script>', '', t, flags=re.S)
    t = re.sub(r'<[^>]+>', ' ', t)
    for sent in re.split(r'[。；\n]', t):
        if any(k in sent for k in MAC_KEYS) and MAC_OLD.search(sent):
            bad += 1
            print(f'{os.path.relpath(f, ROOT)}: Macnamara 2014 sentence mentions a superseded number: …{sent.strip()[:160]!r}')
# ---- sister tracks (fix pass 2026-12): claims the psychology chain grades C or D must not be stated flat elsewhere.
# A sentence that names one of these claims must also carry a hedge (争议 / 站不住 / 未能重复 / 误解 / a C or D badge …).
# Owners: psychology 06 (System 1/2), 12 (dopamine), 14 (ego depletion, marshmallow), 17 (Stanford prison, stereotype threat,
# power pose, Milgram as blind obedience), 11 (left/right brain, 10%), 24 (candidate genes MAOA / 5-HTTLPR), 25/26 (learned
# helplessness), criminal_psychology 08 + psychology 05 (confidence–accuracy).
SISTERS = ('computational_mind', 'criminal_psychology', 'reconnaissance', 'training')
HEDGE = re.compile(r'争议|站不住|存疑|未能重复|没能重复|重复不出|重复失败|没有重复|不再重复|质疑|误解|迷思|神话|夸大|简化|太粗|过强|过头|'
                   r'未必|不一定|并不|并非|不是|而非|别把|不能说|谈不上|说不上|假说|工作假设|有待|还不清楚|仍不清楚|不确定|'
                   r'[CD] ?级|评为 ?[CD]|评 ?[CD]|C 类|D 类|弱证据|证据很弱|证据薄弱|被推翻|推翻|撤稿|流行说法|通俗说法|据说|号称|所谓|'
                   r'小得多|很小|微弱|不稳定|样本小|没找到|没有找到|找不到|并没有|未发现|没有发现|无效|零效应|近乎零|接近零|'
                   r'看似|以为|传言|都市传说|常被说成|读成|被说成|被当成|当作定论|不成立|错误|误读|耸动|标签|几乎不预测|没有主效应|'
                   r'曾被|曾是|很长一段时间|教科书的说法|旧说')
CLAIMS = [
    ('dopamine = pleasure / "is" the RPE (psychology 12: C)', r'多巴胺[^。；]{0,24}(?:就是|＝|=|等于|即是)[^。；]{0,12}(?:快乐|愉悦|快感|奖赏|预测误差|TD)|快乐(?:分子|激素)'),
    ('ego depletion (psychology 14: D)', r'自我损耗|自我耗竭|意志力[^。；]{0,6}(?:像肌肉|会耗尽|是一种资源|耗竭)'),
    ('Stanford prison experiment (psychology 17: D)', r'斯坦福监狱'),
    ('power pose (psychology 17: D)', r'权力姿势|高能量姿势|power pos'),
    ('left/right-brain types (psychology 11: D)', r'左脑型|右脑型|左右脑(?:分工|人格|性格)'),
    ('10% of the brain (psychology 11: D)', r'(?:只用了|只用|仅用)[^。；]{0,8}10 ?%|10 ?%[^。；]{0,6}的大脑'),
    ('learned helplessness = depression (psychology 25/26: C)', r'习得性无助[^。；]{0,30}(?:就是|同一回事|＝|等于)'),
    ('System 1 / System 2 as settled (psychology 06: C)', r'系统 ?(?:1|一)[^。；]{0,40}系统 ?(?:2|二)'),
    ('candidate genes MAOA / 5-HTTLPR (psychology 24 / criminal 02: C–D)', r'MAOA|5-HTTLPR|战士基因'),
    ('confidence–accuracy "weak" (Wixted & Wells 2017; psychology 05)', r'自信[^。；]{0,20}(?:准确|正确|对错)[^。；]{0,12}(?:相关很弱|几乎无关|毫无关系|无关|不相关)'),
    ('stereotype threat explains gaps (psychology 17: C/D)', r'刻板印象威胁'),
    ('Milgram as blind obedience (psychology 17: C)', r'盲目服从'),
    ('marshmallow test predicts life (psychology 14/16: C)', r'棉花糖'),
]
cl_files = []
for tr in SISTERS:
    cl_files += sorted(glob.glob(os.path.join(ROOT, 'all_lessons', tr, 'lessons', '[0-9][0-9]_*.html')))
cl_bad = 0
for f in cl_files:
    t = open(f, encoding='utf-8').read()
    t = re.sub(r'<script.*?</script>', '', t, flags=re.S)
    t = re.sub(r'<style.*?</style>', '', t, flags=re.S)
    t = re.sub(r'<ul[^>]*class="[^"]*sources[^"]*"[^>]*>.*?</ul>', '', t, flags=re.S)   # reference lists only name studies
    t = re.sub(r'<[^>]+>', '', t)
    for sent in re.split(r'[。！？；\n]', t):
        for name, pat in CLAIMS:
            if re.search(pat, sent) and not HEDGE.search(sent):
                cl_bad += 1
                print(f'{os.path.relpath(f, ROOT)}: unhedged {name}: …{sent.strip()[:150]!r}')
bad += cl_bad
print(f'errata_guard: sister tracks {len(cl_files)} lessons scanned, {cl_bad} unhedged C/D-claim hit(s)')
print(f'errata_guard: {len(files)} lessons scanned, {bad} superseded-number hit(s)')
sys.exit(1 if bad else 0)
