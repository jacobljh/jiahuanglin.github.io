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

# Free-text cross-references (「《财报的逻辑》第 13 课」, 「《估值》08」, 「《市场的逻辑》第 25–27 课」, 「第 07 课《…》」).
# Prose numbers are not links, so a renumbering leaves them stale without any broken href.  The check below
# resolves every such number against the target track's real files and, when the reference names a title
# (《…》 or 「…」 right after the number), compares it with the target lesson's <h1>.
XREF_TRACKS = {
    "财报的逻辑": "financials", "财报": "financials",
    "估值的逻辑": "valuation", "估值": "valuation",
    "市场的逻辑": "markets", "市场": "markets",
    "交易的手艺": "trader", "交易": "trader",
    "投资的逻辑": "investing", "投资": "investing",
    "经济的逻辑": "economics", "经济": "economics",
}
XREF_SCAN = SERIES + ("economics",)
_NUM = r"\d{1,2}b?"
_NUMLIST = rf"{_NUM}(?:\s*(?:[、,，/和与及]|–|—|-|~|至|到)\s*{_NUM})*"
XREF_RE = re.compile(
    r"《(" + "|".join(sorted(XREF_TRACKS, key=len, reverse=True)) + r")》\s*"
    rf"(?:第\s*(?P<a>{_NUMLIST})\s*课|(?P<b>{_NUMLIST})(?![\d%％.]))"
    r"(?:\s*(?:《(?P<t1>[^》]{2,60})》|「(?P<t2>[^」]{2,60})」))?"
)
LOCAL_XREF_RE = re.compile(rf"第\s*(?P<a>{_NUM})\s*课\s*《(?P<t1>[^》]{{2,60}})》")
H1_RE = re.compile(r"<h1[^>]*>(.*?)</h1>", re.S)
# 「↗ 财报的逻辑 · 11 买方：找预期差」 book chips name a lesson by number plus a short title.
CHIP_RE = re.compile(
    r">\s*↗\s*(" + "|".join(sorted(XREF_TRACKS, key=len, reverse=True)) + rf")\s*·\s*(?P<n>{_NUM})\s*(?P<t>[^<]*)<"
)
_STOP = {"为什么", "什么", "一个", "怎么", "如何", "不是", "的逻", "逻辑"}


def _bigrams(text: str) -> set[str]:
    cjk = re.sub(r"[^\u4e00-\u9fffA-Za-z0-9]", " ", text)
    grams: set[str] = set()
    for chunk in cjk.split():
        if re.fullmatch(r"[A-Za-z0-9]+", chunk):
            grams.add(chunk.lower())
            continue
        grams.update(chunk[i:i + 2] for i in range(len(chunk) - 1))
    return {g for g in grams if g not in _STOP}


def _same_topic(named: str, title: str) -> bool:
    return bool(_bigrams(named) & _bigrams(title)) or _head(named) in _head(title)


def _plain(html: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", html)).strip()


def _head(title: str) -> str:
    """Compare titles on their part before the first colon, ignoring quotes and spaces."""
    return re.sub(r"[「」《》\"“”'‘’\s]", "", re.split(r"[：:]", title)[0])


def track_titles(track: str) -> dict[str, str]:
    folder = ROOT / "all_lessons" / track / "lessons"
    titles: dict[str, str] = {}
    if not folder.is_dir():
        return titles
    for path in folder.glob("[0-9][0-9]*_*.html"):
        key = path.name.split("_", 1)[0]
        match = H1_RE.search(path.read_text(encoding="utf-8"))
        titles[key] = _plain(match.group(1)) if match else ""
    return titles


def _expand(numlist: str) -> list[str]:
    """'13、14' -> ['13','14']; '25–27' -> ['25','26','27']; '18b' stays as is."""
    nums = re.findall(_NUM, numlist)
    out: list[str] = []
    seps = re.split(_NUM, numlist)[1:-1]
    for i, num in enumerate(nums):
        if i and re.search(r"–|—|-|~|至|到", seps[i - 1]) and num.isdigit() and out and out[-1].isdigit():
            out.extend(f"{k:02d}" for k in range(int(out[-1]) + 1, int(num) + 1))
        else:
            out.append(num.zfill(2) if num.isdigit() else num.zfill(3))
    return out


def check_chips(path: Path, html: str, titles: dict[str, dict[str, str]], listing: list[str]) -> list[str]:
    errors: list[str] = []
    rel = path.relative_to(ROOT)
    for match in CHIP_RE.finditer(html):
        track = XREF_TRACKS[match.group(1)]
        number = match.group("n")
        number = number.zfill(2) if number.isdigit() else number.zfill(3)
        named = match.group("t").strip()
        target = titles[track]
        if number not in target:
            errors.append(f"{rel}: chip ↗ {match.group(1)} · {number} → no such lesson in {track}")
        elif named and not _same_topic(named, target[number]):
            errors.append(f"{rel}: chip ↗ {match.group(1)} · {number} {named} but that lesson is 《{target[number]}》")
        else:
            listing.append(f"{rel}\t{track} {number}\t《{target.get(number, '')}》\tchip: {named}")
    return errors


def check_xrefs(path: Path, text: str, own_track: str, titles: dict[str, dict[str, str]], listing: list[str]) -> list[str]:
    errors: list[str] = []
    rel = path.relative_to(ROOT)
    masked = text
    for match in XREF_RE.finditer(text):
        track = XREF_TRACKS[match.group(1)]
        target = titles[track]
        numbers = _expand(match.group("a") or match.group("b"))
        named = match.group("t1") or match.group("t2")
        for number in numbers:
            context = text[max(0, match.start() - 20): match.end() + 20].replace("\n", " ")
            if number not in target:
                errors.append(f"{rel}: xref 《{match.group(1)}》{number} → no such lesson in {track} … {context} …")
                continue
            # Untitled references cannot be checked exactly; flag the ones whose context shares no word with
            # the target title ("?") so a human reads those first.
            near = text[max(0, match.start() - 30): match.start()] + text[match.end(): match.end() + 30]
            flag = "" if named or _bigrams(near) & _bigrams(target[number]) else "?"
            listing.append(f"{flag}{rel}\t{track} {number}\t《{target[number]}》\t… {context} …")
            if not named or len(numbers) != 1:
                continue
            if match.group("t1"):
                # 《…》 presents itself as the exact title.
                bad = _head(named) != _head(target[number]) and _head(named) not in _head(target[number])
            else:
                # 「…」 is usually a quoted idea from that lesson: it must at least share a word with the title.
                bad = not _same_topic(named, target[number])
            if bad:
                errors.append(f"{rel}: xref 《{match.group(1)}》{number}「{named}」 but that lesson is 《{target[number]}》")
        masked = masked[: match.start()] + " " * (match.end() - match.start()) + masked[match.end():]
    own = titles.get(own_track, {})
    for match in LOCAL_XREF_RE.finditer(masked):
        number = match.group("a")
        number = number.zfill(2) if number.isdigit() else number.zfill(3)
        named = match.group("t1")
        # A preceding track name (e.g. 「《心理学》第 06 课《…》」 for a non-finance track) means this is not local.
        before = masked[max(0, match.start() - 3): match.start()]
        if "》" in before or number not in own:
            continue
        if _head(named) != _head(own[number]) and _head(named) not in _head(own[number]):
            errors.append(f"{rel}: local xref 第 {number} 课《{named}》 but lesson {number} is 《{own[number]}》")
    return errors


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
    arguments.add_argument(
        "--list-xrefs",
        action="store_true",
        help="print every resolved free-text cross-reference with the target lesson's title, for a human read",
    )
    arguments.add_argument(
        "--xrefs-only",
        action="store_true",
        help="run only the free-text cross-reference check (fast; no node, no link or step-pill checks)",
    )
    options = arguments.parse_args()
    pages = sorted(path for folder in LESSON_DIRS for path in folder.glob("*.html"))
    parsed = {path: parse(path) for path in pages}
    errors: list[str] = []
    warnings: list[str] = []

    titles = {track: track_titles(track) for track in set(XREF_TRACKS.values())}
    listing: list[str] = []
    for track in XREF_SCAN:
        folder = ROOT / "all_lessons" / track / "lessons"
        for path in sorted(folder.glob("*.html")):
            page = parsed.get(path) or parse(path)
            errors.extend(check_xrefs(path, "".join(page.visible_text), track, titles, listing))
            errors.extend(check_chips(path, path.read_text(encoding="utf-8"), titles, listing))

    if options.xrefs_only:
        print(f"free-text cross-references resolved: {len(listing)}")
        for line in listing if options.list_xrefs else []:
            print(f"XREF {line}")
        for error in errors:
            print(f"ERROR {error}", file=sys.stderr)
        print(f"errors: {len(errors)}")
        return 1 if errors else 0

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
    print(f"free-text cross-references resolved: {len(listing)}")
    if options.list_xrefs:
        for line in listing:
            print(f"XREF {line}")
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
