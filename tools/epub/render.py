"""Pre-render the interactive canvas widgets to static images.

Kobo will not run the lessons' JavaScript, so every ``<canvas>`` has to become
an ``<img>`` before the book is bound. We do that by loading each lesson in
headless Chrome, letting its own widget code draw, and reading the canvas back
out with ``toDataURL``.

Two details make the output worth looking at rather than merely present:

* Chrome is driven at ``--force-device-scale-factor=3``. 867 lessons already
  scale their backing store by ``devicePixelRatio``, so they redraw themselves
  at 3x with no changes on our side.
* Where a widget has a slider, sweeping it *is* the lesson. A single frozen
  frame throws that away, so we drive the first range input to each end of its
  travel and keep all three frames as a filmstrip.

The live readout values (``.kpi``, ``.readout``) are captured alongside the
pixels — they are computed by JavaScript, so the values sitting in the source
HTML are placeholders and would otherwise ship as nonsense.
"""

from __future__ import annotations

import base64
import hashlib
import json
import re
import shutil
import subprocess
import tempfile
from dataclasses import dataclass
from pathlib import Path

CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

# Rendered at 3x this width. 760 CSS px matches the lessons' own content column,
# so widgets lay out exactly as their authors sized them.
VIEWPORT = (760, 1400)
SCALE = 3

# Final image width in the book. Kobo's largest panel is 1404 px across
# (Elipsa/Sage); 1400 keeps diagrams crisp without wasting bytes.
OUT_WIDTH = 1400

# Injected into <head>, ahead of the lesson's own scripts.
#
# 188 lessons animate with requestAnimationFrame. Under --virtual-time-budget
# Chrome drains the task queue at each virtual timestep, so a self-perpetuating
# rAF loop means the budget never expires and the render hangs until the
# subprocess timeout. Capping both rAF and setInterval bounds every page and
# makes the captured frame deterministic rather than a race.
ANIM_CAP_JS = r"""
<script>
(function () {
  // ~10 s of animation at 60 fps. Enough for a started simulation or training
  // loop to reach a state worth photographing, still bounded so nothing hangs.
  var frames = 0, MAX_FRAMES = 600;
  var raf = window.requestAnimationFrame && window.requestAnimationFrame.bind(window);
  if (raf) {
    window.requestAnimationFrame = function (cb) {
      if (frames++ > MAX_FRAMES) return 0;
      return raf(cb);
    };
  }
  var si = window.setInterval.bind(window);
  window.setInterval = function (fn, ms) {
    var ticks = 0, id;
    id = si(function () {
      if (ticks++ > 60) { clearInterval(id); return; }
      if (typeof fn === 'function') fn();
    }, ms);
    return id;
  };
})();
</script>
"""

PROBE_JS = r"""
<script>
(function () {
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  function readouts(scope) {
    if (!scope) return [];
    var out = [];
    scope.querySelectorAll('.kpi, .metric').forEach(function (m) {
      var k = m.querySelector('.k'), v = m.querySelector('.v');
      if (k && v) out.push([labelText(k), labelText(v)]);
    });
    return out;
  }

  // On the 36 bilingual pages a control's label holds an .en span and a .zh
  // span side by side. Reading textContent straight off it would caption the
  // figure in both languages at once, so drop the one this book does not want.
  var DROP_LANG = { en: 'zh', zh: 'en' }['__KEEP_LANG__'] || null;

  function labelText(el) {
    if (!el) return '';
    var clone = el.cloneNode(true);
    clone.querySelectorAll('input, button, select').forEach(function (n) { n.remove(); });
    if (DROP_LANG) {
      clone.querySelectorAll('.' + DROP_LANG).forEach(function (n) { n.remove(); });
    }
    return clone.textContent.replace(/\s+/g, ' ').trim();
  }

  function label(scope) {
    if (!scope) return '';
    var parts = [];
    scope.querySelectorAll('input[type=range]').forEach(function (r) {
      var name = labelText(r.closest('label')).replace(/[:：]\s*$/, '').trim();
      parts.push((name || 'value') + ' = ' + r.value);
    });
    return parts.join(' · ');
  }

  // Some widgets draw nothing meaningful until you start them — a sampler, a
  // Monte-Carlo simulation, a training loop. Captured cold they report all
  // zeros, so press the button that runs the thing before the first grab.
  // Reset/stop controls are explicitly avoided: pressing those is worse than
  // pressing nothing.
  var GO = /\b(run|train|simulate|resample|sample|play|start|step|go|deal|throw|roll)\b|▶|×\s*\d|模拟|运行|开始|采样|训练|发牌|投|跑/i;
  var NOGO = /\b(reset|stop|clear|pause|undo)\b|⟲|复位|重置|清空|清零|重来|停/i;

  function kick(scope) {
    if (!scope) return false;
    var buttons = Array.prototype.slice.call(scope.querySelectorAll('button'));
    var pick = null, best = -Infinity;
    for (var i = 0; i < buttons.length; i++) {
      var t = (buttons[i].textContent || '').trim();
      if (!GO.test(t)) continue;              // must look like it starts something
      // Widgets often offer several sizes of the same action — "模拟一场"
      // next to "模拟 500 场", "×50" next to a single step. The bigger run
      // gives a statistically meaningful picture, so prefer the larger count.
      var m = t.match(/(\d[\d,]*)/);
      var score = m ? parseInt(m[1].replace(/,/g, ''), 10) || 0 : 0;
      // A label can be both, e.g. "Play / pause"; rank it below a clean action
      // but still above doing nothing.
      if (NOGO.test(t)) score -= 0.5;
      if (score > best) { best = score; pick = buttons[i]; }
    }
    if (!pick) return false;
    try { pick.click(); } catch (e) { return false; }
    return true;
  }

  function setRange(r, v) {
    r.value = v;
    r.dispatchEvent(new Event('input', { bubbles: true }));
    r.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function emit(payload) {
    var json = JSON.stringify(payload);
    var b64 = btoa(unescape(encodeURIComponent(json)));
    var pre = document.createElement('pre');
    pre.id = '__EPUB_PROBE__';
    pre.textContent = b64;
    document.body.appendChild(pre);
  }

  async function run() {
    var out = [];
    var canvases = Array.prototype.slice.call(document.querySelectorAll('canvas'));

    for (var i = 0; i < canvases.length; i++) {
      var c = canvases[i];
      var scope = c.closest('.widget') || c.parentElement;
      var titleEl = scope ? scope.querySelector('.title') : null;
      var ranges = scope
        ? Array.prototype.slice.call(scope.querySelectorAll('input[type=range]'))
        : [];
      var frames = [];

      var grab = (function (canvas, sc, bucket) {
        return function (kind) {
          var png = '';
          try { png = canvas.toDataURL('image/png').split(',')[1]; } catch (e) { png = ''; }
          bucket.push({ kind: kind, caption: label(sc), readouts: readouts(sc), png: png });
        };
      })(c, scope, frames);

      // After starting something, wait for it to actually move rather than
      // guessing a delay: a Monte-Carlo run finishes in one tick, a training
      // loop needs many animation frames. Poll the readouts until they change
      // or the budget runs out. Virtual time makes this nearly free.
      if (kick(scope)) {
        var before = JSON.stringify(readouts(scope));
        for (var tries = 0; tries < 30; tries++) {
          await sleep(120);
          if (JSON.stringify(readouts(scope)) !== before) break;
        }
        await sleep(200);
      }
      grab('default');

      // Sweeping the slider IS the lesson for these widgets, so keep both
      // ends of its travel. Only the first range is swept; the rest stay at
      // their defaults, which keeps the filmstrip readable.
      if (ranges.length) {
        var r = ranges[0];
        var lo = Number(r.min), hi = Number(r.max), cur = Number(r.value);
        if (hi > lo) {
          var original = r.value;
          setRange(r, r.min);
          await sleep(90);
          if (Number(r.value) !== cur) grab('min');
          setRange(r, r.max);
          await sleep(90);
          if (Number(r.value) !== cur) grab('max');
          setRange(r, original);
          await sleep(30);
        }
      }

      out.push({
        index: i, w: c.width, h: c.height,
        title: titleEl ? titleEl.textContent.trim() : '',
        frames: frames
      });
    }

    emit(out);
  }

  if (document.readyState === 'complete') setTimeout(run, 250);
  else window.addEventListener('load', function () { setTimeout(run, 250); });
})();
</script>
"""


@dataclass
class Frame:
    kind: str
    caption: str
    readouts: list[tuple[str, str]]
    path: Path  # written PNG


@dataclass
class Widget:
    index: int
    title: str
    frames: list[Frame]


class RenderError(RuntimeError):
    pass


CACHE_DIR = Path(__file__).resolve().parents[2] / "dist" / ".render-cache"


def _cache_key(lesson: Path, keep_lang: str) -> str:
    """Everything that can change the pixels goes into the key."""
    h = hashlib.sha256()
    h.update(lesson.read_bytes())
    h.update(keep_lang.encode())
    h.update(PROBE_JS.encode())
    h.update(ANIM_CAP_JS.encode())
    h.update(f"{VIEWPORT}{SCALE}{OUT_WIDTH}".encode())
    return h.hexdigest()[:32]


def render_lesson(
    lesson: Path, out_dir: Path, stem: str, keep_lang: str = "en", use_cache: bool = True
) -> list[Widget]:
    """Render every canvas in ``lesson``; return one Widget per canvas.

    Images land in ``out_dir`` named ``{stem}-w{i}{-kind}.png``.
    """
    # A third of the corpus has no canvas at all. Launching Chrome for those
    # costs ~1.8 s each and can only ever return nothing.
    source_text = lesson.read_text(encoding="utf-8")
    if "<canvas" not in source_text:
        return []

    out_dir.mkdir(parents=True, exist_ok=True)
    key = _cache_key(lesson, keep_lang) if use_cache else None
    if key:
        cached = _cache_load(key, out_dir, stem)
        if cached is not None:
            return cached

    if not Path(CHROME).exists():
        raise RenderError(f"Chrome not found at {CHROME}")

    payload = _drive_chrome(lesson, keep_lang)

    widgets: list[Widget] = []
    for w in payload:
        frames: list[Frame] = []
        for f in w.get("frames", []):
            if not f.get("png"):
                continue
            suffix = "" if f["kind"] == "default" else f"-{f['kind']}"
            raw = out_dir / f"{stem}-w{w['index']}{suffix}.raw.png"
            final = out_dir / f"{stem}-w{w['index']}{suffix}.png"
            raw.write_bytes(base64.b64decode(f["png"]))
            _to_eink(raw, final)
            raw.unlink()
            frames.append(
                Frame(
                    kind=f["kind"],
                    caption=f.get("caption", ""),
                    readouts=[tuple(x) for x in f.get("readouts", [])],
                    path=final,
                )
            )
        frames = _dedupe(frames)
        if frames:
            widgets.append(Widget(index=w["index"], title=w.get("title", ""), frames=frames))

    if key:
        _cache_store(key, widgets, stem)
    return widgets


def _cache_load(key: str, out_dir: Path, stem: str) -> list[Widget] | None:
    """Return cached widgets for ``key``, copying their images into ``out_dir``."""
    entry = CACHE_DIR / key
    meta = entry / "meta.json"
    if not meta.exists():
        return None
    try:
        data = json.loads(meta.read_text())
    except (json.JSONDecodeError, OSError):
        return None

    widgets: list[Widget] = []
    for w in data:
        frames = []
        for f in w["frames"]:
            src = entry / f["file"]
            if not src.exists():
                return None  # incomplete entry; re-render rather than half-ship
            dst = out_dir / f"{stem}{f['suffix']}"
            shutil.copyfile(src, dst)
            frames.append(
                Frame(kind=f["kind"], caption=f["caption"],
                      readouts=[tuple(x) for x in f["readouts"]], path=dst)
            )
        widgets.append(Widget(index=w["index"], title=w["title"], frames=frames))
    return widgets


def _cache_store(key: str, widgets: list[Widget], stem: str) -> None:
    entry = CACHE_DIR / key
    try:
        entry.mkdir(parents=True, exist_ok=True)
        data = []
        for w in widgets:
            frames = []
            for f in w.frames:
                # Store under the cache's own name; remember the caller-facing
                # suffix so a different chapter number reuses the same pixels.
                suffix = f.path.name[len(stem):]
                shutil.copyfile(f.path, entry / f.path.name)
                frames.append({"file": f.path.name, "suffix": suffix, "kind": f.kind,
                               "caption": f.caption, "readouts": list(f.readouts)})
            data.append({"index": w.index, "title": w.title, "frames": frames})
        (entry / "meta.json").write_text(json.dumps(data))
    except OSError:
        pass  # a cache failure must never fail the build


def _dedupe(frames: list[Frame]) -> list[Frame]:
    """Drop swept frames that came out pixel-identical to the default.

    Not every slider changes what is drawn. Shipping three copies of one image
    under "swept low" / "swept high" wastes bytes and, worse, tells the reader
    a comparison is being made when none is.
    """
    if len(frames) < 2:
        return frames
    kept = [frames[0]]
    seen = {frames[0].path.read_bytes()}
    for f in frames[1:]:
        data = f.path.read_bytes()
        if data in seen:
            f.path.unlink(missing_ok=True)
            continue
        seen.add(data)
        kept.append(f)
    return kept


def _drive_chrome(lesson: Path, keep_lang: str = "en") -> list[dict]:
    """Copy the lesson plus its sibling assets to a temp dir, probe, parse."""
    probe = PROBE_JS.replace("__KEEP_LANG__", keep_lang[:2])
    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        src_dir = lesson.parent
        for asset in list(src_dir.glob("*.css")) + list(src_dir.glob("*.js")):
            shutil.copy2(asset, tmp / asset.name)
        source = lesson.read_text(encoding="utf-8")
        # The cap must run before any of the page's own scripts.
        if "<head>" in source:
            source = source.replace("<head>", "<head>" + ANIM_CAP_JS, 1)
        else:
            source = ANIM_CAP_JS + source
        target = tmp / "page.html"
        target.write_text(source + probe, encoding="utf-8")

        proc = subprocess.run(
            [
                CHROME,
                "--headless",
                "--disable-gpu",
                "--no-sandbox",
                "--hide-scrollbars",
                f"--force-device-scale-factor={SCALE}",
                f"--window-size={VIEWPORT[0]},{VIEWPORT[1]}",
                # Generous, because the probe spends virtual time waiting for
                # started simulations to converge and for swept sliders to
                # redraw. Exhausting the budget mid-probe means it never emits
                # and the lesson silently loses its figures. Virtual time runs
                # as fast as the CPU allows, so a large budget is cheap.
                "--virtual-time-budget=45000",
                "--run-all-compositor-stages-before-draw",
                "--dump-dom",
                target.as_uri(),
            ],
            capture_output=True,
            text=True,
            timeout=180,
        )
        dom = proc.stdout

    m = re.search(r'<pre id="__EPUB_PROBE__">([A-Za-z0-9+/=\s]*)</pre>', dom)
    if not m:
        # No canvas in the lesson is normal and not an error.
        if "<canvas" not in lesson.read_text(encoding="utf-8"):
            return []
        raise RenderError(f"probe did not report for {lesson}")
    blob = re.sub(r"\s", "", m.group(1))
    if not blob:
        return []
    return json.loads(base64.b64decode(blob).decode("utf-8"))


def _to_eink(src: Path, dst: Path) -> None:
    """Flatten alpha onto white, normalise polarity, and quantize to 16 grays.

    Three things have to happen in this order:

    1. Flatten the alpha channel onto white. The canvases are drawn on
       transparency; converting colourspace before removing alpha silently
       produces a blank image.
    2. Invert if the widget is dark-themed. The Chinese 科普 and sports
       tracks draw light-on-dark panels, which on e-ink waste ink, ghost
       between page turns, and clash with the white text page around them.
       Mean luminance is a reliable enough signal to decide per image, so
       the same pipeline handles both halves of the library.
    3. Quantize to 16 greys — all e-ink can show anyway. These are flat
       diagrams rather than photographs, so it costs almost nothing in
       fidelity and takes a 190 KB render down to roughly 18 KB.
    """
    flat = src.with_suffix(".flat.png")
    subprocess.run(
        ["magick", str(src), "-background", "white", "-alpha", "remove", "-alpha", "off", str(flat)],
        check=True, capture_output=True,
    )
    mean = float(
        subprocess.run(
            ["magick", "identify", "-format", "%[fx:mean]", str(flat)],
            check=True, capture_output=True, text=True,
        ).stdout.strip()
    )

    ops = ["magick", str(flat)]
    if mean < 0.5:
        # Negating a dark panel leaves the ground at ~92% grey rather than
        # white; -normalize restretches it so the widget sits flush on the
        # page instead of inside a visible box.
        ops += ["-negate", "-normalize"]
    ops += [
        "-resize", f"{OUT_WIDTH}x>",
        "-colorspace", "Gray",
        "-colors", "16",
        f"PNG8:{dst}",
    ]
    subprocess.run(ops, check=True, capture_output=True)
    flat.unlink(missing_ok=True)
