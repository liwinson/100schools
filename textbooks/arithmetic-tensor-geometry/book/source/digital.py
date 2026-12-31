"""Build a local-first reading edition. All figures and text work without JS."""

import re
from html import escape as esc

from figures import FIGS
from manuscript import (
    BACK,
    BACK_LEAD,
    BACK_TITLE,
    CHAPTER,
    CHAPTERS,
    CREDIT,
    CREDIT_HEAD,
    KEY,
    LAST,
    NOTATION,
    PAGES,
    SOURCES,
    SUBTITLE,
    TITLE,
    spans,
)
from paper import BOOK, HERE, OUT
from typeset import cover_art

ACTIVITIES = {
    4: (
        "strips",
        "Turn one strip",
        "Move the first crease away from 5. Can the lower crease stay where it was?",
    ),
    7: (
        "train",
        "Open the train doors",
        "Watch the diamond when the doors open. Then board two riders in front and close the doors.",
    ),
    11: (
        "paper",
        "Slide both creases",
        "Start at the middle. Move one unit right and compare the paper with the shaded triangles.",
    ),
    12: (
        "lines",
        "Take one step",
        "Pick a direction, then take a step. Follow the two small numbers beside the letter.",
    ),
    16: (
        "pencil",
        "Trace the divider",
        "Each band has its own divider. Move one until a pencil could run straight through both.",
    ),
    20: (
        "stack",
        "Find a piece in the stack",
        "Pick an address. Slide the crease and watch the same piece change in the drawing and table.",
    ),
    23: (
        "average",
        "Average two sheets",
        "Hold the first sheet at A(6, 1). Compare averaging the four areas with averaging the two settings.",
    ),
    25: (
        "corner",
        "Change one corner",
        "The twelve sums are fixed. Change the bottom left of sheet 2 and see which records can come from the paper.",
    ),
    32: (
        "ruler",
        "Change the stops",
        "Try to land on (−5, 4). Then switch to steps of three. Changing the rule sends the marks back to (0, 9).",
    ),
    33: (
        "balance",
        "Balance two squares",
        "Find the least area you can use. Change the tick spacing and try again. Zero is always a possible stop.",
    ),
    37: (
        "cards",
        "Move the cards back and forth",
        "Predict the next two rows, then try the move. Can you recover both cards? Rewind to try another starting pair.",
    ),
    39: (
        "pack",
        "Pack the hidden counters",
        "Make packets, then bundle the packets. Cover the piles to see just what your friend would tell you.",
    ),
    42: (
        "measure",
        "Try two rulers on a table",
        "Slide the marks while keeping the gap. Then change the gap. Which changes can each score detect?",
    ),
    43: (
        "mystery",
        "Question the hidden stack",
        "Start from the eight remainders. Pick a piece and ask for one more clue. Which widths can you rule out? Try separate folds for a harder puzzle.",
    ),
    45: (
        "cabinet",
        "Open a drawer",
        "Point to a piece by choosing all four parts of its address. Change only the drawer and follow that piece across the cabinet.",
    ),
    46: (
        "rank",
        "Build the stack with lists",
        "Try the three lists below in ordinary arithmetic and then modulo 3. Check a single address and see how many of the eight entries agree.",
    ),
}
COVER_ALT = (
    "Two sheets marked with one and two stars, each ten squares across and three high, with the same crease six squares "
    "from the left. The lower band is one square high on the first and two on the second."
)


def rich(s, href=lambda n: f"#p{n}"):
    parts = []
    tags = {"bold": "strong", "italic": "i", "code": "code", "subscript": "sub"}
    for k, v, n in spans(s):
        t = esc(v)
        if k == "link":
            t = f'<a href="{href(n)}">{t}</a>'
        elif k in tags:
            tag = tags[k]
            t = f"<{tag}>{t}</{tag}>"
        parts.append(t)
    return "".join(parts)


def jump(n, title, href=lambda n: f"#p{n}"):
    return f'<a href="{href(n)}"><span>{esc(title)}</span> <span class="ref">{n:02}</span></a>'


def normal_figure(name, alt):
    return f'<figure class="drawing" data-name="{name}">{FIGS[name]().svg(alt)}</figure>'


def blocks_html(pg, href=lambda n: f"#p{n}", illustrate=normal_figure, before_figure=""):
    html = []
    in_map = False
    for k, v in pg.blocks:
        if in_map and k != "map":
            html.append("</nav>")
            in_map = False
        if k == "map":
            if not in_map:
                html.append('<nav class="map" aria-label="Chapter contents">')
                in_map = True
            html.append(jump(*v, href))
        elif k == "links":
            links = "".join(jump(n, t, href) for n, t in v)
            html.append('<div class="links">' + links + "</div>")
        elif k == "figure":
            if before_figure:
                html.append(before_figure)
                before_figure = ""
            html.append(illustrate(*v))
        elif k == "sub":
            html.append("<h3>" + rich(v, href) + "</h3>")
        elif k == "eq":
            expressions = re.split(r" {3,}", v)
            line = "".join("<span>" + rich(q, href) + "</span>" for q in expressions)
            html.append('<p class="equation">' + line + "</p>")
        elif k == "aside":
            html.append('<div class="note"><p>' + rich(v, href) + "</p></div>")
        elif k == "body":
            html.append("<p>" + rich(v, href) + "</p>")
        else:
            raise ValueError(k)
    if in_map:
        html.append("</nav>")
    return "\n".join(html)


def back_html():
    return f"""<h2 id="h{LAST}">{BACK_TITLE}</h2>
<p class="question">{BACK_LEAD}</p>
<p>{BACK}</p>
<div class="credits"><h3>{CREDIT_HEAD}</h3><p>{CREDIT}</p>
<p>{NOTATION}</p><p>{SOURCES}</p></div>"""


def front_html():
    return f"""<header id="p1" class="cover">
<div class="cover-in">
<div><p class="kicker">{CHAPTER} &nbsp; / &nbsp; Three chapters</p>
<h1>{TITLE}</h1><p class="dek">{SUBTITLE}</p>
<p class="byline">Loom <span>·</span> Hundred Schools</p>
<a class="begin" href="#p3">Start with two strips <span aria-hidden="true">→</span></a></div>
<div class="picture">{cover_art().svg(COVER_ALT)}</div>
</div>
</header>"""


def activity_map():
    items = "".join(
        f'<a href="#try-{key}">{esc(label)} <span class="ref">{n:02}</span></a>'
        for n, (key, label, _) in ACTIVITIES.items()
    )
    return f"""<section id="experiments" class="extras live-only" aria-labelledby="activities-title">
<h3 id="activities-title">{len(ACTIVITIES)} paper experiments</h3>
<p>Choose an experiment or open it in the lesson. Use the buttons or move a slider with your finger or arrow keys. Tap a still drawing for a larger view and description.</p>
<div class="chooser">{items}</div></section>"""


def activity(n):
    key, label, lead = ACTIVITIES[n]
    return f'''<details class="experiment live-only" id="try-{key}" data-key="{key}">
<summary><span class="try">Try it</span><span>{esc(label)}</span></summary>
<div class="bench"><p class="instruction">{esc(lead)}</p><div class="instrument"></div>
<div class="tools"><button type="button" class="reset" aria-label="Reset this experiment">Start over</button>
<a href="#experiments">All experiments</a></div></div>
</details>'''


def page_html(pg):
    n = pg.n
    if n == LAST:
        return f'<section id="p{LAST}" aria-labelledby="h{LAST}" class="end">{back_html()}<a href="#p2">Return to contents</a></section>'
    extra = activity(n) if n in ACTIVITIES else activity_map() if n == 2 else ""
    first = n in (4, 11, 16, 23, 32, 33, 37, 39, 43, 46)
    body = blocks_html(pg, before_figure=extra if first else "")
    if first and extra in body:
        extra = ""
    cls = "paper-page" + (" chapter-start" if n in CHAPTERS else "")
    return f"""<section id="p{n}" aria-labelledby="h{n}" class="{cls}">
<p class="tag">{esc(pg.tag)} <a href="#p{n}" aria-label="Print page {n}">{n:02}</a></p>
<h2 id="h{n}">{esc(pg.title)}</h2>
{body}
{extra}
</section>"""


def build_html():
    OUT.mkdir(parents=True, exist_ok=True)
    css = (HERE / "screen.css").read_text()
    js = (HERE / "explore.js").read_text()
    token = "/* NEW_EXPERIMENTS */"
    assert js.count(token) == 1
    js = js.replace(token, (HERE / "experiments.js").read_text())
    assert "</script" not in js.lower()
    main = "\n".join(page_html(pg) for pg in PAGES[1:])
    doc = f"""<!doctype html>
<html lang="en-CA"><head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<meta name="color-scheme" content="light dark"/>
<meta name="author" content="Loom · Hundred Schools"/>
<meta name="description" content="Follow a paper crease from a pair of numbers to a tensor. Three chapters, {len(ACTIVITIES)} interactive experiments and sixteen problems with solutions."/>
<title>{TITLE} · {SUBTITLE} · Hundred Schools</title>
<style>{css}</style>
</head>
<body>
<a href="#p2" class="skip">Skip to contents</a>
<nav class="ribbon" aria-label="Reader">
<div>
<a class="home" href="#p1" aria-label="Cover"><span class="star-pair" aria-hidden="true">★ ★</span><span class="wordmark">Hundred Schools</span></a>
<a href="#p2">Contents</a>
<span class="ribbon-chapters"><a href="#p3">1<span> · Folds</span></a>
<a href="#p31">2<span> · Steps</span></a><a href="#p39">3<span> · Clues</span></a></span>
<a class="live-only" href="#experiments">Explore</a>
<a href="#p{KEY}">Pencil key</a>
</div>
<div aria-hidden="true" class="meter"><span></span></div>
</nav>
{front_html()}
<main>{main}</main>
<dialog id="enlarge" aria-labelledby="detail-title">
<div class="sheet-top"><h2 id="detail-title">Drawing</h2><button type="button" id="shut">Close</button></div>
<div id="full-figure"></div>
<p id="description"></p>
</dialog>
<script>{js}</script>
</body>
</html>"""
    path = OUT / f"{BOOK}.html"
    path.write_text(doc, encoding="utf-8")
    print(path)


if __name__ == "__main__":
    build_html()
