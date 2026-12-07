#!/usr/bin/env python3
"""assemble.py — build 09_replay_checks_and_leaks.html from page_template.html, the batons, the engine's fault list and the fragment files frag_*.html"""
import json, html, re, subprocess, os
R = '/Users/jacob/Desktop/Interview/jiahuanglin.github.io'
W9 = R + '/tools/chain/syn_notes/w09'
D = R + '/all_lessons/synthetic_vision_new'
t = open(W9 + '/page_template.html', encoding='utf-8').read()
b = json.load(open(R + '/tools/chain/batons_syn.json'))['batons']
esc = lambda x: html.escape(x, quote=False)
t = t.replace('%%S0809%%', esc(b['S08-09'])).replace('%%S0910%%', esc(b['S09-10']))
faults = json.loads(subprocess.check_output(['node', '-e', "const SV=require('%s/street.js');const L=require('%s/l09_factory.js');console.log(JSON.stringify(L.FAULTS.map(f=>[f.id,f.name])))" % (D, D)]))
t = t.replace('%%OPTIONS%%', ''.join('<option value="%s">%s</option>' % (i, esc(n)) for i, n in faults))
want = [
 "Hash.prototype.byte = function (b) {",
 "  var lo = (this.lo ^ (b & 255)) >>> 0, t = lo * 0x1b3, hi = this.hi;",
 "  this.lo = t % 4294967296;",
 "  this.hi = (Math.imul(hi, 0x1b3) + Math.floor(t / 4294967296) + (lo << 8)) >>> 0;",
 "L.row = function (rec, split) { var d = L.digest(rec); return { s: [rec.seeds.scene, rec.seeds.look, rec.seeds.sensor], split: split, hx: d.hx, hy: d.hy, ped: rec.full > 0 ? 1 : 0 }; };",
 "    if (dp[q] > 0) { pred = D.f * D.hc / (v + 0.5 - D.V0); e = pred > 0 ? Math.abs(dp[q] - pred) / pred : 1; if (e > worst) worst = e; if (!(e <= L.TOL.f32)) bad++; }",
 "  var lo = n * p - L.RATE_Z * sd, hi = n * p + L.RATE_Z * sd;",
 "  function found(f, c, k) { return 1 - Math.pow(1 - f * c, k); }",
 "  function k95(f, c) { var q = f * c; return q > 0 ? Math.max(1, Math.ceil(Math.log(0.05) / Math.log(1 - q))) : Infinity; }",
 "    var sims = train.map(function (r, i) { var d = 0, q; for (q = 0; q < W; q++) d += t.f[q] * r.f[q]; return [d, i]; });",
]
src = ''.join(open(D + '/' + f, encoding='utf-8').read() for f in ('l09_factory.js', 'l09_view.js'))
norm = lambda x: re.sub(r'\s+', ' ', x).strip()
have = {norm(l) for l in src.splitlines()}
for w in want:
    assert norm(w) in have or any(k.startswith(norm(w)) for k in have), 'core line not in the engine: ' + w
t = t.replace('%%CORE%%', esc('\n'.join(want)))
for name in ('EXAM', 'TRY', 'QUESTION', 'TAKEAWAY', 'PROMPTS'):
    p = W9 + '/frag_%s.html' % name.lower()
    if os.path.exists(p): t = t.replace('%%' + name + '%%', open(p, encoding='utf-8').read().strip())
open(D + '/09_replay_checks_and_leaks.html', 'w', encoding='utf-8').write(t)
print('page bytes', len(t.encode('utf-8')), 'unfilled', sorted(set(re.findall(r'%%[A-Z0-9]+%%', t))))
