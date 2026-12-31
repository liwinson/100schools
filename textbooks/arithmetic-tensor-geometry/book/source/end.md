# 48 | Worked solutions | Strips and cards

## 9. A different ticket

From (0, 9) the rise is one per unit right. Draw an up arrow marked **1** and write **(+4, +4)** beside the point. One reverse step gives (−4, 5). The first coordinate always stays a multiple of four, so −6 is out of reach.

## 10. Six spaces

The gap is 6. From [page 34](#34), twice the score is 36 + (2*k* + 6)². This is smallest when *k* = −3. The pair (−3, 3) scores **18**. For even *k*, the two nearest choices are −4 and −2. Both give **20**. Every other even choice puts the midpoint farther from zero.

## 11. The missing instruction

A common rule would have to send the very same input to two different outputs. That’s impossible. Two copies of (7, 5) work. Add column two to column one.

## 12. A reversible route

Subtract the top row from the bottom to get (0, 3) below (1, 2). Subtract twice column one from column two. The diagonal is **(1, 3)**. Undo by adding twice column one back to column two, then adding the top row to the bottom.

The original score is 1 + 4 + 1 + 25 = **31**. The new one is 1 + 9 = **10**. The determinant stays at 5 − 2 = 1 × 3 = **3**.

@links 38 Back to problems | 49 Next solutions

# 49 | Worked solutions | Reading the clues

## 13. A bigger cup

In order from loose counters to loose bundles, 6 gives (0, 2, 0), 9 gives (0, 0, 1) and 18 gives (0, 0, 2). Only **9 and 18** still agree after two counts. The third count tells them apart.

## 14. Two scores

The rows (1, −3) and (1, 3) give *S* = **20**. The diagonal (1, 6) gives *S* = **37**. Both 6 and 3 divide exactly by three once, so both gaps give *E* = 1 + 1/3 = **4/3**. This score cannot distinguish them.

## 15. Two notes in the drawer

Two loose packets on sheet 1 force the width to be 6. On sheet 2 the piece has area 12. That makes four packets, leaving **one** loose. The first pair of notes works. The changed pair rules out every shared crease.

## 16. Cut the tie

Write *A*(*x*, 1) and *A*(*u*, 2). Each width can be 3, 6 or 9. There are **nine** stacks. Any one piece leaves the other sheet’s three choices open.

Read the loose packets in the lower left of sheet 1 and the upper left of sheet 2. Each piece is one unit high. On each sheet, replies 1, 2, 0 name widths 3, 6, 9 respectively. **Two readings suffice.** We can recover the stack even if the two folds happen to match.

@links 47 Back to problems | 51 Pencil key

# 50 | Reference | Words to keep

## Shapes and addresses

**Index.** A label in one slot of an address. A **matrix** has a row slot and a column slot. A **tensor** in chosen bases has an array of coefficients, with a slot for each factor. The number of slots is its **order**. See [pages 19](#19) and [45](#45).

**Outer product.** Take one list per slot. Multiply one entry from each list to fill an address. **Rank** here counts the fewest such products whose sum gives the array. State which arithmetic you use. See [pages 21](#21) and [46](#46).

**Site.** A position assigned to an index. A rule on the column index acts the same way on every row. See [page 36](#36).

## Measurements

**Slope.** Change in the vertical reading per unit right. A vertical line has undefined slope. A **step** tells you how far one move takes you. See [pages 12](#12) and [32](#32).

**Determinant.** For rows (*a*, *b*) and (*c*, *d*), the number *ad* − *bc*. Zero is the opposite-corner test on [page 16](#16).

**Modulo 3.** Work with remainders 0, 1 and 2. **Depth at 3** counts factors of three in a nonzero integer. **Size at 3** starts at one and shrinks threefold per factor. See [pages 40](#40) and [42](#42).

# 51 | Pocket guide | What to put in pencil

## Two counts

![Joined bars around a letter hold a sum fixed, a roof marked 24 caps the sum at 24 and a lower bar alone states no total rule.](keycounts)

## A point on a line

![At six, eight, a down arrow with 2 means a slope of minus two. A horizontal arrow circles the lower eight. A vertical arrow circles the upper six.](keylines)

Read *x* above *y*. With an arrow, the frame holds a point. A single arrow gives the change in *y* per unit right. Circle a coordinate that stays fixed on the line. Write the allowed range or step separately.

## A sheet, a stack and a cabinet

*A*(*x*, *h*) uses *x* from the left and *h* from the bottom on a 10 by 3 sheet. Repeat *x* to share a choice. Use *u* for a fresh choice.

*T*_{2,2,1} means sheet 2, row 2, column 1. Start at 1. Rows run from the top, columns from the left.

> **At a keyboard** write `A(x,1)` and `A(x,2)` for linked sheets. Type `T[2,2,1]` for a piece. Put a drawer first in `U[3,2,2,1]`.

# 52 | Hundred Schools | The last fold
