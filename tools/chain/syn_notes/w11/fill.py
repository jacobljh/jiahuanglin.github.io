#!/usr/bin/env python3
"""fill.py — write the oracle's numbers into the page's data-n spans (the page keeps the number of decimals of the placeholder it already shows).
   python3 fill.py facts.json [page.html]      facts.json holds the oracle's last stdout line ({"facts": {...}}).
   A placeholder like 0.0 keeps one decimal, 0,000 uses thousands separators, +0.0 keeps an explicit plus; negative facts get U+2212."""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
page = Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / "all_lessons" / "synthetic_vision_new" / "11_what_braking_changes.html"
facts = json.loads(Path(sys.argv[1]).read_text().strip().splitlines()[-1])["facts"]
raw = page.read_text(encoding="utf-8")
missing, changed = [], 0

def fmt(v, ph):
    m = re.search(r"\d[\d,]*(?:\.(\d+))?", ph.replace("−", "-"))
    dec = len(m.group(1)) if m and m.group(1) else 0
    comma = "," in ph or abs(v) >= 1000
    body = f"{abs(v):,.{dec}f}" if comma else f"{abs(v):.{dec}f}"
    zero = float(body.replace(",", "")) == 0
    sign = "−" if (v < 0 and not zero) else ("+" if (ph.lstrip().startswith("+") and v > 0) else "")
    return sign + body

def sub(mm):
    global changed
    key, ph = mm.group(1), mm.group(2)
    if key not in facts or facts[key] != facts[key]:
        missing.append(key); return mm.group(0)
    new = fmt(float(facts[key]), ph)
    if new != ph: changed += 1
    return f'<span data-n="{key}">{new}</span>'

out = re.sub(r'<span data-n="([A-Za-z0-9_]+)">(.*?)</span>', sub, raw, flags=re.S)
page.write_text(out, encoding="utf-8")
print(f"{changed} spans changed; {len(set(missing))} keys without a fact: {sorted(set(missing))[:40]}")
