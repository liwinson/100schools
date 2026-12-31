"""Four independent US Letter pages. Do not print this cutout kit duplex."""

from reportlab.pdfgen.canvas import Canvas

from figures import short_mark
from manuscript import TITLE
from paper import (
    BRICK,
    DARK,
    GRID,
    INK,
    KIT,
    MINT,
    MUTED,
    OUT,
    SLATE,
    TEAL,
    Plate,
    font,
)
from typeset import text_block

WIDTH, HEIGHT = 612, 792
M = 42
R = WIDTH - M
LINE = R - M
X, U = 66, 48
TEMPLATES = (
    (X, 165, 10 * U, U),
    (X, 231, 10 * U, U),
    (X, 394, 10 * U, 3 * U),
    (X, 584, 10 * U, 3 * U),
)
TITLES = (
    "Two strips and two sheets",
    "Where did the squares go?",
    "The number in the envelope",
    "Notes for the teacher",
)


def txt(p, x, y, s, w=LINE, size=13.25, c=INK, leading=None):
    ob = text_block(s, size, w, "body", c, leading or size * 1.36)
    p.add(ob, x, y)
    return y + ob.h


def head(p, y, s, x=M, sz=16.2):
    p.t(x, y, s, sz, "heading", TEAL, "left")


def rule(p, y, x=M, r=R, col=SLATE):
    p.line(x, y, r, y, col, 0.62)


def blank(p, y, x, s, r, fs=12.9):
    w = p.t(x, y, s, fs, "semi", INK, "left")
    assert x + w + 25 <= r, (s, w, x, r)
    rule(p, y + 1, x + w + 6, r)


def start(n, kind, footer):
    p = Plate(HEIGHT, WIDTH)
    p.stars(M + 6.5, 36, 6.3)
    p.label(M + 33, 40, "HUNDRED SCHOOLS   /   MATHEMATICS", TEAL, sz=10.4)
    p.label(R, 40, kind, MUTED, "right", 10.4)
    rule(p, 51, col=GRID)
    p.t(M - 0.5, 85, TITLES[n - 1], 25.6, "display", INK, "left")
    rule(p, 745, col=GRID)
    p.t(M, 763, footer, 10.45, "semi", MUTED, "left")
    p.t(R, 763, f"PAPER KIT     /     {n} OF 4", 10.5, "bold", TEAL, "right")
    return p


def square_grid(p, x, y, cols, rows, u, sw=1.5):
    for i in range(1, cols):
        p.line(x + i * u, y, x + i * u, y + rows * u, SLATE, 0.58)
    for i in range(1, rows):
        p.line(x, y + i * u, x + cols * u, y + i * u, SLATE, 0.58)
    p.rect(x, y, cols * u, rows * u, None, INK, sw)


def cuts():
    p = start(
        1,
        "Cutouts    /    Print one-sided",
        "What moves together?    ·    Chapter 1, pages 3 and 18",
    )
    y = txt(
        p,
        M,
        100,
        "Cut only around the **four heavy outlines**. Each small square counts as one unit of area. For a version without scissors, trace the creases with a ruler.",
    )
    assert y <= 139
    p.label(X, 153, "Strips   /   Start both stars on the left")
    p.t(R - 24, 153, "Count from the edge", 11, "semi", MUTED, "right")
    for j, (x, y, w, h) in enumerate(TEMPLATES):
        square_grid(p, x, y, 10, 1 if j < 2 else 3, U)
        if j < 3:
            p.star(x + U / 2, y + U / 2, 9.5, BRICK)
        else:
            p.stars(x + 16, y + U / 2, 6.55, BRICK, BRICK)
    y = txt(
        p,
        M,
        295,
        "**Strips.** Align the edges. Bring both right ends back to mark 2. Press flat. Open the strips and turn the lower one halfway around. Read both creases from your left.",
    )
    assert y < 331, y
    y = txt(
        p,
        M,
        337,
        "**Sheets.** Fold across at the heights below. Open flat. Line up all four edges, stars at top left. Make one vertical fold through both sheets at 6.",
    )
    assert y < 373, y
    for i, y in enumerate([394, 584]):
        p.label(
            X, y - 9, "Sheet " + str(i + 1) + "    /    " + ("One star" if not i else "Two stars")
        )
        p.t(
            X + 10 * U,
            y - 9,
            "Fold " + ("1 unit" if not i else "2 units") + " up from the bottom",
            11.1,
            "semi",
            MUTED,
            "right",
        )
        v = y + (2 - i) * U
        for d in (-1, 1):
            xx = X if d == -1 else X + 10 * U
            p.poly([(xx + d * 4, v), (xx + d * 12, v - 4.8), (xx + d * 12, v + 4.8)], TEAL)
    return p


def practice():
    p = start(
        2,
        "Pencil work    /    Paper and graph",
        "What moves together?    ·    Chapter 1, pages 8 to 13",
    )
    head(p, 119, "1. Slide the ruler")
    y = txt(
        p,
        M,
        131,
        "Place the horizontal crease 2 units up from the bottom. Mark the vertical crease 7 units from the left. Shade the lower left piece and count both lower areas.",
    )
    assert y < 177, y
    x, y, u = 96, 184, 42
    square_grid(p, x, y, 10, 3, u, 1.2)
    for i in range(11):
        p.t(x + u * i, y + 3 * u + 17, i, 11.4, "semi", MUTED)
    for j in range(4):
        p.t(x - 12, y + u * (3 - j) + 4, j, 11.5, "semi", MUTED)
    p.t(x - 34, y + 1.5 * u + 4, "h", 14.3, "italic", TEAL)
    p.t(x + 10 * u + 20, y + 3 * u + 16, "x", 14.3, "italic", TEAL)
    blank(p, 354, M, "Left area", 183)
    blank(p, 354, 216, "Right area", 369)
    blank(p, 354, 399, "Lower band total", R)
    head(p, 390, "2. Draw both paths")
    y = txt(
        p,
        M,
        403,
        "Keep the same height. Mark the two areas at *x* = 0, 5, 7 and 10. Use dots for left and diamonds for right. Join each set of marks with a straight line.",
    )
    assert y < 444, y
    x, y, u, v = 74, 475, 25, 20
    p.t(x, 462, "Area in square units", 11.75, "semi", MUTED, "left")
    for i in range(11):
        p.line(
            x + i * u, y, x + i * u, y + v * 10, SLATE if i == 0 else GRID, 1 if i == 0 else 0.56
        )
        p.line(
            x, y + i * v, x + u * 10, y + i * v, SLATE if i == 10 else GRID, 1 if i == 10 else 0.56
        )
        p.t(x + i * u, y + 10 * v + 16, i, 11.2, "semi", MUTED)
        p.t(x - 9, y + i * v + 4, 20 - 2 * i, 11.2, "semi", MUTED, "right")
    p.t(x + u * 5, 712, "Position from the left", 11.75, "semi", MUTED)
    x = 358
    p.label(x, 463, "One step to the right")
    y = txt(
        p,
        x,
        478,
        "Move the crease from 7 to 8. Write how much each lower area changes. Include the signs.",
        R - x,
        12.75,
    )
    assert y < 552
    p.point(x + 6, 567, True, 4.35)
    p.point(x + 6, 596, False, 4.35)
    blank(p, 571, x + 21, "Left", R)
    blank(p, 600, x + 21, "Right", R)
    y = txt(
        p,
        x,
        619,
        "Draw the right area’s line mark at *x* = 7. Keep the arrow separate.",
        R - x,
        12.75,
    )
    assert y < 680, y
    rule(p, 722, x)
    return p


def empty_table(p, x, y, tag, rows, cols, lead=None, cw=75, ch=49):
    p.t(x + cw, y - 14, tag, 13.25, "bold", TEAL)
    p.t(x + 2 * cw + 26, y - 14, "Sum", 10.6, "semi", MUTED)
    p.line(x + cw, y, x + cw, y + ch * 2, SLATE, 0.85)
    p.line(x, y + ch, x + cw * 2, y + ch, SLATE, 0.85)
    p.rect(x, y, cw * 2, ch * 2, None, INK, 1.2)
    for j, n in enumerate(rows):
        p.t(x + 2 * cw + 26, y + ch * (0.5 + j) + 4.8, n, 14, "semi", MUTED)
    for j, n in enumerate(cols):
        p.t(x + cw * (0.5 + j), y + 2 * ch + 22, n, 14, "semi", MUTED)
    if lead is not None:
        p.t(x + cw * 0.5, y + ch * 1.5 + 6, lead, 19, "bold", BRICK)
    p.t(x + 2 * cw + 26, y + 2 * ch + 22, 30, 12.5, "bold", TEAL)


def mystery_case():
    p = start(
        3,
        "Pencil work    /    The missing paper",
        "What moves together?    ·    Chapter 1, pages 18 to 25",
    )
    y = txt(
        p,
        M,
        104,
        "Two 10 by 3 sheets each had one horizontal crease. One vertical crease ran through both sheets. The sums on this page are reliable. A note in an envelope says the bottom left piece of sheet 2 had area **13**.",
    )
    assert y < 165, y
    head(p, 190, "1. Follow each pair")
    y = txt(
        p,
        M,
        203,
        "Use the sums along the edges. Each sum through the stack joins pieces in the same position on sheets 1 and 2. Begin at 13 and subtract to fill the blanks.",
    )
    assert y < 251, y
    empty_table(p, 67, 281, "Sheet 1", (20, 10), (18, 12))
    empty_table(p, 343, 281, "Sheet 2", (10, 20), (18, 12), 13)
    p.t(306, 338, "+", 20, "heading", TEAL)
    # A pair sum table uses the same row order as the two blank tables.
    p.rect(M, 424, LINE, 69, MINT)
    p.t(M + 14, 451, "Through the stack", 13.5, "bold", DARK, "left")
    p.t(M + 14, 476, "Add matching corners to check your entries.", 12.15, "body", DARK, "left")
    for i in range(2):
        for j in range(2):
            p.t(445 + 67 * j, 451 + 25 * i, (18, 12)[j], 14.2, "semi", DARK)
    p.line(478.5, 431, 478.5, 485, SLATE, 0.65)
    p.line(415, 458, 541, 458, SLATE, 0.65)
    head(p, 528, "2. Check the note against the paper")
    y = txt(
        p,
        M,
        541,
        "On sheet 2, use the left column total to find its width. Use the bottom row total to find its height. Multiply. Does the note agree?",
    )
    assert y < 589
    blank(p, 607, M, "Width", 185)
    blank(p, 607, 216, "Height", 371)
    blank(p, 607, 405, "Area", R)
    head(p, 643, "3. Repair the record")
    y = txt(
        p,
        M,
        656,
        "Write the correct bottom left area of sheet 2. If this number changes by one, which entries must change with it? Explain how to keep all twelve sums.",
    )
    assert y <= 695
    rule(p, 710)
    rule(p, 731)
    return p


def teacher():
    p = start(
        4,
        "Teaching notes    /    Answer key",
        "What moves together?    ·    Suggested teaching sequence for Chapter 1",
    )
    y = txt(
        p,
        M,
        106,
        "Give learners the first three pages. Use one copy of the cutouts per pair. With no printer, use squared paper and let a card edge stand for a crease.",
    )
    assert y < 159, y
    head(p, 177, "Begin with a move")
    y = txt(
        p,
        M,
        190,
        "**At 5.** Mark the middle on both strips. Give the lower strip a half-turn. The star changes ends and the middle stays put. Turn it back and fold both at 6. A half-turn now gives 6 and 4. To keep the lower reading at 5, fold it separately.",
    )
    y = txt(
        p,
        M,
        y + 10,
        "**On the stack.** Ask for “bottom left” before naming a sheet. When two answers come back, add the sheet number. At 6, sheet 1 gives 6 and sheet 2 gives 12. Try 7 with a card edge and follow both pieces. They become 7 and 14.",
    )
    assert y <= 348, y
    rule(p, 356, col=GRID)
    head(p, 386, "Paper kit 2   /   Read the heights")
    y = txt(
        p,
        M,
        398,
        "The lower areas are 14 and 6. Together they cover 20. Moving one unit right gives 16 and 4, changes of +2 and −2. The arrow gives the fall per unit right.",
        350,
        12.95,
    )
    assert y < 489, y
    short_mark(p, 493, 419, "R", 7, 6, "down", s=1.34)
    p.t(493, 462, "y = 20 − 2x", 13.8, "italic", TEAL)
    for j, (label, series) in enumerate(
        (("Position", (0, 5, 7, 10)), ("Left", (0, 10, 14, 20)), ("Right", (20, 10, 6, 0)))
    ):
        v = 491 + 19 * j
        if j == 0:
            p.rect(M, v - 14, LINE, 19, MINT)
        else:
            p.point(M + 9, v - 4, j == 1, 3.85)
        p.t(M + 21, v, label, 12.25, "semi", DARK, "left")
        for i, n in enumerate(series):
            p.t(196 + i * 104, v, n, 12.35, "semi", INK)
    rule(p, 541, col=GRID)
    head(p, 571, "Paper kit 3   /   The envelope")
    y = txt(
        p,
        M,
        584,
        "Starting at 13 gives sheet 1 with (13, 7) over (5, 5) and sheet 2 with (5, 5) over (13, 7). All twelve sums hold. On sheet 2, the width is 18 ÷ 3 = 6. The height is 20 ÷ 10 = 2. The piece needs area **12**, so the note is wrong.",
        LINE,
        12.95,
    )
    y = txt(
        p,
        M,
        y + 11,
        "Change 13 to 12. Each neighbour must rise by 1, then each of its other neighbours must fall by 1. All eight entries change. Sheet 1 has (12, 8) over (6, 4) and sheet 2 has (6, 4) over (12, 8). Separate folds could leave the same record.",
        LINE,
        12.95,
    )
    assert y <= 730, y
    return p


def kitplates():
    return [cuts(), practice(), mystery_case(), teacher()]


def build_kit():
    (OUT / "pdf").mkdir(parents=True, exist_ok=True)
    path = OUT / "pdf" / f"{KIT}.pdf"
    c = Canvas(
        str(path),
        pagesize=(WIDTH, HEIGHT),
        invariant=1,
        pageCompression=1,
        lang="en-CA",
        initialFontName=font("body"),
    )
    c.setTitle(TITLE + " | Paper kit and teaching notes")
    c.setSubject(
        "Four one-sided pages. Fold the strips and sheets, draw the two lines and solve the envelope puzzle. Includes a key."
    )
    c.setAuthor("Loom · Hundred Schools")
    c.setCreator("Hundred Schools · Pocket Mathematics")
    c.setViewerPreference("DisplayDocTitle", "true")
    c.setViewerPreference("PrintScaling", "None")
    for i, plate in enumerate(kitplates()):
        key = "k" + str(i + 1)
        c.bookmarkPage(key)
        c.addOutlineEntry(TITLES[i], key)
        plate.native(c, pageh=HEIGHT)
        c.showPage()
    c.save()
    print(path)


if __name__ == "__main__":
    build_kit()
