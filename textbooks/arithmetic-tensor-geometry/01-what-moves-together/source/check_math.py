"""Exact checks for the examples in What moves together? No reader data.

The finite checks protect the printed examples and explore boundary cases.
The chapter's proofs, rather than sampling, establish the continuous claims.
"""

from collections import deque
from fractions import Fraction as Q
from itertools import product
from math import comb

from paper import area, mystery

ORDER = tuple(product(range(2), repeat=3))


def pieces(a):
    return tuple(a[i][j] for i, j in product(range(2), repeat=2))


def average(*mats):
    return tuple(Q(sum(entries), len(mats)) for entries in zip(*(pieces(m) for m in mats)))


def candidate(a, b, c, d):
    """Marginal areas determine the only possible vertical and horizontal cuts."""
    return Q(a + c, 3), Q(c + d, 10)


def checks_on_areas():
    seen = positive = fit = positive_fit = 0
    for a in range(31):
        for b in range(31 - a):
            for c in range(31 - a - b):
                d = 30 - a - b - c
                v = (a, b, c, d)
                x, h = candidate(*v)
                ok = pieces(area(x, h)) == v
                assert (a * d == b * c) == ok
                assert 0 <= x <= 10 and 0 <= h <= 3
                seen += 1
                positive += int(min(v) > 0)
                fit += int(ok)
                positive_fit += int(ok and min(v) > 0)
                if min(v) > 0:
                    assert (Q(a, a + b) == Q(c, c + d)) == ok
    assert seen == comb(33, 3) and positive == comb(29, 3)
    print(
        f"Corner test agrees with reconstruction for {seen:,} integer tables of total 30, including edges."
    )
    print(f"{fit} reconstruct in all. Of {positive:,} positive tables, {positive_fit} reconstruct.")
    assert area(6, 2) == ((6, 4), (12, 8))
    assert 6 * 8 == 4 * 12 and 6 * 10 != 4 * 10
    # The criterion also detects genuinely fractional folds.
    q = (1, 1, 14, 14)
    assert candidate(*q) == (5, Q(14, 5))
    assert pieces(area(*candidate(*q))) == q


def checks_on_means():
    # Columns are quarter units, with both boundary points. Average positions
    # can fall at eighths. Convert to integer sixty-fourths of a square once.
    settings = list(product(range(41), range(13)))
    grid = {
        (x, h): tuple(a * 64 for a in pieces(area(Q(x, 8), Q(h, 8))))
        for x, h in product(range(81), range(25))
    }
    assert all(v.denominator == 1 for a in grid.values() for v in a)
    grid = {k: tuple(map(int, v)) for k, v in grid.items()}
    checked = fit = 0
    for x, h in settings:
        a = grid[2 * x, 2 * h]
        for u, k in settings:
            b = grid[2 * u, 2 * k]
            twice = tuple(v + w for v, w in zip(a, b))
            tgt = tuple(2 * v for v in grid[x + u, h + k])
            # Four times the difference in area is (x-u)(h-k) in original units.
            assert twice[2] - tgt[2] == 2 * (x - u) * (h - k)
            assert (twice == tgt) == (x == u or h == k)
            assert (twice == tgt) == (twice[0] * twice[3] == twice[1] * twice[2])
            checked += 1
            fit += int(twice == tgt)
    assert checked == len(settings) ** 2 and fit == len(settings) * (13 + 41 - 1)
    assert average(area(6, 1), area(6, 2)) == pieces(area(6, Q(3, 2))) == (9, 6, 9, 6)
    assert average(area(6, 1), area(4, 2)) == (8, 7, 7, 8)
    assert 8 * 8 != 7 * 7
    print(
        f"Average rule and factored difference pass {checked:,} ordered pairs at quarter-unit settings ({fit:,} fit)."
    )


def at(stack):
    return {(s, r, c): stack[s][r][c] for s, r, c in ORDER}


def edges():
    """Positions in a 2 by 2 by 2 array joined by a single index change."""
    for i in ORDER:
        for j in range(3):
            if i[j] == 0:
                yield i, i[:j] + (1,) + i[j + 1 :]


def totals(stack):
    values = at(stack)
    return {(i, j): values[i] + values[j] for i, j in edges()}


def propagate(sums, value):
    # Start with T[2,2,1] in the book's one-based convention.
    result = {(1, 1, 0): value}
    queue = deque(result)
    while queue:
        corner = queue.popleft()
        for (i, j), target in sums.items():
            if corner != i and corner != j:
                continue
            other = j if corner == i else i
            v = target - result[corner]
            if other in result:
                assert result[other] == v
            else:
                result[other] = v
                queue.append(other)
    assert len(result) == 8
    return result


def checks_on_stack():
    a = (area(6, 1), area(6, 2))
    assert a == mystery(12)
    assert a[1][1][0] == 12 and a[0][1][1] == 4
    assert a[0][0][0] * a[1][1][0] == 144 != 36 == a[0][1][0] * a[1][0][0]
    for s, r, c in ORDER:
        one = (1, 0)[s] * (2, 1)[r] * (6, 4)[c]
        two = (0, 1)[s] * (1, 2)[r] * (6, 4)[c]
        assert a[s][r][c] == one + two
    sums = totals(a)
    assert len(sums) == 12 and sorted(sums.values()) == [10] * 2 + [12] * 4 + [18] * 4 + [20] * 2
    assert mystery(10) == (((10, 10), (8, 2)), ((8, 2), (10, 10)))
    fits = []
    possible = []
    for v in range(31):
        b = mystery(v)
        assert at(b) == propagate(sums, v) and totals(b) == sums
        if min(at(b).values()) >= 0:
            possible.append(v)
        guesses = [candidate(*pieces(d)) for d in b]
        assert guesses == [(6, 1), (6, 2)]
        if tuple(area(*guess) for guess in guesses) == b:
            fits.append(v)
    assert possible == list(range(8, 19)) and fits == [12]
    print(
        "For each of 11 nonnegative integer stacks with these 12 pair sums, one entry determines all eight. Exactly one fits the sheets."
    )


def checks_on_motions():
    assert (2 + 10) / 2 == 6 and 2 * 6 - 10 == 2
    assert [(x, x, 10 - x) for x in range(11) if x == 10 - x] == [(5, 5, 5)]
    assert (6, 10 - 6) == (6, 4)
    pairs = {(u, v) for u, v in product(range(25), repeat=2) if u + v <= 24}
    assert len(pairs) == 325
    assert sum(u + v == 20 for u, v in pairs) == 21 and sum(u + v == 22 for u, v in pairs) == 23
    assert 20 - 13 == 7 and list(range(20 - 13 + 1)) == list(range(8))
    assert (
        (13, 8) in pairs
        and (14, 8) in pairs
        and (13, 8) not in {(f, r) for f, r in pairs if f + r == 20}
    )
    two = {(12 + 2 * j, 8 - 2 * j) for j in range(-6, 5)}
    assert (14, 6) in two and (13, 7) not in two and two <= pairs
    for i, j in product(range(41), range(13)):
        x, h = Q(i, 4), Q(j, 4)
        (a, b), (left, right) = area(x, h)
        assert (a + left, b + right) == (3 * x, 3 * (10 - x))
        assert a + b + left + right == 30 and left + right == 10 * h
        if h:
            assert left / (left + right) == x / 10
        if h == 2:
            assert left == 2 * x and right == 20 - 2 * x
            assert (left == right) == (x == 5)
            assert x * left / 2 + (10 - x) * right / 2 == 50 + 2 * (x - 5) ** 2
        assert (area(x, 1)[1][0], area(x, 2)[1][0]) == (x, 2 * x)
    assert 5 * 10 / 2 == 25 and 6 * 12 / 2 == 36 and 4 * 8 / 2 == 16 and 36 + 16 == 52
    assert [(5 + dx, 10 + dy) for dx, dy in [(1, 2), (1, -2), (1, 0), (0, 1)]] == [
        (6, 12),
        (6, 8),
        (6, 10),
        (5, 11),
    ]
    assert 8 + 6 * 2 == 20
    print(
        "Strip reversals, passenger counts, paired moves, band areas, triangle areas and slopes agree."
    )


def checks_on_problems():
    assert 2 * 6 - 5 == 7 and 2 * Q(13, 2) - 5 == 8
    assert 20 - 15 == 5 and 24 - 15 == 9
    assert 4 * Q(1, 2) + 5 == 7 and 5 * Q(1, 2) + 5 == Q(15, 2) and 6 * Q(1, 2) + 5 == 8
    assert (5 - 4) % 2 != 0
    assert area(6, Q(3, 2))[1] == (9, 6) and Q(9, 15) == Q(3, 5)
    assert area(4, 2) == ((4, 6), (8, 12)) and 4 * 9 == 6 * 6 and 4 + 6 + 6 + 9 == 25
    assert area(7, 1)[1][0] == 7 and area(7, 2)[1][1] == 6 and area(6, 2)[1][1] == 8
    P = [(4, 1), (5, 2), (6, 1)]
    assert all(len(set(a)) > 1 for a in zip(*P))
    assert (
        average(*(area(*p) for p in P))
        == pieces(area(5, Q(4, 3)))
        == (Q(25, 3),) * 2 + (Q(20, 3),) * 2
    )
    assert mystery(11) == (((11, 9), (7, 3)), ((7, 3), (11, 9)))
    assert Q(11, 2) != 7
    print("All eight worked problems pass.")


def check_math():
    checks_on_motions()
    checks_on_areas()
    checks_on_means()
    checks_on_stack()
    checks_on_problems()


if __name__ == "__main__":
    check_math()
