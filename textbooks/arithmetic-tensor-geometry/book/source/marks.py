"""Hand-set vector diagrams for Chapters 2 and 3. All positions use page points."""

from folds import short_mark, table
from paper import (
    BLUE,
    BRICK,
    BUTTER,
    DARK,
    GRID,
    INK,
    MINT,
    MUTED,
    NEUTRAL,
    PALE,
    PAPER,
    PEACH,
    RUST,
    SLATE,
    TEAL,
    WHITE,
    Plate,
    area,
)


def num(i):
    return str(i).replace("-", "−")


def ruler(p, mid, y, u, lo, hi, labels, every=1):
    p.line(mid + u * lo, y, mid + u * hi, y, INK, 1)
    for i in range(lo, hi + 1):
        a = i % every == 0
        x = mid + i * u
        p.line(
            x, y - (4 if a else 2), x, y + (6 if a else 2), INK if a else GRID, 1.15 if a else 0.8
        )
        if i in labels:
            p.t(x, y + 21, num(i), 11.7, "bold" if not i else "semi", TEAL if not i else MUTED)


def strip(p, x, y, u, gap=9, h=22):
    b = x + u * gap
    p.rect(x - 7, y, b - x + 14, h, BUTTER, INK, 1, 1)
    for j in range(gap + 1):
        p.line(x + u * j, y + h - 4, x + u * j, y + h, SLATE, 0.7)
    p.point(x, y + h * 0.46, r=4.35, stroke=PAPER, sw=0.9)
    p.point(b, y + h * 0.46, False, r=4.35, stroke=PAPER, sw=0.9)


def glide():
    p = Plate(138)
    x = lambda v: 181 + v * 19
    p.label(1, 15, "Start")
    p.label(1, 57, "Slide")
    for y, k in [(2, -6), (44, -5)]:
        strip(p, x(k), y, 19)
        p.t(328, y + 15, f"({num(k)}, {k + 9})", 12.6, "semi", INK, "right")
    for k in [-6, 3]:
        p.arrow(x(k), 34, x(k + 1), 34, TEAL, 1.4, 4)
        p.line(x(k), 24, x(k), 107, SLATE, 0.8, (1.8, 3.1))
        p.line(x(k + 1), 66, x(k + 1), 107, TEAL, 1.1, (2, 2.5))
    p.dim(x(-5), x(4), 83, "9 units")
    ruler(p, 181, 106, 19, -8, 7, [-8, -6, -5, -3, 0, 3, 4, 6])
    return p


def stops():
    p = Plate(181)
    for j in [0, 1]:
        x, y = 38 + 167 * j, 159
        d = 10.8
        if j:
            p.line(164, 3, 164, 177)
        p.t(x + 69, 25, ["(+1, +1)", "(+3, +3)"][j], 12.4, "bold", TEAL)
        p.t(x + 69, 40, "Step", 10.8, "semi", MUTED)
        for v in [0, 3, 6, 9]:
            X, Y = x + d * v, y - d * v
            p.line(X, y, X, y - 9 * d, SLATE if v == 0 else GRID, 0.8)
            p.line(x, Y, x + 9 * d, Y, SLATE if v == 0 else GRID, 0.8)
            p.t(X, y + 17, num(v - 9), 10.7, "semi", MUTED)
            p.t(x - 8, Y + 3.7, v, 10.7, "semi", MUTED, "right")
        p.t(x - 18, 52, "y", 12.7, "italic", BLUE)
        p.t(x + 115, y + 4, "k", 12.7, "italic", BLUE)
        p.line(x, y, x + 9 * d, y - 9 * d, TEAL, 1.4)
        for v in range(10):
            if j == 0 or v % 3 == 0:
                p.dot(x + v * d, y - v * d, 3.2, BLUE, WHITE, 0.9)
        short_mark(p, x + 5, 24, "S", 0, 9, "up", slope=1, s=1)
    return p


def squares():
    p = Plate(137)
    for j, k in enumerate([6, 5]):
        x = 11 + 167 * j
        p.t(x + 70, 14, f"({num(-k)}, {9 - k})", 13, "bold")
        if j:
            p.line(165, 3, 165, 133)
        for a, side, col, fg in [(x, k, PALE, BLUE), (x + k * 14 + 13, 9 - k, PEACH, RUST)]:
            top = 106 - side * 14
            p.rect(a, top, side * 14, side * 14, col, fg, 1.2)
            for i in range(1, side):
                p.line(
                    a + 14 * i, top, a + 14 * i, 106, "#87AABC" if col == PALE else "#C7946F", 0.62
                )
                p.line(
                    a,
                    top + 14 * i,
                    a + 14 * side,
                    top + 14 * i,
                    "#87AABC" if col == PALE else "#C7946F",
                    0.62,
                )
        p.point(x + 8, 124, r=3.6)
        p.t(x + 25, 129, k * k, 13, "bold", BLUE)
        p.t(x + 45, 129, "+", 12, "body")
        p.point(x + 60, 124, False, r=3.6)
        p.t(x + 79, 129, (9 - k) ** 2, 13, "bold", RUST)
        p.t(x + 116, 129, "= " + str(k * k + (9 - k) ** 2), 13, "bold")
    return p


def midpoints():
    p = Plate(86)
    p.label(0, 14, "Whole")
    p.label(0, 63, "Threes")
    for i, d in enumerate([0.5, 1.5]):
        y = 11 + 49 * i
        p.line(80, y, 320, y, SLATE, 0.9)
        for v in range(-4, 5):
            p.line(200 + v * 27, y - 2.8, 200 + v * 27, y + 2.8, SLATE, 0.7)
        for s in [-1, 1]:
            a = 200 + s * d * 54
            p.dot(a, y, 4.3, BLUE if i == 0 else RUST, WHITE)
            p.t(a, y + 19, num(s * d), 11.3, "semi")
        p.t(200, y + 19, "0", 11, "bold", TEAL)
    p.line(200, 3, 200, 14, TEAL, 1.35)
    p.line(200, 35, 200, 63, TEAL, 1.35, (2, 2))
    return p


def push():
    p = Plate(117)
    for j, k in enumerate([-6, -5]):
        x = 27 + 188 * j
        p.t(x + 45, 14, f"k = {num(k)}", 12.5, "semi", TEAL)
        p.point(x - 12, 37, True, r=4)
        p.point(x - 12, 68, False, r=4)
        table(p, x, 22, ((1, num(k)), (1, k + 9)), cw=46, ch=31, fill="columns")
        p.t(x + 45, 107, "S = " + str(2 + k * k + (k + 9) ** 2), 12.6, "bold")
    for y in [37, 68]:
        p.arrow(128, y, 187, y, TEAL, 1.4, 4)
        p.rect(146, y - 9, 24, 18, WHITE)
        p.t(158, y + 4, "+1", 12.3, "semi", TEAL)
    return p


def sites():
    p = Plate(134)
    table(p, 8, 41, ((1, 0), (1, 0)), cw=37, ch=27, fill="plain")
    p.t(44, 28, "Start", 12.4, "bold", MUTED)
    for i, text in enumerate(("Both turn", "Just one turns")):
        y = 4 + i * 71
        p.arrow(91, 49 + 36 * i, 132, 30 + 71 * i, TEAL if not i else RUST, 1.5, 4.6)
        table(
            p,
            141,
            y,
            ((0, 1) if not i else (1, 0), (0, 1)),
            cw=35,
            ch=27,
            fill="plain",
            active=(1, 1) if i else None,
        )
        p.t(223, y + 21, text, 11.8, "bold", TEAL if not i else RUST, "left")
        p.t(223, y + 40, "Same rule" if not i else "Row matters", 11.5, "body", MUTED, "left")
    return p


def reduce():
    p = Plate(120)
    data = [((1, "−5"), (1, 4)), ((1, "−5"), (0, 9)), ((1, 0), (0, 9))]
    for j, rows in enumerate(data):
        x = 3 + 121 * j
        p.t(x + 41, 15, ["Cards", "Subtract", "Add"][j], 12, "bold", TEAL)
        table(p, x, 27, rows, cw=42, ch=28, fill="contrast" if j == 2 else "plain")
        if j < 2:
            p.arrow(x + 89, 54, x + 113, 54, SLATE, 1.4, 4)
        p.t(x + 41, 105, ["S = 43", "S = 107", "S = 82"][j], 12.6, "semi")
    return p


def six():
    p = Plate(73)
    strip(p, 99, 6, 22, 6)
    ruler(p, 165, 45, 22, -6, 6, range(-6, 7, 2), 2)
    return p


def packet(p, x, y, r=1):
    p.rect(x, y, 34 * r, 16 * r, MINT, TEAL, 0.9, 6 * r)
    for j in range(3):
        p.dot(x + (7 + 10 * j) * r, y + 8 * r, 3.25 * r, TEAL)


def packets():
    p = Plate(150)
    for j, title in enumerate(["Pile", "Packets of 3", "Loose", "Loose packets"]):
        p.t([23, 113, 199, 279][j], 13, title, 11.2, "bold", TEAL)
    p.line(0, 24, 330, 24)
    for i, v in enumerate([3, 9]):
        y = 53 + 60 * i
        p.t(23, y + 5, v, 16, "bold")
        for j in range(v // 3):
            packet(p, 98, y - 7 + (2 * j + 1 - v // 3) * 9, 0.9)
        p.t(199, y + 5, 0, 14, "bold", MUTED)
        if not i:
            packet(p, 244, y - 7, 0.9)
            p.t(310, y + 5, "1", 15, "bold", RUST)
        else:
            p.rect(237, y - 28, 46, 56, BUTTER, BRICK, 0.9, 5)
            for j in range(3):
                packet(p, 245, y - 23 + j * 16, 0.88)
            p.t(310, y + 5, "0", 15, "bold", RUST)
    p.line(0, 78, 330, 78)
    return p


def depth():
    p = Plate(112)
    p.t(114, 13, "Exact divisions by 3", 11.5, "bold", TEAL)
    p.t(246, 13, "Depth", 11.3, "bold", TEAL)
    p.t(305, 13, "Size", 11.3, "bold", TEAL)
    for j, (v, k) in enumerate([(6, 1), (9, 2), (18, 2)]):
        y = 35 + 31 * j
        if j:
            p.line(0, y - 15, 330, y - 15)
        for i in range(k + 1):
            x = 21 + i * 85
            p.rect(
                x - 18, y - 11, 36, 22, PALE if not i else MINT if i == k else NEUTRAL, None, 1, 3
            )
            p.t(x, y + 4.5, v // (3**i), 12.8, "bold", TEAL if i == k else INK)
            if i < k:
                p.arrow(x + 23, y + 5, x + 60, y + 5, SLATE, 1.1, 3)
                p.t(x + 41, y - 1, "÷ 3", 10.7, "semi", MUTED)
        p.t(246, y + 4.3, k, 12.5, "bold", INK)
        p.t(305, y + 4.3, "1/" + str(3**k), 13, "bold", RUST)
    return p


def residues():
    p = Plate(106)
    for i, v in enumerate([3, 9]):
        x = 3 + 91 * i
        p.t(x + 37, 13, f"Gap {v}", 11.9, "bold", TEAL)
        table(p, x, 24, ((1, 0), (0, v)), cw=38, ch=26, fill="contrast", active=(1, 1))
    p.arrow(177, 50, 232, 50, SLATE, 1.25)
    p.t(204, 38, "mod 3", 11.1, "semi", TEAL)
    p.t(284, 13, "Both give", 11.9, "bold", TEAL)
    table(p, 243, 24, ((1, 0), (0, 0)), cw=42, ch=26, fill="plain", active=(0, 0))
    p.t(86, 96, "Two directions", 11.7, "semi", MUTED)
    p.t(284, 96, "One direction", 11.7, "semi", MUTED)
    return p


def scores():
    p = Plate(94)
    for j, rows in enumerate([((1, "−5"), (1, 4)), ((1, 0), (0, 9))]):
        x = 3 + j * 110
        table(p, x, 2, rows, cw=40, ch=27, fill="plain" if not j else "contrast")
        if not j:
            p.arrow(x + 83, 28, x + 104, 28, SLATE, 1.3, 4)
        p.t(x + 39, 74, ["S = 43", "S = 82"][j], 12.2, "bold", BLUE)
    p.line(207, 1, 207, 85)
    p.t(267, 18, "Same gap 9", 11.9, "bold", TEAL)
    p.t(267, 45, "1 + 1/9", 13, "story")
    p.t(267, 74, "E = 10/9", 12.2, "bold", RUST)
    return p


def report_pair(p, y, active=False):
    for j, rows in enumerate([((0, 2), (0, 1)), ((0, 1), (0, 2))]):
        x = 19 + j * 165
        for a in range(j + 1):
            p.star(x + 17 + a * 13 - j * 6.5, y + 8, 5.3, RUST)
        p.t(x + 74, y + 12, "Sheet " + str(j + 1), 12.2, "bold", TEAL)
        table(
            p,
            x,
            y + 22,
            rows,
            cw=64,
            ch=31,
            fill="columns",
            active=(1, 0) if active and not j else None,
        )


def hidden():
    p = Plate(97)
    report_pair(p, 4, True)
    return p


def drawer_face(p, x, y, j, w=92, h=40):
    p.rect(x + 4, y + 4, w, h, "#B0CBC7", None, 1, 3)
    p.rect(x, y, w, h, MINT, DARK, 0.9, 3)
    p.rect(x + w / 2 - 31, y + 5, 62, 15, WHITE, None)
    p.t(x + w / 2, y + 16, "Drawer " + str(j), 10.6, "bold", TEAL)
    p.line(x + w / 2 - 9, y + 26, x + w / 2 + 9, y + 26, TEAL, 2.2)


def drawers():
    p = Plate(155)
    for i in range(3):
        x = 53 + 111 * i
        drawer_face(p, x - 46, 3, i + 1, 92, 32)
        p.t(x, 57, f"x = {3 * i + 3}", 13, "bold")
        # The three packets in the third drawer can themselves be packed.
        if i == 2:
            p.rect(x - 24, 62, 48, 60, BUTTER, BRICK, 0.8, 5)
        for j in range(i + 1):
            packet(p, x - 17, 84 + 18 * j - 9 * i)
        p.t(x, 145, ["1 loose", "2 loose", "0 loose"][i], 12.7, "bold", RUST)
        if i:
            p.line(x - 56, 46, x - 56, 149)
    return p


def cabinet():
    p = Plate(167)
    for i in range(3):
        x = 54 + 111 * i
        v = 3 * (i + 1)
        drawer_face(p, x - 46, 3, i + 1, 92, 32)
        for j in range(2):
            y = 49 + 59 * j
            for a in range(j + 1):
                p.star(x - 46, y + 24 + a * 11 - j * 5.5, 4.6, RUST)
            table(
                p,
                x - 34,
                y,
                area(v, j + 1),
                cw=40,
                ch=24,
                sz=12.2,
                fill="plain",
                active=(1, 0) if j else None,
            )
    return p


def product():
    p = Plate(145)
    for i in range(2):
        x = 13 + 212 * i
        p.t(x + 46, 14, "Sheet " + str(i + 1), 12.2, "bold", TEAL)
        table(
            p,
            x,
            23,
            ((0, 2 - i), (0, 1 + i)),
            cw=47,
            ch=27,
            fill="columns",
            active=(0, 1) if i else None,
        )
    p.t(165, 35, "× 2", 13, "bold")
    p.arrow(119, 49, 212, 49, TEAL, 1.3, 5)
    p.t(165, 69, "modulo 3", 11.4, "semi", MUTED)
    p.line(0, 89, 330, 89)
    for i, (name, v, pick) in enumerate(
        [("Sheet", [1, 2], 1), ("Row", [2, 1], 0), ("Column", [0, 1], 1)]
    ):
        x = 55 + 110 * i
        p.t(x, 106, name, 11.4, "semi", TEAL)
        for j in range(2):
            a = x + 34 * j - 17
            p.rect(
                a - 16,
                112,
                32,
                24,
                BUTTER if j == pick else NEUTRAL,
                BRICK if j == pick else None,
                0.9,
            )
            p.t(a, 129, v[j], 13, "bold", BRICK if j == pick else INK)
        if i:
            p.t(x - 55, 129, "×", 13, "bold", MUTED)
    return p


MARK_FIGURES = {
    f.__name__: f
    for f in (
        glide,
        stops,
        squares,
        midpoints,
        push,
        sites,
        reduce,
        six,
        packets,
        depth,
        residues,
        scores,
        hidden,
        drawers,
        cabinet,
        product,
    )
}
