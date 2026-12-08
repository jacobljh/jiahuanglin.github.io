"""Turn one lesson page into one EPUB chapter.

EPUB content documents must be well-formed XML, and the source pages are
HTML5 — 9,893 unclosed void tags across the corpus, plus bare ampersands.
Rather than patch that with regexes, we run the source through Python's
tolerant HTML parser and re-serialise as XHTML. ``convert_charrefs`` is left
on, so entities arrive as real characters and are re-escaped correctly on the
way out; ``<pre>`` and ``<code>`` round-trip cleanly through that.

The same pass strips what a book does not want (the sticky breadcrumb bar,
the prev/next footer, every ``<script>``, every control the reader cannot
operate) and swaps each ``<canvas>`` for the images ``render.py`` produced.
"""

from __future__ import annotations

import html
import posixpath
import re
from dataclasses import dataclass, field
from html.parser import HTMLParser
from pathlib import Path

CJK_RE = re.compile(r"[\u3400-\u9fff\uff00-\uffef]")

VOID = {
    "area", "base", "br", "col", "embed", "hr", "img", "input",
    "link", "meta", "param", "source", "track", "wbr",
}

# Elements dropped with their entire subtree, matched as (tag, required class).
# A class of None matches the tag regardless of class.
DROP_RULES: list[tuple[str, str | None]] = [
    ("script", None),
    ("style", None),
    ("noscript", None),
    ("header", "topnav"),      # sticky breadcrumb bar; the e-reader has its own nav
    ("footer", "lesson-nav"),  # prev/next links; likewise
    ("div", "controls"),       # sliders and buttons the reader cannot touch
    ("div", "kpi-grid"),       # live readouts — re-emitted with captured values
    ("div", "readout"),
    ("button", None),
    # Not every widget uses the standard .widget > .controls shell; some build
    # their own knob containers. Dropping the controls themselves catches those.
    ("input", None),
    ("select", None),
    ("textarea", None),
]

# A <label> wrapping a control is all caption for something the reader cannot
# operate ("usage: [====]"), so it goes with the control rather than being left
# behind as a dangling fragment. Labels do not nest, so a non-greedy match is safe.
_CONTROL_LABEL = re.compile(
    r"<label\b[^>]*>(?:(?!</label>).)*?</label>", re.S | re.I
)


_TABLE = re.compile(r"<table\b([^>]*)>(.*?)</table>", re.S | re.I)


def mark_wide_tables(source: str, min_cols: int = 6) -> str:
    """Tag tables with many columns so the stylesheet can constrain them.

    97.8% of the corpus's 1,829 tables have five columns or fewer and lay out
    fine. The remaining 40 hold their natural min-content width — one is 845 px
    — which overflows the page horizontally once the text column drops below
    that, and e-ink cannot scroll sideways to recover it. Those need
    ``table-layout: fixed``; applying it to everything would flatten the
    natural column proportions of the other 1,789.
    """

    def repl(m: re.Match[str]) -> str:
        attrs, body = m.group(1), m.group(2)
        rows = re.findall(r"<tr\b.*?</tr>", body, re.S | re.I)
        cols = max((len(re.findall(r"<t[dh]\b", r, re.I)) for r in rows), default=0)
        if cols < min_cols:
            return m.group(0)
        if re.search(r'\bclass="', attrs):
            attrs = re.sub(r'\bclass="', 'class="wide-table ', attrs, count=1)
        else:
            attrs += ' class="wide-table"'
        return f"<table{attrs}>{body}</table>"

    return _TABLE.sub(repl, source)


def open_details(source: str) -> str:
    """E-readers cannot click a <details> open, and some hide its body. Self-check answers and "show the logic"
    boxes live in <details>, so flatten each into a plain block: the summary becomes a bold lead line."""
    source = re.sub(r"<details\b[^>]*>", '<div class="details">', source, flags=re.I)
    source = re.sub(r"</details\s*>", "</div>", source, flags=re.I)
    source = re.sub(r"<summary\b[^>]*>", '<p class="summary"><strong>', source, flags=re.I)
    return re.sub(r"</summary\s*>", "</strong></p>", source, flags=re.I)


def strip_control_labels(source: str) -> str:
    def repl(m: re.Match[str]) -> str:
        block = m.group(0)
        return "" if re.search(r"<(input|select|textarea)\b", block, re.I) else block

    return _CONTROL_LABEL.sub(repl, source)

# HTML5 lets a great many end tags be implied — a <p> left open until the next
# block, an <li> closed by the following <li>. The source pages use that
# freedom (one lesson has 39 <p> and 38 </p>), and HTMLParser is a tokeniser
# that reports exactly what it sees, so serialising its stream directly yields
# unbalanced, non-well-formed XML. This maps "opening this tag" to "close any
# of these that are still open", which is enough to rebalance the corpus.
_CLOSES_P = {
    "address", "article", "aside", "blockquote", "details", "div", "dl",
    "fieldset", "figcaption", "figure", "footer", "form", "h1", "h2", "h3",
    "h4", "h5", "h6", "header", "hgroup", "hr", "main", "menu", "nav", "ol",
    "p", "pre", "section", "table", "ul",
}

AUTO_CLOSE: dict[str, set[str]] = {t: {"p"} for t in _CLOSES_P}
AUTO_CLOSE["li"] = {"li", "p"}
AUTO_CLOSE["dt"] = AUTO_CLOSE["dd"] = {"dt", "dd", "p"}
AUTO_CLOSE["tr"] = {"td", "th", "tr", "p"}
AUTO_CLOSE["td"] = AUTO_CLOSE["th"] = {"td", "th", "p"}
AUTO_CLOSE["tbody"] = {"td", "th", "tr", "thead", "p"}
AUTO_CLOSE["tfoot"] = {"td", "th", "tr", "tbody", "p"}
AUTO_CLOSE["option"] = {"option"}

# HTML elements the lessons use inside SVG <text>, mapped to SVG equivalents.
# None means "drop it": SVG text has no line wrapping, so <br> cannot be honoured.
SVG_TEXT_SUBSTITUTE = {
    "em": 'font-style="italic"',
    "i": 'font-style="italic"',
    "strong": 'font-weight="bold"',
    "b": 'font-weight="bold"',
    "code": 'font-family="monospace"',
    "span": "",
    "sub": 'baseline-shift="sub" font-size="smaller"',
    "sup": 'baseline-shift="super" font-size="smaller"',
    "br": None,
}

# Captions under each frame of a swept widget.
FRAME_LABELS = {
    "en": {"default": "as shown", "min": "swept low", "max": "swept high"},
    "zh": {"default": "默认值", "min": "滑块拨到最低", "max": "滑块拨到最高"},
}


@dataclass
class Chapter:
    """One transformed lesson, ready to be written into the package."""

    filename: str
    title: str
    kicker: str
    body: str
    images: list[Path] = field(default_factory=list)


# 65 lessons contain bare '<' in maths and code — "\prod_{j<i}(1 - a_j)",
# "if (nr<n && ...)". A tokeniser reads those as elements and swallows the rest
# of the line into attributes, producing garbage that is not well-formed XML.
#
# Shape alone cannot separate them: "<n " is indistinguishable from a real tag
# with attributes. So the test is whether the name is an element that actually
# exists. Anything else is text the author meant literally.
_ELEMENTS = {
    # HTML
    "a", "abbr", "address", "area", "article", "aside", "audio", "b", "base",
    "bdi", "bdo", "blockquote", "body", "br", "button", "canvas", "caption",
    "cite", "code", "col", "colgroup", "data", "datalist", "dd", "del",
    "details", "dfn", "dialog", "div", "dl", "dt", "em", "embed", "fieldset",
    "figcaption", "figure", "footer", "form", "h1", "h2", "h3", "h4", "h5",
    "h6", "head", "header", "hgroup", "hr", "html", "i", "iframe", "img",
    "input", "ins", "kbd", "label", "legend", "li", "link", "main", "map",
    "mark", "menu", "meta", "meter", "nav", "noscript", "object", "ol",
    "optgroup", "option", "output", "p", "param", "picture", "pre", "progress",
    "q", "rp", "rt", "ruby", "s", "samp", "script", "section", "select",
    "slot", "small", "source", "span", "strong", "style", "sub", "summary",
    "sup", "table", "tbody", "td", "template", "textarea", "tfoot", "th",
    "thead", "time", "title", "tr", "track", "u", "ul", "var", "video", "wbr",
    # SVG subset the lessons draw with
    "circle", "clippath", "defs", "desc", "ellipse", "feblend", "fegaussianblur",
    "filter", "foreignobject", "g", "image", "line", "lineargradient", "marker",
    "mask", "path", "pattern", "polygon", "polyline", "radialgradient", "rect",
    "stop", "svg", "symbol", "text", "textpath", "tspan", "use",
}

_TAGLIKE = re.compile(r"</?([a-zA-Z][a-zA-Z0-9:._-]*)(?=[\s/>])|<!--|<!|<\?")

# HTMLParser lower-cases attribute names, which is correct for HTML and wrong
# for SVG, where they are case-sensitive. A lower-cased "viewbox" is simply not
# viewBox, so the graphic loses its coordinate system and stops scaling. These
# five are the only camelCase attributes the corpus uses — 391 viewBox and 148
# each of the marker attributes.
# The inline SVGs paint themselves with the site's custom properties —
# 3,412 var() references across 246 graphics. The e-ink stylesheet deliberately
# defines no custom properties (older Kobo firmware does not resolve var()
# dependably), so every one of those would resolve to nothing and the diagram
# would lose its colours. Substituting literals at build time is renderer-proof.
#
# The palette is remapped to greys rather than merely desaturated: e-ink shows
# 16 levels, so the semantic trio (ok / warn / bad) is spread across the range
# far enough to stay distinguishable side by side in one figure.
CSS_VAR_LITERALS = {
    "text": "#1a1a1a",
    "text-mute": "#555555",
    "text-dim": "#8a8a8a",
    "border": "#bbbbbb",
    "accent": "#2b2b2b",
    "accent-2": "#6b6b6b",
    "accent-soft": "#ededed",
    "ok": "#6f6f6f",
    "warn": "#9a9a9a",
    "bad": "#141414",
    "cyan": "#5a5a5a",
    "amber": "#8f8f8f",
    "green": "#6f6f6f",
    "red": "#141414",
    "bg": "#ffffff",
    "bg-elev": "#fafafa",
    "bg-soft": "#f1f1f1",
    "code-bg": "#f2f2f2",
    "mono": '"Courier New", monospace',
    "sans": "serif",
}

# Elements whose content model is phrasing-only; a flow element inside one of
# these is invalid even though browsers render it.
_PHRASING = {"span", "em", "strong", "a", "code", "b", "i", "sub", "sup",
             "small", "abbr", "cite", "kbd", "samp", "var", "q", "s", "u"}

_VAR_RE = re.compile(r"var\(\s*--([a-z0-9-]+)\s*(?:,[^)]*)?\)", re.I)


def resolve_css_vars(value: str) -> str:
    """Replace var(--x) with a literal, leaving unknown names untouched."""
    return _VAR_RE.sub(
        lambda m: CSS_VAR_LITERALS.get(m.group(1).lower(), m.group(0)), value
    )


SVG_ATTR_CASE = {
    "viewbox": "viewBox",
    "refx": "refX",
    "refy": "refY",
    "markerwidth": "markerWidth",
    "markerheight": "markerHeight",
    "preserveaspectratio": "preserveAspectRatio",
    "gradientunits": "gradientUnits",
    "gradienttransform": "gradientTransform",
    "patternunits": "patternUnits",
    "clippathunits": "clipPathUnits",
    "markerunits": "markerUnits",
    "spreadmethod": "spreadMethod",
    "startoffset": "startOffset",
    "textlength": "textLength",
    "lengthadjust": "lengthAdjust",
    "stddeviation": "stdDeviation",
}


def escape_stray_lt(source: str) -> str:
    out: list[str] = []
    i = 0
    while True:
        j = source.find("<", i)
        if j < 0:
            out.append(source[i:])
            return "".join(out)
        out.append(source[i:j])
        m = _TAGLIKE.match(source, j)
        name = m.group(1) if m and m.group(1) else None
        real = m is not None and (name is None or name.lower() in _ELEMENTS)
        out.append("<" if real else "&lt;")
        i = j + 1


def _cls(attrs: dict[str, str]) -> set[str]:
    return set((attrs.get("class") or "").split())


class LessonTransformer(HTMLParser):
    def __init__(
        self,
        widgets: list,
        link_map: dict[Path, str],
        lesson_dir: Path,
        keep_lang: str | None = None,
    ) -> None:
        super().__init__(convert_charrefs=True)
        self.widgets = {w.index: w for w in widgets}
        self.link_map = link_map
        self.lesson_dir = lesson_dir
        self.lang = (keep_lang or "en")[:2]
        # For the 36 bilingual pages: keep one language, drop the other.
        self.drop_class = {"en": "zh", "zh": "en"}.get(self.lang)

        self.out: list[str] = []
        self.images: list[Path] = []
        self.title = ""
        self.kicker = ""

        self._stack: list[str] = []
        self._svg_subst: list[str] = []
        self._skip_tag: str | None = None
        self._skip_depth = 0
        self._canvas_i = 0
        self._in_body = False
        self._capture: str | None = None
        self._captured: list[str] = []
        self._suppress_a = 0

    # -- helpers ---------------------------------------------------------
    def _emit(self, s: str) -> None:
        if self._in_body and not self._skip_tag:
            self.out.append(s)

    def _auto_close(self, tag: str) -> None:
        """Emit the end tags HTML5 would have implied before opening ``tag``."""
        closers = AUTO_CLOSE.get(tag)
        if not closers:
            return
        while self._stack and self._stack[-1] in closers:
            self._emit(f"</{self._stack.pop()}>")

    def _push(self, tag: str, markup: str) -> None:
        self._auto_close(tag)
        self._emit(markup)
        if tag not in VOID:
            self._stack.append(tag)

    def _pop(self, tag: str) -> None:
        """Close ``tag``, closing anything still open inside it on the way.

        A stray end tag with no matching open element is dropped rather than
        emitted — writing it out would guarantee malformed XML.
        """
        if tag not in self._stack:
            return
        while self._stack:
            top = self._stack.pop()
            self._emit(f"</{top}>")
            if top == tag:
                break

    def _should_drop(self, tag: str, attrs: dict[str, str]) -> bool:
        classes = _cls(attrs)
        if self.drop_class and self.drop_class in classes:
            return True
        for t, c in DROP_RULES:
            if tag == t and (c is None or c in classes):
                return True
        return False

    def _resolve(self, href: str) -> str | None:
        """Map a source href to a chapter filename, or None if it leaves the book."""
        if href.startswith(("http://", "https://", "mailto:", "#")):
            return href if href.startswith("#") else None
        path, _, frag = href.partition("#")
        if not path:
            return "#" + frag if frag else None
        target = (self.lesson_dir / path).resolve()
        name = self.link_map.get(target)
        if name:
            return name + (("#" + frag) if frag else "")
        return None

    # -- parser callbacks ------------------------------------------------
    def handle_starttag(self, tag, attrs_list):
        attrs = {k: (v or "") for k, v in attrs_list}

        if self._skip_tag:
            if tag == self._skip_tag and tag not in VOID:
                self._skip_depth += 1
            return

        if tag == "body":
            self._in_body = True
            return
        if not self._in_body:
            if tag == "title":
                self._capture = "title"
                self._captured = []
            return

        # 19 lessons put HTML inside an SVG <text> — "<em>both</em> just rows".
        # Two things go wrong with that. In an HTML page it is worse than it
        # looks: <em> is on the HTML5 foreign-content breakout list, so the
        # parser closes the <svg> right there and the rest of the graphic spills
        # into the page as body text. In XHTML there is no breakout, but the
        # element inherits the SVG namespace, becomes an unknown SVG element,
        # and renderers drop it *and its text*. Mapping to <tspan> keeps the
        # words and the emphasis, and is valid SVG either way.
        if ("svg" in self._stack) and tag in SVG_TEXT_SUBSTITUTE:
            repl = SVG_TEXT_SUBSTITUTE[tag]
            if repl is None:
                return  # <br> has no meaning inside SVG text
            self._push("tspan", f"<tspan {repl}>" if repl else "<tspan>")
            self._svg_subst.append(tag)
            return

        # Several lessons build a fraction with `p(x)<hr/>q(x)` inside an
        # inline-block span. It renders, but <hr> is flow content and is not
        # allowed inside phrasing content, so EPUB rejects it. A styled span
        # draws the same rule and is valid.
        if tag == "hr" and any(t in _PHRASING for t in self._stack):
            self._emit('<span class="frac-bar"></span>')
            return

        if tag == "canvas":
            self._emit_widget()
            self._skip_tag, self._skip_depth = "canvas", 1
            return

        if self._should_drop(tag, attrs):
            if tag in VOID:
                return
            self._skip_tag, self._skip_depth = tag, 1
            return

        if tag == "a":
            resolved = self._resolve(attrs.get("href", ""))
            if resolved is None:
                # Points outside this volume. Keep the words, lose the link —
                # a dead href raises a visible error toast on Kobo.
                self._push("span", '<span class="xref">')
                self._suppress_a += 1
                return
            attrs["href"] = resolved

        if tag in ("h1", "p") and (tag == "h1" or "kicker" in _cls(attrs)):
            self._capture = "h1" if tag == "h1" else "kicker"
            self._captured = []

        self._push(tag, self._open(tag, attrs))

    def handle_startendtag(self, tag, attrs_list):
        attrs = {k: (v or "") for k, v in attrs_list}
        if self._skip_tag or not self._in_body:
            return
        if self._should_drop(tag, attrs):
            return
        # Self-closing tags never reach handle_starttag, so the SVG and
        # phrasing substitutions have to be applied here too — `<br/>` inside
        # an SVG <text> is exactly the case that slipped through.
        if "svg" in self._stack and tag in SVG_TEXT_SUBSTITUTE:
            repl = SVG_TEXT_SUBSTITUTE[tag]
            if repl is None:
                return
            self._emit(f"<tspan {repl}></tspan>" if repl else "<tspan></tspan>")
            return
        if tag == "hr" and any(t in _PHRASING for t in self._stack):
            self._emit('<span class="frac-bar"></span>')
            return
        self._emit(self._open(tag, attrs, self_close=True))

    def handle_endtag(self, tag):
        if self._skip_tag:
            # An unclosed element inside a dropped subtree would otherwise
            # swallow the rest of the page. These three always end it.
            if tag in ("main", "body", "html"):
                self._skip_tag, self._skip_depth = None, 0
            elif tag == self._skip_tag:
                self._skip_depth -= 1
                if self._skip_depth <= 0:
                    self._skip_tag = None
            return
        if tag == "body":
            self._in_body = False
            return
        if not self._in_body:
            if tag == "title" and self._capture == "title":
                self.title = "".join(self._captured).strip()
                self._capture = None
            return

        if self._capture in ("h1", "kicker") and tag in ("h1", "p"):
            text = "".join(self._captured).strip()
            if self._capture == "h1":
                self.title = text or self.title
            else:
                self.kicker = text
            self._capture = None

        if self._svg_subst and tag == self._svg_subst[-1] and "svg" in self._stack:
            self._svg_subst.pop()
            self._pop("tspan")
            return

        if tag == "a" and self._suppress_a:
            self._suppress_a -= 1
            self._pop("span")
            return

        if tag in VOID:
            return
        self._pop(tag)

    def handle_data(self, data):
        # Must respect the skip state: on bilingual pages the <h1> holds an
        # .en span and a .zh span, and capturing through the dropped one would
        # put both languages in the chapter title and the table of contents.
        if self._capture is not None and not self._skip_tag:
            self._captured.append(data)
        if not self._in_body:
            return
        self._emit(html.escape(data, quote=False))

    def handle_comment(self, data):
        pass

    # -- emission --------------------------------------------------------
    def _open(self, tag: str, attrs: dict[str, str], self_close: bool = False) -> str:
        drop_attrs = {"onclick", "onchange", "oninput", "onload", "aria-controls",
                      "aria-expanded", "tabindex", "hidden", "data-role", "data-value",
                      "data-metric", "data-world-demo", "contenteditable"}
        parts = [tag]
        # HTML5 switches into the SVG namespace implicitly; XHTML does not, so
        # an inline <svg> without xmlns is invalid EPUB ("element svg not
        # allowed here"). 192 lessons carry inline SVG and only 19 declare it.
        if tag == "svg" and "xmlns" not in attrs:
            parts.append('xmlns="http://www.w3.org/2000/svg"')
        in_svg = tag == "svg" or "svg" in self._stack
        for k, v in attrs.items():
            if k in drop_attrs or k.startswith("on"):
                continue
            if in_svg:
                k = SVG_ATTR_CASE.get(k, k)
            if "var(" in v:
                v = resolve_css_vars(v)
            parts.append(f'{k}="{html.escape(v, quote=True)}"')
        body = " ".join(parts)
        if self_close or tag in VOID:
            return f"<{body}/>"
        return f"<{body}>"

    def _one_lang(self, text: str) -> str:
        """Bilingual pages label some widget readouts as 'English · 中文' in one string; keep this book's half."""
        if " · " not in text or not CJK_RE.search(text) or not re.search(r"[A-Za-z]{2}", text):
            return text
        segs = text.split(" · ")
        if self.lang == "zh":
            keep = [x for x in segs if CJK_RE.search(x) or not re.search(r"[A-Za-z]{2}", x)]
        else:
            keep = [x for x in segs if not CJK_RE.search(x)]
        return " · ".join(keep) if keep else text

    def _emit_widget(self) -> None:
        """Replace one <canvas> with its rendered frames and captured readouts."""
        w = self.widgets.get(self._canvas_i)
        self._canvas_i += 1
        if not w or not w.frames:
            return

        # A <figure> cannot live inside a <p>; close one if the source left it open.
        self._auto_close("figure")
        out = ['<figure class="widget-figure">']
        multi = len(w.frames) > 1
        labels = FRAME_LABELS["zh" if self.lang == "zh" else "en"]
        for f in w.frames:
            self.images.append(f.path)
            out.append(f'<img src="images/{f.path.name}" alt=""/>')
            bits = []
            if multi:
                bits.append(labels.get(f.kind, f.kind))
            if f.caption:
                bits.append(html.escape(self._one_lang(f.caption), quote=False))
            if bits:
                out.append(f'<p class="frame-label">{" · ".join(bits)}</p>')
            if f.readouts:
                cells = "".join(
                    f"<tr><th>{html.escape(self._one_lang(k), quote=False)}</th>"
                    f"<td>{html.escape(self._one_lang(v), quote=False)}</td></tr>"
                    for k, v in f.readouts
                )
                out.append(f'<table class="readout-table"><tbody>{cells}</tbody></table>')
        out.append("</figure>")
        self._emit("".join(out))

    def result(self) -> str:
        # Anything the source never closed gets closed here, innermost first.
        while self._stack:
            self.out.append(f"</{self._stack.pop()}>")
        body = "".join(self.out)
        # <main> is the only wrapper worth keeping; collapse stray whitespace runs.
        body = re.sub(r"\n{3,}", "\n\n", body)
        return body.strip()


def transform_lesson(
    path: Path,
    filename: str,
    widgets: list,
    link_map: dict[Path, str],
    keep_lang: str | None = None,
) -> Chapter:
    parser = LessonTransformer(widgets, link_map, path.parent, keep_lang)
    source = strip_control_labels(path.read_text(encoding="utf-8"))
    source = mark_wide_tables(source)
    source = open_details(source)
    parser.feed(escape_stray_lt(source))
    parser.close()
    title = parser.title
    # Page <title> is "01 · Something | Track" — the h1 is cleaner, but fall back.
    if "|" in title:
        title = title.split("|")[0].strip()
    title = re.sub(r"^\d+\s*[·.]\s*", "", title).strip()
    return Chapter(
        filename=filename,
        title=title or path.stem,
        kicker=parser.kicker,
        body=parser.result(),
        images=parser.images,
    )
