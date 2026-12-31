"""Static, reflowable EPUB 3. Metadata, figure descriptions and print references."""

import os
import subprocess
from html import escape as esc
from io import BytesIO
from posixpath import dirname, join, normpath
from xml.etree import ElementTree as ET
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile, ZipInfo

import fitz
from reportlab.pdfgen.canvas import Canvas

from digital import COVER_ALT, back_html, blocks_html
from figures import FIGS
from manuscript import BACK_TITLE, CHAPTER, LAST, PAGES, SUBTITLE, TITLE
from paper import BOOK, HERE, OUT, font
from typeset import cover

UID = "urn:uuid:b35d2aa8-4786-43f2-9418-33217781470e"
DATE = "2026-12-31"
AS_OF = DATE + "T07:00:00Z"
NAME = TITLE + " · " + SUBTITLE
BASE = "EPUB/"
XML = '<?xml version="1.0" encoding="UTF-8"?>\n'
CONTAINER = (
    XML
    + """<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
<rootfiles><rootfile full-path="EPUB/package.opf" media-type="application/oebps-package+xml"/></rootfiles>
</container>"""
)
XHTML = "http://www.w3.org/1999/xhtml"
EPUB = "http://www.idpf.org/2007/ops"
OPF = "http://www.idpf.org/2007/opf"
# Fold the print sections into longer reading flows. A new file before
# a solution protects the reveal even at large page sizes.
BREAKS = (1, 2, 3, 14, 21, 24, 25, 28, 31, 35, 38, 39, 43, 44, 47, 48, 50)


def put(z, filename, data, method=ZIP_DEFLATED):
    info = ZipInfo(filename, (2026, 12, 31, 7, 0, 0))
    info.external_attr = 0o100644 << 16
    z.writestr(info, data, method)


def png(plate, mult=4, pad=4):
    """Native vectors rendered into an image for readers without SVG support."""
    stream = BytesIO()
    w, h = plate.w + 2 * pad, plate.h + 2 * pad
    c = Canvas(stream, pagesize=(w, h), invariant=1, initialFontName=font("body"))
    plate.links = []
    plate.native(c, x=pad, y=pad, pageh=h)
    c.showPage()
    c.save()
    with fitz.open(stream=stream.getvalue(), filetype="pdf") as b:
        return b[0].get_pixmap(matrix=fitz.Matrix(mult, mult), alpha=False).tobytes("png")


def file_for(n):
    return f"part-{max(k for k in BREAKS if k <= n):02}.xhtml"


def address(n):
    return f"{file_for(n)}#print-{n}"


def title(pg):
    return TITLE if pg.n == 1 else BACK_TITLE if pg.n == LAST else pg.title


def xhtml(content, heading, attrs=""):
    return (
        XML
        + f'''<!DOCTYPE html>
<html xmlns="{XHTML}" xmlns:epub="{EPUB}" lang="en-CA" xml:lang="en-CA">
<head><title>{esc(heading)}</title><link rel="stylesheet" type="text/css" href="reader.css"/></head>
<body{attrs}>
{content}
</body></html>'''
    )


def image(name, alt):
    return f'<figure><img src="art/{name}.png" alt="{esc(alt, quote=True)}"/></figure>'


def section(pg):
    n = pg.n
    ref = (
        f'<span id="print-{n}" epub:type="pagebreak" role="doc-pagebreak" aria-label="{n}"></span>'
    )
    if n == 1:
        alt = esc(f"{TITLE}. {SUBTITLE}. By Loom, Hundred Schools. {COVER_ALT}", quote=True)
        return ref + f'<img src="art/cover.png" alt="{alt}"/>'
    suffix = ""
    if n == LAST:
        s = (
            back_html()
            .replace(f'<h2 id="h{LAST}">', f'<h1 id="h{LAST}">')
            .replace("</h2>", "</h1>")
        )
        s = s.replace("<h3>", "<h2>").replace("</h3>", "</h2>")
        suffix = f'<p><a href="{address(2)}">Return to contents</a></p>'
    else:
        text = blocks_html(pg, address, image).replace("<h3>", "<h2>").replace("</h3>", "</h2>")
        # Use a list of links in the printed contents. The formal EPUB TOC
        # lives in nav.xhtml and includes every subsection and print location.
        s = f'<h1 id="h{n}">{esc(pg.title)}</h1>\n' + text
    section = "Contents" if n == 2 else pg.tag
    return f'<section aria-labelledby="h{n}">\n<p class="label">{ref}{n:02} &#160; / &#160; {esc(section)}</p>\n{s}\n{suffix}</section>'


def chapter_page(n):
    included = [pg for pg in PAGES if file_for(pg.n) == file_for(n)]
    attrs = ' epub:type="cover" class="front"' if n == 1 else ""
    return xhtml("\n".join(section(pg) for pg in included), title(included[0]), attrs)


def nav():
    groups = [
        (2, 2, "Contents and first trip"),
        (3, 7, "1 · What moves together?"),
        (8, 11, "Paper and area"),
        (12, 13, "Pencil notation"),
        (14, 17, "Four pieces"),
        (18, 20, "A stack of sheets"),
        (21, 23, "Further algebra"),
        (24, 25, "The missing paper"),
        (26, 27, "On your own"),
        (28, 30, "Solutions to problems 1 to 8"),
        (31, 34, "2 · Which arrangements are possible?"),
        (35, 37, "Moving a table"),
        (38, 38, "Problems 9 to 12"),
        (39, 42, "3 · What can we reconstruct?"),
        (43, 46, "The three drawers"),
        (47, 47, "Problems 13 to 16"),
        (48, 49, "Solutions to problems 9 to 16"),
        (50, 50, "Glossary"),
        (51, 51, "Pencil key"),
        (52, 52, "The last fold and credits"),
    ]
    items = []
    for first, last, group in groups:
        sub = ""
        if last != first:
            sub = (
                "<ol>"
                + "".join(
                    f'<li><a href="{address(i)}">{esc(title(PAGES[i - 1]))}</a></li>'
                    for i in range(first, last + 1)
                )
                + "</ol>"
            )
        items.append(f'<li><a href="{address(first)}">{esc(group)}</a>{sub}</li>')
    nums = "".join(f'<li><a href="{address(i)}">{i}</a></li>' for i in range(1, LAST + 1))
    return xhtml(
        f'''<nav epub:type="toc" role="doc-toc" id="toc"><h1>Contents</h1>
<ol>{"".join(items)}</ol></nav>
<nav epub:type="page-list" role="doc-pagelist" hidden="hidden"><h2>Print pages</h2><ol>{nums}</ol></nav>
<nav epub:type="landmarks" hidden="hidden"><h2>Landmarks</h2><ol>
<li><a epub:type="cover" href="{address(1)}">Cover</a></li>
<li><a epub:type="toc" href="{address(2)}">Contents</a></li>
<li><a epub:type="bodymatter" href="{address(3)}">Begin reading</a></li>
<li><a epub:type="answers" href="{address(28)}">Worked answers</a></li>
</ol></nav>''',
        "Contents",
    )


def ncx():
    """A navigation fallback for readers using an NCX contents list."""
    items = []
    for pg in PAGES:
        value = esc(title(pg))
        items.append(
            f'<navPoint id="sec{pg.n}" playOrder="{pg.n}"><navLabel><text>{value}</text></navLabel><content src="{address(pg.n)}"/></navPoint>'
        )
    return (
        XML
        + f'''<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1" xml:lang="en-CA">
<head>
<meta name="dtb:uid" content="{UID}"/>
<meta name="dtb:depth" content="1"/>
<meta name="dtb:totalPageCount" content="0"/>
<meta name="dtb:maxPageNumber" content="0"/>
</head>
<docTitle><text>{NAME}</text></docTitle>
<navMap>{"".join(items)}</navMap>
</ncx>'''
    )


def package():
    files = [
        '<item id="navigation" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>',
        '<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>',
        '<item id="reader-css" href="reader.css" media-type="text/css"/>',
        '<item id="cover-image" href="art/cover.png" media-type="image/png" properties="cover-image"/>',
    ]
    spine = []
    for name in sorted(FIGS):
        files.append(f'<item id="art-{name}" href="art/{name}.png" media-type="image/png"/>')
    for n in BREAKS:
        files.append(f'<item id="p{n}" href="{file_for(n)}" media-type="application/xhtml+xml"/>')
        spine.append(f'<itemref idref="p{n}"/>')
    return (
        XML
        + f'''<package xmlns="{OPF}" version="3.0" xml:lang="en-CA" unique-identifier="uid">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="uid">{UID}</dc:identifier>
<dc:title>{NAME}</dc:title>
<dc:creator id="creator">Loom</dc:creator>
<dc:language>en-CA</dc:language>
<dc:publisher>Hundred Schools</dc:publisher>
<dc:date>{DATE}</dc:date>
<dc:description>{CHAPTER}. Follow a crease through two sheets, balance two squares and solve the three-drawer mystery. Three chapters with sixteen worked problems.</dc:description>
<meta property="dcterms:modified">{AS_OF}</meta>
<meta property="rendition:layout">reflowable</meta>
<meta property="schema:accessMode">textual</meta>
<meta property="schema:accessMode">visual</meta>
<meta property="schema:accessibilityFeature">alternativeText</meta>
<meta property="schema:accessibilityFeature">readingOrder</meta>
<meta property="schema:accessibilityFeature">tableOfContents</meta>
<meta property="schema:accessibilityFeature">pageNavigation</meta>
<meta property="schema:accessibilityHazard">none</meta>
<meta property="schema:accessibilitySummary">Reflowable text with described drawings and links to worked solutions. Equations use ordinary text and subscripts. The print page list follows the pocket edition.</meta>
</metadata>
<manifest>{"".join(files)}</manifest>
<spine toc="ncx">{"".join(spine)}</spine>
</package>'''
    )


def build_ebook():
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / f"{BOOK}.epub"
    with ZipFile(path, "w") as z:
        put(z, "mimetype", "application/epub+zip", ZIP_STORED)
        put(z, "META-INF/container.xml", CONTAINER)
        put(z, BASE + "package.opf", package())
        put(z, BASE + "nav.xhtml", nav())
        put(z, BASE + "toc.ncx", ncx())
        put(z, BASE + "reader.css", (HERE / "reader.css").read_bytes())
        put(z, BASE + "art/cover.png", png(cover(), 4, 0), ZIP_STORED)
        for name, make in sorted(FIGS.items()):
            put(z, BASE + "art/" + name + ".png", png(make()), ZIP_STORED)
        for n in BREAKS:
            put(z, BASE + file_for(n), chapter_page(n))
    print(path)
    return path


def check_ebook(path=None, jar=None):
    """Static package validation, link resolution and independent reader layouts."""
    if path is None:
        path = OUT / f"{BOOK}.epub"
    with ZipFile(path) as z:
        assert z.testzip() is None
        assert z.namelist()[0] == "mimetype" and z.read("mimetype") == b"application/epub+zip"
        assert z.getinfo("mimetype").compress_type == ZIP_STORED
        names = set(z.namelist())
        assert len(names) == len(z.namelist())
        xml = {
            name: ET.fromstring(z.read(name))
            for name in names
            if name.endswith((".xhtml", ".xml", ".ncx", ".opf"))
        }
        opf = xml[BASE + "package.opf"]
        manifest = {t.attrib["id"]: BASE + t.attrib["href"] for t in opf.iter(f"{{{OPF}}}item")}
        assert set(manifest.values()) == names - {
            "mimetype",
            "META-INF/container.xml",
            BASE + "package.opf",
        }
        assert [manifest[t.attrib["idref"]] for t in opf.iter(f"{{{OPF}}}itemref")] == [
            BASE + file_for(n) for n in BREAKS
        ]
        ids = {}
        for name, root in xml.items():
            unique = [el.get("id") for el in root.iter() if "id" in el.attrib]
            assert len(unique) == len(set(unique))
            ids[name] = set(unique)
        count = 0
        for name, root in xml.items():
            if not name.endswith((".ncx", ".xhtml")):
                continue
            for el in root.iter():
                if el.tag == f"{{{XHTML}}}img":
                    assert len(el.get("alt", "")) > 35
                    count += 1
                for a in ("href", "src"):
                    if a in el.attrib:
                        file, _, anchor = el.attrib[a].partition("#")
                        target = normpath(join(dirname(name), file)) if file else name
                        assert target in names, (name, el.attrib[a])
                        if anchor:
                            assert anchor in ids[target], (target, anchor)
        assert count == len(FIGS) + 1
        for i in range(1, LAST + 1):
            assert f"print-{i}" in ids[BASE + file_for(i)]
    sizes = [
        (320, 530, 18),
        (375, 730, 15),
        (450, 748, 14),
        (504, 784, 14),
        (600, 850, 16),
        (736, 1100, 18),
    ]
    with fitz.open(path) as z:
        assert z.chapter_count == len(BREAKS)
        for w, h, f in sizes:
            z.layout(width=w, height=h, fontsize=f)
            pages = [row[2] for row in z.get_toc()]
            assert len(pages) == LAST and pages == sorted(pages)
            assert all(pages[start - 2] < pages[start - 1] for start in (25, 28, 31, 39, 44, 48))
            content = []
            for pg in z:
                content.append(pg.get_text())
                for x, y, u, v, word, *_ in pg.get_text("words"):
                    assert min(x, y, w - u, h - v) >= -0.2, (word, pg.number, x, y, u, v, w, h)
                for link in pg.get_links():
                    assert link["kind"] == 1 and 0 <= link["page"] < z.page_count
            merged = " ".join(" ".join(content).split())
            for page in PAGES[1:]:
                assert title(page) in merged, (w, h, title(page))
            assert "�" not in merged
    print(
        f"EPUB includes {len(FIGS) + 1} described images, {LAST} print page targets and a consistent reading order at six type and screen settings."
    )
    path_to_jar = jar or os.getenv("EPUBCHECK_JAR")
    if path_to_jar:
        subprocess.run(
            ["java", "-jar", str(path_to_jar), str(path), "--failonwarnings"], check=True
        )


if __name__ == "__main__":
    check_ebook(build_ebook())
