import json, re, shutil, subprocess
from pathlib import Path
ROOT = Path('/Users/jacob/Desktop/Interview/jiahuanglin.github.io')
W = ROOT / 'tools/chain/syn_notes/w10'; LES = ROOT / 'all_lessons/synthetic_vision_new'; VER = ROOT / 'tools/chain/verify'
SCR = Path('/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/1cb1953b-a01a-4a86-b70e-c068d6e5df9b/scratchpad'); SCR.mkdir(parents=True, exist_ok=True)
st = {}

# 1. view: nothing to spare at 25 frames or fewer; drop a leftover expression
vp = LES / 'l10_view.js'; src = vp.read_text(); shutil.copy(vp, SCR / 'l10_view.js.bak')
old1 = """    if (hold === 'best' && M > GRID[1]) { best = L.bestSplit(policy, M, PPF, GRID.slice(1)); G = best.grade; }
    else G = hold === 'quarter' ? Math.round(M / 4) : hold === 'half' ? Math.round(M / 2) : 0;
    Mt = M - G; p = Mt < GRID[1] && M > 0 ? policy(GRID[1]) : policy(Mt);"""
new1 = """    if (M <= GRID[1]) G = 0;                                            // 25 frames or fewer: nothing to spare (the measured curves start at 25)
    else if (hold === 'best') { best = L.bestSplit(policy, M, PPF, GRID.slice(1)); G = best.grade; }
    else G = hold === 'quarter' ? Math.round(M / 4) : hold === 'half' ? Math.round(M / 2) : 0;
    Mt = M - G; p = policy(Mt);"""
old2 = "el.eq.textContent = st.M === 0 && false ? '—' : eqText(st.eq);"
if old1 in src and old2 in src:
    vp.write_text(src.replace(old1, new1).replace(old2, "el.eq.textContent = eqText(st.eq);")); st['view'] = 'patched'
else:
    st['view'] = 'patch skipped (already applied or text changed)'

# 2. oracle: the facts the new page text quotes
op = VER / 'syn_10_a_little_reality.js'; s = op.read_text(); shutil.copy(op, SCR / 'syn10.js.bak')
block = r'''
/* ───────────── 8b · facts the prose adds ───────────── */
{
  /* interval coverage by exact enumeration of the binomial: 11 pedestrians (25 labelled frames), miss rate 0.8 (the naive detector) */
  const lc = (n, k) => { let t = 0; for (let i = 1; i <= k; i++) t += Math.log((n - k + i) / i); return t; };
  const cover = (n, p) => { let cw = 0, cd = 0; for (let k = 0; k <= n; k++) { const pr = Math.exp(lc(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p)), w = wilson(k, n), ph = k / n, h = Z * Math.sqrt(ph * (1 - ph) / n); if (w[0] <= p && p <= w[1]) cw += pr; if (ph - h <= p && p <= ph + h) cd += pr; } return { wilson: cw, wald: cd }; };
  const ce = cover(11, 0.8), cs = coverage(11, 0.8, 20000, 91);
  put('cov_wilson_11_80', pc(ce.wilson), 1); put('cov_wald_11_80', pc(ce.wald), 1);
  near(cs.wilson, ce.wilson, 0.012, 'simulated Wilson coverage at 11 pedestrians, miss rate 0.8'); near(cs.wald, ce.wald, 0.012, 'simulated normal coverage at 11 pedestrians, miss rate 0.8');
  check(ce.wald < 0.93 && ce.wilson > 0.94, 'at 11 pedestrians and an 80% miss rate the normal interval under-covers and Wilson does not');
  put('ped_25', 25 * ppf, 1);
  for (const M of MS) put('a_cf_r_' + M, Math.abs(F['d_cf_r_' + M]), 1);
  for (const [name, f] of [['half', 0.5], ['quarter', 0.25]]) { const G = Math.round(400 * f), Mt = 400 - G; put('wc_' + name + '_400', pc(certify(policy(Mt), G)), 1); }
}
'''
if '8b · facts the prose adds' not in s and '/*__WIDGET__*/' in s:
    op.write_text(s.replace('/*__WIDGET__*/', block + '\n/*__WIDGET__*/', 1)); st['oracle'] = 'patched'
else:
    st['oracle'] = 'patch skipped'

# 3. What to try
(W / 'try.html').write_text("""Slide to 25 frames: the same frames feed all four boxes, and R misses [[m_R_25|0]]% against CF's [[m_CF_25|0]]%. Slide to 100 and compare <em>none</em> with <em>the best split</em> ([[bs_train_100|0]] · [[bs_grade_100|0]]): the certificate box fills, at most [[bs_bound_100|0]]% for a detector that misses [[bs_p_100|0]]%. At 400 the best split is [[bs_train_400|0]] · [[bs_grade_400|0]] and certifies at most [[bs_bound_400|1]]% (±[[bs_hw_400|1]]); <em>half</em> certifies [[wc_half_400|1]]% and <em>a quarter</em> [[wc_quarter_400|1]]%, because the interval widens faster than the miss rate falls. Tick <em>the street's settings</em> at 25 and then at 200 frames and watch the teal range settle on the red ticks. At 1,600, R ([[m_R_1600|0]]%) has dropped below CF ([[m_CF_1600|0]]%).
""")

# 4. oracle run -> facts.json
r = subprocess.run(['node', 'syn_10_a_little_reality.js'], cwd=str(VER), capture_output=True, text=True)
facts_ok = False
if r.returncode != 0:
    print('ORACLE FAILED', (r.stdout + r.stderr).strip().splitlines()[-8:])
    st['oracle_run'] = 'FAILED'
else:
    lines = [l for l in r.stdout.strip().splitlines() if l.startswith('{')]
    f = json.loads(lines[-1])['facts']; (W / 'facts.json').write_text(json.dumps(f, indent=0)); facts_ok = True; st['oracle_run'] = f'ok, {len(f)} facts'

# 5. fill + page checks
if facts_ok:
    fr = subprocess.run(['python3', str(W / 'fill10.py')], capture_output=True, text=True); print(fr.stdout.strip(), fr.stderr.strip()[-300:])
page = (LES / '10_a_little_reality.html').read_text()
txt = re.sub(r'<[^>]+>', ' ', page)
size = len(page.encode())
print('page bytes', size, '| leftover macros', re.findall(r'\[\[[^\]]*\]\]', page)[:5], '| TRY placeholder', 'What to try.</strong> TRY' in page, '| gendered words', re.findall(r'\b(?:he|him|his|she|her|hers|himself|herself)\b', txt, flags=re.I)[:5])

# 6. validator
v = subprocess.run(['python3', 'tools/chain/validate_chain.py', '--series', 'syn', '--only', '10', '--widgets', '--oracles'], cwd=str(ROOT), capture_output=True, text=True)
vl = [l[:400] for l in (v.stdout + v.stderr).splitlines()][:60]
print('\n'.join(vl))
vstat = 'OK - all checks passed' if any('OK — all checks passed' in l for l in vl) else 'NOT YET OK: ' + ' / '.join(l.strip()[:110] for l in vl if re.search(r'FAIL|error|differs|missing|must|only|lacks|is in no|oracle', l, re.I))[:420]

# 7. handoff
notes = f"""HANDOFF lesson 10 (stopped at the usage limit; nothing is running)
DONE: engine l10_reality.js, view l10_view.js ({st['view']}), data l10_data.js (build_l10.js --merge), oracle syn_10 ({st['oracle']}; run: {st.get('oracle_run')}), page.tpl.html + try.html + widget.html -> fill10.py -> the page. Exit baton S10-11 is SET (no placeholders): 26 frames, 100 + 300, 49% vs 80%, certifies 57%, 8 frames, 0.3% vs 49%; recheck against facts if the oracle changes.
PAGE: all_lessons/synthetic_vision_new/10_a_little_reality.html = {size} bytes (cap 48 KB). VALIDATOR: {vstat}
LEFT: (1) oracle widget section is still the /*__WIDGET__*/ placeholder: loadPage, drive w10-m 0..7 x w10-hold, compare w10-r/f/c/cf, w10-split, w10-cert, w10-scene (afternoon-1 ruler estimates) with own numbers, pattern in syn_06 section 11; (2) compare engine fitCurve with the oracle's Nelder-Mead fit; (3) validator to OK; (4) qa_layout once; (5) grep the page for he/him/his/she/her (BIBLE: people are neutral).
REFRESH FACTS: cd tools/chain/verify && node syn_10_a_little_reality.js | tail -1  (save its "facts" object to w10/facts.json), then python3 tools/chain/syn_notes/w10/fill10.py
FINISH: python3 tools/chain/validate_chain.py --series syn --only 10 --widgets --oracles 2>&1 | head -60 | cut -c1-400 ; python3 tools/chain/qa_layout.py --series syn --only 10
"""
(W / 'notes.md').write_text(notes)
print('--- notes.md written,', len(notes.splitlines()), 'lines')
