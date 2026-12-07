#!/usr/bin/env python3
"""fill.py — rewrite the digits of every <span data-n="key">…</span> of the lesson page from the oracle's facts (same number of decimals as shown)."""
import json, re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[4]
PAGE = ROOT / "all_lessons/synthetic_vision_new/07_what_the_label_means.html"
facts = json.loads(Path(__file__).with_name("oracle_out.txt").read_text().strip().splitlines()[-1])["facts"]
raw = PAGE.read_text(encoding="utf-8")
miss = set(); changed = 0
def fix(m):
    global changed
    key, txt = m.group(1), m.group(2)
    if key not in facts:
        miss.add(key); return m.group(0)
    mm = re.search(r"[−-]?[\d,]*\.?\d+", txt)
    if not mm: return m.group(0)
    s = mm.group(0); dec = len(s.split(".")[1]) if "." in s else 0
    v = float(facts[key]); neg = v < 0; a = abs(v)
    body = f"{a:,.{dec}f}" if (("," in s) or a >= 1000) else f"{a:.{dec}f}"
    new = ("−" if neg and float(body.replace(",", "")) != 0 else "") + body
    out = txt[:mm.start()] + new + txt[mm.end():]
    if out != txt: changed += 1
    return f'<span data-n="{key}">{out}</span>'
new = re.sub(r'<span data-n="([A-Za-z0-9_]+)">(.*?)</span>', fix, raw, flags=re.S)
PAGE.write_text(new, encoding="utf-8")
print("changed", changed, "missing facts:", sorted(miss))
