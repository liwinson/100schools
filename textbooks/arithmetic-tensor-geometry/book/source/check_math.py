"""Exact checks for the examples in Arithmetic Tensor Geometry. No reader data.

The finite checks protect the printed examples and explore boundary cases.
The proofs in the book establish the continuous claims.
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
    diag = a[0][0][0] * a[1][1][0]
    offdiag = a[0][1][0] * a[1][0][0]
    assert (diag, offdiag) == (144, 36) and diag != offdiag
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
    print("Worked problems 1 to 8 pass.")


def valuation(x):
    if not x:
        raise ValueError("A depth count would never finish at zero.")
    divisions = 0
    while x % 3 == 0:
        divisions += 1
        x //= 3
    return divisions


def cost(x):
    return 0 if x == 0 else Q(1, 3 ** valuation(x))


def diag_test(k, d):
    a = (1, k, 1, k + d)
    # Use the original rows to calculate the moves, then reverse them.
    b = a[:2] + (a[2] - a[0], a[3] - a[1])
    c = (b[0], b[1] - k * b[0], b[2], b[3] - k * b[2])
    assert c == (1, 0, 0, d)
    rev = (c[0], c[1] + k * c[0], c[2], c[3] + k * c[2])
    assert rev == b and rev[:2] + (rev[0] + rev[2], rev[1] + rev[3]) == a
    for matrix in a, b, c:
        i, j, m, t = matrix
        assert i * t - j * m == d
        assert (i * t - j * m) % 3 == ((i % 3) * (t % 3) - (j % 3) * (m % 3)) % 3
        assert i % 3 == 1
        assert max(map(cost, matrix)) == 1
    score = lambda A: sum(v * v for v in A)
    assert score(a) == 2 + k * k + (k + d) ** 2 and score(c) == 1 + d * d
    assert cost(c[0]) + cost(c[3]) == 1 + Q(1, 3 ** valuation(d))
    return score(a), score(b), score(c)


def checks_on_cards():
    for k, d in product(range(-18, 19), range(1, 19)):
        diag_test(k, d)
        assert 2 * (k * k + (k + d) ** 2) == d * d + (2 * k + d) ** 2
    assert diag_test(-5, 9) == (43, 107, 82)
    assert diag_test(-6, 9)[0] == 47
    assert [k * k + (k + 9) ** 2 for k in range(-9, 1)] == [81, 65, 53, 45, 41, 41, 45, 53, 65, 81]
    for d, step, win, best in [
        (9, 1, (-5, -4), 41),
        (9, 3, (-6, -3), 45),
        (9, Q(1, 2), (Q(-9, 2),), Q(81, 2)),
        (6, 1, (-3,), 18),
        (6, 2, (-4, -2), 20),
    ]:
        options = {k * step: (k * step) ** 2 + (k * step + d) ** 2 for k in range(-50, 51)}
        assert min(options.values()) == best
        assert tuple(k for k, v in options.items() if v == best) == win
    # Problems 9 to 12.
    assert -4 % 4 == 0 and -6 % 4 != 0 and -4 + 9 == 5
    assert [(a + b, b) for a, b in [(2, 5)] * 2] == [(7, 5)] * 2
    assert diag_test(2, 3) == (31, 14, 10)
    print("Card moves and inverses, two square scores, midpoint minima and problems 9 to 12 pass.")


def checks_on_drawers():
    # Counters in powers of three, including the first stage that distinguishes
    # two piles. Depth is defined only for the nonzero counts here.
    def report(a):
        return a % 3, (a // 3) % 3, (a // 9) % 3

    for a in range(27):
        q, r, s = report(a)
        assert a == q + 3 * r + 9 * s
    assert [report(i) for i in (3, 6, 9, 18)] == [(0, 1, 0), (0, 2, 0), (0, 0, 1), (0, 0, 2)]
    assert [valuation(n) for n in (3, 6, 9, 18)] == [1, 1, 2, 2]
    assert [cost(n) for n in (0, -5, 6, -9, 18)] == [0, 1, Q(1, 3), Q(1, 9), Q(1, 9)]
    assert 1 + cost(3) == 1 + cost(6) == Q(4, 3) and 1 + cost(9) == Q(10, 9)
    assert diag_test(-3, 6) == (20, 46, 37)

    def record(x, u):
        return at((area(x, 1), area(u, 2)))

    def remainders(data):
        return tuple(data[a] % 3 for a in ORDER)

    def packet(data, a):
        return data[a] // 3 % 3

    shown = (0, 2, 0, 1, 0, 1, 0, 2)
    independent = {
        (x, u): record(x, u)
        for x, u in product(range(1, 10), repeat=2)
        if remainders(record(x, u)) == shown
    }
    drawers = {x: data for (x, u), data in independent.items() if x == u}
    assert list(drawers) == [3, 6, 9] and set(independent) == set(product(drawers, repeat=2))
    a, b, c = (0, 1, 0), (1, 1, 0), (1, 0, 0)
    assert [packet(d, a) for d in drawers.values()] == [1, 2, 0]
    assert [valuation(d[a]) for d in drawers.values()] == [1, 1, 2]
    assert [(d[a], d[b]) for d in drawers.values()] == [(3, 6), (6, 12), (9, 18)]
    assert sum(len(d) for d in drawers.values()) == 24
    assert [x for x, d in drawers.items() if (packet(d, a), packet(d, b)) == (2, 1)] == [6]
    assert all((packet(d, a), packet(d, b)) != (2, 2) for d in drawers.values())
    # With two folds, one packet count always leaves three possibilities.
    for pos in ORDER:
        assert sorted(packet(d, pos) for d in independent.values()) == [0] * 3 + [1] * 3 + [2] * 3
    assert len({(packet(t, a), packet(t, c)) for t in independent.values()}) == 9

    products = {(s, r, j): (s + 1) * (2 - r) * j for s, r, j in ORDER}
    assert sum(drawers[6][a] == products[a] for a in ORDER) == 1
    assert remainders(products) == shown and any(shown)
    # Check all triples of two-element lists over the three residues.
    lists = list(product(range(3), repeat=2))
    rank_one = {
        tuple((u[s] * v[r] * w[j]) % 3 for s, r, j in ORDER) for u, v, w in product(lists, repeat=3)
    }
    assert shown in rank_one
    print(
        "Checked all 81 width pairs, 24 cabinet addresses, residue factorization and problems 13 to 16."
    )


def check_math():
    checks_on_motions()
    checks_on_areas()
    checks_on_means()
    checks_on_stack()
    checks_on_problems()
    checks_on_cards()
    checks_on_drawers()


if __name__ == "__main__":
    check_math()
