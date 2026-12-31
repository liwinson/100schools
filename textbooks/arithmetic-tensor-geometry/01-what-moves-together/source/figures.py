"""Original chapter illustrations. All data drawings are specified in page units."""

from paper import (
    BLUE,
    BRICK,
    BUTTER,
    DARK,
    GOLD,
    GRID,
    HAZE,
    INK,
    MINT,
    MUTED,
    NEUTRAL,
    PALE,
    PAPER,
    PEACH,
    RUST,
    SEAM,
    SLATE,
    TEAL,
    WHITE,
    Plate,
    area,
    mystery,
    nstr,
)


def short_mark(p, x, y, label="P", top="5", bottom="10", kind="fixed", slope="2", cap=None, s=1):
    """Centred on the letter. Separate direction, clearance, short rails, counts."""
    a = Plate(55, 100)
    X, Y = 42, 30
    if kind != "open":
        a.line(X - 12, Y - 16, X + 12, Y - 16, INK, 1.25)
    if kind != "cap":
        a.line(X - 12, Y + 16, X + 12, Y + 16, INK, 1.25)
    if kind not in ("open", "cap"):
        a.line(X - 12, Y - 16, X - 12, Y + 16, INK, 1.25)
    a.t(X, Y + 7.2, label, 20, "italic")
    for v, loc, fix in [(top, Y - 9.7, kind == "v"), (bottom, Y + 9.7, kind == "h")]:
        a.t(X + 25, loc + 4.0, v, 11.8, "story")
        if fix:
            a.oval(X + 25, loc, 10.8, 8, None, TEAL, 1.35)
    if cap:
        a.t(X, Y - 20, cap, 11.6, "semi", TEAL)
    if kind in ("up", "down"):
        sign = 1 if kind == "up" else -1
        col = BLUE if kind == "up" else RUST
        a.arrow(X - 34, Y + sign * 10, X - 34, Y - sign * 10, col, 1.6, 4.1)
        a.t(X - 23.5, Y + 4.4, slope, 12.8, "story", col)
    if kind in ("h", "v"):
        dx, dy = (10, 0) if kind == "h" else (0, 10)
        a.arrow(X - 29 - dx, Y - dy, X - 29 + dx, Y + dy, TEAL, 1.5, 4.2, True)
    p.add(a, x - X * s, y - Y * s, s)


def scale_strip(p, x, y, w, h, crease, turned=False):
    d = w / 10
    p.rect(x, y, w, h, PAPER, INK, 1)
    for i in range(1, 10):
        if i != crease:
            p.line(x + d * i, y, x + d * i, y + h, GRID, 0.68)
    p.star(x + (9.5 if turned else 0.5) * d, y + h / 2, min(7, d / 3), BRICK, turned)
    xx = x + crease * d
    p.line(xx, y, xx, y + h, TEAL, 1.6, (3, 2))
    if h >= 18:
        p.poly([(xx - 3.5, y - 5), (xx + 3.5, y - 5), (xx, y - 0.5)], TEAL)


def strips():
    p = Plate(179)
    p.label(1, 11, "Stars together")
    p.t(328, 11, "From the left", 11, "semi", MUTED, "right")
    for y in [21, 50, 105, 134]:
        p.t(4, y + 14, "B" if y in [50, 134] else "A", 11.5, "bold", MUTED, "left")
        rot = y == 134
        scale_strip(p, 22, y, 255, 20, 4 if rot else 6, rot)
        p.t(315, y + 15, 4 if rot else 6, 13, "bold", INK)
    p.label(1, 94, "Turn only B")
    p.line(165, 163, 175, 163, TEAL, 1.5, (2.5, 1.6))
    p.t(181, 167, "Crease", 11.7, "semi", TEAL, "left")
    p.star(33, 163, 5.7, BRICK)
    p.t(44, 167, "Marked end", 11.7, "semi", BRICK, "left")
    return p


def recipes():
    p = Plate(156)
    for i, (label, pair, second, turn) in enumerate(
        [
            ("Fold together", "(x, x)", 6, False),
            ("Fold, then turn one", "(x, 10 − x)", 4, True),
            ("Fold separately", "(x, u)", 5, False),
        ]
    ):
        y = 6 + i * 52
        if i:
            p.line(0, y - 8, 330, y - 8)
        p.t(0, y + 11, label, 11.4, "semi", INK, "left")
        p.t(0, y + 29, pair, 13, "story", TEAL, "left")
        for j, k in enumerate([6, second]):
            scale_strip(p, 124, y + j * 19, 166, 13, k, turn and j == 1)
            p.t(313, y + 11 + j * 19, k, 12, "bold", INK)
    return p


def bus(key=False):
    p = Plate(71 if key else 83)
    for i, (name, kind, cap, desc) in enumerate(
        [
            ("A", "fixed", None, "Fixed total"),
            ("B", "cap", 24 if key else 20, "At most " + ("24" if key else "20")),
            ("C", "open", None, "Total unstated"),
        ]
    ):
        x = 54 + i * 111
        if i:
            p.line(x - 55, 8, x - 55, p.h - 7)
        short_mark(
            p, x - 11, 32 if key else 38, name, 12, 8, kind, cap=cap, s=0.98 if key else 1.15
        )
        p.t(x, p.h - 4, desc, 11.5 if key else 12, "semi", TEAL)
    return p


def train_car(p, x, y, reflected=False):
    # Narrow front window, two coaches with a gangway and wheels.
    def pt(a, b):
        return x + (155 - a if reflected else a), y + b

    for a in (28, 52, 104, 130):
        p.dot(*pt(a, 33), 6.7, DARK)
        p.dot(*pt(a, 33), 2.5, WHITE)
    p.poly(
        [
            pt(a, b)
            for a, b in ((0, 30), (1, 16), (8, 3), (15, 0), (152, 0), (155, 3), (155, 33), (6, 33))
        ],
        MINT,
        DARK,
        1,
    )
    p.poly([pt(a, b) for a, b in ((3, 14), (9, 4), (15, 3), (22, 3), (22, 16), (2, 16))], DARK)
    p.line(*pt(2, 24), *pt(154, 24), TEAL, 3)
    p.line(*pt(3, 28), *pt(154, 28), GOLD, 1.5)
    for a in [29, 53, 108, 132]:
        X, Y = pt(a + 8, 10)
        p.rect(X - 9, Y - 6, 18, 12, DARK, None, r=2)
    for a in [77, 90]:
        X, Y = pt(a + 5.5, 4)
        p.rect(X - 5.5, Y, 11, 28, WHITE, INK, 0.6)
        p.rect(X - 3.3, Y + 2, 6.6, 11, DARK, None, r=1.2)
    p.star(*pt(10, 20), 2.9, BRICK)
    p.star(*pt(17, 20), 2.9, BRICK)


def train():
    p = Plate(169)
    p.t(82, 12, "Front", 11.7, "semi", MUTED)
    p.t(248, 12, "Rear", 11.7, "semi", MUTED)
    for i in range(22):
        p.line(6 + i * 15, 56, 9 + i * 15, 61, GRID, 2.8)
    p.line(1, 56, 329, 56, SEAM, 1.6)
    p.rect(154, 28, 22, 19, MUTED)
    train_car(p, 5, 17)
    train_car(p, 170, 17, True)
    for i, (name, kind, n) in enumerate(
        [("Closed", "fixed", 12), ("Open", "cap", 12), ("Closed again", "fixed", 14)]
    ):
        x = 54 + 111 * i
        if i:
            p.line(x - 55, 72, x - 55, 164)
        p.t(x, 83, name, 12, "bold", TEAL)
        short_mark(p, x - 12, 126, "T", n, 8, kind, cap=24, s=1.05)
        p.t(x, 164, str(n + 8) + " aboard", 11.6, "semi")
    return p


def rail_dots(p, x, y, W, n, front=None, rear=None):
    u = W / 24
    for j in (0, 12, 24):
        col = SLATE if j == 0 else GRID
        p.line(x + j * u, y - W, x + j * u, y, col, 0.66)
        p.line(x, y - j * u, x + W, y - j * u, col, 0.66)
    for f in range(25):
        rs = range(0, 25 - f) if n is None else ([n - f] if f <= n else [])
        for r in rs:
            p.dot(x + f * u, y - r * u, 1.02 if n is None else 1.42, TEAL)
    if front is not None:
        p.point(x + front * u, y - rear * u, False, 3.25, WHITE, 0.83)
    p.t(x - 3, y + 11, 0, 9.5, "semi", MUTED)
    p.t(x + W, y + 11, 24, 9.5, "semi", MUTED)
    p.t(x - 4, y - W + 3, 24, 9.5, "semi", MUTED, "right")


def trainplot():
    p = Plate(140)
    for i, (n, pos) in enumerate([(20, (12, 8)), (None, (12, 8)), (22, (14, 8))]):
        x = 16 + i * 112
        p.t(x + 39, 12, ["20 aboard", "Open doors", "22 aboard"][i], 11.7, "bold", TEAL)
        rail_dots(p, x, 106, 80, n, *pos)
        p.point(x + 14, 131.7, False, 3.4)
        p.t(x + 49, 136, str(pos), 11.7, "semi", RUST)
    return p


def grid(p, x, y, u, xpos, h, mode="band", dims=True, areas=True, highlight=None, guides=True):
    # Horizontal locations are measured from the left. Heights from the base.
    r = x + 10 * u
    b = y + 3 * u
    f = x + xpos * u
    g = b - h * u
    table = area(xpos, h)
    if mode == "band":
        p.rect(x, y, 10 * u, (3 - h) * u, NEUTRAL)
        p.rect(x, g, xpos * u, h * u, PALE)
        p.rect(f, g, (10 - xpos) * u, h * u, PEACH)
    if mode == "four":
        p.rect(x, y, xpos * u, (3 - h) * u, HAZE)
        p.rect(f, y, (10 - xpos) * u, (3 - h) * u, NEUTRAL)
        p.rect(x, g, xpos * u, h * u, PALE)
        p.rect(f, g, (10 - xpos) * u, h * u, PEACH)
    if mode == "outline":
        p.rect(x, y, 10 * u, 3 * u, WHITE)
    if highlight == "sweep":
        p.rect(f - u, y, u, 3 * u, BUTTER)
        for j in range(3):
            for t in (0.22, 0.46, 0.70, 0.94, 1.18, 1.42, 1.66, 1.9):
                p.line(
                    f - u + max(0, t - 1) * u,
                    y + j * u + min(1, t) * u,
                    f - u + min(1, t) * u,
                    y + j * u + max(0, t - 1) * u,
                    "#9E661D",
                    0.51,
                )
    if isinstance(highlight, tuple):
        j, i = highlight
        p.rect(
            x if i == 0 else f,
            y if j == 0 else g,
            (xpos if i == 0 else 10 - xpos) * u,
            (3 - h if j == 0 else h) * u,
            PALE if i == 0 else PEACH,
        )
    if guides:
        for i in range(1, 10):
            p.line(x + u * i, y, x + u * i, b, GRID, 0.58)
        for j in range(1, 3):
            p.line(x, y + u * j, r, y + u * j, GRID, 0.58)
    p.rect(x, y, 10 * u, 3 * u, None, INK, 0.94)
    p.line(x, g, r, g, SEAM, 1.25)
    p.line(f, y, f, b, DARK, 1.5, (3.6, 2.4))
    if dims:
        p.dim(x, f, y - 12, nstr(xpos))
        p.dim(f, r, y - 12, nstr(10 - xpos))
        p.vdim(x - 9, g, b, nstr(h))
        if mode == "four":
            p.vdim(x - 9, y, g, nstr(3 - h))
    if areas:
        for i, m in enumerate(((x + f) / 2, (f + r) / 2)):
            v = table[1][i]
            p.point(m - 11, b + 13, i == 0, 3.9, None)
            p.t(m + 5, b + 17, nstr(v), 12.4, "bold", BLUE if i == 0 else RUST)
    return f, g, b


def move():
    p = Plate(252)
    for j, (a, y) in enumerate([(5, 22), (6, 157)]):
        f, g, b = grid(p, 47, y, 24, a, 2, highlight="sweep" if j else None)
        if j:
            p.line(f - 24, y - 1, f - 24, b + 1, BRICK, 1.1, (1, 2))
    p.arrow(167, 122, 188, 122, TEAL, 1.35, 4.3)
    p.t(154, 126, "Move one unit", 11.4, "semi", TEAL, "right")
    return p


def share():
    p = Plate(217)
    for j, h in enumerate((1, 2)):
        x, y = 61, 21 + j * 112
        grid(p, x, y, 20.8, 6, h)
        p.t(329, y + 27, 10 * h, 14, "bold", INK, "right")
        p.t(329, y + 42, "in all", 10.6, "semi", MUTED, "right")
    return p


def graph(p, x, y, w, h, pos=6, shaded=False, mini=False):
    u = w / 10
    v = h / 20
    f = x + pos * u
    end = x + w
    top = y - h
    a, b = pos * 2, (10 - pos) * 2
    ya, yb = y - a * v, y - b * v
    if shaded:
        p.poly([(x, y), (f, y), (f, ya)], PALE)
        p.poly([(f, yb), (f, y), (end, y)], PEACH)
    for j in range(0, 21, 5 if mini else 2):
        p.line(x, y - j * v, end, y - j * v, GRID, 0.5)
    for j in range(0, 11, 5 if mini else 1):
        p.line(x + j * u, top, x + j * u, y, GRID, 0.5)
    p.line(x, top, x, y, SEAM, 0.95)
    p.line(x, y, end, y, SEAM, 0.95)
    p.line(f, top, f, y, MUTED, 0.92, (2.3, 2.2))
    p.line(x, y, end, top, BLUE, 1.88 if not mini else 1.48)
    p.line(x, top, end, y, RUST, 1.88 if not mini else 1.48, (5, 3))
    for k in (0, 5, 10) if pos == 5 else ((0, pos, 10) if mini else (0, 2, 4, 5, 6, 8, 10)):
        p.t(
            x + k * u,
            y + (14 if mini else 16),
            k,
            10.5 if mini else 11.4,
            "bold" if k == pos else "body",
            INK if k == pos else MUTED,
        )
    p.t(x - 6, top + 4, 20, 10.5 if mini else 11.5, "semi", MUTED, "right")
    if not mini:
        for mark, yy, col, coord in [(a, ya, BLUE, True), (b, yb, RUST, False)]:
            p.line(x, yy, f, yy, col, 1, (2.1, 2))
            p.t(x - 6, yy + 4.2, mark, 12.5, "bold", col, "right")
            p.point(f, yy, coord, 4.9)
        p.t(x - 6, y + 3, 0, 10.7, "semi", MUTED, "right")
        p.dot(x + 5 * u, y - 10 * v, 3.1, WHITE, SEAM, 1.1)
    else:
        p.t(x - 6, ya + 3.6, a, 10.7, "bold", BLUE, "right")
        p.t(end + 5, yb + 3.6, b, 10.7, "bold", RUST, "left")
        p.line(x, ya, f, ya, BLUE, 0.85, (2, 2))
        p.line(f, yb, end, yb, RUST, 0.85, (2, 2))
        p.point(f, yb, False, 4.85 if pos == 5 else 3.35, WHITE, 1)
        p.point(f, ya, True, 2.5 if pos == 5 else 3.4, WHITE, 0.9)


def cross():
    p = Plate(204)
    p.t(32, 12, "Area in square units", 11.7, "semi", MUTED, "left")
    graph(p, 32, 163, 226, 137)
    p.t(267, 30, "L = 2x", 12, "semi", BLUE, "left")
    p.t(267, 150, "R =", 12, "semi", RUST, "left")
    p.t(267, 165, "20 − 2x", 12, "semi", RUST, "left")
    p.t(145, 200, "Position from the left", 11.7, "semi", MUTED)
    return p


def triangles():
    p = Plate(147)
    for j, pos in enumerate((5, 6)):
        x = 24 + j * 169
        graph(p, x, 94, 114, 79, pos, True, True)
        a, b = pos**2, (10 - pos) ** 2
        p.t(x + 57, 135, f"{a} + {b} = {a + b}", 13.8, "bold")
    return p


def four():
    p = Plate(198)
    for i, (kind, name, col, detail, after) in enumerate(
        [
            ("up", "L", BLUE, "Rising", "(6, 12)"),
            ("down", "R", RUST, "Falling", "(6, 8)"),
            ("h", "P", TEAL, "Horizontal", "(6, 10)"),
            ("v", "P", TEAL, "Vertical", "(5, 11)"),
        ]
    ):
        cy = 23 + 50.2 * i
        if i:
            p.line(0, cy - 25.5, 330, cy - 25.5)
        short_mark(p, 46, cy, name, 5, 10, kind)
        p.t(98, cy - 3, detail, 12.1, "bold", col, "left")
        p.t(98, cy + 12, "One step", 10.6, "semi", MUTED, "left")
        p.t(205, cy + 4.3, after, 13.2, "semi", INK)
        ox = 288
        for j in range(5):
            p.line(ox - 19 + j * 9.5, cy - 19, ox - 19 + j * 9.5, cy + 19, GRID, 0.4)
            p.line(ox - 19, cy - 19 + j * 9.5, ox + 19, cy - 19 + j * 9.5, GRID, 0.4)
        dx, dy = [(9.5, -19), (9.5, 19), (9.5, 0), (0, -9.5)][i]
        extent = 2 if i >= 2 else 1
        p.line(ox - dx * extent, cy - dy * extent, ox + dx * extent, cy + dy * extent, col, 1.45)
        p.dot(ox, cy, 3.3, WHITE, INK, 1.1)
        p.dot(ox + dx, cy + dy, 3, col)
    return p


def backwards():
    p = Plate(126)
    short_mark(p, 53, 56, "R", 6, 8, "down", s=1.4)
    p.t(49, 104, "(6, 8)", 12.3, "semi")
    x, y = 151, 105

    def xy(a, b):
        return x + 16 * a, y - 4.4 * b

    for i in range(0, 11):
        p.line(*xy(i, 0), *xy(i, 20), GRID, 0.52)
    for i in range(0, 21, 4):
        p.line(*xy(0, i), *xy(10, i), GRID, 0.52)
    p.line(*xy(0, 0), *xy(0, 20), MUTED, 0.9)
    p.line(*xy(0, 0), *xy(10, 0), MUTED, 0.9)
    p.line(*xy(0, 20), *xy(10, 0), RUST, 1.5, (4, 2.6))
    p.line(*xy(0, 8), *xy(6, 8), TEAL, 1, (2, 2))
    p.line(*xy(6, 8), *xy(6, 0), TEAL, 1, (2, 2))
    for i in (0, 6, 10):
        p.t(*xy(i, -3.7), i, 11.6, "semi")
    for j in (8, 20):
        p.t(x - 8, xy(0, j)[1] + 4, j, 11.6, "semi", INK, "right")
    p.arrow(*xy(5.7, 10.8), *xy(1, 20.2), TEAL, 1.4, 4.6)
    p.rect(238, 21, 70, 31, WHITE)
    p.t(273, 33, "Six left", 11.4, "bold", TEAL)
    p.t(273, 48, "Twelve up", 11.4, "semi", TEAL)
    for a, b in ((0, 20), (6, 8)):
        p.point(*xy(a, b), False, 4.2)
    return p


def table(
    p, x, y, data, cw=44, ch=28, sz=13.4, fill="band", active=None, axis=False, diag=False, em=None
):
    # x and y are the top left of the cells. Tables are deliberately unscaled.
    v = 2
    for r in range(2):
        for c in range(2):
            a = x + cw * c
            b = y + ch * r
            tone = NEUTRAL if fill == "plain" or r == 0 else (PALE if c == 0 else PEACH)
            if fill == "clear":
                tone = WHITE
            elif fill == "columns":
                tone = PALE if c == 0 else PEACH
            elif fill == "contrast":
                tone = MINT if c == r else BUTTER
            if (r, c) == active:
                tone = BUTTER
            p.rect(a, b, cw - v, ch - v, tone)
    if diag:
        for sign in (0, 1):
            coords = (
                x + cw / 2 - 1,
                y + ch * (0.5 + sign) - 1,
                x + cw * 1.5 - 1,
                y + ch * (1.5 - sign) - 1,
            )
            p.line(*coords, TEAL if sign == 0 else BRICK, 1.45, () if sign == 0 else (2, 2))
    for r in range(2):
        for c in range(2):
            a = x + cw * c
            b = y + ch * r
            cx = a + cw / 2 - 1
            cy = b + ch / 2 - 1
            if diag:
                p.dot(cx, cy, sz * 0.78, WHITE)
            if (r, c) == active:
                p.rect(a, b, cw - v, ch - v, None, BRICK, 1.6)
            val = data[r][c]
            p.t(
                cx,
                cy + sz * 0.34,
                nstr(val) if isinstance(val, (float, int)) else val,
                sz,
                "italic"
                if isinstance(val, str) and val.isalpha()
                else "bold"
                if active is None or active == (r, c)
                else "semi",
                BRICK if active == (r, c) else (TEAL if em == (r, c) else INK),
            )
    if axis:
        for k in range(2):
            p.t(x + (k + 0.5) * cw - 1, y - 6, str(k + 1), 10.5, "semi", MUTED)
            p.t(x - 7, y + (k + 0.5) * ch + 2.5, str(k + 1), 10.5, "semi", MUTED, "right")


def record():
    p = Plate(159)
    p.label(0, 11, "Paper to scale")
    p.label(194, 11, "Table of areas")
    grid(p, 22, 67, 14.5, 6, 2, "four", areas=False)
    table(p, 194, 55, area(6, 2), 47, 32)
    for i, a in enumerate([10, 20]):
        p.t(309, 75 + 32 * i, a, 11.4, "bold", TEAL)
    for j, a in enumerate([18, 12]):
        p.t(216.5 + 47 * j, 136, a, 11.4, "bold", TEAL)
    p.line(291, 55, 291, 140, SLATE, 0.75)
    p.line(194, 123, 323, 123, SLATE, 0.75)
    p.t(309, 136, "30", 11.4, "bold", INK)
    p.t(93, 136, "Lengths", 11.5, "semi", MUTED)
    p.t(216.5, 41, "Left", 11.3, "semi", MUTED)
    p.t(263.5, 41, "Right", 11.3, "semi", MUTED)
    return p


def jump():
    p = Plate(159)
    p.label(44, 11, "Areas", TEAL, "mid")
    p.label(218, 11, "Rows rebuilt to scale", TEAL, "mid")
    table(p, 1, 50, ((6, 4), (10, 10)), 43, 31, 13)
    p.arrow(94, 80, 112, 80, MUTED, 1, 4)
    x, u = 121, 19.8
    for y, k, ht in [(38, 6, 1), (74, 5, 2)]:
        p.rect(x, y, k * u, ht * u, PALE)
        p.rect(x + k * u, y, (10 - k) * u, ht * u, PEACH)
        for j in range(1, 10):
            p.line(x + u * j, y, x + u * j, y + ht * u, GRID, 0.65)
        if ht == 2:
            p.line(x, y + u, x + 10 * u, y + u, GRID, 0.65)
        p.rect(x, y, 10 * u, ht * u, None, INK, 0.95)
        p.line(x + k * u, y, x + k * u, y + ht * u, TEAL, 1.55, (3, 2))
        v = y - 11 if ht == 1 else y + 2 * u + 11
        p.dim(x, x + k * u, v, k)
        p.dim(x + k * u, x + 10 * u, v, 10 - k)
    p.line(x + 5 * u, 66, x + 6 * u, 66, RUST, 1.6)
    for k in (5, 6):
        p.line(x + k * u, 61, x + k * u, 71, RUST, 1.3)
    p.t(217, 153, "One unit apart", 12, "bold", RUST)
    return p


def corners():
    p = Plate(115)
    for i, (a, desc, tag) in enumerate(
        [
            ((("a", "b"), ("c", "d")), "ad = bc", "The test"),
            (area(6, 2), "48 = 48", "One fold"),
            (((6, 4), (10, 10)), "60 ≠ 40", "A jump"),
        ]
    ):
        x = 9 + 113 * i
        p.t(x + 42, 12, tag, 11.5, "semi", MUTED)
        table(p, x, 22, a, 43, 30, 13.4, "contrast", diag=True)
        p.t(x + 42, 104, desc, 13.2, "italic" if not i else "semi", RUST if i == 2 else TEAL)
    return p


def outer():
    p = Plate(149)
    x, y, cw, ch = 106, 40, 80, 41
    p.label(x + cw, y - 29, "Widths", TEAL, "mid")
    p.label(39, 35, "Heights", TEAL, "mid")
    table(p, x, y, area(6, 2), cw, ch, 16, "plain", active=(1, 0))
    for c, n in enumerate([6, 4]):
        p.t(x + (c + 0.5) * cw - 1, y - 6, n, 14, "semi", BRICK if not c else MUTED)
    for r, n in enumerate([1, 2]):
        p.t(75, y + (r + 0.5) * ch + 4, n, 14, "semi", BRICK if r else MUTED)
    p.arrow(90, 100, 115, 100, BRICK, 1.25, 4)
    p.line(145, 38, 145, 46, BRICK, 1.25)
    p.arrow(145, 72, 145, 86, BRICK, 1.25, 4)
    p.t(145, 144, "2 × 6 = 12", 12.4, "bold", BRICK)
    return p


def iso(p, base, ex, ey, h, cut=6, star=False, cover=False):
    def pt(i, j):
        return (base[0] + ex[0] * i + ey[0] * j, base[1] + ex[1] * i + ey[1] * j)

    def cell(i, j, k, l):
        return [pt(i, j), pt(k, j), pt(k, l), pt(i, l)]

    X = 10
    for coords, tone in [
        ((0, 0, cut, 3 - h), MINT if cover else HAZE),
        ((cut, 0, X, 3 - h), PAPER if cover else NEUTRAL),
        ((0, 3 - h, cut, 3), "#9DD8EC" if cover else PALE),
        ((cut, 3 - h, X, 3), "#F6C27E" if cover else PEACH),
    ]:
        p.poly(cell(*coords), tone)
    for i in range(1, X):
        if i != cut:
            p.line(*pt(i, 0), *pt(i, 3), "#8EAFB4" if cover else GRID, 0.6)
    for i in range(1, 3):
        if i != 3 - h:
            p.line(*pt(0, i), *pt(X, i), "#8EAFB4" if cover else GRID, 0.6)
    p.line(*pt(0, 3 - h), *pt(X, 3 - h), DARK, 1.15)
    p.line(*pt(cut, 0), *pt(cut, 3), DARK, 1.6, (3, 2))
    p.poly(cell(0, 0, X, 3), None, INK, 0.95)
    if star == 2:
        for i in (0.3, 0.7):
            p.star(*pt(i, 0.5), 3.9, TEAL)
    elif star:
        p.star(*pt(0.5, 0.5), 5.4 if cover else 4.6, TEAL)
    return pt


def stack():
    p = Plate(217)
    x = 86

    def plane(y, h):
        return iso(p, (x, y), (23, 2.1), (-10, 18), h, star=h)

    for a, b in ((0, 0), (10, 0), (0, 3), (10, 3), (6, 3), (6, 0)):
        x0 = x + 23 * a - 10 * b
        y0 = 14 + 2.1 * a + 18 * b
        p.line(x0, y0, x0, y0 + 106, TEAL if a == 6 else SLATE, 0.93, (2, 3))
    plane(120, 2)
    plane(14, 1)
    for i in (0, 1):
        y = 27 + 106 * i
        p.t(1, y, "Sheet " + str(i + 1), 11.9, "bold", TEAL, "left")
        p.t(1, y + 17, "h = " + str(i + 1), 12, "story", INK, "left")
    p.t(x + 6 * 23 + 5, 14, "x = 6", 12, "semi", TEAL)
    p.t(192, 213, "Same vertical crease", 11.7, "semi", TEAL)
    return p


def address():
    p = Plate(156)
    for i in range(2):
        x = 25 + 169 * i
        p.t(x + 58, 13, "Sheet " + str(i + 1), 12, "bold", TEAL)
        table(p, x, 44, area(6, i + 1), 59, 35, 15, "band", (1, 0) if i else None, axis=True)
    p.t(165, 139, "Sheet 2     /     Row 2     /     Column 1", 12.2, "bold", BRICK)
    return p


def shared():
    p = Plate(143)
    for y, h in [(24, 1), (94, 2)]:
        grid(p, 27, y, 14.5, 7, h, "outline", dims=False, areas=False, highlight=(1, 0))
        p.t(209, y + 14, f"A(x, {h})", 13.5, "italic", TEAL)
        p.t(209, y + 34, 7 * h, 13, "bold", INK)
    p.line(242, 24, 242, 137)
    short_mark(p, 290, 78, "L", 7, 14, "up")
    xx = 27 + 14.5 * 7
    p.t(xx, 12, "x = 7", 12.4, "semi", TEAL)
    p.line(xx, 16, xx, 23, TEAL, 1.1, (2, 2))
    p.line(xx, 67, xx, 94, TEAL, 1.1, (2, 2))
    return p


def rank():
    p = Plate(111)
    p.t(208, 13, "Left column only", 11.9, "bold", TEAL)
    p.t(177, 33, "Top", 11, "semi", MUTED)
    p.t(239, 33, "Bottom", 11, "semi", MUTED)
    for j in range(2):
        p.t(130, 60 + j * 31, "Sheet " + str(j + 1), 12, "semi", MUTED, "right")
    table(p, 146, 40, ((12, 6), (6, 12)), 63, 31, 13.7, "contrast", diag=True)
    p.t(28, 61, "144", 13, "bold", TEAL)
    p.t(28, 80, "vs 36", 11.8, "semi", BRICK)
    return p


def averages():
    p = Plate(184)
    for j, u in enumerate((6, 4)):
        v = j * 95
        if j:
            p.line(1, v - 5, 329, v - 5)
        src1 = area(6, 1)
        src2 = area(u, 2)
        avg = [[(src1[r][c] + src2[r][c]) / 2 for c in range(2)] for r in range(2)]
        for i, (x, record, label) in enumerate(
            [(4, src1, "A(6, 1)"), (112, src2, f"A({u}, 2)"), (239, avg, "Average")]
        ):
            p.t(x + 43, v + 13, label, 11.6, "semi", TEAL if i == 2 else MUTED)
            table(p, x, v + 22, record, 44, 30, 13.5, "band")
        p.t(101, v + 57, "+", 16, "semi")
        p.arrow(206, v + 56, 228, v + 56, TEAL, 1.3, 4.2)
        p.t(217, v + 49, "÷ 2", 11.2, "semi", TEAL)
    return p


def mystery_copies(last=False):
    p = Plate(69 if last else 175)
    for j, val in enumerate([11] if last else [12, 10]):
        if j:
            p.line(1, 94, 329, 94)
        y = 5 if last else 23 + 80 * j
        if not last:
            p.t(2, y + 35, "Copy " + ("B" if j else "A"), 12, "bold", INK, "left")
        for s, D in enumerate(mystery(val)):
            x = 78 + s * 132
            if not last:
                if not j:
                    p.t(x + 48, 13, "Sheet " + str(s + 1), 11.5, "semi", TEAL)
            else:
                x = 41 + 171 * s
                p.t(x - 5, y + 35, "S" + str(s + 1), 11.6, "bold", TEAL, "right")
            table(p, x, y, D, 49, 31, 13.2, "plain")
    return p


def reveal():
    p = Plate(103)
    grid(p, 29, 21, 23, 6, 2, "outline", areas=False, highlight=(1, 0))
    p.rect(29, 44, 6 * 23, 46, None, BLUE, 1.55)
    p.t(299, 51, "6 × 2", 13, "semi")
    p.t(299, 73, "= 12", 15.5, "bold", BLUE)
    return p


def ruler():
    p = Plate(43)
    p.line(17, 11, 313, 11, SEAM, 1.05)
    for k in range(11):
        x = 17 + k * 29.6
        value = 4 + k / 2
        p.line(x, 11, x, 15 if k % 2 else 18, SEAM, 1)
        if k % 2 == 0:
            p.t(x, 34, int(value), 11.4, "semi")
        if value in (5, 7, 8):
            p.dot(x, 11, 4.2, TEAL)
    return p


def test():
    p = Plate(76)
    for i, D in enumerate([area(4, 2), ((4, 6), (6, 9))]):
        x = 37 + 165 * i
        p.t(x - 18, 42, "PQ"[i], 15.5, "italic", TEAL)
        table(p, x, 5, D, 56, 34, 13.5, "plain")
    return p


def half():
    p = Plate(77)
    short_mark(p, 57, 36, "P", 4, 7, "up", slope="½", s=1.11)
    p.line(151, 54, 251, 4, BLUE, 1.8)
    for i in range(3):
        x = 151 + i * 50
        y = 54 - i * 25
        p.dot(x, y, 4, BLUE if i != 1 else WHITE, BLUE, 1.3)
        p.t(x + 6, y + 19, ["(4, 7)", "(5, 7.5)", "(6, 8)"][i], 11.5, "semi", INK, "left")
    return p


def answer():
    p = Plate(70)
    for j in range(2):
        grid(p, 9 + 168 * j, 19, 14, 7, j + 1, "outline", dims=False, areas=False, highlight=(1, j))
        p.t(79 + 168 * j, 11, "Sheet " + str(j + 1), 10.7, "semi", TEAL)
    return p


def thirds():
    p = Plate(86)
    for j, d in enumerate([((25, 25), (20, 20)), (("25/3", "25/3"), ("20/3", "20/3"))]):
        x = 29 + j * 170
        p.t(x + 51, 13, "Average" if j else "Sum", 11.6, "semi", TEAL)
        table(p, x, 20, d, 53, 31, 12.6, "plain")
    p.t(165, 56, "÷ 3", 13, "bold", TEAL)
    return p


def keylines():
    p = Plate(72)
    for j, (kind, label) in enumerate([("down", "Slope −2"), ("h", "y = 8"), ("v", "x = 6")]):
        x = 55 + 110 * j
        short_mark(p, x + 4, 24, "P", 6, 8, kind, s=1)
        p.t(x, 65, label, 12.3, "semi", TEAL)
    return p


FIGS = {
    f.__name__: f
    for f in (
        strips,
        recipes,
        bus,
        train,
        trainplot,
        move,
        share,
        cross,
        triangles,
        four,
        backwards,
        record,
        jump,
        corners,
        outer,
        stack,
        address,
        shared,
        rank,
        averages,
        reveal,
        ruler,
        test,
        half,
        answer,
        thirds,
        keylines,
    )
}
FIGS.update(
    mystery=mystery_copies, thirdcopy=lambda: mystery_copies(True), keycounts=lambda: bus(True)
)
