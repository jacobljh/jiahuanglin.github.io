#!/usr/bin/env python3
"""Build Kobo-ready EPUBs from the HTML lesson tracks.

    python3 tools/epub/build.py --volume sport-soccer
    python3 tools/epub/build.py --all

Each volume is bound from one or more tracks per ``volumes.py``. Widgets are
pre-rendered with headless Chrome (see ``render.py``), pages are re-serialised
as XHTML (``transform.py``), and the result is packaged as EPUB 3
(``package.py``). If ``kepubify`` is on PATH, a ``.kepub.epub`` is produced
alongside — that is Kobo's own flavour and paginates considerably better.

Rendered widgets are cached under ``dist/.render-cache``, keyed on the lesson's
contents and the render code, so a rebuild only re-renders what actually
changed. Pass ``--no-cache`` to force a full re-render.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import shutil
import subprocess
import sys
import tempfile
import zipfile
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))

import package  # noqa: E402
import render  # noqa: E402
import transform  # noqa: E402
from volumes import VOLUMES, BY_SLUG, Volume  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
LESSONS = ROOT / "all_lessons"
CSS = Path(__file__).parent / "epub.css"
AUTHOR = "Jiahuang Lin"


def resolve_track(track: str) -> Path:
    """Locate a track's lesson directory. Some keep lessons in ``lessons/``."""
    base = LESSONS / track
    if (base / "lessons").is_dir():
        return base / "lessons"
    if base.is_dir():
        return base
    raise FileNotFoundError(f"track not found: {track}")


def _sort_key(p: Path) -> tuple:
    m = re.match(r"(?:case_)?(\d+)", p.name)
    return (0 if p.name.startswith("case_") else 1, int(m.group(1)) if m else 999, p.name)


def track_lessons(track: str, only: str | None, drop: str | None) -> list[Path]:
    d = resolve_track(track)
    out = []
    for p in d.glob("*.html"):
        if p.name == "index.html":
            continue
        if only and not re.search(only, p.name):
            continue
        if drop and re.search(drop, p.name):
            continue
        # Lessons retired by the 2026-12 consolidation are meta-refresh stubs.
        if "<!-- consolidated-stub -->" in p.read_text(encoding="utf-8", errors="ignore")[:2000]:
            continue
        out.append(p)
    return sorted(out, key=_sort_key)


# ---------------------------------------------------------------- front matter

READING_NOTE_EN = """<h1>How to read this on an e-reader</h1>
<p>These lessons were written for the web, where every diagram is a live
program you can drag a slider through. An e-reader cannot run those programs,
so each one has been executed ahead of time and captured as an image.</p>
<p>Where sweeping a control was the point of the diagram, more than one frame
is included &#8212; the same widget at each end of its travel, labelled
underneath. The numbers below each figure are the values the widget itself
computed at that moment, not figures typed into the text.</p>
<p>Cross-references to lessons held in another volume appear in
<span class="xref">italics</span> rather than as links, since a link that
leaves the book cannot be followed here.</p>
"""

READING_NOTE_ZH = """<h1>关于电子墨水阅读</h1>
<p>这些课程原本写给网页：每一张图都是一个可以拖动滑块、实时重算的小程序。电子书阅读器无法运行它们，
因此每一个都已提前执行，并以图像形式保留下来。</p>
<p>如果「拨动滑块」本身就是这张图要讲的事，这里会保留多帧——同一个部件在行程两端的样子，
并在下方标注参数。每张图下面的读数，是该部件在那一刻自己算出来的值，而不是正文里写死的数字。</p>
<p>指向其他卷次的交叉引用以<span class="xref">斜体</span>呈现，不再是链接——离开本书的链接在这里无法跳转。</p>
"""


def title_page(vol: Volume, parts: list[tuple[str, int]], total: int) -> str:
    rows = "".join(
        f"<li>{package.escape(name)} &#8212; {n} lessons</li>" for name, n in parts
    )
    zh = vol.lang.startswith("zh")
    label = "共 %d 课" % total if zh else f"{total} lessons"
    return (
        f'<div class="vol-title">'
        f"<h1>{package.escape(vol.title)}</h1>"
        f'<p class="blurb">{package.escape(vol.blurb)}</p>'
        f'<p class="meta">{package.escape(AUTHOR)} &#183; {label}</p>'
        f"</div>"
        f'<div class="reading-note"><ul>{rows}</ul></div>'
    )


def part_page(name: str, n: int, lang: str) -> str:
    word = "共 %d 课" % n if lang.startswith("zh") else f"{n} lessons"
    eyebrow = "部分" if lang.startswith("zh") else "Part"
    return (
        f'<div class="part-head"><p class="eyebrow">{package.escape(eyebrow)}</p>'
        f"<h1>{package.escape(name)}</h1>"
        f'<p class="meta">{word}</p></div>'
    )


# ---------------------------------------------------------------------- build


def build_volume(vol: Volume, out_dir: Path, jobs: int, verbose: bool = True,
                 use_cache: bool = True) -> Path:
    workdir = Path(tempfile.mkdtemp(prefix=f"epub-{vol.slug}-"))
    img_dir = workdir / "images"

    # 1. Collect the lessons for every part, and build the link map first so
    #    cross-references between tracks in the same volume stay live.
    plan: list[tuple[str, list[Path]]] = []
    for part in vol.parts:
        files = track_lessons(part.track, part.only, part.drop)
        if files:
            plan.append((part.title, files))
    if not plan:
        raise SystemExit(f"{vol.slug}: no lessons matched")

    link_map: dict[Path, str] = {}
    counter = 0
    for _, files in plan:
        for f in files:
            counter += 1
            link_map[f.resolve()] = f"ch{counter:03d}.xhtml"

    total = counter
    if verbose:
        print(f"  {vol.slug}: {total} lessons across {len(plan)} part(s)")

    # 2. Render every widget. Chrome runs one process per lesson, so this is
    #    the slow stage and the only one worth parallelising.
    flat = [f for _, files in plan for f in files]
    keep_lang = "en" if vol.lang == "en" else "zh"

    def _render(item):
        idx, path = item
        stem = f"ch{idx:03d}"
        # Chrome instances compete under parallelism and occasionally blow the
        # subprocess timeout. Retrying serially is cheap next to silently
        # shipping a chapter with its diagram missing.
        for attempt in (1, 2):
            try:
                return path, render.render_lesson(path, img_dir, stem, keep_lang, use_cache)
            except Exception as exc:  # noqa: BLE001
                if attempt == 2:
                    print(f"    ! render failed for {path.name}: {exc}", file=sys.stderr)
                    return path, []
        return path, []

    with ThreadPoolExecutor(max_workers=jobs) as pool:
        rendered = dict(pool.map(_render, [(i + 1, p) for i, p in enumerate(flat)]))

    nwidgets = sum(len(v) for v in rendered.values())
    nframes = sum(len(w.frames) for v in rendered.values() for w in v)

    # Every <canvas> in the source must have produced a widget. A quiet
    # mismatch here is a chapter that ships without its diagram.
    expected = sum(p.read_text(encoding="utf-8").count("<canvas") for p in flat)
    if nwidgets != expected:
        print(f"    ! {vol.slug}: {expected} canvases in source but {nwidgets} rendered",
              file=sys.stderr)
    if verbose:
        print(f"  {vol.slug}: {nwidgets}/{expected} widgets -> {nframes} frames")

    # 3. Transform, wrapping each part in its own title page.
    items: list[package.SpineItem] = []
    images: list[Path] = []

    items.append(package.SpineItem(
        "cover.xhtml", "Cover",
        package.chapter_xhtml("Cover", '<div class="vol-title">'
                              '<img src="images/cover.png" alt=""/></div>',
                              vol.lang, "cover"),
        in_toc=False,
    ))
    items.append(package.SpineItem(
        "title.xhtml", vol.title,
        package.chapter_xhtml(vol.title,
                              title_page(vol, [(n, len(f)) for n, f in plan], total),
                              vol.lang, "titlepage"),
        in_toc=False,
    ))
    note = READING_NOTE_ZH if vol.lang.startswith("zh") else READING_NOTE_EN
    items.append(package.SpineItem(
        "note.xhtml", "How to read this" if vol.lang == "en" else "关于电子墨水阅读",
        package.chapter_xhtml("How to read this", note, vol.lang, "preamble"),
        in_toc=True, depth=1,
    ))

    idx = 0
    multipart = len(plan) > 1
    for part_name, files in plan:
        if multipart:
            pfile = f"part{len(items):02d}.xhtml"
            items.append(package.SpineItem(
                pfile, part_name,
                package.chapter_xhtml(part_name, part_page(part_name, len(files), vol.lang),
                                      vol.lang, "part"),
                in_toc=True, depth=1,
            ))
        for f in files:
            idx += 1
            name = link_map[f.resolve()]
            ch = transform.transform_lesson(
                f, name, rendered.get(f, []), link_map, keep_lang
            )
            images.extend(ch.images)
            items.append(package.SpineItem(
                name, ch.title,
                package.chapter_xhtml(ch.title, ch.body, vol.lang),
                in_toc=True, depth=2 if multipart else 1,
            ))

    # 4. Cover art, then package.
    # Newest source lesson, not the clock — so an unchanged volume rebuilds to
    # byte-identical output and the device sync stays a genuine delta.
    newest = max((f.stat().st_mtime for f in flat), default=0)
    modified = datetime.fromtimestamp(newest, timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    book = package.Book(
        slug=vol.slug, title=vol.title, lang=vol.lang, subject=vol.subject,
        blurb=vol.blurb, author=AUTHOR, series=vol.series, series_index=vol.series_index,
        modified=modified,
    )
    cover = workdir / "cover.png"
    if not package.make_cover(book, total, "", cover):
        cover = None
        items = [i for i in items if i.filename != "cover.xhtml"]

    out_path = out_dir / f"{vol.slug}.epub"
    package.write_epub(book, items, sorted(set(images)), CSS, out_path, cover)
    shutil.rmtree(workdir, ignore_errors=True)

    kepub = _kepubify(out_path)
    size = out_path.stat().st_size / 1e6
    if verbose:
        print(f"  {vol.slug}: {out_path.name} ({size:.1f} MB)"
              + (f" + {kepub.name}" if kepub else ""))
    return out_path


def _kepubify(epub: Path) -> Path | None:
    """Convert to Kobo's own EPUB flavour, which paginates far better.

    Returns the converted file, or None if conversion is unavailable or if it
    damaged the book. kepubify wraps every text node in a ``koboSpan`` to drive
    its page-progress tracking, and it does not understand SVG: inside an SVG
    ``<text>`` that span is invalid and the graphic loses content. Where that
    happens the plain EPUB is the better artifact, so we discard the kepub
    rather than ship a mangled diagram.
    """
    exe = shutil.which("kepubify")
    if not exe:
        return None
    out = epub.with_suffix("")
    target = out.parent / f"{out.name}.kepub.epub"
    try:
        subprocess.run([exe, "-o", str(target), str(epub)], check=True, capture_output=True)
    except subprocess.CalledProcessError:
        return None

    if _svg_damaged(target):
        target.unlink(missing_ok=True)
        return None
    _rezip_deterministic(target)
    return target


def _rezip_deterministic(path: Path) -> None:
    """Rewrite a zip with sorted entries and fixed timestamps.

    kepubify is written in Go and emits entries in map order, so two runs over
    identical input produce byte-different files with byte-identical contents.
    That would make every volume look changed on every build and turn the device
    sync back into a full recopy. Normalising the container restores
    reproducibility end to end.
    """
    with zipfile.ZipFile(path) as z:
        entries = {i.filename: z.read(i.filename) for i in z.infolist()}

    tmp = path.with_suffix(".rezip")
    with zipfile.ZipFile(tmp, "w") as z:
        # mimetype stays first and stored, as the spec requires.
        if "mimetype" in entries:
            z.writestr(
                zipfile.ZipInfo("mimetype", date_time=package.ZIP_DATE),
                entries.pop("mimetype"),
                zipfile.ZIP_STORED,
            )
        for name in sorted(entries):
            info = zipfile.ZipInfo(name, date_time=package.ZIP_DATE)
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            z.writestr(info, entries[name])
    tmp.replace(path)


def _svg_damaged(kepub: Path) -> bool:
    """True if kepubify injected its spans inside an SVG <text> element."""
    with zipfile.ZipFile(kepub) as z:
        for n in z.namelist():
            if not n.endswith(".xhtml"):
                continue
            s = z.read(n).decode("utf-8", "replace")
            if "<svg" not in s:
                continue
            for svg in re.findall(r"<svg\b.*?</svg>", s, re.S):
                if re.search(r"<text\b[^>]*>\s*<span", svg):
                    return True
    return False


def write_manifest(out_dir: Path) -> Path:
    """Record the file to ship per volume, with its digest, for the sync tool."""
    entries = {}
    for vol in VOLUMES:
        kepub = out_dir / f"{vol.slug}.kepub.epub"
        plain = out_dir / f"{vol.slug}.epub"
        chosen = kepub if kepub.exists() else plain
        if not chosen.exists():
            continue
        entries[vol.slug] = {
            "file": chosen.name,
            "title": vol.title,
            "sha256": hashlib.sha256(chosen.read_bytes()).hexdigest(),
            "bytes": chosen.stat().st_size,
            "kepub": chosen is kepub,
        }
    path = out_dir / "manifest.json"
    path.write_text(json.dumps(entries, indent=2, ensure_ascii=False), encoding="utf-8")
    return path


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--volume", action="append", help="slug to build (repeatable)")
    ap.add_argument("--all", action="store_true", help="build every volume")
    ap.add_argument("--list", action="store_true", help="list volume slugs and exit")
    ap.add_argument("--out", default=str(ROOT / "dist" / "epub"))
    # Chrome headless spawns a lot of threads per instance. Measured on a
    # 10-core machine, 4 and 6 workers give identical throughput (0.79 s per
    # lesson) while 8 starves instances badly enough to blow the subprocess
    # timeout and silently drop widgets. More is not faster here.
    ap.add_argument("--jobs", type=int, default=4,
                    help="concurrent Chrome renders (default 4; higher is not faster)")
    ap.add_argument("--no-cache", action="store_true",
                    help="ignore the render cache and re-render every widget")
    args = ap.parse_args()

    if args.list:
        for v in VOLUMES:
            print(f"{v.slug:34s} {v.lang:6s} {v.title}")
        return

    if args.all:
        targets = VOLUMES
    elif args.volume:
        missing = [s for s in args.volume if s not in BY_SLUG]
        if missing:
            raise SystemExit(f"unknown volume(s): {', '.join(missing)}")
        targets = [BY_SLUG[s] for s in args.volume]
    else:
        raise SystemExit("pass --volume SLUG, --all, or --list")

    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)
    for v in targets:
        print(f"[{v.slug}] {v.title}")
        build_volume(v, out_dir, args.jobs, use_cache=not args.no_cache)

    m = write_manifest(out_dir)
    print(f"manifest: {m} ({len(json.loads(m.read_text()))} volumes)")


if __name__ == "__main__":
    main()
