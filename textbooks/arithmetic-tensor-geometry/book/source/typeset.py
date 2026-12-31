"""Pocket book, 5.5 × 8.5 inches. One teaching moment per page."""

import re
from dataclasses import dataclass
from functools import lru_cache
from itertools import pairwise

from reportlab.pdfgen.canvas import Canvas

from figures import FIGS
from manuscript import (
    BACK,
    BACK_LEAD,
    BACK_TITLE,
    CHAPTERS,
    CREDIT,
    CREDIT_HEAD,
    LAST,
    NOTATION,
    PAGES,
    SOURCES,
    SUBTITLE,
    TITLE,
    chapter_of,
    spans,
)
from paper import (
    BOOK,
    DARK,
    DEEP,
    GOLD,
    GREEN,
    GRID,
    INK,
    MINT,
    MUTED,
    OUT,
    PAPER,
    PW,
    RUST,
    TEAL,
    H,
    Plate,
    W,
    font,
    width,
)


@dataclass
class Run:
    text: str
    size: float
    font: str
    color: str
    drop: float = 0
    link: int = 0

    @property
    def w(self):
        return width(self.text, self.font, self.size)


def words_for(text, fs, face="body", color=INK, eq=False):
    # A string of connected spans becomes one typographic word. The only
    # accepted line breaks are spaces in the source. Preserve spaces in math.
    out = []
    word = []
    for kind, frag, link in spans(text):
        fontname = {
            "regular": face,
            "bold": "bold",
            "italic": "italic",
            "code": "code",
            "link": "semi",
            "subscript": "story" if eq else "body",
        }[kind]
        c = TEAL if link else (DARK if kind == "code" else color)
        size = fs * ({"code": 0.94, "subscript": 0.71, "italic": 1 if eq else 1.018}.get(kind, 1))
        drop = fs * 0.26 if kind == "subscript" else 0
        for token in re.split("( +)", frag):
            if token == "":
                continue
            if token[0] == " ":
                if word:
                    out.append(word)
                out.append([Run(token, size, fontname, c, drop, link)])
                word = []
            else:
                word.append(Run(token, size, fontname, c, drop, link))
    if word:
        out.append(word)
    return out


def split_lines(text, measure=PW, fs=13.2, face="body", col=INK):
    words = words_for(text, fs, face, col)
    count = len(words)
    lens = [sum(i.w for i in w) for w in words]

    def s(i):
        return "".join(a.text for a in words[i])

    assert len(words) % 2 == 1, (text, words)

    @lru_cache(None)
    def best(i):
        width = 0.0
        opt = None
        for j in range(i, count, 2):
            if j > i:
                width += lens[j - 1]
            width += lens[j]
            slack = measure - width
            if slack < -0.02:
                break
            if j == count - 1:
                pen = (60 if width < measure * 0.2 else 0) if i else 0
                score = pen + 0.025 * (slack / fs) ** 2
                groups = [(i, count)]
            else:
                sub, more = best(j + 2)
                score = sub + (slack / fs) ** 2 + 2.3
                if s(j) in (
                    "=",
                    "×",
                    "÷",
                    "−",
                    "+",
                    "or",
                    "the",
                    "a",
                    "and",
                    "of",
                    "to",
                    "an",
                    "at",
                    "in",
                    "A",
                    "The",
                    "On",
                ):
                    score += 4
                if s(j + 2) in ("=", "×", "÷", "−", "+", "…"):
                    score += 9
                if (
                    len(s(j)) == 1
                    and s(j).isdigit()
                    and s(j + 2) in ("unit", "units", "times", "squares", "square")
                ):
                    score += 8
                if (s(j).endswith(",") and "(" in s(j)) or (s(j).endswith(",") and ")" in s(j + 2)):
                    score += 45
                if s(j) in (
                    "sheet",
                    "Sheet",
                    "page",
                    "row",
                    "column",
                    "order",
                    "rank",
                    "Table",
                    "Copy",
                    "problem",
                    "top",
                    "lower",
                    "bottom",
                    "upper",
                    "T",
                ):
                    score += 20
                if s(j) == "×" or s(j + 2) == "×":
                    score += 14
                if s(j) == "page":
                    score += 70
                if any(r.link for r in words[j]) and any(r.link for r in words[j + 2]):
                    score += 18
                groups = [(i, j + 1)] + more
            if opt is None or opt[0] > score:
                opt = (score, groups)
        if opt is None:
            raise ValueError("Unbreakable word " + s(i))
        return opt

    return [[run for piece in words[i:j] for run in piece] for i, j in best(0)[1]]


def render_line(p, x, y, parts):
    cursor = x
    group = []
    # Combine adjacent text with the same style so a PDF can be searched.
    for r in parts:
        info = r.size, r.font, r.color, r.drop, r.link
        if group and group[-1][0] == info:
            group[-1][1] += r.text
        else:
            group.append([info, r.text])
    for (size, k, c, drop, link), text in group:
        length = p.t(cursor, y + drop, text, size, k, c, "left")
        if link:
            p.link(link, cursor, y - size, length, size * 1.4)
            p.line(cursor, y + 2, cursor + length, y + 2, c, 0.6)
        cursor += length
    return cursor - x


def text_block(text, fs=13.2, measure=PW, face="body", col=INK, leading=None):
    lines = split_lines(text, measure, fs, face, col)
    adv = leading if leading else fs * 1.335
    b = Plate(fs * 1.04 + adv * (len(lines) - 1), measure)
    for i, line in enumerate(lines):
        render_line(b, 0, fs * 0.805 + adv * i, line)
    return b


def equation(s, size=15.5, measure=PW):
    words = words_for(s, size, "story", INK, True)
    runs = [r for w in words for r in w]
    w = sum(i.w for i in runs)
    if w > measure:
        return equation(s, size * measure / w - 0.03, measure)
    obj = Plate(size * 1.27, measure)
    render_line(obj, (measure - w) * 0.5, size * 0.9, runs)
    return obj


def block(which, s, size=13.2, leading=1.335):
    if which == "body":
        return text_block(s, size, leading=size * leading)
    if which == "figure":
        return FIGS[s[0]]()
    if which == "aside":
        tx = text_block(s, size * 0.968, PW - 24, leading=size * (leading - 0.03), col=DARK)
        b = Plate(tx.h + 18)
        b.rect(0, 0, PW, b.h, MINT)
        b.rect(0, 0, 2.35, b.h, TEAL)
        add_block(b, tx, 13, 9)
        return b
    if which == "eq":
        return equation(s, size * 1.16)
    if which == "sub":
        return text_block(s, size * 1.138, face="heading", col=TEAL)
    if which == "map":
        num, title = s
        b = Plate(size * 1.61)
        if num in CHAPTERS:
            b.rect(0, 0, PW, b.h, MINT)
            b.t(5, size * 1.115, title, size * 0.981, "bold", DARK, "left")
        else:
            b.t(21 if num < 48 else 5, size * 1.115, title, size * 0.957, "semi", INK, "left")
        b.t(PW - 11, size * 1.115, f"{num:02}", size * 0.95, "bold", TEAL, "right")
        b.arrow(PW - 6, b.h / 2, PW - 1, b.h / 2, TEAL, 1, 2.6)
        b.line(0, b.h - 0.1, PW, b.h - 0.1, GRID, 0.55)
        b.link(num, 0, -1, PW, b.h + 1)
        return b
    if which == "links":
        b = Plate(21)
        b.line(0, 0, PW, 0)
        for i, (no, label) in enumerate(s):
            b.t(
                0 if not i else PW,
                16,
                label + "  ·  " + str(no),
                10.85,
                "semi",
                TEAL,
                "left" if not i else "right",
            )
            b.link(no, i * PW / 2, 0, PW / 2, 22)
        return b
    raise ValueError(which)


def add_block(p, b, x, y, scale=1):
    p.add(b, x, y, scale)
    for page, l, t, w, h in b.links:
        p.link(page, l * scale + x, t * scale + y, w * scale, h * scale)


def cover_art():
    """One fold in two layers, offset to reveal the horizontal cuts."""
    p = Plate(234, 358)

    # Views of two ruled sheets, lightly folded along their common gutter.
    # The left and right faces are projected separately, so a real crease
    # has a change of direction. Edge seams keep all the squares registered.
    def point(i, j, off=0):
        return (
            52 + 27.6 * i - 12 * j,
            12 + off + (3.9 * i if i <= 6 else 23.4 - 5.65 * (i - 6)) + 20.4 * j,
        )

    def plane(offset, h):
        def pt(i, j):
            return point(i, j, offset)

        def quad(i, j, k, l):
            return [pt(i, j), pt(k, j), pt(k, l), pt(i, l)]

        def push(pts, u, v):
            return [(a + u, b + v) for a, b in pts]

        border = [pt(0, 0), pt(6, 0), pt(10, 0), pt(10, 3), pt(6, 3), pt(0, 3)]
        p.poly(push(border, 4, 8), DEEP)
        p.poly(push(border, 0, 2.6), "#8CBFC0")
        for i, k, top, bottom in [(0, 6, "#F4F3DD", "#A8D6ED"), (6, 10, "#CFEBE2", "#FFD18D")]:
            p.poly(quad(i, 0, k, 3 - h), top)
            p.poly(quad(i, 3 - h, k, 3), bottom)
            for j in [1, 2]:
                p.line(
                    *pt(i, j),
                    *pt(k, j),
                    DARK if j == 3 - h else "#82ACA6",
                    1.08 if j == 3 - h else 0.59,
                )
        for i in range(1, 10):
            if i != 6:
                p.line(*pt(i, 0), *pt(i, 3), "#81AAA9", 0.57)
        p.line(*pt(6, 0), *pt(6, 3), DARK, 1.6, (4, 3))
        if offset:
            for i in (0.3, 0.7):
                p.star(*pt(i, 0.5), 4.8, RUST)
        else:
            p.star(*pt(0.5, 0.5), 6.5, RUST)
        p.poly(border, None, PAPER, 0.8)

    for i in (0, 10):
        for j in (0, 3):
            p.line(*point(i, j, 0), *point(i, j, 116), GREEN, 0.7, (1.5, 3.6))
    plane(116, 2)
    plane(0, 1)
    for j in (0, 3):
        a, b = point(6, j)
        if j == 0:
            p.line(a, b - 20, a, b, GOLD, 1.7, (2.3, 3.3))
            p.dot(a, b - 21, 3.1, GOLD)
        else:
            p.line(a, b, a, b + 116, GOLD, 1.65, (2.3, 3.3))
            for off in (0, 116):
                p.dot(a, b + off, 3.1, GOLD, DARK, 0.8)
    return p


def cover():
    c = Plate(H, W)
    c.rect(0, 0, W, H, DARK)
    c.stars(36, 35, 7.1, GOLD, GOLD)
    c.t(70, 39, "HUNDRED SCHOOLS", 10.5, "bold", PAPER, "left")
    c.t(365, 39, "MATHEMATICS", 10.5, "semi", GREEN, "right")
    c.line(30, 55, 366, 55, "#659994", 0.63)
    c.t(30, 87, "POCKET MATHEMATICS     /     THREE CHAPTERS", 10.2, "bold", GOLD, "left")
    c.t(28, 142, "Arithmetic", 41, "display", PAPER, "left")
    c.t(28, 188, "Tensor Geometry", 37.6, "display", PAPER, "left")
    c.t(31, 226, SUBTITLE, 18.2, "italic", GOLD, "left")
    c.add(cover_art(), 23, 257, 1.025)
    c.line(30, 546, 366, 546, "#659994", 0.6)
    c.t(30, 582, "Loom", 18.5, "heading", PAPER, "left")
    for group in range(3):
        for i in range(3):
            c.dot(278 + group * 33 + i * 9, 576, 3.35, GOLD if group == 1 else GREEN)
        c.rect(271 + group * 33, 568, 32, 16, None, "#659994", 0.65, 7)
    c.link(2, 0, 0, W, H)
    return c


def back():
    c = Plate(H, W)
    c.rect(0, 0, W, H, MINT)
    c.t(33, 49, BACK_TITLE, 25, "display", DARK, "left")
    c.add(text_block(BACK_LEAD, 15.5, PW, "italic", DARK, 21), 33, 69)
    c.add(text_block(BACK, 13.0, PW, "body", INK, 17.7), 33, 129)
    c.rect(0, 224, W, H - 224, DARK)
    c.stars(40, 258, 6.2, GOLD, GOLD)
    c.t(75, 262, CREDIT_HEAD.upper(), 11, "bold", GREEN, "left")
    last = 282
    for s in [CREDIT, NOTATION, SOURCES]:
        ob = text_block(s, 11.63, PW, "body", PAPER, 16.1)
        c.add(ob, 33, last)
        last += ob.h + 16
    assert last <= 558, last
    c.line(33, 563, 363, 563, "#659994", 0.6)
    c.t(33, 585, "Return to contents", 11.2, "semi", GREEN, "left")
    c.link(2, 25, 563, 208, 40)
    c.t(363, 585, str(LAST), 11.2, "bold", GREEN, "right")
    return c


def page_frame(page):
    n = page.n
    d = Plate(H, W)
    a = 30 if n % 2 == 0 else 36
    r = a + PW
    sect = chapter_of(n)
    header = (f"{sect:02}   /   " if sect and n not in CHAPTERS else "") + page.tag.upper()
    d.t(a, 27, header, 10, "bold", TEAL, "left")
    d.t(r, 27, "HUNDRED SCHOOLS", 9.7, "semi", MUTED, "right")
    d.line(a, 38, r, 38, GRID, 0.65)
    if n in CHAPTERS:
        d.line(a, 38, a + 54, 38, TEAL, 2.3)
        for j in range(sect):
            d.dot(a + 65 + j * 9, 38, 2.6, RUST)
    d.link(2, a, 6, PW, 32)
    title_size = min(26.25, PW / width(page.title, "display", 1))
    d.t(a - 0.35, 70, page.title, title_size, "display", INK, "left")
    d.line(a, 573, r, 573, GRID, 0.65)
    d.stars(a + 5.5, 589, 5.6)
    d.t(a + 33, 592.5, "ARITHMETIC TENSOR GEOMETRY", 9.5, "bold", MUTED, "left")
    d.t(r, 592.5, str(n).zfill(2), 11.3, "bold", TEAL, "right")
    d.link(2, a, 573, 230, 35)
    d.link(min(n + 1, LAST), r - 50, 573, 50, 35)
    return d, a


def gap(a, b):
    if a == "map" and b == "map":
        return 0.65
    if a == "sub":
        return 6
    if a == "eq" and b == "eq":
        return 2
    if b in ("sub", "aside") or a == "figure" or b == "figure":
        return 12
    if b == "links":
        return 12
    return 9


def plan(page, fs, leading, scale=1):
    items = [block(k, v, fs, leading) for k, v in page.blocks]
    kinds = [k for k, _ in page.blocks]
    sizes = [scale if k == "figure" else 1 for k in kinds]
    spacing = [gap(a, b) for a, b in pairwise(kinds)]
    return items, [b.h * s for b, s in zip(items, sizes)], spacing, sizes


Y0, Y1 = 88, 555


def interior(page, log=False):
    c, a = page_frame(page)
    avail = Y1 - Y0
    n = page.n
    fs = 13.05
    leading = 1.34
    # Keep a small, discrete set of text sizes across the chapter.
    ranges = [
        (13.1, 1.355, 1),
        (13.1, 1.32, 1),
        (12.75, 1.326, 1),
        (12.5, 1.303, 1),
        (12.2, 1.31, 0.97),
        (12, 1.30, 0.94),
        (11.75, 1.285, 0.93),
        (11.5, 1.27, 0.90),
    ]
    for fs, leading, sc in ranges:
        parts, heights, gaps, sizes = plan(page, fs, leading, sc)
        rem = avail - sum(heights) - sum(gaps)
        if rem >= -sum(gaps) * 0.16:
            break
    if log:
        print(
            f"{n:2} {fs:6.2f} {leading:.3f} {sc:.2f} {rem:6.1f}    "
            + ", ".join(f"{int(h)}" for h in heights)
        )
    assert rem >= -sum(gaps) * 0.16, ("Page needs editing", n, rem)
    if rem < 0:
        gaps = [g * (1 + rem / sum(gaps)) for g in gaps]
        rem = 0
    if rem > 0:
        weights = [(0 if g < 3 else 0.29 if g <= 6 else 1.15 if g >= 12 else 0.73) for g in gaps]
        mult = min(10, rem / sum(weights)) if sum(weights) else 0
        gaps = [g + mult * w for g, w in zip(gaps, weights)]
        rem -= mult * sum(weights)
        if rem and page.blocks[-1][0] in ("aside", "links"):
            gaps[-1] += min(23, rem)
    y = Y0
    for i, (obj, h, s) in enumerate(zip(parts, heights, sizes)):
        add_block(c, obj, a + (0.5 * PW * (1 - s)), y, s)
        y += h
        if i < len(gaps):
            y += gaps[i]
    assert y <= Y1 + 0.03, (n, y)
    return c


def bookplates(log=False):
    return [cover()] + [interior(pg, log) for pg in PAGES[1:-1]] + [back()]


def build_pdf(log=False):
    (OUT / "pdf").mkdir(parents=True, exist_ok=True)
    path = OUT / "pdf" / f"{BOOK}.pdf"
    c = Canvas(
        str(path),
        pagesize=(W, H),
        invariant=1,
        pageCompression=1,
        lang="en-CA",
        initialFontName=font("body"),
    )
    c.setTitle(TITLE + " | " + SUBTITLE)
    c.setAuthor("Loom · Hundred Schools")
    c.setSubject(
        "A three-chapter course in shared choices, tensor rank and arithmetic measurements. Sixteen problems with worked solutions."
    )
    c.setCreator("Hundred Schools · Pocket Mathematics")
    c.setViewerPreference("DisplayDocTitle", "true")
    for pg, ob in zip(PAGES, bookplates(log)):
        key = f"p{pg.n}"
        c.bookmarkPage(key)
        level = 0 if pg.n in (1, 2, *CHAPTERS, 48, 50, 51, LAST) else 1
        c.addOutlineEntry(
            f"{pg.n}   " + (pg.title if pg.n != LAST else "The last fold and credits"),
            key,
            level=level,
        )
        ob.native(c)
        c.showPage()
    c.save()
    print(path)


if __name__ == "__main__":
    build_pdf(True)
