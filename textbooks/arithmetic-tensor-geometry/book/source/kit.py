"""Eight independent US Letter pages. Do not print this cutout kit duplex."""

from reportlab.pdfgen.canvas import Canvas

from folds import short_mark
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
    "A sliding strip",
    "What does a packet hide?",
    "The three drawers",
    "Notes for the teacher",
    "Reading the new clues",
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
    p.t(R, 763, f"PAPER KIT     /     {n} OF {len(TITLES)}", 10.5, "bold", TEAL, "right")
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
        7,
        "Teaching notes    /    Answer key",
        "What moves together?    ·    Suggested teaching sequence for Chapter 1",
    )
    y = txt(
        p,
        M,
        106,
        "For Chapter 1, give learners pages 1 to 3. Use one copy of the cutouts per pair. With no printer, use squared paper and let a card edge stand for a crease.",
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


# The nine spaces on the loose slider have exactly the pitch of both rulers.
TICK = 25
AXIS = WIDTH / 2


def pencil_ruler(p, y, stride):
    for j in range(-9, 10):
        x = AXIS + j * TICK
        on = j % stride == 0
        p.line(
            x,
            y - (7 if on else 3),
            x,
            y + (7 if on else 3),
            INK if on else GRID,
            1.2 if on else 0.7,
        )
        if on:
            p.t(
                x,
                y + 24,
                str(j).replace("-", "−"),
                11.6,
                "bold" if j == 0 else "semi",
                TEAL if j == 0 else INK,
            )
    p.line(AXIS - 9 * TICK, y, AXIS + 9 * TICK, y, INK, 1)


def slider():
    p = start(
        4,
        "Cutout    /    One strip, two rulers",
        "Which arrangements are possible?    ·    Chapter 2, pages 31 to 37",
    )
    y = txt(
        p,
        M,
        102,
        "Cut out the strip at the bottom or copy its two marks onto a slip of paper. Keep the dot to the left. Start with the dot at zero and the diamond at 9.",
    )
    assert y < 151, y
    head(p, 171, "1. Can the dot land on −5?")
    for j, st in enumerate((1, 3)):
        y = 213 + 78 * j
        p.label(M, y - 15, ("Every tick", "Every third tick")[j])
        pencil_ruler(p, y, st)
    y = txt(
        p,
        M,
        336,
        "Try both rulers. Start at zero each time. You may use the long ticks in either direction. Write a pair with the dot first. Draw the arrow and add a step.",
    )
    assert y < 385, y
    blank(p, 404, M, "Ones", 289)
    blank(p, 404, 318, "Threes", R)
    head(p, 444, "2. Where does the strip balance best?")
    y = txt(
        p,
        M,
        457,
        "Square both readings and add. Circle every lowest score for each ruler. Cross out the places that the second ruler skips.",
    )
    assert y < 504, y
    p.rect(M, 510, LINE, 24, MINT)
    for j, line in enumerate(["Dot", "Diamond", "Score"]):
        yp = 527 + 31 * j
        p.t(M + 9, yp, line, 12.5, "semi", INK, "left")
        for i in range(10):
            xi = 148 + 44 * i
            if j == 0:
                p.t(xi, yp, str(i - 9).replace("-", "−"), 12.8, "bold", INK)
            else:
                rule(p, yp + 2, xi - 18, xi + 18)
    y = txt(
        p,
        M,
        611,
        "Mark the midpoint of the strip. Compare its position with zero at both of the best stops on each ruler. What do you notice?",
    )
    assert y < 657, y
    rule(p, 669)
    p.label(M, 706, "Cut here   /   Keep the marks")
    left = R - 250
    p.rect(left, 683, 250, 47, None, INK, 1.6)
    for i in range(10):
        a = left + 12.5 + i * TICK
        p.line(a, 718, a, 730, INK, 0.9)
        if i in (0, 9):
            p.point(a, 704, i == 0, 5.5)
    return p


def counters():
    p = start(
        5,
        "Cutouts    /    Play in pairs",
        "What can we reconstruct?    ·    Chapter 3, pages 39 to 42",
    )
    y = txt(
        p,
        M,
        103,
        "Cut out the eighteen square counters or use coins. Hide a pile from your partner. Start with 3 or 9. Tell your partner just the loose count at each step.",
    )
    assert y < 154, y
    head(p, 172, "1. How long can the secret last?")
    for j, (title, s) in enumerate(
        [
            ("Counters", "Make groups of three counters called packets."),
            ("Packets", "Make groups of three packets called bundles."),
            ("Bundles", "Group the bundles in threes if you can."),
        ]
    ):
        y = 207 + 33 * j
        p.t(M, y, title, 12.8, "bold", TEAL, "left")
        p.t(150, y, s, 12.85, "body", INK, "left")
    y = txt(
        p,
        M,
        297,
        "At each stage, put the leftovers aside. Switch roles. Try 9 or 18, then 6 or 9. Fill in the table for every pile. Circle the first count that separates each pair.",
    )
    assert y < 346, y
    p.rect(M, 350, LINE, 26, MINT)
    for x, label in zip(
        (81, 196, 343, 497), ("Pile", "Loose counters", "Loose packets", "Loose bundles")
    ):
        p.t(x, 368, label, 12.2, "bold", DARK)
    for i, n in enumerate([3, 6, 9, 18]):
        y = 401 + 32 * i
        p.t(81, y, n, 14, "semi", INK)
        for x in (196, 343, 497):
            rule(p, y + 2, x - 49, x + 49)
    head(p, 541, "2. Try a different question")
    y = txt(
        p,
        M,
        554,
        "How often can you divide each starting pile by three with nothing left over? Name two piles with the same answer. Can a loose count tell them apart?",
    )
    assert y < 600, y
    rule(p, 614)
    p.label(M, 642, "Cut along the grid lines    /    Or draw groups around the dots")
    x = AXIS - 180
    square_grid(p, x, 653, 9, 2, 40, 1.35)
    for i in range(18):
        p.dot(x + 20 + 40 * (i % 9), 673 + 40 * (i // 9), 5.9, DARK)
    return p


def drawers():
    p = start(
        6,
        "Investigation    /    Addresses",
        "What can we reconstruct?    ·    Chapter 3, pages 43 to 46",
    )
    y = txt(
        p,
        M,
        102,
        "Each drawer holds two 10 by 3 sheets. The lower band is one unit high on sheet 1 and two on sheet 2. Both sheets share a vertical crease at a whole tick from 1 to 9. You see the remainders of the eight areas after packing threes.",
    )
    assert y < 169, y
    for j, vals in enumerate(((0, 2, 0, 1), (0, 1, 0, 2))):
        x = 109 + j * 265
        p.t(x + 64, 186, "Sheet " + str(j + 1), 13, "bold", TEAL)
        for i, v in enumerate(vals):
            a = x + 64 * (i % 2)
            b = 197 + 32 * (i // 2)
            p.rect(a, b, 62, 30, MINT)
            p.t(a + 31, b + 20, v, 14, "bold", DARK)
    head(p, 298, "1. Put one possible stack in each drawer")
    y = txt(
        p,
        M,
        311,
        "The lower left piece on sheet 1 is one unit high. Find every possible width. Put them in order, smallest first. Write the original areas below.",
    )
    assert y < 356, y
    for j in range(3):
        x = 53 + 181 * j
        p.t(x + 72, 378, "Drawer " + str(j + 1), 13, "bold", TEAL)
        blank(p, 400, x + 6, "Width", x + 139, 11.8)
        for i in range(2):
            y = 430 + i * 107
            p.t(x + 72, y - 8, "Sheet " + str(i + 1), 11.3, "semi", MUTED)
            p.rect(x, y, 144, 73, None, INK, 1.1)
            p.line(x + 72, y, x + 72, y + 73, SLATE, 0.85)
            p.line(x, y + 36.5, x + 144, y + 36.5, SLATE, 0.85)
    head(p, 645, "2. Which drawer?")
    y = txt(
        p,
        M,
        658,
        "The lower left area of sheet 1 leaves two loose packets. Circle the drawer. Enter its number below and read the matching piece on sheet 2.",
    )
    assert y < 701, y
    blank(p, 722, M, "Drawer", 200)
    blank(p, 722, 235, "U[drawer, 2, 2, 1]", R)
    return p


def teacher_two():
    p = start(
        8,
        "Teaching notes    /    Answer key",
        "Strips, packets and drawers    ·    Chapters 2 and 3",
    )
    head(p, 121, "Paper kit 4   /   One slope, two steps")
    y = txt(
        p,
        M,
        136,
        "Both start at (0, 9). The arrow points up with a 1. Steps of (+1, +1) let us land on (−5, 4). Steps of (+3, +3) jump between (−6, 3) and (−3, 6).",
    )
    assert y < 194, y
    for j, (name, vals) in enumerate(
        [
            ("Dot", range(-9, 1)),
            ("Diamond", range(10)),
            ("Score", [81, 65, 53, 45, 41, 41, 45, 53, 65, 81]),
        ]
    ):
        y = 214 + 24 * j
        if not j:
            p.rect(M, y - 17, LINE, 24, MINT)
        p.t(M + 9, y, name, 12.25, "semi", INK, "left")
        for i, num in enumerate(vals):
            p.t(
                148 + 44 * i,
                y,
                str(num).replace("-", "−"),
                12.6,
                "bold" if j == 2 and num in (41, 45) else "semi",
                INK,
            )
    y = txt(
        p,
        M,
        282,
        "Ones give **41** at −5 and −4. Threes give **45** at −6 and −3. The nearest midpoints straddle zero equally, half a tick away for ones and one and a half units away for threes.",
    )
    assert y < 344, y
    rule(p, 349, col=GRID)
    head(p, 377, "Paper kit 5   /   Tell me only what stayed loose")
    y = txt(
        p,
        M,
        391,
        "Read counter, packet, bundle. The four piles give **3** (0, 1, 0), **6** (0, 2, 0), **9** (0, 0, 1) and **18** (0, 0, 2). A packet count distinguishes 3 from 9 and 6 from 9. The bundle count distinguishes 9 from 18.",
    )
    y = txt(
        p,
        M,
        y + 9,
        "Depth one fits 3 and 6. The loose packet count separates them. Depth two fits 9 and 18. The loose bundle count separates them.",
    )
    assert y < 518, y
    rule(p, 518, col=GRID)
    head(p, 549, "Paper kit 6   /   The drawer number comes first")
    y = txt(
        p,
        M,
        563,
        "The widths are 3, 6 and 9. Any of them gives the eight displayed remainders. The second sheet always swaps the rows of the first.",
    )
    assert y < 607, y
    for j, x in enumerate((3, 6, 9)):
        p.t(117 + j * 187, 625, "Drawer " + str(j + 1), 12.5, "bold", TEAL)
        for r in range(2):
            a = x * (2 - r)
            b = (10 - x) * (2 - r)
            p.t(117 + j * 187, 645 + r * 17, f"({a}, {b})", 13.6, "semi", INK)
    y = txt(
        p,
        M,
        684,
        "Here we show sheet 1. The bottom left areas give 1, 2 and 0 loose packets. Choose drawer 2. On sheet 2, **U[2,2,2,1] = 12**.",
    )
    assert y < 736, y
    return p


def kitplates():
    return [
        cuts(),
        practice(),
        mystery_case(),
        slider(),
        counters(),
        drawers(),
        teacher(),
        teacher_two(),
    ]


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
        "Six activity sheets and two teacher keys. Print one-sided. Use paper strips, rulers and counters to solve the missing-paper and drawer puzzles."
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
