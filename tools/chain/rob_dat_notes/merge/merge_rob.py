#!/usr/bin/env python3
"""merge_rob.py — fold embodied_training_data (9 lessons) into robot_model_training (15) -> one 24-lesson series.

Reads ONLY from the pre-merge snapshot (SNAP), so it is safe to re-run.  With --apply it writes into the repository
working tree; without it, it writes into SP/merge/stage and prints what it would do.

    python3 merge_rob.py            # dry run into the stage directory
    python3 merge_rob.py --apply    # write the repository
"""
import json, os, re, shutil, sys
from pathlib import Path

REPO = Path('/Users/jacob/Desktop/Interview/jiahuanglin.github.io')
SP = Path('/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad')
SNAP = SP / 'premerge'
APPLY = '--apply' in sys.argv
OUT = REPO if APPLY else SP / 'merge' / 'stage'
OFF, TOTAL = 15, 24
TITLE = 'Training a Robot Model, from first principles'

LR_SNAP, ED_SNAP = SNAP / 'all_lessons' / 'robot_model_training', SNAP / 'all_lessons' / 'embodied_training_data'
LR_OUT = OUT / 'all_lessons' / 'robot_model_training'


def load(p):
    return json.loads(Path(p).read_text(encoding='utf-8'))


Jr, Jd = load(SNAP / 'tools/chain/batons_rob.json'), load(SNAP / 'tools/chain/batons_dat.json')
DSLUG = {L['n']: L['slug'] for L in Jd['lessons']}
RSLUG = {L['n']: L['slug'] for L in Jr['lessons']}


def dnew(n):
    return f"{n + OFF:02d}_{DSLUG[n].split('_', 1)[1]}"


OLD2NEW = {DSLUG[n] + '.html': dnew(n) + '.html' for n in DSLUG}
report = []


def note(msg):
    report.append(msg)


def once(text, old, new, what):
    c = text.count(old)
    if c != 1:
        raise SystemExit(f'{what}: expected exactly one occurrence of {old!r}, found {c}')
    return text.replace(old, new)


# ───────────────────────── baton file ─────────────────────────
def merged_json():
    assert Jr['batons']['S15-x'] == Jd['batons']['S00-01'], 'the two series do not hand over on the same sentence'
    b = {}
    for n in range(0, 15):
        b[f'S{n:02d}-{n + 1:02d}'] = Jr['batons'][f'S{n:02d}-{n + 1:02d}']
    b['S15-16'] = Jr['batons']['S15-x']
    for n in range(1, 9):
        b[f'S{n + OFF:02d}-{n + 1 + OFF:02d}'] = Jd['batons'][f'S{n:02d}-{n + 1:02d}']
    b['S24-x'] = Jd['batons']['S09-x']
    parts = [dict(p) for p in Jr['parts']] + [
        dict(name=p['name'], lessons=[p['lessons'][0] + OFF, p['lessons'][1] + OFF], blurb=p['blurb']) for p in Jd['parts']]
    lessons = [dict(L) for L in Jr['lessons']] + [dict(L, n=L['n'] + OFF, slug=dnew(L['n'])) for L in Jd['lessons']]
    return dict(series='robot_model_training', title=Jr['title'], crumb='robot_model_training', total=TOTAL,
                parts=parts, lessons=lessons, batons=b)


# ───────────────────────── prose renumbering ─────────────────────────
LES = re.compile(r'(?P<robot>\b[Rr]obot\s+)?(?P<word>\b[Ll]essons?)(?P<sp>\s+)(?P<nums>\d+(?:\s*(?:,|and|to|–|&ndash;)\s*\d+)*)')
TRACK_TAIL = re.compile(r'\s+(?:of|in|from)\s+the\s+robot\s+track')
SKIP = re.compile(r'(<script\b.*?</script>|<pre\b.*?</pre>)', re.S)


def renumber(text):
    """'robot lesson N' -> 'lesson N' (robot numbers do not move); 'lesson N of the robot track' -> 'lesson N';
    every other 'lesson N' is a lesson of the old data series -> N + 15."""
    out, pos, k = [], 0, [0, 0, 0]
    for m in LES.finditer(text):
        out.append(text[pos:m.start()])
        tail = TRACK_TAIL.match(text, m.end())
        if m.group('robot'):
            word = m.group('word')
            if m.group('robot')[0] == 'R':
                word = word[0].upper() + word[1:]
            out.append(word + m.group('sp') + m.group('nums'))
            pos, k[0] = m.end(), k[0] + 1
        elif tail:
            out.append(m.group(0))
            pos, k[1] = tail.end(), k[1] + 1
        else:
            nums = re.sub(r'\d+', lambda d: str(int(d.group()) + OFF), m.group('nums'))
            out.append(m.group('word') + m.group('sp') + nums)
            pos, k[2] = m.end(), k[2] + 1
    out.append(text[pos:])
    return ''.join(out), k


def renumber_main(raw):
    a, b = raw.find('<main>'), raw.find('</main>')
    segs = SKIP.split(raw[a:b])
    tot = [0, 0, 0]
    for i in range(0, len(segs), 2):                       # even indexes are outside script/pre
        segs[i], k = renumber(segs[i])
        tot = [x + y for x, y in zip(tot, k)]
    return raw[:a] + ''.join(segs) + raw[b:], tot


# ───────────────────────── page chrome ─────────────────────────
NAV = re.compile(r'<footer class="lesson-nav">(.*?)</footer>', re.S)
ANCH = re.compile(r'<a( class="next")? href="([^"]+)"><span class="dir">([^<]*)</span><span class="ttl">([^<]*)</span></a>')


def shift_label(label):
    return re.sub(r'^(\d\d) · ', lambda m: f'{int(m.group(1)) + OFF:02d} · ', label)


def anchor(href, dir_, ttl, nxt):
    cls = ' class="next"' if nxt else ''
    return f'<a{cls} href="{href}"><span class="dir">{dir_}</span><span class="ttl">{ttl}</span></a>'


R14_NEXT_LABEL = ANCH.findall(NAV.search((LR_SNAP / RSLUG[14]).with_suffix('.html').read_text(encoding='utf-8')).group(1))[1][3]
E02_PREV_LABEL = ANCH.findall(NAV.search((ED_SNAP / (DSLUG[2] + '.html')).read_text(encoding='utf-8')).group(1))[0][3]
assert R14_NEXT_LABEL == '15 · Evaluation you can afford', R14_NEXT_LABEL
assert E02_PREV_LABEL == '01 · An hour is not an hour', E02_PREV_LABEL


def xform_data_page(txt, n):
    m = n + OFF
    txt, kk = renumber_main(txt)       # first: the labels written below ("Lesson 8 · …") must not be shifted again
    txt = re.sub(r'<title>\d\d · (.*?) \| What the Training Eats, from first principles</title>',
                 lambda mm: f'<title>{m:02d} · {mm.group(1)} | {TITLE}</title>', txt, count=1)
    assert f'| {TITLE}</title>' in txt, f'title of data lesson {n}'
    txt, k = re.subn(r'<a class="crumb-link" href="index.html">Embodied Training Data</a><span class="crumb">/</span>'
                     r'<span class="crumb">\d\d · (.*?)</span><span class="step-pill">lesson \d+ / 9</span>',
                     lambda mm: f'<a class="crumb-link" href="index.html">Robot Model Training</a><span class="crumb">/</span>'
                                f'<span class="crumb">{m:02d} · {mm.group(1)}</span><span class="step-pill">lesson {m} / {TOTAL}</span>', txt)
    assert k == 1, f'crumb of data lesson {n}'
    # navigation footer
    nav = NAV.search(txt)
    (a1, a2) = ANCH.findall(nav.group(1))
    if n == 1:
        prev = anchor('15_evaluation_you_can_afford.html', 'Previous', R14_NEXT_LABEL, False)
    else:
        prev = anchor(OLD2NEW[a1[1]], a1[2], shift_label(a1[3]), False)
    if n == 9:
        nxt = anchor(a2[1], a2[2], a2[3], True)
    else:
        nxt = anchor(OLD2NEW[a2[1]], a2[2], shift_label(a2[3]), True)
    txt = txt[:nav.start()] + f'<footer class="lesson-nav">{prev}{nxt}</footer>' + txt[nav.end():]
    # batons: S00-01 -> S15-16 ... S09-x -> S24-x
    def seam(mm):
        a, b = mm.group(1), mm.group(2)
        return f'data-seam="S{int(a) + OFF:02d}-' + ('x' if b == 'x' else f'{int(b) + OFF:02d}') + '"'
    txt = re.sub(r'data-seam="S(\d\d)-(\d\d|x)"', seam, txt)
    # companion reads and other links into the robot lessons / old data lessons
    txt, kc = re.subn(r'<a href="\.\./robot_model_training/([^"]+)">Robot Model Training · (\d+) ([^<]*)</a>',
                      lambda mm: f'<a href="{mm.group(1)}">Lesson {int(mm.group(2))} · {mm.group(3)}</a>', txt)
    for old, new in OLD2NEW.items():
        txt = txt.replace(f'href="{old}"', f'href="{new}"')
    txt = txt.replace('href="../robot_model_training/', 'href="')
    note(f'data {n:02d} -> {m}: robot refs {kk[0]}, "of the robot track" {kk[1]}, data refs shifted {kk[2]}, companion links {kc}')
    return txt


def xform_robot_page(txt, n):
    txt, k = re.subn(rf'<span class="step-pill">lesson {n} / 15</span>', f'<span class="step-pill">lesson {n} / {TOTAL}</span>', txt)
    assert k == 1, f'step pill of robot lesson {n}'
    if n == 15:
        nav = NAV.search(txt)
        (a1, a2) = ANCH.findall(nav.group(1))
        prev = anchor(a1[1], a1[2], a1[3], False)
        nxt = anchor(dnew(1) + '.html', 'Next', shift_label(E02_PREV_LABEL), True)
        txt = txt[:nav.start()] + f'<footer class="lesson-nav">{prev}{nxt}</footer>' + txt[nav.end():]
        txt = once(txt, 'data-seam="S15-x"', 'data-seam="S15-16"', 'robot 15 seam')
    txt = txt.replace('href="../embodied_training_data/', 'href="')
    return txt


# the sentences that said "the robot track" / "the track" / "the next track" and now need a new subject
MANUAL = {
    'e01': [
        ('<p class="subtitle">The robot track closed on a programme with one robot,', '<p class="subtitle">Lesson 15 closed on a programme with one robot,'),
        ("<p>The robot track's last lesson left a programme that must spend scarce robot time on data of several kinds.",
         '<p>The programme that lesson 15 left must spend scarce robot time on data of several kinds.'),
    ],
    'e03': [('the two kinds of record the track buys behave differently there', 'the two kinds of record the ledger buys behave differently there')],
    'e05': [('The track now has sources with a price,', 'The ledger now has sources with a price,')],
    'e09': [('Every factor of the track enters it in one of two places', 'Every factor of the ledger enters it in one of two places'),
            ('Every factor of the track has a place in these two lines', 'Every factor of the ledger has a place in these two lines'),
            ('every factor of the track enters its dollars', 'every factor of the ledger enters its dollars')],
    'r14': [('How to judge a checkpoint is lesson 15; what each hour of data costs is the next track.',
             'How to judge a checkpoint is lesson 15; what each hour of data is worth and costs is lessons 16 and 17.')],
    'r15': [('which the data track takes up.', 'which lesson 19 takes up for data.'),
            ('that is the next track.</div>', 'that is the next lesson.</div>')],
}
# inline legend labels drawn on a canvas (renumber() skips scripts on purpose)
SCRIPT_LABELS = {'e03': [("['lesson 2’s ranking', C.purple]", "['lesson 17’s ranking', C.purple]")],
                 'e06': [("'lesson 2’s price rank'", "'lesson 17’s price rank'")]}


def shift_lesson_column(txt):
    """E09's table 'factor | lesson | enters as | a mistake shows on': the lesson cells are bare numbers."""
    i = txt.find('<th>lesson</th>')
    a, b = txt.rfind('<table', 0, i), txt.find('</table>', i)
    t = txt[a:b]
    heads = re.findall(r'<th[^>]*>.*?</th>', t, re.S)
    col = [re.sub(r'<[^>]+>', '', h) for h in heads].index('lesson')
    def row(mm):
        cells = list(re.finditer(r'(<td[^>]*>)(.*?)(</td>)', mm.group(0), re.S))
        if len(cells) <= col:
            return mm.group(0)
        c = cells[col]
        new = re.sub(r'\d+', lambda d: str(int(d.group()) + OFF), c.group(2))
        return mm.group(0)[:c.start()] + c.group(1) + new + c.group(3) + mm.group(0)[c.end():]
    t2 = re.sub(r'<tr>.*?</tr>', row, t, flags=re.S)
    return txt[:a] + t2 + txt[b:]


# ───────────────────────── engines ─────────────────────────
ENGINE_EDITS = {
    'alloc_lab.js': [("the private engine of lesson 6 (the allocation problem)", "the private engine of lesson 21 (the allocation problem)"),
                     ("AL.priceRank    lesson 2's order", "AL.priceRank    lesson 17's order"),
                     ("insertion price: lesson 2 wrote it off", "insertion price: lesson 17 wrote it off"),
                     ("/* lesson 2's ranking: the cheapest hour first", "/* lesson 17's ranking: the cheapest hour first")],
    'ess_lab.js': [("ess_lab.js — lesson 7's private engine", "ess_lab.js — lesson 22's private engine"),
                   ("BL; robot lessons 7 and 8)", "BL; lessons 7 and 8)"),
                   ("the unit of lesson 1)", "the unit of lesson 16)")],
    'exchange_lab.js': [("exchange_lab.js — lesson 1's private engine", "exchange_lab.js — lesson 16's private engine")],
    'fleet_lab.js': [("fleet_lab.js — lesson 5's private engine", "fleet_lab.js — lesson 20's private engine"),
                     ("the five-post course of lessons 1 to 4 (", "the five-post course of lessons 1 to 3 and 19 ("),
                     ("robot lesson 3's assumption", "lesson 3's assumption"),
                     ("keep their value: lesson 4)", "keep their value: lesson 19)"),
                     ("task-size factor of lesson 3:", "task-size factor of lesson 18:")],
    'ledger.js': [("(lesson 4; measured by build_shelf.js", "(lesson 19; measured by build_shelf.js"),
                  ("priced in lesson 2.", "priced in lesson 17."),
                  ("lesson 2 argues each line", "lesson 17 argues each line")],
    'pipeline_lab.js': [("the private engine of lesson 8 (moving the bits)", "the private engine of lesson 23 (moving the bits)")],
    'plan_lab.js': [("the private engine of lesson 9 (what it eats)", "the private engine of lesson 24 (what it eats)"),
                    ("LG.TABLE (lessons 1 to 4)", "LG.TABLE (lessons 16 to 19)"),
                    ("on LG.assume (lesson 2)", "on LG.assume (lesson 17)"),
                    ("the fleet is lesson 5's FL.sim", "the fleet is lesson 20's FL.sim"),
                    ("an hour is lesson 8's PL.bill", "an hour is lesson 23's PL.bill"),
                    ("spent as lesson 6 spends it", "spent as lesson 21 spends it"),
                    ("the three capabilities of lesson 6 (generalise", "the three capabilities of lesson 21 (generalise"),
                    ("the older arm's format (lesson 8)", "the older arm's format (lesson 23)"),
                    ("bytes an hour (lesson 8)", "bytes an hour (lesson 23)"),
                    ("the fleet: lesson 5's FL.sim", "the fleet: lesson 20's FL.sim")],
    'price_lab.js': [("price_lab.js — lesson 2's private engine", "price_lab.js — lesson 17's private engine"),
                     ("(lesson 1's own curve counts kept", "(lesson 16's own curve counts kept")],
    'returns_lab.js': [("returns_lab.js — lesson 3's private engine", "returns_lab.js — lesson 18's private engine"),
                       ("(bodies_lab.js, lessons 7 and 8 of the robot track)", "(bodies_lab.js, lessons 7 and 8)"),
                       ("per attempted hour, as in lesson 2:", "per attempted hour, as in lesson 17:"),
                       ("the cascade down lesson 2's ranking", "the cascade down lesson 17's ranking"),
                       ("// lesson 2's operating point:", "// lesson 17's operating point:"),
                       ("// lesson 2's ranking: the lower cost", "// lesson 17's ranking: the lower cost")],
    'shelf_lab.js': [("shelf_lab.js — lesson 4's private engine", "shelf_lab.js — lesson 19's private engine"),
                     ("The lineage is robot lesson 3's:", "The lineage is lesson 3's:"),
                     ("(robot lesson 1's score", "(lesson 1's score"),
                     ("the tube of robot lessons 2 and 3", "the tube of lessons 2 and 3")],
}
SHARED = ['bench.js', 'bodies_lab.js', 'dagger_lab.js', 'insertion_lab.js', 'style.css', 'index.html']


def write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding='utf-8')


def main():
    # 1. baton file
    write(OUT / 'tools/chain/batons_rob.json', json.dumps(merged_json(), ensure_ascii=False, indent=1) + '\n')
    note('batons_rob.json: 24 lessons, 7 parts, 25 batons (S15-16 is the old S15-x == S00-01)')

    # 2. robot lessons 1..15
    for n in range(1, 16):
        src = LR_SNAP / (RSLUG[n] + '.html')
        txt = xform_robot_page(src.read_text(encoding='utf-8'), n)
        key = f'r{n:02d}'
        for old, new in MANUAL.get(key, []):
            txt = once(txt, old, new, key)
        write(LR_OUT / (RSLUG[n] + '.html'), txt)
    note('robot lessons 01-15: step pill /24, R15 hands to lesson 16, 3 sentences reworded')

    # 3. data lessons -> 16..24
    for n in range(1, 10):
        src = ED_SNAP / (DSLUG[n] + '.html')
        txt = xform_data_page(src.read_text(encoding='utf-8'), n)
        key = f'e{n:02d}'
        if n == 9:
            txt = shift_lesson_column(txt)
        for old, new in MANUAL.get(key, []):
            txt = once(txt, old, new, key)
        for old, new in SCRIPT_LABELS.get(key, []):
            txt = once(txt, old, new, key + ' script label')
        write(LR_OUT / (dnew(n) + '.html'), txt)

    # 4. engines of the data series (the four shared files are byte-identical copies of the robot ones and are dropped)
    for js in sorted(ED_SNAP.glob('*.js')):
        if js.name in SHARED:
            continue
        t = js.read_text(encoding='utf-8')
        for old, new in ENGINE_EDITS.get(js.name, []):
            t = once(t, old, new, js.name)
        write(LR_OUT / js.name, t)
    note('engines: ' + ', '.join(sorted(p.name for p in ED_SNAP.glob('*.js') if p.name not in SHARED)))

    # 5. oracles dat_NN -> rob_(NN+15)
    vdir = OUT / 'tools/chain/verify'
    for n in range(1, 10):
        src = next((SNAP / 'tools/chain/verify').glob(f'dat_{n:02d}_*.js'))
        t = src.read_text(encoding='utf-8')
        t = t.replace('embodied_training_data_new', 'robot_model_training_new').replace('embodied_training_data', 'robot_model_training')
        t = once(t, f"'{DSLUG[n]}.html'", f"'{dnew(n)}.html'", src.name)
        t = re.sub(r'Oracle for robot_model_training lesson \d\d', f'Oracle for robot_model_training lesson {n + OFF} (was lesson {n:02d} of the old data series: add {OFF} to the lesson numbers in comments below)', t, count=1)
        write(vdir / f'rob_{n + OFF:02d}_{src.name.split("_", 2)[2]}', t)
    note('oracles: dat_01..09 -> rob_16..24')


if __name__ == '__main__':
    main()
    print('\n'.join(report))
    print('OUT =', OUT)
