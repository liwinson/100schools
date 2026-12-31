"""Check the short-edge booklet, pocket PDF, diagrams and one-sided worksheets."""

from io import BytesIO
from itertools import combinations

import fitz
from pypdf import PdfReader
from reportlab.pdfgen.canvas import Canvas

from figures import FIGS
from kit import AXIS, HEIGHT, TEMPLATES, TICK, TITLES, WIDTH, kitplates
from manuscript import LAST, PAGES, TITLE
from paper import BOOK, KIT, OUT, H, Plate, W, area, font, mystery
from typeset import bookplates


def imposition(n):
    assert n > 0 and n % 4 == 0
    for i in range(0, n // 2, 2):
        yield n - i, i + 1
        yield i + 2, n - i - 1


def booklet_pdf():
    """13 nested US Letter sheets, two faces per sheet. Print landscape."""
    source = bookplates()
    b = BytesIO()
    c = Canvas(
        b,
        pagesize=(2 * W, H),
        invariant=1,
        pageCompression=1,
        lang="en-CA",
        initialFontName=font("body"),
    )
    c.setTitle(TITLE + " | Folded booklet | US Letter")
    c.setAuthor("Loom · Hundred Schools")
    c.setSubject(
        "Use landscape, actual size and two-sided printing. Flip on the short edge. Nest with the cover outside, then fold."
    )
    c.setCreator("Hundred Schools · Pocket Mathematics")
    c.setViewerPreference("Duplex", "DuplexFlipShortEdge")
    c.setViewerPreference("PrintScaling", "None")
    for i, (a, bnum) in enumerate(imposition(len(source))):
        key = f"side{i + 1}"
        c.bookmarkPage(key)
        name = f"Sheet {i // 2 + 1}, " + ("back" if i % 2 else "front") + f" ({a}, {bnum})"
        c.addOutlineEntry(name, key)
        spread = Plate(H, 2 * W)
        spread.add(source[a - 1], 0, 0)
        spread.add(source[bnum - 1], W, 0)
        spread.native(c)
        c.showPage()
    c.save()
    return b.getvalue()


def check_plate(plate, border=0):
    boxes = list(plate.textboxes())
    for x, y, x1, y1, txt, *_ in boxes:
        assert min(x, y, plate.w - x1, plate.h - y1) >= border - 0.1, (txt, x, y, x1, y1, border)
    for a, b in combinations(boxes, 2):
        dx = min(a[2], b[2]) - max(a[0], b[0])
        dy = min(a[3], b[3]) - max(a[1], b[1])
        assert not (dx > 0.15 and dy > 1.5), ("text overlap", a, b)

    # Check for a later solid rectangle painted on top of text.
    def paint_order(obj, tx=0, ty=0, s=1):
        for op, args in obj.ops:
            if op == "A":
                source, x, y, k = args
                yield from paint_order(source, tx + s * x, ty + s * y, s * k)
            elif op == "T":
                x, y, word, sz, _, _, w = args
                if word.strip():
                    yield (
                        "T",
                        (
                            tx + s * x,
                            ty + s * (y - 0.7 * sz),
                            tx + s * (x + w),
                            ty + s * (y + 0.05 * sz),
                            word,
                        ),
                    )
            elif op == "R":
                x, y, w, h, fill, *_ = args
                if fill:
                    yield "R", (tx + s * x, ty + s * y, tx + s * (x + w), ty + s * (y + h))

    prev = []
    for op, a in paint_order(plate):
        if op == "T":
            prev.append(a)
            continue
        for b in prev:
            dx = min(a[2], b[2]) - max(a[0], b[0])
            dy = min(a[3], b[3]) - max(a[1], b[1])
            assert not (dx > 1 and dy > 0.9), ("covered text", a, b)


def verify_pdf(source, size, pages, plates=None):
    r = PdfReader(BytesIO(source), strict=True)
    assert len(r.pages) == pages and r.trailer["/Root"].get("/Lang") == "en-CA"
    assert r.metadata.title.startswith(TITLE)
    assert "/Outlines" in r.trailer["/Root"]
    numbers = {page.indirect_reference.idnum: i for i, page in enumerate(r.pages, 1)}
    links = 0
    for n, page in enumerate(r.pages):
        assert tuple(page.mediabox)[2:] == size
        annots = page.get("/Annots", [])
        if plates is not None:
            assert len(annots) == len(plates[n].links)
            for link, desired in zip(annots, plates[n].links):
                a = link.get_object()
                assert a["/Subtype"] == "/Link"
                assert numbers[a["/Dest"][0].idnum] == desired[0]
                x, y, u, v = map(float, a["/Rect"])
                assert 0 <= x < u <= size[0] and 0 <= y < v <= size[1]
                links += 1
        for f in page["/Resources"]["/Font"].get_object().values():
            info = f.get_object()
            assert "/ToUnicode" in info and "/FontFile2" in info["/FontDescriptor"]
        if plates is None:
            assert not annots
    with fitz.open(stream=source, filetype="pdf") as doc:
        assert len(doc.get_toc()) == pages
        for i, p in enumerate(doc, 1):
            text = p.get_text()
            assert text.strip() and all(
                s not in text for s in ["�", "\0", "##", "_{", "*", "<b>", "@links"]
            )
            if size == (W, H) and 1 < i < LAST:
                assert PAGES[i - 1].title in text
    return links


def check_booklet(data, book):
    verify_pdf(data, (W * 2, H), LAST // 2)
    left = []
    right = []
    with (
        fitz.open(stream=data, filetype="pdf") as spreads,
        fitz.open(stream=book, filetype="pdf") as single,
    ):
        for i, (a, b) in enumerate(imposition(LAST)):
            assert a + b == LAST + 1
            for j, n in enumerate((a, b)):
                # Compare every imposed page with the corresponding reader page.
                r = fitz.Rect(W * j + 1, 0, W * (j + 1) - 1, H)
                image = spreads[i].get_pixmap(clip=r, colorspace=fitz.csGRAY)
                original = single[n - 1].get_pixmap(
                    clip=fitz.Rect(1, 0, W - 1, H), colorspace=fitz.csGRAY
                )
                if image.samples != original.samples:
                    # Non-integer glyph offsets can round differently on the second half.
                    diff = sum(abs(x - y) > 30 for x, y in zip(image.samples, original.samples))
                    assert diff < 100, (i, j, n, diff)
            (right if i % 2 else left).append((a, b))
    order = []
    for pair, back in zip(left, right):
        order.extend((pair[1], back[0]))
    for pair, back in zip(reversed(left), reversed(right)):
        order.extend((back[1], pair[0]))
    assert order == list(range(1, LAST + 1))
    print(
        f"Each half of the {LAST // 2} booklet sides matches the PDF. Nested page order is 1 through {LAST}."
    )


def check_print():
    from xml.etree import ElementTree as ET

    for k, f in FIGS.items():
        v = f()
        check_plate(v)
        assert "viewBox" in ET.fromstring(v.svg(k)).attrib
    student = bookplates()
    kit = kitplates()
    for i, p in enumerate(student):
        check_plate(p, 17)
    for p in kit:
        check_plate(p, 26)
    # Test that all printed paper pieces share one square side and register.
    drawn = [args[:4] for op, args in kit[0].ops if op == "R" and args[6] == 1.5]
    assert tuple(drawn) == TEMPLATES
    assert len({r[2] for r in drawn}) == 1
    for i, (x, y, w, h) in enumerate(drawn):
        assert w / 10 == h / (1 if i < 2 else 3)
    assert len(kit) == len(TITLES) == 8
    markers = [a for op, a in kit[3].ops if op == "L" and a[1] == 718 and a[3] == 730]
    assert len(markers) == 10 and markers[-1][0] - markers[0][0] == 9 * TICK
    for row in (213, 291):
        ticks = [a[0] for op, a in kit[3].ops if op == "L" and a[1] < row < a[3] and a[0] == a[2]]
        assert ticks == [AXIS + TICK * i for i in range(-9, 10)]
    assert len([a for op, a in kit[4].ops if op == "O" and a[1] > 650]) == 18
    assert area(7, 2)[1] == (14, 6) and area(8, 2)[1] == (16, 4)
    assert mystery(13) == (((13, 7), (5, 5)), ((5, 5), (13, 7)))
    assert all(
        abs(x - y) == 1
        for s, t in zip(mystery(13), mystery(12))
        for a, b in zip(s, t)
        for x, y in zip(a, b)
    )
    assert {20, 24}.issubset({a[0] for a in student[1].links})
    assert 27 in {a[0] for a in student[22].links}
    a = (OUT / "pdf" / f"{BOOK}.pdf").read_bytes()
    b = (OUT / "pdf" / f"{KIT}.pdf").read_bytes()
    n = verify_pdf(a, (W, H), LAST, student)
    assert n >= 165
    assert verify_pdf(b, (WIDTH, HEIGHT), len(kit), kit) == 0
    print(
        f"Checked {len(FIGS)} diagrams, {LAST} reader pages, {n} internal links, {len(kit)} kit pages, type bounds and embedded fonts."
    )
    data = booklet_pdf()
    check_booklet(data, a)
    return data


if __name__ == "__main__":
    check_print()
