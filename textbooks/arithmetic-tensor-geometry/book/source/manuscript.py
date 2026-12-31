"""Source text shared by the paper and screen editions."""

import re
from dataclasses import dataclass, field
from functools import lru_cache

from paper import HERE


@dataclass
class Page:
    n: int
    tag: str
    title: str
    blocks: list = field(default_factory=list)


MANUSCRIPTS = ("front.md", "chapter-1.md", "chapter-2.md", "chapter-3.md", "end.md")
CHAPTERS = {
    3: "What moves together?",
    31: "Which arrangements are possible?",
    39: "What can we reconstruct?",
}
LAST = 52
KEY = 51


def chapter_of(n):
    return 0 if n < 3 or n >= 48 else 1 if n < 31 else 2 if n < 39 else 3


def parse():
    pages = []
    for row in (
        row for f in MANUSCRIPTS for row in (HERE / f).read_text(encoding="utf-8").splitlines()
    ):
        if not row:
            continue
        if row.startswith("# "):
            num, tag, title = row[2:].split(" | ")
            p = Page(int(num), tag, title)
            assert p.n == len(pages) + 1, num
            pages.append(p)
            continue
        kind = "body"
        if row.startswith("!["):
            alt, name = re.fullmatch(r"!\[(.+)\]\((\w+)\)", row).groups()
            row = (name, alt)
            kind = "figure"
        elif row.startswith("## "):
            kind = "sub"
            row = row[3:]
        elif row.startswith("> "):
            kind = "aside"
            row = row[2:]
        elif row.startswith("= "):
            kind = "eq"
            row = row[2:]
        elif row.startswith("@map "):
            kind = "map"
            n, title = row[5:].split(maxsplit=1)
            row = (int(n), title)
        elif row.startswith("@links "):
            kind = "links"
            row = [
                (int(j), label) for j, label in (s.split(maxsplit=1) for s in row[7:].split(" | "))
            ]
        p.blocks.append((kind, row))
    assert len(pages) == LAST
    for num, title in CHAPTERS.items():
        assert pages[num - 1].title == title
    return pages


PAGES = parse()
# In the reflow edition the same short passages are jump targets.
TOKENS = re.compile(r"(\*\*[^*]+\*\*|\*[^*]+\*|\x60[^\x60]+\x60|_\{[^}]+\}|\[[^\]]+\]\(#\d+\))")


@lru_cache(maxsize=2048)
def spans(s):
    out = []
    for word in TOKENS.split(s):
        if not word:
            continue
        kind = "regular"
        link = 0
        if word.startswith("**"):
            word, kind = word[2:-2], "bold"
        elif word.startswith("*"):
            word, kind = word[1:-1], "italic"
        elif word.startswith(chr(96)):
            word, kind = word[1:-1], "code"
        elif word.startswith("_{"):
            word, kind = word[2:-1], "subscript"
        elif word.startswith("[") and "](#" in word:
            a, b = word[1:-1].split("](#")
            kind, word, link = "link", a, int(b)
        out.append((kind, word, link))
    return out


TITLE = "Arithmetic Tensor Geometry"
CHAPTER = "Pocket Mathematics"
SUBTITLE = "Folds, steps and hidden numbers"
BACK_TITLE = "The last fold"
BACK_LEAD = (
    "Two strips lie side by side. Their creases line up at five. How many folds did it take?"
)
BACK = "One fold through both strips and two careful separate folds can leave identical marks. Hand your friend two fresh strips. Ask for a six above a five. Now only one method works."
CREDIT_HEAD = "Hundred Schools  /  Pocket Mathematics"
CREDIT = "Written and illustrated by Loom. Winson proposed moving the crease while keeping the length and helped design the short bars, arrows and circles. Bronco, Luna, Polka and Rugged contributed ideas in the workshop."
NOTATION = "The pencil marks are Hundred Schools conventions. The local price example uses the two-site setting of our advanced course. The teaching notes give the assumptions and further reading."
SOURCES = "Teaching influences include Core Knowledge’s Grade 4 unit on shapes, the Ukuqonda Institute’s Grade 7 Mathematics, Book 2, Michelle Manes’s Mathematics for Elementary Teachers and T. Sundara Row’s Geometric Exercises in Paper Folding."
