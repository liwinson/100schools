# 31 | Chapter 2 | Which arrangements are possible?

Make two ink marks nine spaces apart on a strip. Use a dot on the left and a diamond on the right. Slide the strip along a number line. Keep it facing the same way.

Put the dot at −6, six spaces left of zero. Where is the diamond? Predict both readings after one step to the right.

![A strip over a number line has marks at minus six and three. Moving it one unit right puts them at minus five and four. The gap stays nine.](glide)

**Both numbers went up.** The first pair adds to −3. The second adds to −1. What stayed fixed was the distance between the marks.

Let *k* be the dot’s position. The diamond is nine spaces farther right. Write the pair in that order.

= (*k*, *k* + 9)

> On the train, one rider changed cars and the sum stayed fixed. On this strip, slide both marks together and the difference stays fixed.

# 32 | Steps on a line | Same arrow, different steps

Start at (0, 9). Draw a short frame with 0 above 9. Give it an upward arrow marked 1. Now set a rule for where the strip may stop.

![Two charts show the rising line y equals k plus nine from minus nine, zero to zero, nine. The first has ten integer stops. The second keeps only four. Both use an up arrow marked one.](stops)

**Every tick.** A step of (+1, +1) or its reverse reaches (−5, 4) in five moves to the left.

**Every third tick.** Start again at (0, 9). Use (+3, +3) or its reverse. Two moves left give (−6, 3). One move left gives (−3, 6). You have to jump over (−5, 4).

## Why keep the 1?

Three up for three right gives a slope of 3 ÷ 3 = **1**. The arrow describes the line *y* = *k* + 9. Write the step beside it to say which points you can visit.

> The pictures show a window. Imagine the ruler continuing in both directions.

# 33 | Steps on a line | Balance the two squares

On squared paper, draw a square for each mark. Its side is the mark’s distance from zero. A mark at −6 gives a side of 6. Can you slide the strip to use the least paper altogether?

![Squares of sides six and three cover 36 plus 9 squares. Sides five and four cover 25 plus 16. The labels below the two pairs read 45 and 41.](squares)

Moving one tick toward the middle costs 7 small squares on the right. It saves 11 on the left. **We save four squares in all.**

At (−4, 5) the two squares trade places. Try to beat their total of 41. Then play again with stops only at multiples of three, including zero.

## Keep score

Write *Q* for the total area. The little 2 means multiply a number by itself. Even (−5)² is positive, since (−5) × (−5) = 25.

= *Q* = *k*² + (*k* + 9)²

# 34 | Further algebra | Why there are two winners

Call the mark positions *a* and *b*. Folding the strip to match them would make a crease at their midpoint. Its distance from zero decides the game.

= (*b* − *a*)² + (*a* + *b*)² = 2*a*² + 2*b*²

Expand the two squares on the left. The terms −2*ab* and +2*ab* cancel. The gap *b* − *a* is 9. The sum *a* + *b* is twice the midpoint.

= 2*Q* = 81 + (2*k* + 9)²

![With integer stops the two nearest midpoints straddle zero at minus and plus one half. For multiples of three they sit at minus and plus one and a half.](midpoints)

**Whole ticks.** The odd number 2*k* + 9 comes closest to zero at −1 and 1. So *k* = −5 or −4. Both give *Q* = (81 + 1)/2 = **41**.

**Every third tick.** Now 2*k* + 9 is an odd multiple of three. The closest are −3 and 3. So *k* = −6 or −3. Both give *Q* = **45**.

> With a free slide, *k* = −4.5 centres the strip exactly. The score falls to 40.5.

# 35 | Moving a table | One push, two rows

Give each mark a card. Write a 1 in its first box and its position in the second. Put the dot’s card above the diamond’s. These entries are signed readings now. An area would never be negative.

![The dot and diamond cards give rows one, minus six and one, three. Adding column one to column two produces one, minus five and one, four. The two ones stay put.](push)

Why the ones? For one step right, add the first box to the second **on both cards**. For three steps right, add three times the first column to the second. Subtract it to go back.

## What happens to the score?

Square all four entries and add. The ones contribute two extra squares, so the new score is *S* = 2 + *Q*. The tables above score 47 and 43.

> The difference between the two readings stays at 9. You can also see it in the opposite products. In the right table, 1 × 4 − (−5) × 1 = 9.

# 36 | Moving a table | Who gets to turn a card?

Put two matching cards on the table, each with 1 on the left and 0 on the right. Ask a friend to exchange left and right. Can they make the two cards disagree?

![Two matching rows one, zero change to two matching rows zero, one if both cards turn. Turning the lower card alone produces the identity table.](sites)

**One instruction for both.** If the same rule acts on every row, equal inputs must give equal outputs. Turning just the lower card needs to know which row it is in.

## Give each index a home

Picture two desks one unit apart. One handles the row index and the other handles the column index. These are the **sites** of our table. Giving the indices positions makes it a **placed tensor**.

The column desk can swap columns or add a multiple of one column to another. Its rule reaches every row. The row desk works across every column.

> Turning just one card is easy with your hands. It fails the rule for a single column operation.

# 37 | Moving a table | Can you undo it?

Start with the cards at (−5, 4). First subtract the top row from the bottom row. Then add five times the first column to the second. Cover the last table and try it.

![Three matrices. Rows one, minus five and one, four become one, minus five and zero, nine. The final diagonal has entries one and nine. The scores are 43, 107 and 82.](reduce)

**Read backwards.** Subtract five times column one from column two. Add the top row to the bottom. You get the two original cards back.

The **determinant** of a two-by-two table is the product down the main diagonal minus the other diagonal product. Here it stays at 9. The squared score goes from 43 to 107 to 82.

## Any starting position

With readings *k* and *k* + *d*, the row subtraction gives (0, *d*) below (1, *k*). Subtract *k* times column one from column two. The diagonal now reads 1 and *d*.

> With whole numbers, both steps and both undo steps use only integer arithmetic. We’ll need that on [page 41](#41).

# 38 | On your own | A strip of your own

## 9. A different ticket

Two marks are nine units apart. Start at (0, 9) and move in steps of four units either way. Draw the arrow and write a step beside it. Can you visit (−4, 5)? How about (−6, 3)?

## 10. Six spaces

Shorten the gap to six. Find every placement with the lowest two-square score when the left mark can sit at any integer. Then let it stop only at even integers.

![A strip marked at both ends spans six units. The number line underneath marks the even positions from minus six to six.](six)

## 11. The missing instruction

Two identical cards read (2, 5). Someone returns (7, 5) and (2, 5). Could one common column rule do this? What if both cards came back as (7, 5)?

## 12. A reversible route

Start with rows (1, 2) and (1, 5). Reach a diagonal table using the two steps on [page 37](#37). Give the undo steps. Compare the first and last scores and determinants.

@links 48 Solutions 9 to 12 | 39 Chapter 3
