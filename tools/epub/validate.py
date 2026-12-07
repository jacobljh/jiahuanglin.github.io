#!/usr/bin/env python3
"""Structural checks on a built EPUB.

Not a substitute for epubcheck, but it catches the failures that actually
happen in this pipeline and that a reader would otherwise surface as a blank
page or a silent skip: malformed XML, manifest drift, unresolved image
references, empty navigation lists, and leftover interactive markup.

    python3 tools/epub/validate.py dist/epub/*.epub
"""

from __future__ import annotations

import re
import sys
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

OPF_NS = {"opf": "http://www.idpf.org/2007/opf", "dc": "http://purl.org/dc/elements/1.1/"}
XH = "{http://www.w3.org/1999/xhtml}"


def check(path: Path) -> list[str]:
    errs: list[str] = []
    z = zipfile.ZipFile(path)
    names = z.namelist()

    # -- container basics
    if names[0] != "mimetype":
        errs.append("mimetype is not the first zip entry")
    elif z.getinfo("mimetype").compress_type != zipfile.ZIP_STORED:
        errs.append("mimetype is compressed; it must be stored")
    if z.read("mimetype") != b"application/epub+zip":
        errs.append("mimetype content is wrong")
    if "META-INF/container.xml" not in names:
        errs.append("missing META-INF/container.xml")

    # -- every XML document parses
    xml_names = [n for n in names if n.endswith((".xhtml", ".opf", ".ncx", ".xml"))]
    for n in xml_names:
        try:
            ET.fromstring(z.read(n))
        except ET.ParseError as e:
            errs.append(f"malformed XML in {n}: {e}")

    if any("malformed XML in OEBPS/content.opf" in e for e in errs):
        return errs

    # -- manifest agrees with the archive, in both directions
    opf = ET.fromstring(z.read("OEBPS/content.opf"))
    manifest = {
        it.get("href"): it.get("id")
        for it in opf.findall("opf:manifest/opf:item", OPF_NS)
    }
    packaged = {n[len("OEBPS/"):] for n in names if n.startswith("OEBPS/")}
    for href in manifest:
        if href not in packaged:
            errs.append(f"manifest lists {href} but it is not in the archive")
    for f in packaged - set(manifest) - {"content.opf"}:
        errs.append(f"{f} is in the archive but not in the manifest")

    # Inline SVG has two EPUB 3 obligations that plain XML well-formedness does
    # not catch: the element must carry the SVG namespace, and the manifest item
    # must declare properties="svg". epubcheck flagged 439 of these before the
    # checks below existed.
    props = {
        it.get("href"): (it.get("properties") or "")
        for it in opf.findall("opf:manifest/opf:item", OPF_NS)
    }
    for n in [x for x in names if x.endswith(".xhtml")]:
        s = z.read(n).decode("utf-8")
        href = n[len("OEBPS/"):]
        for tag in re.findall(r"<svg\b[^>]*>", s):
            if "xmlns" not in tag:
                errs.append(f"{n}: inline <svg> is missing the SVG namespace")
                break
        if "<svg" in s and "svg" not in props.get(href, "").split():
            errs.append(f'{n}: manifest item lacks properties="svg"')

    ids = set(manifest.values())
    for ref in opf.findall("opf:spine/opf:itemref", OPF_NS):
        if ref.get("idref") not in ids:
            errs.append(f"spine references unknown id {ref.get('idref')}")

    for req in ("opf:metadata/dc:identifier", "opf:metadata/dc:title", "opf:metadata/dc:language"):
        if opf.find(req, OPF_NS) is None:
            errs.append(f"missing required metadata {req}")
    if opf.find('opf:metadata/opf:meta[@property="dcterms:modified"]', OPF_NS) is None:
        errs.append("missing dcterms:modified")

    # -- navigation
    if "OEBPS/nav.xhtml" in names:
        nav = ET.fromstring(z.read("OEBPS/nav.xhtml"))
        for ol in nav.iter(f"{XH}ol"):
            if not list(ol):
                errs.append("nav.xhtml contains an empty <ol>")
                break
        targets = {
            a.get("href", "").split("#")[0]
            for a in nav.iter(f"{XH}a")
        }
        for t in targets:
            if t and t not in packaged:
                errs.append(f"nav links to missing {t}")
    else:
        errs.append("missing nav.xhtml")

    # -- content documents: images resolve, nothing interactive survived
    for n in [x for x in names if re.match(r"OEBPS/(ch|part|title|note|cover)", x)]:
        s = z.read(n).decode("utf-8")
        # A chapter this short usually means a drop rule swallowed the page.
        if n.startswith("OEBPS/ch"):
            text = re.sub(r"<[^>]+>", "", s.split("<body>", 1)[-1])
            if len(text.strip()) < 400:
                errs.append(f"{n} has only {len(text.strip())} chars of text")
        for src in re.findall(r'<img[^>]+src="([^"]+)"', s):
            if src.split("#")[0] not in packaged:
                errs.append(f"{n} references missing image {src}")
        for pat, label in (
            (r"<script", "script"),
            (r"<canvas", "canvas"),
            (r"<button", "button"),
            (r"<input", "input"),
            (r'\son\w+="', "inline event handler"),
        ):
            if re.search(pat, s):
                errs.append(f"{n} still contains {label}")

    return errs


def main() -> int:
    paths = [Path(p) for p in sys.argv[1:]]
    if not paths:
        raise SystemExit("usage: validate.py FILE.epub [...]")
    failed = 0
    for p in paths:
        errs = check(p)
        size = p.stat().st_size / 1e6
        if errs:
            failed += 1
            print(f"FAIL {p.name} ({size:.1f} MB) — {len(errs)} problem(s)")
            for e in errs[:12]:
                print(f"     {e}")
            if len(errs) > 12:
                print(f"     … and {len(errs) - 12} more")
        else:
            print(f"ok   {p.name} ({size:.1f} MB)")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
