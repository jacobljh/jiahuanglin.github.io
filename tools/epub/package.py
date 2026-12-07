"""Assemble transformed chapters into a valid EPUB 3 package.

Layout inside the container is deliberately flat — chapters, stylesheet and
navigation all sit in ``OEBPS/`` with images one level down — because the
transformer emits ``src="images/…"`` and a flat tree keeps every relative
href trivially correct.

Both navigation documents are written. ``nav.xhtml`` is what EPUB 3 requires;
``toc.ncx`` is the EPUB 2 fallback, and Kobo's table of contents is
noticeably better behaved when it finds one.
"""

from __future__ import annotations

import subprocess
import uuid
import zipfile
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from xml.sax.saxutils import escape, quoteattr

NS = uuid.UUID("6ba7b811-9dad-11d1-80b4-00c04fd430c8")  # uuid.NAMESPACE_URL

# The build is deterministic: rebuilding unchanged sources produces byte-identical
# files. That is what makes syncing to a device a delta rather than a full recopy,
# and it stops the reader re-indexing (and possibly losing your place in) every
# book after every build. Three things would otherwise vary per run — the zip
# entry timestamps, dcterms:modified, and PNG metadata chunks in the cover.
ZIP_DATE = (2020, 1, 1, 0, 0, 0)

CONTAINER = """<?xml version="1.0" encoding="utf-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>
"""

CHAPTER_TMPL = """<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" \
lang="{lang}" xml:lang="{lang}">
<head>
<meta charset="utf-8"/>
<title>{title}</title>
<link rel="stylesheet" type="text/css" href="epub.css"/>
</head>
<body>
<section epub:type="{etype}">
{body}
</section>
</body>
</html>
"""


@dataclass
class SpineItem:
    filename: str
    title: str
    xhtml: str
    in_toc: bool = True
    depth: int = 1  # 1 = part, 2 = chapter


@dataclass
class Book:
    slug: str
    title: str
    lang: str
    subject: str
    blurb: str
    author: str
    series: str | None = None
    series_index: int | None = None
    # dcterms:modified, derived from the source lessons rather than the clock.
    modified: str = ""


def chapter_xhtml(title: str, body: str, lang: str, etype: str = "chapter") -> str:
    return CHAPTER_TMPL.format(
        lang=lang, title=escape(title), body=body, etype=etype
    )


def _opf(book: Book, items: list[SpineItem], images: list[Path], has_cover: bool) -> str:
    bid = uuid.uuid5(NS, f"lessons:{book.slug}")
    # Derived from the newest source lesson rather than the clock, so the field
    # advances when the content actually changes and stays put otherwise.
    now = book.modified or "2020-01-01T00:00:00Z"

    manifest = [
        '<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>',
        '<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>',
        '<item id="css" href="epub.css" media-type="text/css"/>',
    ]
    if has_cover:
        manifest.append(
            '<item id="cover-image" href="images/cover.png" media-type="image/png" '
            'properties="cover-image"/>'
        )
    for i, it in enumerate(items):
        # EPUB 3 requires a content document that embeds SVG to say so in the
        # manifest; without it epubcheck reports OPF-014 for every such file.
        props = ' properties="svg"' if "<svg" in it.xhtml else ""
        manifest.append(
            f'<item id="c{i:03d}" href="{it.filename}" '
            f'media-type="application/xhtml+xml"{props}/>'
        )
    for img in images:
        manifest.append(
            f'<item id="img-{img.stem}" href="images/{img.name}" media-type="image/png"/>'
        )

    spine = "".join(f'<itemref idref="c{i:03d}"/>' for i in range(len(items)))

    series_meta = ""
    if book.series:
        series_meta = (
            f'<meta name="calibre:series" content={quoteattr(book.series)}/>'
            f'<meta name="calibre:series_index" content="{book.series_index or 1}"/>'
        )

    return f"""<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid" \
xml:lang="{book.lang}">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="bookid">urn:uuid:{bid}</dc:identifier>
    <dc:title>{escape(book.title)}</dc:title>
    <dc:language>{book.lang}</dc:language>
    <dc:creator id="author">{escape(book.author)}</dc:creator>
    <dc:description>{escape(book.blurb)}</dc:description>
    <dc:subject>{escape(book.subject)}</dc:subject>
    <dc:publisher>Fundamentals</dc:publisher>
    <meta property="dcterms:modified">{now}</meta>
    <meta refines="#author" property="role" scheme="marc:relators">aut</meta>
    {series_meta}
  </metadata>
  <manifest>
    {"".join(manifest)}
  </manifest>
  <spine toc="ncx">{spine}</spine>
</package>
"""


def _nav(book: Book, items: list[SpineItem]) -> str:
    """Two-level EPUB 3 nav: Part > Chapter.

    The child ``<ol>`` opens lazily. An empty ``<ol>`` is invalid per the
    EPUB content-document spec, and a top-level entry with no chapters under
    it (the reading note, say) is perfectly normal.
    """
    lines: list[str] = []
    open_li = False   # a depth-1 <li> is open
    open_ol = False   # its child <ol> has been opened

    def close_parent() -> None:
        nonlocal open_li, open_ol
        if open_ol:
            lines.append("</ol>")
            open_ol = False
        if open_li:
            lines.append("</li>")
            open_li = False

    for it in items:
        if not it.in_toc:
            continue
        entry = f'<a href="{it.filename}">{escape(it.title)}</a>'
        if it.depth == 1:
            close_parent()
            lines.append(f"<li>{entry}")
            open_li = True
        else:
            if open_li and not open_ol:
                lines.append("<ol>")
                open_ol = True
            lines.append(f"<li>{entry}</li>" if open_li else f"<li>{entry}</li>")
    close_parent()

    heading = "目录" if book.lang.startswith("zh") else "Contents"
    return f"""<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" \
lang="{book.lang}" xml:lang="{book.lang}">
<head><meta charset="utf-8"/><title>{heading}</title></head>
<body>
<nav epub:type="toc" id="toc">
<h1>{heading}</h1>
<ol>{"".join(lines)}</ol>
</nav>
</body>
</html>
"""


def _ncx(book: Book, items: list[SpineItem]) -> str:
    bid = uuid.uuid5(NS, f"lessons:{book.slug}")
    points = []
    n = 0
    for it in items:
        if not it.in_toc:
            continue
        n += 1
        points.append(
            f'<navPoint id="np{n}" playOrder="{n}">'
            f"<navLabel><text>{escape(it.title)}</text></navLabel>"
            f'<content src="{it.filename}"/></navPoint>'
        )
    return f"""<?xml version="1.0" encoding="utf-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
  <head>
    <meta name="dtb:uid" content="urn:uuid:{bid}"/>
    <meta name="dtb:depth" content="2"/>
    <meta name="dtb:totalPageCount" content="0"/>
    <meta name="dtb:maxPageNumber" content="0"/>
  </head>
  <docTitle><text>{escape(book.title)}</text></docTitle>
  <navMap>{"".join(points)}</navMap>
</ncx>
"""


def make_cover(book: Book, lessons: int, hours: str, out: Path) -> bool:
    """Typographic cover. Kobo shows this in the library grid, so it mostly
    needs to be legible at thumbnail size — hence one big title and little else."""
    font = (
        "/System/Library/Fonts/Hiragino Sans GB.ttc"
        if book.lang.startswith("zh")
        else "/System/Library/Fonts/Supplemental/Georgia.ttf"
    )
    if not Path(font).exists():
        font = "/System/Library/Fonts/Helvetica.ttc"

    zh = book.lang.startswith("zh")
    sub = book.series or ("学习库" if zh else "Fundamentals")
    foot = f"{lessons} 课" if zh else f"{lessons} lessons"
    if hours:
        foot += f" · {hours}"

    # A fixed point size with a fixed wrap width. `caption:` will otherwise
    # auto-fit to whatever box it is given, which turns a three-character
    # title into 300pt type that runs off the edge.
    pointsize = 104 if len(book.title) <= 14 else 76
    try:
        subprocess.run(
            [
                "magick", "-size", "1400x2100", "xc:white",
                "-font", font,
                # Title block, wrapped at 1080px and centred slightly high.
                "(",
                "-background", "white", "-fill", "#111",
                "-font", font, "-pointsize", str(pointsize),
                "-size", "1080x", "-gravity", "center",
                f"caption:{book.title}",
                ")",
                "-gravity", "center", "-geometry", "+0-40", "-composite",
                # Series / imprint above, count below, hairline rules between.
                "-fill", "#555", "-pointsize", "40", "-gravity", "north",
                "-annotate", "+0+300", sub,
                "-fill", "#555", "-pointsize", "34", "-gravity", "south",
                "-annotate", "+0+300", foot,
                "-fill", "#111",
                "-draw", "rectangle 620,430 780,434",
                "-draw", "rectangle 620,1666 780,1670",
                # PNG date chunks would make an otherwise identical cover differ
                # on every build, forcing a needless resync of the whole library.
                "-strip", "-define", "png:exclude-chunk=date,time,tIME",
                str(out),
            ],
            check=True, capture_output=True,
        )
        return True
    except (subprocess.CalledProcessError, FileNotFoundError):
        return False


def write_epub(
    book: Book,
    items: list[SpineItem],
    images: list[Path],
    css: Path,
    out_path: Path,
    cover: Path | None = None,
) -> Path:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    has_cover = bool(cover and cover.exists())

    with zipfile.ZipFile(out_path, "w") as z:
        # mimetype must be the first entry and stored uncompressed.
        z.writestr(
            zipfile.ZipInfo("mimetype", date_time=ZIP_DATE),
            "application/epub+zip",
            zipfile.ZIP_STORED,
        )
        def add(name: str, data) -> None:
            # An explicit ZipInfo is what pins the entry timestamp; writestr
            # with a plain string name stamps "now" and breaks reproducibility.
            info = zipfile.ZipInfo(name, date_time=ZIP_DATE)
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            z.writestr(info, data)

        add("META-INF/container.xml", CONTAINER)
        add("OEBPS/content.opf", _opf(book, items, images, has_cover))
        add("OEBPS/nav.xhtml", _nav(book, items))
        add("OEBPS/toc.ncx", _ncx(book, items))
        add("OEBPS/epub.css", css.read_text(encoding="utf-8"))
        for it in items:
            add(f"OEBPS/{it.filename}", it.xhtml)
        if has_cover:
            add("OEBPS/images/cover.png", cover.read_bytes())
        for img in images:
            add(f"OEBPS/images/{img.name}", img.read_bytes())

    return out_path
