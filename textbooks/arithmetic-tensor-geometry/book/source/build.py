"""Rebuild the student editions and, optionally, the classroom package."""

import argparse
import io
import os
import re
import subprocess
from html import escape
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from zipfile import ZipFile

PACK = "hundred-schools-arithmetic-tensor-geometry.zip"
FILES = (
    "README.md",
    "front.md",
    "chapter-1.md",
    "chapter-2.md",
    "chapter-3.md",
    "end.md",
    "teaching.md",
    "requirements.txt",
    "build.py",
    "manuscript.py",
    "paper.py",
    "figures.py",
    "folds.py",
    "marks.py",
    "typeset.py",
    "kit.py",
    "digital.py",
    "screen.css",
    "explore.js",
    "experiments.js",
    "ebook.py",
    "reader.css",
    "print_check.py",
    "check_math.py",
    "browser_check.py",
    "pencilmarks.sty",
    "pencil-key.tex",
)


def typeset_key(folder):
    from pypdf import PdfReader

    from paper import HERE

    args = [
        "pdflatex",
        "-no-shell-escape",
        "-interaction=nonstopmode",
        "-halt-on-error",
        "-output-directory=" + str(folder),
        "pencil-key.tex",
    ]
    env = {**os.environ, "FORCE_SOURCE_DATE": "1"}
    run = subprocess.run(args, cwd=HERE, capture_output=True, env=env, check=False)
    if run.returncode:
        raise RuntimeError(run.stdout.decode(errors="replace")[-2000:])
    log = (folder / "pencil-key.log").read_text(errors="replace")
    assert not any(
        w in log for w in ("Overfull", "Missing character", "Undefined control sequence")
    )
    data = (folder / "pencil-key.pdf").read_bytes()
    r = PdfReader(io.BytesIO(data))
    assert len(r.pages) == 1 and r.metadata.title.startswith("Arithmetic Tensor Geometry")
    return data


def export_text(assets):
    """Regular Markdown with working relative figure links and page anchors."""
    from digital import COVER_ALT
    from figures import FIGS
    from manuscript import (
        BACK,
        BACK_LEAD,
        BACK_TITLE,
        CHAPTER,
        CHAPTERS,
        CREDIT,
        CREDIT_HEAD,
        LAST,
        NOTATION,
        PAGES,
        SOURCES,
        SUBTITLE,
        TITLE,
        spans,
    )
    from paper import Plate

    def literal(v):
        s = ""
        for kind, t, link in spans(v):
            if kind == "link":
                s += f"[{t}](#p{link})"
            elif kind == "subscript":
                s += "<sub>" + escape(t) + "</sub>"
            elif kind == "bold":
                s += "**" + t + "**"
            elif kind == "italic":
                s += "<em>" + t + "</em>"
            elif kind == "code":
                s += chr(96) + t + chr(96)
            else:
                s += t
        return s

    content = [
        f"# {TITLE}",
        "## " + SUBTITLE,
        CHAPTER + " · Loom · Hundred Schools",
        "[Contents](#p2) · [Chapter 1](#p3) · [Chapter 2](#p31) · [Chapter 3](#p39) · [Pencil key](#p51)",
        f'<img src="art/cover.png" width="308" alt="{COVER_ALT}">',
    ]
    for pg in PAGES[1:]:
        content += [
            '<a id="p' + str(pg.n) + '"></a>',
            f"## {pg.n:02} · "
            + (f"Chapter {list(CHAPTERS).index(pg.n) + 1} · " if pg.n in CHAPTERS else "")
            + (pg.title if pg.n != LAST else BACK_TITLE),
        ]
        for kind, v in pg.blocks:
            if kind == "map":
                item = f"[{v[1]}](#p{v[0]}) · {v[0]}"
                content.append("- " + ("**" + item + "**" if v[0] in CHAPTERS else item))
            elif kind == "links":
                content.append(" · ".join(f"[{label}](#p{n})" for n, label in v))
            elif kind == "figure":
                name, alt = v
                filename = f"art/{pg.n:02}-{name}.svg"
                d = FIGS[name]()
                a = Plate(d.h + 8, d.w + 8)
                a.rect(0, 0, a.w, a.h, "#FFFFFF")
                a.add(d, 4, 4)
                assets[filename] = a.svg(alt).replace("<svg ", '<svg width="640" ', 1)
                content.append(f"![{alt}]({filename})")
            elif kind == "eq":
                content.append(" &nbsp; ".join(literal(t) for t in re.split(r" {3,}", v)))
            else:
                content.append({"sub": "### ", "aside": "> ", "body": ""}[kind] + literal(v))
    content.extend(["*" + BACK_LEAD + "*", BACK, "### " + CREDIT_HEAD, CREDIT, NOTATION, SOURCES])
    content += ["[Return to contents](#p2)"]
    return "\n\n".join(content) + "\n"


def make_bundle(booklet):
    from ebook import put
    from paper import BOOK, HERE, KIT, OUT

    packpath = OUT / PACK
    epub = OUT / (BOOK + ".epub")
    here = HERE
    data = {
        "START-HERE.md": (here / "README.md").read_bytes(),
        "read/" + BOOK + ".pdf": (OUT / "pdf" / (BOOK + ".pdf")).read_bytes(),
        "read/" + BOOK + ".html": (OUT / (BOOK + ".html")).read_bytes(),
        "read/" + BOOK + ".epub": epub.read_bytes(),
        "print/letter-booklet.pdf": booklet,
        "print/" + KIT + ".pdf": (OUT / "pdf" / (KIT + ".pdf")).read_bytes(),
        "teaching/lesson-notes.md": (here / "teaching.md").read_bytes(),
        "teaching/pencilmarks.sty": (here / "pencilmarks.sty").read_bytes(),
        "teaching/pencil-key.tex": (here / "pencil-key.tex").read_bytes(),
    }
    with TemporaryDirectory(prefix="pencil-key-") as temp:
        data["teaching/pencil-key.pdf"] = typeset_key(Path(temp))
    with ZipFile(epub) as z:
        data["art/cover.png"] = z.read("EPUB/art/cover.png")
    data["reading-copy.md"] = export_text(data)
    for filename in FILES:
        data["source/" + filename] = (here / filename).read_bytes()
    with ZipFile(packpath, "w") as z:
        for name, value in sorted(data.items()):
            put(z, name, value)
    with ZipFile(packpath) as z:
        assert not z.testzip()
        assert len(z.namelist()) == len(data) and len(set(z.namelist())) == len(data)
        text = z.read("reading-copy.md").decode()
        for path in re.findall(r"\]\(([^)]+)\)", text):
            if path.startswith("#"):
                assert 'id="' + path[1:] + '"' in text
            else:
                assert path in data
        for name, value in data.items():
            expected = value if isinstance(value, bytes) else value.encode()
            assert z.read(name) == expected
            if name.endswith(".svg"):
                ET.fromstring(expected)
    md = OUT / (BOOK + "-markdown.zip")
    with ZipFile(md, "w") as z:
        for name, value in sorted(data.items()):
            if name.startswith("art/") or name == "reading-copy.md":
                put(z, name, value)
    with ZipFile(md) as z, ZipFile(packpath) as pack:
        assert z.testzip() is None
        assert all(z.read(n) == pack.read(n) for n in z.namelist())
    live = OUT / (BOOK + "-interactive.zip")
    with ZipFile(live, "w") as z:
        put(z, BOOK + ".html", data["read/" + BOOK + ".html"])
    with ZipFile(live) as z:
        assert z.testzip() is None and z.read(BOOK + ".html") == data["read/" + BOOK + ".html"]
    print("Verified HTML download", live)
    print("Verified illustrated Markdown", md)
    print("Verified package", packpath)
    return packpath


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, help="Output directory")
    parser.add_argument(
        "--pack",
        action="store_true",
        help="Also make the classroom package including the LaTeX key",
    )
    parser.add_argument("--browser", action="store_true", help="Check the live reader in Chromium")
    args = parser.parse_args()
    if args.out:
        os.environ["SCHOOLS_OUTPUT"] = str(args.out.expanduser().resolve())
    elif Path(__file__).resolve().parent.name == "source":
        os.environ.setdefault(
            "SCHOOLS_OUTPUT", str(Path(__file__).resolve().parent.parent / "rebuilt")
        )
    if not __debug__:
        raise RuntimeError("Checks require normal Python without -O.")
    from check_math import check_math
    from digital import build_html
    from ebook import build_ebook, check_ebook
    from kit import build_kit
    from print_check import check_print
    from typeset import build_pdf

    build_pdf()
    build_kit()
    build_html()
    build_ebook()
    check_math()
    booklet = check_print()
    check_ebook()
    if args.browser:
        from browser_check import check_browser

        check_browser()
    if args.pack:
        make_bundle(booklet)


if __name__ == "__main__":
    main()
