#!/usr/bin/env python3
"""Validate the five static finance lesson series.

Checks local links and fragments, duplicate ids, lesson counts/navigation, and
embedded JavaScript syntax.  Model-card coverage is reported as a warning so
older teaching widgets can be hardened incrementally without hiding hard
failures.
"""

from __future__ import annotations

import re
import shutil
import subprocess
import sys
import argparse
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parent.parent
SERIES = ("financials", "valuation", "markets", "investing", "trader")
LESSON_DIRS = tuple(ROOT / "all_lessons" / name / "lessons" for name in SERIES)
STEP_RE = re.compile(r"第\s*(\d+)\s*课\s*/\s*共\s*(\d+)\s*课")
NUMBER_RE = re.compile(r"^(\d+)_")


class PageParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.ids: list[str] = []
        self.hrefs: list[str] = []
        self.scripts: list[str] = []
        self._script: list[str] | None = None
        self._skip_script = False
        self._step_depth = 0
        self._step_text: list[str] = []
        self.step_pills: list[str] = []
        self.has_widget = False
        self.visible_text: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        if value := values.get("id"):
            self.ids.append(value)
        if tag == "a" and (href := values.get("href")):
            self.hrefs.append(href)
        classes = set((values.get("class") or "").split())
        self.has_widget |= "widget" in classes
        if "step-pill" in classes:
            self._step_depth = 1
            self._step_text = []
        elif self._step_depth:
            self._step_depth += 1
        if tag == "script":
            script_type = (values.get("type") or "text/javascript").lower()
            self._skip_script = bool(values.get("src")) or script_type not in {
                "text/javascript",
                "application/javascript",
                "module",
            }
            self._script = []

    def handle_endtag(self, tag: str) -> None:
        if tag == "script" and self._script is not None:
            if not self._skip_script:
                self.scripts.append("".join(self._script))
            self._script = None
            self._skip_script = False
        if self._step_depth:
            self._step_depth -= 1
            if self._step_depth == 0:
                self.step_pills.append("".join(self._step_text).strip())

    def handle_data(self, data: str) -> None:
        if self._script is not None:
            self._script.append(data)
            return
        self.visible_text.append(data)
        if self._step_depth:
            self._step_text.append(data)


def parse(path: Path) -> PageParser:
    parser = PageParser()
    parser.feed(path.read_text(encoding="utf-8"))
    parser.close()
    return parser


def local_target(source: Path, href: str) -> tuple[Path, str] | None:
    parts = urlsplit(href)
    if parts.scheme or parts.netloc or href.startswith(("mailto:", "tel:", "javascript:")):
        return None
    raw_path = unquote(parts.path)
    target = source if not raw_path else (source.parent / raw_path).resolve()
    if target.is_dir():
        target /= "index.html"
    return target, unquote(parts.fragment)


def node_check(path: Path, index: int, script: str) -> str | None:
    result = subprocess.run(
        ["node", "--check"],
        input=script,
        text=True,
        capture_output=True,
        cwd=ROOT,
    )
    if result.returncode:
        detail = (result.stderr or result.stdout).strip().splitlines()
        return f"{path.relative_to(ROOT)} script #{index}: {detail[-1] if detail else 'syntax error'}"
    return None


def main() -> int:
    arguments = argparse.ArgumentParser(description=__doc__)
    arguments.add_argument(
        "--show-model-card-gaps",
        action="store_true",
        help="list every widget page whose visible text does not contain 模型卡",
    )
    options = arguments.parse_args()
    pages = sorted(path for folder in LESSON_DIRS for path in folder.glob("*.html"))
    parsed = {path: parse(path) for path in pages}
    errors: list[str] = []
    warnings: list[str] = []

    for path, page in parsed.items():
        for value, count in Counter(page.ids).items():
            if count > 1:
                errors.append(f"{path.relative_to(ROOT)}: duplicate id {value!r} ({count}x)")

        for href in page.hrefs:
            resolved = local_target(path, href)
            if resolved is None:
                continue
            target, fragment = resolved
            try:
                target.relative_to(ROOT)
            except ValueError:
                errors.append(f"{path.relative_to(ROOT)}: link escapes repo: {href}")
                continue
            if not target.exists():
                errors.append(f"{path.relative_to(ROOT)}: missing link target: {href}")
                continue
            if fragment:
                target_page = parsed.get(target) or (parse(target) if target.suffix == ".html" else None)
                if target_page is None or fragment not in target_page.ids:
                    errors.append(f"{path.relative_to(ROOT)}: missing fragment: {href}")

        if page.has_widget and "模型卡" not in "".join(page.visible_text):
            warnings.append(f"{path.relative_to(ROOT)}: widget has no 模型卡")

    node = shutil.which("node")
    if node:
        for path, page in parsed.items():
            for index, script in enumerate(page.scripts, 1):
                if error := node_check(path, index, script):
                    errors.append(error)
    else:
        warnings.append("node not found; embedded JavaScript syntax was not checked")

    for folder in LESSON_DIRS:
        lessons = sorted(path for path in folder.glob("[0-9][0-9]_*.html"))
        index_path = folder / "index.html"
        index_links = {urlsplit(href).path for href in parsed[index_path].hrefs}
        for lesson in lessons:
            if lesson.name not in index_links:
                errors.append(f"{index_path.relative_to(ROOT)}: missing lesson card for {lesson.name}")
            page = parsed[lesson]
            expected_number = int(NUMBER_RE.match(lesson.name).group(1)) + 1
            if len(page.step_pills) != 1:
                errors.append(f"{lesson.relative_to(ROOT)}: expected one step-pill, found {len(page.step_pills)}")
                continue
            match = STEP_RE.search(page.step_pills[0])
            if not match:
                errors.append(f"{lesson.relative_to(ROOT)}: invalid step-pill {page.step_pills[0]!r}")
                continue
            number, total = map(int, match.groups())
            if number != expected_number or total != len(lessons):
                errors.append(
                    f"{lesson.relative_to(ROOT)}: step-pill is {number}/{total}, "
                    f"expected {expected_number}/{len(lessons)}"
                )

    print(f"finance pages: {len(pages)}")
    print(f"embedded scripts: {sum(len(page.scripts) for page in parsed.values())}")
    print(f"model-card warnings: {len(warnings)}")
    for warning in warnings:
        if "widget has no 模型卡" not in warning or options.show_model_card_gaps:
            print(f"WARN {warning}")
    if errors:
        print(f"errors: {len(errors)}", file=sys.stderr)
        for error in errors:
            print(f"ERROR {error}", file=sys.stderr)
        return 1
    print("errors: 0")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
