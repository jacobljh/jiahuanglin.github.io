#!/usr/bin/env python3
"""assemble.py — fills page_template.html (placeholders @@...@@) into the lesson page: batons from batons_syn.json, the core-JS listing (lines checked against l05_cases.js), the widget script."""
import html, json, re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[4]
D = ROOT / 'all_lessons' / 'synthetic_vision_new'
tpl = (Path(__file__).parent / 'page_template.html').read_text(encoding='utf-8')
batons = json.loads((ROOT / 'tools/chain/batons_syn.json').read_text(encoding='utf-8'))['batons']
esc = lambda t: t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
CORE = r"""L.zOfRow = function (jb) { return FL * HC / (jb + 0.75 - V0); };
L.rowSpan = function (jb) { return [FL * HC / (jb + 1.25 - V0), jb + 0.25 - V0 > 0 ? FL * HC / (jb + 0.25 - V0) : Infinity]; };
L.bandOfRow = function (jb) { return jb >= L.BAND_ROWS[0] ? 0 : jb >= L.BAND_ROWS[1] ? 1 : jb >= L.BAND_ROWS[2] ? 2 : 3; };
    for (j = b.jt; j <= b.jb; j++) for (i = b.u0; i <= b.u1; i++) if (m[j * W + i]) {
      for (dj = -1; dj <= 1; dj++) for (di = -1; di <= 1; di++) {
        var jj = j + dj, ii = i + di;
        if (jj >= 0 && jj < H && ii >= 0 && ii < W && vm[jj * W + ii]) { for (k = H - 1; k >= 0; k--) if (vm[k * W + ii]) { if (k > vb) vb = k; break; } }
      }
    }
    step = vb >= b.jb;
L.coverage = function (p, q, floor) { var s = 0; for (var c = 0; c < p.length; c++) if (q[c] >= (floor === undefined ? 0.01 : floor)) s += p[c]; return s; };
L.pAbsent = function (p, n) { return Math.pow(1 - p, n); };"""
eng = {re.sub(r'\s+', ' ', l).strip() for l in (D / 'l05_cases.js').read_text().splitlines()}
for l in CORE.splitlines():
    nl = re.sub(r'\s+', ' ', l).strip(); bare = re.sub(r'\s*//.*$', '', nl)
    if nl not in eng and not any(k.startswith(bare) for k in eng): print('CORE LINE NOT IN ENGINE:', nl[:100], file=sys.stderr)
script = (D.parent.parent / 'tools/chain/syn_notes/w05/widget_script.js').read_text(encoding='utf-8')
scripts = '<script src="street.js"></script>\n<script src="streetview.js"></script>\n<script src="l05_cases.js"></script>\n<script src="l05_view.js"></script>\n<script src="l05_data.js"></script>\n<script>\n' + script.rstrip('\n') + '\n</script>'
out = tpl
out = out.replace('@@S04-05@@', esc(batons['S04-05'])).replace('@@S05-06@@', esc(batons['S05-06']))
lastq = re.split(r'(?<=[.?!])\s+', batons['S05-06'].strip())[-1]
out = out.replace('@@CORE@@', esc(CORE)).replace('@@SCRIPT@@', scripts).replace('@@LASTQ@@', esc(lastq))
left = re.findall(r'@@[A-Za-z0-9_-]+@@', out)
if left: print('placeholders left:', left, file=sys.stderr)
(D / '05_cover_the_cases.html').write_text(out, encoding='utf-8')
print('wrote', len(out.encode('utf-8')), 'bytes')
