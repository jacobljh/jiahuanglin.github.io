#!/usr/bin/env python3
"""Add the site-wide dark theme (assets/theme.css + assets/theme.js) to pages.

Inserts, right before </head>:

    <link rel="stylesheet" href="REL/assets/theme.css" data-site-theme>
    <script src="REL/assets/theme.js" data-site-theme></script>

REL is the relative path from the page's folder to the repo root, so pages
also work from file://. Idempotent: pages that already carry data-site-theme
are skipped, as are redirect stubs (<!-- consolidated-stub --> or a meta
refresh) and files without </head>.

Default scope: index.html, 404.html, archive/**/*.html, all_lessons/**/*.html.

    python3 tools/theme/inject.py                 # whole site
    python3 tools/theme/inject.py --dry-run       # counts only
    python3 tools/theme/inject.py --paths all_lessons/law all_lessons/new_track
    python3 tools/theme/inject.py --remove --paths all_lessons/law   # undo
"""
from __future__ import annotations

import argparse
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MARK = "data-site-theme"
DEFAULT_SCOPE = ["index.html", "404.html", "archive", "all_lessons"]
HEAD_END = re.compile(r"</head\s*>", re.I)
STUB = re.compile(r"consolidated-stub|http-equiv\s*=\s*[\"']?refresh", re.I)
# one injected line (with its leading newline), for --remove
INJECTED = re.compile(r"\n?[ \t]*<(?:link|script)\b[^>]*\bdata-site-theme\b[^>]*>(?:</script>)?[ \t]*(?=\n|<)", re.I)


def tags_for(page: Path) -> str:
    rel = os.path.relpath(ROOT, page.parent).replace(os.sep, "/")
    prefix = "" if rel == "." else rel + "/"
    return (
        f'<link rel="stylesheet" href="{prefix}assets/theme.css" {MARK}>\n'
        f'<script src="{prefix}assets/theme.js" {MARK}></script>\n'
    )


def iter_pages(scope: list[str]):
    seen = set()
    for item in scope:
        p = Path(item)
        if not p.is_absolute():
            p = ROOT / p
        p = p.resolve()
        try:
            p.relative_to(ROOT)
        except ValueError:
            print(f"skip (outside repo): {item}", file=sys.stderr)
            continue
        if p.is_file() and p.suffix == ".html":
            files = [p]
        elif p.is_dir():
            files = sorted(p.rglob("*.html"))
        else:
            print(f"skip (not found): {item}", file=sys.stderr)
            continue
        for f in files:
            if f not in seen:
                seen.add(f)
                yield f


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--dry-run", action="store_true", help="print counts, write nothing")
    ap.add_argument("--paths", nargs="+", metavar="PATH", help="only these files/folders (relative to the repo root)")
    ap.add_argument("--remove", action="store_true", help="strip the injected tags instead of adding them")
    ap.add_argument("-v", "--verbose", action="store_true", help="list every file changed")
    args = ap.parse_args()

    counts = {"changed": 0, "already": 0, "stub": 0, "no_head": 0, "untouched": 0}
    for page in iter_pages(args.paths or DEFAULT_SCOPE):
        text = page.read_text(encoding="utf-8", errors="surrogateescape")
        if args.remove:
            if MARK not in text:
                counts["untouched"] += 1
                continue
            new = INJECTED.sub("", text)
        else:
            if MARK in text:
                counts["already"] += 1
                continue
            if STUB.search(text):
                counts["stub"] += 1
                continue
            m = HEAD_END.search(text)
            if not m:
                counts["no_head"] += 1
                if args.verbose:
                    print(f"no </head>: {page.relative_to(ROOT)}")
                continue
            # keep </head> at the start of its own line
            before = text[: m.start()]
            sep = "" if before.endswith("\n") else "\n"
            new = before + sep + tags_for(page) + text[m.start():]
        counts["changed"] += 1
        if args.verbose:
            print(("would " if args.dry_run else "") + ("clean " if args.remove else "inject ") + str(page.relative_to(ROOT)))
        if not args.dry_run:
            page.write_text(new, encoding="utf-8", errors="surrogateescape")

    verb = "removed from" if args.remove else "injected into"
    if args.dry_run:
        verb = "would be " + verb
    print(f"{verb} {counts['changed']} pages", end="")
    if args.remove:
        print(f"; {counts['untouched']} had no theme tags")
    else:
        print(f"; skipped {counts['already']} already themed, {counts['stub']} redirect stubs, {counts['no_head']} without </head>")
    return 0


if __name__ == "__main__":
    sys.exit(main())
