#!/usr/bin/env python3
"""stitch_wm.py — fold world_model_training (15 lessons, older format) into world_models (16 lessons) as lessons 17-31.

The older lessons are read from the pre-merge snapshot and keep their content; only numbering, navigation, the join and the
sentences that said "this track / three tracks" change.  Writes the new lesson files and assets (training.css,
training_visuals.js) and returns the report.  usage: stitch_wm.py [--apply]   (without --apply: dry run into SP/merge/stage_wm)"""
import json, os, re, shutil, sys
from pathlib import Path

REPO = Path('/Users/jacob/Desktop/Interview/jiahuanglin.github.io')
SP = Path('/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad')
SNAP = SP / 'premerge' / 'all_lessons'
APPLY = '--apply' in sys.argv
OUT = (REPO if APPLY else SP / 'merge' / 'stage_wm')
WM_OUT = OUT / 'all_lessons' / 'world_models'
OFF, TOTAL = 17, 31
SER = 'World Models, from first principles'

WMT_FILES = sorted(p.name for p in (SNAP / 'world_model_training').glob('[0-9][0-9]_*.html'))
assert len(WMT_FILES) == 15
OLD2NEW = {f: f"{int(f[:2]) + OFF:02d}_{f.split('_', 1)[1]}" for f in WMT_FILES}
WM_FILES = sorted(p.name for p in (REPO / 'all_lessons' / 'world_models').glob('[0-9][0-9]_*.html') if int(p.name[:2]) <= 16)
assert len(WM_FILES) == 16, WM_FILES
report = []


def note(m):
    report.append(m)


def once(t, old, new, what):
    c = t.count(old)
    if c != 1:
        raise SystemExit(f'{what}: expected exactly one {old[:100]!r}, found {c}')
    return t.replace(old, new)


NAV = re.compile(r'<footer class="lesson-nav">(.*?)</footer>', re.S)
ANCH = re.compile(r'<a( class="next")? href="([^"]+)">\s*<span class="dir">([^<]*)</span>\s*<span class="ttl">([^<]*)</span>\s*</a>')


def anchor(href, dir_, ttl, nxt):
    return f'<a{" class=" + chr(34) + "next" + chr(34) if nxt else ""} href="{href}"><span class="dir">{dir_}</span><span class="ttl">{ttl}</span></a>'


def anchor(href, dir_, ttl, nxt):          # (plain version, easier to read)
    cls = ' class="next"' if nxt else ''
    return f'<a{cls} href="{href}"><span class="dir">{dir_}</span><span class="ttl">{ttl}</span></a>'


def shift_label(label):
    return re.sub(r'^(\d\d) · ', lambda m: f'{int(m.group(1)) + OFF:02d} · ', label)


WM15_NEXT_LABEL = ANCH.findall(NAV.search((REPO / 'all_lessons/world_models/15_bodies_contact_language.html').read_text(encoding='utf-8')).group(1))[1][3]
assert WM15_NEXT_LABEL.startswith('16 · '), WM15_NEXT_LABEL

SKIP = re.compile(r'(<script\b.*?</script>|<pre\b.*?</pre>)', re.S)
OWN = re.compile(r'\b([Ll]essons?)(\s+)(\d\d(?:\s*(?:,|and|to|–|-|&ndash;)\s*\d\d)*)(?!\d)')
ARC = '''<div class="arc">
<a class="node" href="index.html"><b>lessons 1–16</b><span class="nm">What a world model is</span>The forward map p(o′|o,a) as an object: belief, state, rollouts, planning, and the exam that grades it.</a>
<a class="node here" href="17_two_seats_one_tuple.html"><b>lessons 17–31 · this part</b><span class="nm">Training a world model</span>Which loss, which schedule, which conditioning, which mixture, which deadline.</a>
<a class="node" href="../robot_model_training/index.html"><b>next series</b><span class="nm">Training a robot model</span>The inverse map p(a|o,g), then the shared bill: every source of data priced, and two rankings that disagree.</a>
</div>'''

# manual sentences, matched AFTER the pattern pipeline below has run (so they are written in post-pipeline form)
MANUAL = {
    0: [
        ('why these three tracks are one arc.', 'why this series and the robot series that follows it are one arc.'),
        ('The last lesson of <a href="index.html">World Models</a> ends on this hand-off: <em>', 'Lesson 16 ends on this hand-off: <em>'),
        ('That is the question this track answers. That track answered <em>what a world model is</em> and <em>what you do with one</em>',
         'That is the question the rest of this series answers. The first sixteen lessons answered <em>what a world model is</em> and <em>what you do with one</em>'),
        ('and left the model itself assumed. This track discharges the assumption: how you actually train one.',
         'and left the model itself assumed. From here the series discharges the assumption: how you actually train one.'),
        ('Every technique in these three tracks —', 'Every technique in these two series —'),
        ('organises the next forty lessons', 'organises everything from here on'),
        ('Track 3 makes the ledger explicit; tracks 1 and 2 are the two ways of spending against it.',
         'Lessons 16 to 24 of the robot series make the ledger explicit; training a world model and training a robot model are the two ways of spending against it.'),
        ('4 · What this track will and will not do', '4 · What this part will and will not do'),
        ('The <a href="index.html">world_models</a> track derives the objects:', 'Lessons 1 to 16 derive the objects:'),
        ('This track never re-derives those. It cites them and gets on with the training craft.', 'The lessons from here on never re-derive those. They cite them and get on with the training craft.'),
        ('What is left, and what this track is', 'What is left, and what this part is'),
        ('Name three results this track deliberately does not re-derive', 'Name three results this part deliberately does not re-derive'),
    ],
    10: [('(track 3)', '(lessons 16 to 24 of the robot series)')],
    14: [
        ("which is track 3's subject.", 'which is the subject of lessons 16 to 24 of the robot series.'),
        ('is not in this track at all; it is the data.', 'is not in this part at all; it is the data.'),
        ('<p>Two tracks follow, and they are one relay. <a href="../robot_model_training/index.html">robot_model_training</a> takes the actor\'s seat: the inverse map, the policy that authors its own test set, and why behaviour cloning fails as <span class="math">O(εT²)</span>. <a href="../embodied_training_data/index.html">embodied_training_data</a> takes the ledger: what all of this actually eats, ranked two ways that disagree, with the arithmetic that answers "which corpus is the real consumer" honestly.</p>',
         '<p>One series follows. <a href="../robot_model_training/index.html">Training a Robot Model</a> takes the actor\'s seat: the inverse map, the policy that authors its own test set, and why behaviour cloning fails as <span class="math">O(εT²)</span>. Its last nine lessons take the ledger: what all of this actually eats, ranked two ways that disagree, with the arithmetic that answers "which corpus is the real consumer" honestly.</p>'),
    ],
}


def fix_body(b, n):
    """b: the <main> region of an older lesson with the nav footer already cut out."""
    # chain labels
    b = re.sub(r'<b>(Forced by|Forces) (\d\d)</b>', lambda m: f'<b>{m.group(1)} {int(m.group(2)) + OFF:02d}</b>', b)
    b = b.replace('<b>Forced by world_models/16</b>', '<b>Forced by 16</b>')      # a World Models lesson: it does not move
    b = b.replace('<b>Forces robot_model_training/00</b>', '<b>Forces robot_model_training/01</b>')
    # the route list of lesson 00
    def route(m):
        return re.sub(r'(?m)^(\d\d)(  )', lambda x: f'{int(x.group(1)) + OFF:02d}{x.group(2)}', m.group(0))
    b = re.sub(r'<div class="ascii">.*?</div>', route, b, flags=re.S)
    segs = SKIP.split(b)
    k = [0, 0, 0]
    for i in range(0, len(segs), 2):
        t = segs[i]
        # (1) the older lessons' own numbers: "lesson 03", "lessons 02–08", "lessons 01, 07, 12"  -> +17, two digits
        def own(m):
            k[0] += 1
            return m.group(1) + m.group(2) + re.sub(r'\d\d', lambda d: f'{int(d.group()) + OFF:02d}', m.group(3))
        t = OWN.sub(own, t)
        # (2) World Models lessons, written as paths: link or plain label -> "lesson N", same folder
        def wmlink(m):
            k[1] += 1
            return f'<a href="{m.group(1)}_{m.group(2)}.html">lesson {int(m.group(1))}</a>'
        t = re.sub(r'<a href="\.\./world_models/(\d\d)_([a-z0-9_]+)\.html">world_models/\1</a>', wmlink, t)
        t = re.sub(r'\bworld_models/(\d\d)\b', lambda m: f'lesson {int(m.group(1))}', t)
        t = re.sub(r'(<a href="[^"]+">)lesson (\d+)(</a>)(\s*(?:and|,)\s*)(\d+)',
                   lambda m: f'{m.group(1)}lessons {m.group(2)}{m.group(3)}{m.group(4)}{int(m.group(5))}', t)
        t = re.sub(r'\blesson (\d+)(\s*(?:and|,)\s*)(\d+)(?![\d<])',
                   lambda m: f'lessons {m.group(1)}{m.group(2)}{int(m.group(3))}', t)
        # (3) links
        t = re.sub(r'href="\.\./world_models/([^"]+)"', r'href="\1"', t)
        t = re.sub(r'href="(\d\d_[a-z0-9_]+\.html)"', lambda m: f'href="{OLD2NEW.get(m.group(1), m.group(1))}"', t)
        t = re.sub(r'href="\.\./world_model_training/(\d\d)_([^"]+)"', lambda m: f'href="{int(m.group(1)) + OFF:02d}_{m.group(2)}"', t)
        t = t.replace('<a href="../embodied_training_data/07_effective_hours.html">embodied_training_data/07</a>',
                      '<a href="../robot_model_training/22_effective_hours.html">robot_model_training/22</a>')
        segs[i] = t
    b = ''.join(segs)
    if n == 0:
        b = re.sub(r'<div class="arc">.*?</div>', lambda m: ARC, b, count=1, flags=re.S)
        b = once(b, 'Where we are</div>The last lesson of', 'Where we are</div>The last lesson of', 'wmt00 anchor') if False else b
    for old, new in MANUAL.get(n, []):
        b = once(b, old, new, f'wmt {n:02d}')
    # the same words in the other lessons: the training half is a "part" of the series now
    b = re.sub(r'\b(this|This) (whole |entire )?track\b', lambda m: f'{m.group(1)} {m.group(2) or ""}part', b)
    b = b.replace('the whole track', 'the whole part')
    return b, k


def xform_wmt(txt, n):
    m = n + OFF
    nav = NAV.search(txt)
    a1, a2 = ANCH.findall(nav.group(1))
    txt = txt[:nav.start()] + '@@NAV@@' + txt[nav.end():]          # cut the nav out first so the generic rewrites cannot touch it
    # head
    txt = re.sub(r'World-model training lesson \d+:', f'World Models lesson {m}:', txt, count=1)
    txt = txt.replace(' The arc for three tracks.', ' The arc for the two series.')
    txt, kt = re.subn(r'<title>\d\d · (.*?)</title>', lambda mm: f'<title>{m:02d} · {mm.group(1)} | {SER}</title>', txt, count=1)
    assert kt == 1
    txt = once(txt, '<link rel="stylesheet" href="style.css">', '<link rel="stylesheet" href="training.css">', f'wmt {n:02d} css')
    txt = once(txt, '<script src="visuals.js"></script>', '<script src="training_visuals.js"></script>', f'wmt {n:02d} js')
    # header
    hdr = re.search(r'<header class="topnav">.*?</header>', txt, re.S)
    new_hdr = re.sub(r'\s+', ' ', hdr.group(0))
    new_hdr = new_hdr.replace('>all lessons</a>', '>all_lessons</a>').replace('>world_model_training</a>', '>World Models</a>')
    new_hdr = re.sub(r'<span class="crumb">\d\d · ', f'<span class="crumb">{m:02d} · ', new_hdr)
    new_hdr = re.sub(r'lesson \d+ / 15', f'lesson {m} / {TOTAL}', new_hdr)
    assert f'lesson {m} / {TOTAL}' in new_hdr and 'World Models</a>' in new_hdr, new_hdr
    txt = txt[:hdr.start()] + new_hdr + txt[hdr.end():]
    # body
    a, b = txt.find('<main>'), txt.find('</main>')
    main_new, k = fix_body(txt[a:b], n)
    prev = (anchor('16_evaluation_failures_capstone.html', 'Previous', WM15_NEXT_LABEL, False) if n == 0
            else anchor(OLD2NEW[a1[1]], a1[2], shift_label(a1[3]), False))
    nxt = (anchor(a2[1], a2[2], a2[3], True) if n == 14 else anchor(OLD2NEW[a2[1]], 'Next', shift_label(a2[3]), True))
    txt = (txt[:a] + main_new + txt[b:]).replace('@@NAV@@', f'<footer class="lesson-nav">{prev}{nxt}</footer>')
    note(f'wmt {n:02d} -> {m}: own lesson refs {k[0]}, world_models links {k[1]}')
    return txt


def write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding='utf-8')


def main():
    for f in WMT_FILES:
        n = int(f[:2])
        txt = (SNAP / 'world_model_training' / f).read_text(encoding='utf-8')
        # un-padded lesson numbers would escape the pipeline: stop if there are any
        body = txt[txt.find('<main>'):txt.find('</main>')]
        bad = re.findall(r'\b[Ll]essons?\s+\d(?!\d)', re.sub(r'<script\b.*?</script>', '', body, flags=re.S))
        if bad:
            raise SystemExit(f'{f}: un-padded lesson numbers {bad}')
        write(WM_OUT / OLD2NEW[f], xform_wmt(txt, n))
    css = (SNAP / 'world_model_training' / 'style.css').read_text(encoding='utf-8')
    css = once(css, '@import url("../world_models/style.css");', '@import url("style.css");', 'training.css import')
    write(WM_OUT / 'training.css', css)
    shutil.copyfile(SNAP / 'world_model_training' / 'visuals.js', WM_OUT / 'training_visuals.js')
    note('assets: training.css (WMT style.css, imports style.css), training_visuals.js (WMT visuals.js)')


if __name__ == '__main__':
    main()
    print('\n'.join(report))
    print('OUT =', OUT)
