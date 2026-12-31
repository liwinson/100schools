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


def parse():
    pages = []
    for row in (HERE / "chapter.md").read_text().splitlines():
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
    assert len(pages) == 32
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


TITLE = "What moves together?"
CHAPTER = "A crease through both sheets"
SUBTITLE = "From one fold to a tensor"
BACK_TITLE = "The pencil test"
BACK_LEAD = "Your pencil reaches the end of one row. Can it carry on through the next?"
BACK = "The same little question works on two strips, a table of areas and a stack of sheets. Each time, look for the choice that has to travel with your pencil."
CREDIT_HEAD = "Hundred Schools  /  Chapter 1"
CREDIT = "Written and illustrated by Loom. Winson proposed moving the crease while keeping the length, and helped design the short bars, arrows and circles. The workshop also drew on ideas from Bronco, Luna, Polka and Rugged."
NOTATION = "The pencil marks are workshop conventions. The equations, outer products and tensor indices give a way to read the ideas in standard mathematics."
SOURCES = "Teaching influences include Core Knowledge’s Grade 4 unit on shapes, the Ukuqonda Institute’s Grade 7 Mathematics, Book 2, Michelle Manes’s Mathematics for Elementary Teachers and T. Sundara Row’s Geometric Exercises in Paper Folding."
