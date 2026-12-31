# 39 | Chapter 3 | What can we reconstruct?

A friend hides either three or nine counters under a cup. Behind a screen they pack as many groups of three as they can. You get to see only the loose counters.

Your friend opens an empty hand. Which pile was under the cup?

![Three counters form one full packet. Nine counters form three packets. Neither pile leaves a loose counter. Grouping the packets again leaves one loose packet or none.](packets)

**Both piles fit.** A count of zero tells you what was left over. It says very little about what went into the packets.

Ask your friend to pack the packets in threes. This time ask how many **loose packets** remain. One means the original pile held three. Zero means it held nine.

> Suppose 18 was also possible. It makes six packets, then two bundles, with nothing left over either time. Our second clue would need help.

# 40 | Counting in threes | How deep do the threes go?

A **remainder** is what stays loose. Write 11 = 3 × 3 + 2. The remainder is 2. We also say 11 is 2 **modulo 3**. The only possible remainders here are 0, 1 and 2.

For a different question, divide by three as long as the division is exact. Count the successful divisions. We’ll call that count the **depth at 3**.

![Six divides by three once, reaching two. Nine divides twice, reaching three and then one. Eighteen divides twice, reaching six and then two.](depth)

Write *v*_{3}(9) = 2. Nine has two factors of three. Six has just one. A number like 5 starts with a remainder, so its depth is zero.

## A different ruler

For a nonzero integer, start at 1 and divide by 3 once for every level of depth. This gives its **size at 3**, written |*n*|_{3}. Its formal name is the **3-adic absolute value**. Negative numbers use the same rule.

= |5|_{3} = 1      |6|_{3} = 1/3      |9|_{3} = 1/9

> Give zero size 0. Don’t try to count its divisions. Dividing zero by three never changes it.

# 41 | A table in two lights | What survives a remainder?

Return to the two desks on [page 36](#36). Put 1 and 3 on the diagonal of one table and 1 and 9 on another. Everywhere else write zero. What would the friend with the packets report for each box?

![Two diagonal matrices with respective diagonals one, three and one, nine both reduce to one in the upper left and zeros in the other three positions.](residues)

Over the real numbers the two columns point along different axes. One outer product would make both columns multiples of the same list. We need two, one for each column. Both tables have **rank two**. Modulo 3 only the first column survives, so both have **rank one**.

## Can we undo a move after packing?

Add two loose counters to two more. You have four, which repack to leave one. Subtract two from one by borrowing a packet of three. You’re back at two.

Whole-packet changes never affect a remainder. Adding an integer multiple of one row or column to another still has an undo step modulo 3. Such moves preserve rank in that arithmetic.

> Dividing by 3 is different. Both 3 and 9 leave 0. Their quotients 1 and 3 leave different remainders.

# 42 | Further algebra | Two ways to measure

To distinguish 3 from 9, keep the depths. Here is a first case of **arithmetic tensor geometry**. Set the two sites one unit apart and use scale one.

Take the tables on [page 37](#37) with integer *k* and positive integer gap *d*. Compare two scores.

![At gap nine the original cards at minus five and four have squared score 43. Their diagonal has squared score 82. Both have local sum ten ninths.](scores)

**Ordinary score.** To find *S*, square each entry of the given table and add the squares. In this family the **height** is ½ ln *S*. The natural logarithm ln keeps positive numbers in the same order.

**Local score.** To find *E*, use the reversible steps to reach the diagonal (1, *d*). Add the sizes at 3 of its two entries. In this case *E* = 1 + |*d*|_{3}. Its logarithm ln *E* is the **local price at 3**.

= *d* = 3       *E* = 1 + 1/3 = 4/3
= *d* = 9       *E* = 1 + 1/9 = 10/9

> Sliding the strip changes *k* and can change *S*. Its gap stays put, so *E* stays put. The formulas here are for these tables and this placement.

# 43 | The three drawers | A stack behind a screen

Bring back the two sheets from [page 18](#18). They are ten by three. The lower bands have heights 1 and 2. A single vertical crease runs through both at a whole tick *x* from 1 to 9.

A friend covers the sheets. For each piece, they count its squares and report only the remainder after packing threes. Here is the entire report.

![Sheet one has remainders zero, two above zero, one. Sheet two has zero, one above zero, two. The bottom left of sheet one is marked.](hidden)

**Find every possible fold.** The marked piece has height 1. Its area is *x*. Its remainder is zero. Which widths might work?

## Check all eight boxes

Try 3, 6 and 9. Each left width packs exactly. Each right width, 7, 4 or 1, leaves one. A band of height two doubles that remainder to two. Every box agrees.

> Put a copy of each possible stack in a different drawer. You know there are exactly three candidates. Which clue would pick just one?

# 44 | The three drawers | One more look

Point to the bottom left piece of sheet 1. Ask how many loose **packets** remain when your friend groups this piece’s packets in threes.

![Drawers one, two and three hold stacks with widths three, six and nine. Their marked areas make one, two and three packets. The loose packet counts are one, two and zero.](drawers)

The reply is **two**. Only drawer 2 fits. Take its width, 6, and multiply by each band’s height. On the right use 10 − 6 = 4.

= Sheet 1        (12, 8)       (6, 4)
= Sheet 2        (6, 4)       (12, 8)

Each line above lists the top row, then the bottom. These are the lost sheets from [Chapter 1](#25).

## Was every question as good?

“Did the first division work exactly?” leaves all three drawers open. “Is the depth exactly one?” still leaves 3 and 6 if the answer is yes. The packet question separates **all three**, whatever the reply.

# 45 | The three drawers | A four-part address

Put the three records in a cabinet *U*. An address now needs four numbers. Say **drawer, sheet, row, column**, in that order.

![Three folders each contain two sheets. In drawer two, sheet two, the highlighted bottom left area is twelve. In drawer three that same position holds eighteen.](cabinet)

= *U*_{2,2,2,1} = 12       *U*_{3,2,2,1} = 18

Type `U[2,2,2,1]`. Change just the drawer. From left to right you visit 6, 12 and 18.

We have 3 × 2 × 2 × 2 = **24 entries**. In our chosen coordinates, this is a fourth-order tensor.

## Can the old arrow still help?

Read both bottom left areas in each drawer. The pairs (3, 6), (6, 12) and (9, 18) lie on the rising line from [page 20](#20). Its arrow still says up 2. Here a step is (+3, +6).

> The address finds one entry. The arrow relates two readings you chose from the cabinet.

# 46 | Further algebra | The same stack, a new rank

Take drawer 2. Over the real numbers our stack has rank two, as we proved on [page 21](#21). How many outer products do its remainders need if we do all the arithmetic modulo 3?

![Sheet one shows zero, two above zero, one. Multiplying every entry by two and taking remainders makes sheet two, zero, one above zero, two. Below are lists for sheet, row and column.](product)

The second sheet is twice the first in this arithmetic. In particular, 2 × 2 gives 4, which leaves 1. So one list of sheet weights can handle both sheets.

Use **(1, 2)** for sheets, **(2, 1)** for rows and **(0, 1)** for columns. Pick one number from each list, multiply and keep the remainder. On sheet 2, at the top right, you get 2 × 2 × 1, which leaves 1.

One product works everywhere. Zero products would give an all-zero stack. The rank is exactly **one**.

> The order is still three. The address kept all its slots even as the arithmetic changed what one product could do.

# 47 | On your own | Choose the last clue

## 13. A bigger cup

A cup hides 6, 9 or 18 counters. Count the loose counters, then the loose packets, then the loose bundles of nine. Which piles still agree after two counts? Does the third count settle it?

## 14. Two scores

Use gap 6 with *k* = −3 on [page 37](#37). Find *S* on the cards and on the diagonal. Find *E* at 3. Can *E* alone tell this gap apart from a gap of 3?

## 15. Two notes in the drawer

Keep the report on [page 43](#43). Two extra notes say that the bottom left pieces of sheets 1 and 2 left **two** and **one** loose packets, respectively. Could both be right? Now change the second note to **two**. What happens?

## 16. Cut the tie

Suppose the two sheets had separate vertical creases at whole ticks from 1 to 9. Write the two recipes. How many stacks fit the same remainder report? Can you always identify the stack by asking for the loose packet count of just one piece? Find a method that works.

@links 49 Solutions 13 to 16 | 50 Glossary
