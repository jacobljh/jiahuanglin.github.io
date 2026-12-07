#!/usr/bin/env python3
"""Swap the rewritten vision tracks into place and repoint links. Run once, after every lesson passes review.

usage: python3 tools/vision_qa/integrate.py [--dry-run]

Steps:
  1. preflight: both *_new dirs exist and contain every lesson in lessons_{cv,3d}.json.
  2. remove the old tracks' files (they stay in git history), move *_new into place.
  3. rewrite '*_new' paths inside the new pages and inside tools/vision_qa (checks, verifier, build_index).
  4. write a redirect stub (consolidated-stub format) for every old lesson filename, pointing at its REMAP target,
     so old URLs and bookmarks keep working.
  5. repoint inbound links from every other page under all_lessons/ via REMAP.json (+ per-page overrides), and
     relabel link texts of the form 'Computer Vision · NN …' / '3D Vision · NN …' to the new lesson's title.
The master index cards (sync_master_lists.py), validate_chain batons, cross-track links inside the new pages and
the EPUB plan are separate, manual steps (see BOARD.md).
"""
import json, os, re, shutil, sys, html

ROOT = 'all_lessons'
Q = 'tools/vision_qa'
DRY = '--dry-run' in sys.argv
TRACKS = {'cv': ('computer_vision', 'Computer Vision'), '3d': ('computer_vision_3d', '3D Vision')}
STUB = ('<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><title>Moved</title>\n'
        '<meta http-equiv="refresh" content="0; url={rel}">\n<link rel="canonical" href="{rel}">\n'
        '<meta name="robots" content="noindex">\n</head>\n'
        '<body><!-- consolidated-stub --><p>This lesson moved to <a href="{rel}">{rel}</a> when the vision tracks '
        'were rewritten.</p></body></html>\n')


def log(*a):
    print(('[dry] ' if DRY else '') + ' '.join(str(x) for x in a))


def write(p, s):
    if not DRY:
        open(p, 'w', encoding='utf-8').write(s)


lessons = {k: json.load(open(f'{Q}/lessons_{k}.json')) for k in TRACKS}
remap = json.load(open(f'{Q}/REMAP.json'))
titles = {}  # 'computer_vision/01_x.html' -> ('Computer Vision', '01', 'Title')
for k, (d, name) in TRACKS.items():
    for e in lessons[k]:
        titles[f"{d}/{e['file']}"] = (name, e['file'][:2], e['title'])

# 1. preflight
for k, (d, _) in TRACKS.items():
    nd = f'{ROOT}/{d}_new'
    if not os.path.isdir(nd):
        sys.exit(f'missing {nd} (already integrated?)')
    miss = [e['file'] for e in lessons[k] if not os.path.exists(f"{nd}/{e['file']}")]
    if miss:
        if not DRY:
            sys.exit(f'{nd} lacks {miss}')
        log('WARN', nd, 'lacks', miss)
old_files = {d: sorted(os.listdir(f'{ROOT}/{d}')) for _, (d, _) in TRACKS.items()}
log('preflight ok;', {d: len(v) for d, v in old_files.items()}, 'old files')

# 2. swap
for k, (d, _) in TRACKS.items():
    od, nd = f'{ROOT}/{d}', f'{ROOT}/{d}_new'
    log('replace', od, '<-', nd)
    if not DRY:
        shutil.rmtree(od)
        os.rename(nd, od)


def fix_new_paths(s):
    return s.replace('computer_vision_3d_new', 'computer_vision_3d').replace('computer_vision_new', 'computer_vision')


# 3. rewrite *_new paths in the new pages and the QA kit
n3 = 0
scan = []
for _, (d, _) in TRACKS.items():
    base = f'{ROOT}/{d}' if not DRY else f'{ROOT}/{d}_new'
    scan += [os.path.join(base, f) for f in os.listdir(base) if f.endswith(('.html', '.js', '.css'))]
for dp, _, fs in os.walk(Q):
    scan += [os.path.join(dp, f) for f in fs if f.endswith(('.js', '.py', '.md', '.json'))
             and not f.startswith(('FACTS', 'BOARD', 'WRITER_FLAGS', 'integrate'))]
for p in scan:
    s = open(p, encoding='utf-8').read()
    t = fix_new_paths(s)
    if t != s:
        n3 += 1
        write(p, t)
log('step 3: rewrote _new paths in', n3, 'files')

# 4. redirect stubs for old filenames that the new tracks do not reuse
ns = 0
for d, files in old_files.items():
    for f in files:
        if not f.endswith('.html') or f == 'index.html':
            continue
        key = f'{d}/{f}'
        if key in titles:  # same filename reused by a new lesson
            continue
        tgt = remap['map'].get(key)
        if not tgt:
            log('WARN no remap for', key)
            continue
        rel = os.path.relpath(f'{ROOT}/{tgt}', f'{ROOT}/{d}')
        ns += 1
        write(f'{ROOT}/{key}', STUB.format(rel=rel))
log('step 4: wrote', ns, 'redirect stubs')

# 5. inbound links from other pages
href_re = re.compile(r'(<a\b[^>]*?href=")([^"]*?)((?:\.\./)*)?(computer_vision(?:_3d)?/[A-Za-z0-9_]+\.html)(#[^"]*)?("[^>]*>)(.*?)(</a>)', re.S)
label_re = re.compile(r'^(\s*)(Computer Vision(?: 3D)?|3D Vision)\s*·\s*\d+[^<]*$')
changed = {}
for dp, _, fs in os.walk(ROOT):
    if re.match(r'all_lessons/computer_vision(_3d)?(_new)?($|/)', dp):
        continue
    for f in fs:
        if not f.endswith('.html'):
            continue
        p = os.path.join(dp, f)
        rel_page = os.path.relpath(p, ROOT)
        s = open(p, encoding='utf-8').read()
        if '<!-- consolidated-stub -->' in s or 'computer_vision' not in s:
            continue
        ov = remap['overrides'].get(rel_page, {})

        def sub(m):
            pre, prefix, ups, target, frag, mid, text, end = m.groups()
            new = ov.get(target) or remap['map'].get(target)
            if not new or new == target:
                return m.group(0)
            if new in titles and label_re.match(re.sub(r'<[^>]+>', '', text)):
                name, num, ttl = titles[new]
                text = f'{name} · {num} {html.escape(ttl, quote=False)}'
            changed.setdefault(rel_page, []).append(f'{target} -> {new}')
            return f'{pre}{prefix or ""}{ups or ""}{new}{frag or ""}{mid}{text}{end}'

        t = href_re.sub(sub, s)
        if t != s:
            write(p, t)
for k, v in sorted(changed.items()):
    log('step 5:', k, len(v), 'links;', '; '.join(sorted(set(v)))[:300])
log('step 5: pages changed', len(changed))
