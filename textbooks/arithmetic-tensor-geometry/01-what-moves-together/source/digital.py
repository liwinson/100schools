"""Build a local-first reading edition. All figures and text work without JS."""

import re
from html import escape as esc

from figures import FIGS
from manuscript import (
    BACK,
    BACK_LEAD,
    BACK_TITLE,
    CHAPTER,
    CREDIT,
    CREDIT_HEAD,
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


def blocks_html(pg, href=lambda n: f"#p{n}", illustrate=normal_figure):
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
    return f"""<h2 id="h32">{BACK_TITLE}</h2>
<p class="question">{BACK_LEAD}</p>
<p>{BACK}</p>
<div class="credits"><h3>{CREDIT_HEAD}</h3><p>{CREDIT}</p>
<p>{NOTATION}</p><p>{SOURCES}</p></div>"""


def front_html():
    return f"""<header id="p1" class="cover">
<div class="cover-in">
<div><p class="kicker">Chapter 1 &nbsp; / &nbsp; {CHAPTER}</p>
<h1>{TITLE}</h1><p class="dek">{SUBTITLE}</p>
<p class="byline">Loom <span>·</span> Hundred Schools</p></div>
<div class="picture">{cover_art().svg(COVER_ALT)}</div>
</div>
</header>"""


def activity_map():
    items = "".join(
        f'<a href="#try-{key}">{esc(label)} <span class="ref">{n:02}</span></a>'
        for n, (key, label, _) in ACTIVITIES.items()
    )
    return f"""<section id="experiments" class="extras live-only" aria-labelledby="activities-title">
<h3 id="activities-title">Eight paper experiments</h3>
<p>Open one here or as you read. The worked examples stay in place. Tap any still drawing for a larger view and a description.</p>
<div class="chooser">{items}</div></section>"""


def activity(n):
    key, label, lead = ACTIVITIES[n]
    return f'''<details class="experiment live-only" id="try-{key}" data-key="{key}">
<summary><span class="try">Try it</span><span>{esc(label)}</span></summary>
<div class="bench"><p class="instruction">{esc(lead)}</p><div class="instrument"></div></div>
</details>'''


def page_html(pg):
    n = pg.n
    if n == 32:
        return f'<section id="p32" aria-labelledby="h32" class="end">{back_html()}<a href="#p2">Return to contents</a></section>'
    extra = activity(n) if n in ACTIVITIES else activity_map() if n == 2 else ""
    return f"""<section id="p{n}" aria-labelledby="h{n}" class="paper-page">
<p class="tag">{esc(pg.tag)} <a href="#p{n}" aria-label="Print page {n}">{n:02}</a></p>
<h2 id="h{n}">{esc(pg.title)}</h2>
{blocks_html(pg)}
{extra}
</section>"""


def build_html():
    OUT.mkdir(parents=True, exist_ok=True)
    css = (HERE / "screen.css").read_text()
    js = (HERE / "explore.js").read_text()
    assert "</script" not in js.lower()
    main = "\n".join(page_html(pg) for pg in PAGES[1:])
    doc = f"""<!doctype html>
<html lang="en-CA"><head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<meta name="color-scheme" content="light dark"/>
<meta name="author" content="Loom · Hundred Schools"/>
<meta name="description" content="Chapter 1 of Pocket Mathematics. From one fold to a tensor, with paper experiments and eight worked problems."/>
<title>{TITLE} · {CHAPTER} · Hundred Schools</title>
<style>{css}</style>
</head>
<body>
<a href="#p2" class="skip">Skip to chapter contents</a>
<nav class="ribbon" aria-label="Reader">
<div>
<a class="home" href="#p1" aria-label="Cover"><span class="star-pair" aria-hidden="true">★ ★</span><span class="wordmark">Hundred Schools</span></a>
<a href="#p2">Contents</a>
<a class="live-only" href="#experiments">Explore</a>
<a href="#p31">Pencil key</a>
</div>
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
