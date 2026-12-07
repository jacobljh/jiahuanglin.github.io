#!/usr/bin/env python3
"""build_grades.py — harvest evidence grades from tools/crim_qa/facts/FACTS_*.md.

Every FACTS line of the form
    - GRADE <A|B|C|D> key=`<slug>` [psy=`<psychology key>`] — reason
becomes an entry of facts/GRADES.json (key -> letter), which verify.js reads: every
<span class="ev ev-x" data-k="KEY">X</span> on a page must name a key here and show its letter.
facts/GRADES.md is the human table writers pick keys from (key | grade | file § | reason).

Cross-track consistency (audit mind.md Cluster §D): when a line carries psy=`k`, the letter must equal
the grade of k in tools/psy_qa/facts/GRADES.json (k may be an alias from ALIASES.json). Mismatches and
duplicate keys are errors (exit 1).

usage: python3 tools/crim_qa/build_grades.py [--check]     (--check: report only, write nothing)
"""
import glob, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
FACTS = os.path.join(HERE, 'facts')
PSY = os.path.join(HERE, '..', 'psy_qa', 'facts')
RX = re.compile(r'GRADE\s+([ABCD])\s+key=`([a-z0-9-]+)`(?:\s+psy=`([^`]+)`)?\s*[—-]*\s*(.*)')


def main():
    check = '--check' in sys.argv
    psyg = json.load(open(os.path.join(PSY, 'GRADES.json'), encoding='utf-8'))
    alias = json.load(open(os.path.join(PSY, 'ALIASES.json'), encoding='utf-8'))
    grades, rows, errs = {}, [], []
    for path in sorted(glob.glob(os.path.join(FACTS, 'FACTS_*.md'))):
        fn, sec = os.path.basename(path), ''
        for ln in open(path, encoding='utf-8'):
            if ln.startswith('## '):
                sec = ln[3:].strip()[:24]
            m = RX.search(ln)
            if not m:
                continue
            g, k, pk, why = m.group(1), m.group(2), m.group(3), m.group(4).strip()
            if k in grades:
                errs.append(f'duplicate key {k} ({fn} {sec}) — first grade {grades[k]}, here {g}')
                continue
            if pk:
                pg = psyg.get(pk) or psyg.get(alias.get(pk, ''))
                if not pg:
                    errs.append(f'{k}: psy key {pk} not found in psy_qa GRADES/ALIASES')
                elif pg != g:
                    errs.append(f'{k}: grade {g} but psychology grades {pk} as {pg} (cross-track contradiction)')
            grades[k] = g
            rows.append((k, g, fn, sec, pk or '', why))
    tot = {x: sum(1 for r in rows if r[1] == x) for x in 'ABCD'}
    print(f'build_grades: {len(rows)} keys {tot}; with psy= {sum(1 for r in rows if r[4])}')
    for e in errs:
        print('  ✗', e)
    if not check:
        json.dump(grades, open(os.path.join(FACTS, 'GRADES.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1, sort_keys=True)
        with open(os.path.join(FACTS, 'GRADES.md'), 'w', encoding='utf-8') as out:
            out.write('# GRADES — evidence-badge keys for 《犯罪心理学的逻辑》 (built by build_grades.py; do not edit by hand)\n\n')
            out.write('Badge markup: `<span class="ev ev-b" data-k="KEY">B</span>` right after the study name. The letter must equal the grade below.\n\n')
            out.write('| key | grade | file § | psy | what the grade covers |\n|---|---|---|---|---|\n')
            for k, g, fn, sec, pk, why in sorted(rows, key=lambda r: (r[2], r[0])):
                out.write(f'| `{k}` | {g} | {fn} {sec} | {pk} | {why[:160].replace("|", "/")} |\n')
        print('  wrote facts/GRADES.json and facts/GRADES.md')
    sys.exit(1 if errs else 0)


if __name__ == '__main__':
    main()
