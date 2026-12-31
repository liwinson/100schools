"""Shared, unit-based vector drawing primitives for print and reflow editions.

All coordinates originate in the top left. A Plate keeps native text and
vectors in the PDF, and supplies a self-contained SVG for a browser or EPUB.
"""

import os
from functools import lru_cache
from html import escape
from math import cos, hypot, pi, sin
from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont

# Identical builds carry the chapter edition date in the PDF metadata.
os.environ.setdefault("SOURCE_DATE_EPOCH", "1798677015")
HERE = Path(__file__).resolve().parent
OUT = Path(os.getenv("SCHOOLS_OUTPUT", HERE.parents[1])).resolve()
FONTS = Path(os.getenv("SCHOOLS_FONTS", "/usr/share/fonts/truetype"))
BOOK = "what-moves-together-chapter-1"
KIT = "chapter-1-paper-kit"
FILES = {
    "body": "open-sans/OpenSans-Regular.ttf",
    "semi": "open-sans/OpenSans-Semibold.ttf",
    "bold": "open-sans/OpenSans-Bold.ttf",
    "display": "noto/NotoSerifDisplay-Bold.ttf",
    "story": "noto/NotoSerif-Regular.ttf",
    "heading": "noto/NotoSerif-Bold.ttf",
    "italic": "noto/NotoSerif-Italic.ttf",
    "headitalic": "noto/NotoSerif-BoldItalic.ttf",
    "code": "dejavu/DejaVuSansMono.ttf",
    "sym": "dejavu/DejaVuSans.ttf",
}
for key, file in FILES.items():
    fm.registerFont(TTFont("HS" + key, str(FONTS / file)))

# The colour also has a second cue: dots and solid lines, diamonds and dashes.
INK = "#122F3D"
DARK = "#103842"
DEEP = "#0B2831"
MUTED = "#445F68"
TEAL = "#006863"
GREEN = "#B7E3D7"
MINT = "#E4F3EC"
BLUE = "#105B91"
PALE = "#D4EAF9"
RUST = "#9C3C0D"
PEACH = "#FFE1BF"
GOLD = "#FFB840"
SLATE = "#698185"
GRID = "#A4BABB"
HAZE = "#EAF0EF"
NEUTRAL = "#F0F2EB"
WHITE = "#FFFFFF"
BUTTER = "#FFF2D2"
BRICK = "#813808"
SEAM = "#2B4B54"
PAPER = "#FFFDF6"
W, H = 396.0, 612.0
PW = 330.0


@lru_cache(maxsize=None)
def colour(s):
    return HexColor(s)


def font(s):
    return "HS" + s


@lru_cache(maxsize=None)
def face_for(c, key):
    if ord(c) in fm.getFont(font(key)).face.charWidths:
        return key
    assert ord(c) in fm.getFont(font("sym")).face.charWidths, (c, key)
    return "sym"


@lru_cache(maxsize=15000)
def runs(txt, key, size):
    result = []
    for ch in txt:
        k = face_for(ch, key)
        if result and result[-1][0] == k:
            result[-1][1] += ch
        else:
            result.append([k, ch])
    return [(k, t, fm.stringWidth(t, font(k), size)) for k, t in result]


def width(txt, key, size):
    return sum(r[2] for r in runs(str(txt), key, size))


def fmt(n):
    return f"{float(n):.3f}".rstrip("0").rstrip(".") or "0"


def nstr(n):
    return str(int(n)) if n == int(n) else str(n)


def area(x, h):
    return ((x * (3 - h), (10 - x) * (3 - h)), (x * h, (10 - x) * h))


def mystery(v):
    """All stacks with these 12 given pair sums and T[2,2,1] = v."""
    a, b = (v, 20 - v), (18 - v, v - 8)
    return ((a, b), (b, a))


class Plate:
    def __init__(self, h, w=PW):
        self.w, self.h = w, h
        self.ops = []
        self.links = []

    def t(self, x, y, s, sz=12, face="body", fill=INK, anchor="mid"):
        s = str(s)
        leng = width(s, face, sz)
        left = x - {"left": 0, "mid": 0.5, "right": 1}[anchor] * leng
        for k, word, ww in runs(s, face, sz):
            self.ops.append(("T", (left, y, word, sz, k, fill, ww)))
            left += ww
        return leng

    def label(self, x, y, s, col=TEAL, align="left", sz=10.5):
        return self.t(x, y, str(s).upper(), sz, "bold", col, align)

    def line(self, x, y, u, v, col=GRID, sw=0.65, dash=()):
        self.ops.append(("L", (x, y, u, v, col, sw, tuple(dash))))

    def rect(self, x, y, w, h, fill=WHITE, edge=None, sw=0.8, r=0):
        assert w >= 0 and h >= 0
        self.ops.append(("R", (x, y, w, h, fill, edge, sw, r)))

    def poly(self, pts, fill=INK, edge=None, sw=0.8):
        self.ops.append(("P", (list(pts), fill, edge, sw)))

    def curve(self, a, b, c, d, col=INK, sw=0.9, dash=()):
        self.ops.append(("C", (a, b, c, d, col, sw, tuple(dash))))

    def oval(self, x, y, a, b, fill=None, edge=INK, sw=1):
        self.ops.append(("O", (x, y, a, b, fill, edge, sw)))

    def dot(self, x, y, r=3, c=INK, outline=None, sw=1):
        self.oval(x, y, r, r, c, outline, sw)

    def point(self, x, y, left=True, r=4, stroke=WHITE, sw=1.2):
        if left:
            self.dot(x, y, r, BLUE, stroke, sw)
        else:
            r *= 1.24
            self.poly([(x - r, y), (x, y - r), (x + r, y), (x, y + r)], RUST, stroke, sw)

    def star(self, x, y, r=6, c=RUST, turned=False):
        if turned:
            r = -r
        self.poly(
            [
                (x + a * sin(pi * i / 5), y - a * cos(pi * i / 5))
                for i in range(10)
                for a in (r if i % 2 == 0 else r * 0.447,)
            ],
            c,
        )

    def stars(self, x, y, r=5.8, col=TEAL, col2=RUST):
        self.star(x, y, r, col)
        self.star(x + 2.5 * r, y, r, col2)

    def head(self, x, y, dx, dy, col=TEAL, sw=1.35, k=5):
        norm = hypot(dx, dy)
        dx /= norm
        dy /= norm
        for s in (-1, 1):
            self.line(x, y, x - dx * k + s * dy * k * 0.69, y - dy * k - s * dx * k * 0.69, col, sw)

    def arrow(self, x, y, u, v, col=TEAL, sw=1.35, k=5, both=False):
        self.line(x, y, u, v, col, sw)
        self.head(u, v, u - x, v - y, col, sw, k)
        if both:
            self.head(x, y, x - u, y - v, col, sw, k)

    def add(self, plate, x=0, y=0, k=1):
        self.ops.append(("A", (plate, x, y, k)))

    def link(self, page, x, y, w, h):
        self.links.append((page, x, y, w, h))

    def dim(self, x, u, y, label, col=INK, sz=11.8):
        tx = (x + u) / 2
        w = width(label, "semi", sz) / 2 + 5
        if tx - x > w + 0.5:
            self.line(x, y, tx - w, y, SLATE, 0.8)
            self.line(tx + w, y, u, y, SLATE, 0.8)
        for end in (x, u):
            self.line(end, y - 2.2, end, y + 2.2, SLATE, 0.8)
        self.t(tx, y + 0.34 * sz, label, sz, "semi", col)

    def vdim(self, x, y, v, label, col=TEAL, sz=11.5):
        self.line(x, y, x, v, SLATE, 0.8)
        for end in (y, v):
            self.line(x - 2.2, end, x + 2.2, end, SLATE, 0.8)
        self.t(x - 4, (y + v) / 2 + 0.34 * sz, label, sz, "semi", col, "right")

    def native(self, c, x=0, y=0, scale=1, pageh=H):
        # Positive y is down on the plate. Flip for each individual text run.
        c.saveState()
        c.translate(x, pageh - y)
        c.scale(scale, -scale)
        c.setLineCap(1)
        c.setLineJoin(1)
        self._native(c)
        c.restoreState()
        for page, a, b, w, h in self.links:
            c.linkRect(
                "Go to page " + str(page),
                "p" + str(page),
                (
                    x + scale * a,
                    pageh - y - scale * (b + h),
                    x + scale * (a + w),
                    pageh - y - scale * b,
                ),
                relative=0,
                thickness=0,
            )

    def _native(self, c):
        def paint(fill, stroke, sw=1, dash=()):
            if fill:
                c.setFillColor(colour(fill))
            if stroke:
                c.setStrokeColor(colour(stroke))
                c.setLineWidth(sw)
                c.setDash(dash)

        for op, a in self.ops:
            if op == "T":
                x, y, s, sz, k, fill, ww = a
                c.saveState()
                c.scale(1, -1)
                c.setFont(font(k), sz)
                c.setFillColor(colour(fill))
                c.drawString(x, -y, s)
                c.restoreState()
            elif op == "L":
                x, y, u, v, col, sw, d = a
                paint(None, col, sw, d)
                c.line(x, y, u, v)
            elif op == "R":
                x, y, w, h, f, e, l, r = a
                paint(f, e, l)
                if r:
                    c.roundRect(x, y, w, h, r, fill=int(bool(f)), stroke=int(bool(e)))
                else:
                    c.rect(x, y, w, h, fill=int(bool(f)), stroke=int(bool(e)))
            elif op == "P":
                points, f, e, l = a
                paint(f, e, l)
                p = c.beginPath()
                p.moveTo(*points[0])
                for pt in points[1:]:
                    p.lineTo(*pt)
                p.close()
                c.drawPath(p, fill=int(bool(f)), stroke=int(bool(e)))
            elif op == "C":
                start, b, cc, end, col, sw, d = a
                paint(None, col, sw, d)
                c.bezier(*start, *b, *cc, *end)
            elif op == "O":
                x, y, w, h, f, e, l = a
                paint(f, e, l)
                c.ellipse(x - w, y - h, x + w, y + h, fill=int(bool(f)), stroke=int(bool(e)))
            elif op == "A":
                obj, x, y, k = a
                c.saveState()
                c.translate(x, y)
                c.scale(k, k)
                obj._native(c)
                c.restoreState()

    def svg_body(self):
        def style(f, s=None, l=1, d=()):
            opts = f'fill="{f or "none"}"'
            if s:
                opts += f' stroke="{s}" stroke-width="{fmt(l)}"'
            if d:
                opts += ' stroke-dasharray="' + " ".join(fmt(v) for v in d) + '"'
            return opts

        out = []

        def xy(a):
            return " ".join(fmt(v) for v in a)

        for op, a in self.ops:
            if op == "T":
                x, y, s, sz, k, fill, ww = a
                fam = {
                    "story": "Georgia,serif",
                    "heading": "Georgia,serif",
                    "italic": "Georgia,serif",
                    "headitalic": "Georgia,serif",
                    "display": "Georgia,serif",
                    "code": "monospace",
                }.get(k, "Arial,sans-serif")
                weight = (
                    700
                    if k in ["bold", "heading", "display", "headitalic"]
                    else (600 if k == "semi" else 400)
                )
                ital = ' font-style="italic"' if k in ("italic", "headitalic") else ""
                out.append(
                    f'<text x="{fmt(x)}" y="{fmt(y)}" font-size="{fmt(sz)}" font-weight="{weight}" font-family="{fam}" fill="{fill}"{ital} textLength="{fmt(ww)}" lengthAdjust="spacingAndGlyphs" xml:space="preserve">{escape(s)}</text>'
                )
            elif op == "L":
                x, y, u, v, col, l, d = a
                out.append(f'<path d="M{xy((x, y))}L{xy((u, v))}" {style(None, col, l, d)}/>')
            elif op == "R":
                x, y, w, h, f, e, l, r = a
                out.append(
                    f'<rect x="{fmt(x)}" y="{fmt(y)}" width="{fmt(w)}" height="{fmt(h)}" rx="{fmt(r)}" {style(f, e, l)}/>'
                )
            elif op == "P":
                pts, f, e, l = a
                points = " ".join(map(xy, pts))
                out.append(f'<polygon points="{points}" {style(f, e, l)}/>')
            elif op == "C":
                p, q, r, s, col, l, d = a
                out.append(f'<path d="M{xy(p)}C{xy(q + r + s)}" {style(None, col, l, d)}/>')
            elif op == "O":
                x, y, a1, b1, f, e, l = a
                out.append(
                    f'<ellipse cx="{fmt(x)}" cy="{fmt(y)}" rx="{fmt(a1)}" ry="{fmt(b1)}" {style(f, e, l)}/>'
                )
            elif op == "A":
                obj, x, y, k = a
                out.append(
                    f'<g transform="translate({xy((x, y))}) scale({fmt(k)})">{obj.svg_body()}</g>'
                )
        return "".join(out)

    def svg(self, alt=""):
        return (
            f'<svg viewBox="0 0 {fmt(self.w)} {fmt(self.h)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="{escape(alt, quote=True)}" stroke-linecap="round" stroke-linejoin="round"><title>{escape(alt)}</title>'
            + self.svg_body()
            + "</svg>"
        )

    def textboxes(self, tx=0, ty=0, s=1):
        for op, a in self.ops:
            if op == "T":
                x, y, t, sz, face, fg, w = a
                if t.strip():
                    yield (
                        tx + s * x,
                        ty + s * (y - 0.78 * sz),
                        tx + s * (x + w),
                        ty + s * (y + 0.19 * sz),
                        t,
                        face,
                        fg,
                    )
            if op == "A":
                obj, x, y, k = a
                yield from obj.textboxes(tx + x * s, ty + y * s, s * k)
