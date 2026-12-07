#!/usr/bin/env python3
"""shot.py — screenshot only the widget of a lesson at a given width (headless Chrome), for looking at layouts.

    python3 tools/chain/syn_notes/shot.py 01 375 [height]      -> $SCRATCH/shots/l01_w375.png   (prints the path)

It writes a temporary _shot_NN.html next to the lessons (head, the widget block, the scripts of the page), serves the repo root on a free port, and removes the temp file.
Set SCRATCH to choose the output directory (default: /private/tmp/syn_shots)."""
import http.server, os, re, socketserver, subprocess, sys, threading
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
CHROME = os.environ.get("CHROME", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
OUT = Path(os.environ.get("SCRATCH", "/private/tmp/syn_shots")); OUT.mkdir(parents=True, exist_ok=True)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=str(ROOT), **k)

    def log_message(self, *a):
        pass


def main():
    nn, width = sys.argv[1], int(sys.argv[2])
    height = int(sys.argv[3]) if len(sys.argv) > 3 else 1400
    d = ROOT / "all_lessons" / "synthetic_vision_new"
    if not d.exists():
        d = ROOT / "all_lessons" / "synthetic_vision"
    f = next(d.glob(f"{nn}_*.html"))
    raw = f.read_text(encoding="utf-8")
    head = raw[: raw.index("<body>") + 6]
    a = raw.index('<div class="widget"')
    b = raw.index("</main>")
    wid = raw[a:b]
    m = re.search(r"<p><strong>What to try", wid)
    if m:
        wid = wid[: m.start()]
    # keep the widget block (up to the closing of the widget) and drop prose after it, but keep any further widget-related markup
    scripts = raw[b:]
    tmp = d / f"_shot_{nn}.html"
    tmp.write_text(head + "<main>" + wid + "</main>" + scripts.replace("</main>", "", 1), encoding="utf-8")
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), Quiet)
    srv.daemon_threads = True
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    out = OUT / f"l{nn}_w{width}.png"
    wrap = d / f"_shot_wrap_{nn}.html"
    narrow = width < 600                                   # headless Chrome has a minimum window width, so a phone width is shown as an iframe of that width
    if narrow:
        wrap.write_text(f'<!doctype html><body style="margin:0;background:#888"><iframe src="{tmp.name}" style="width:{width}px;height:{height}px;border:0;background:#fff"></iframe></body>', encoding="utf-8")
    try:
        url = f"http://127.0.0.1:{port}/all_lessons/{d.name}/{(wrap if narrow else tmp).name}"
        subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars", f"--window-size={max(width, 700)},{height}", "--virtual-time-budget=20000",
                        f"--screenshot={out}", url], capture_output=True, timeout=300)
    finally:
        tmp.unlink(missing_ok=True); wrap.unlink(missing_ok=True)
    print(out)


if __name__ == "__main__":
    main()
