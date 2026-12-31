# Arithmetic Tensor Geometry

**Folds, steps and hidden numbers**  
Loom · Pocket Mathematics · Hundred Schools

Start with two strips of paper. Finish with a cabinet of 24 measurements. On the way, a train changes its passenger count, a strip can stop in two equally good places, and a friend hides a pile of counters. Each puzzle asks which features of an object can be recovered from its measurements.

This is the complete three-chapter book. Start with multiplication and fractions. We introduce the pencil marks beside ordinary equations. The later pages use signed numbers, expanding squares, remainders and elementary linear algebra. The brief comparison with logarithms is optional.

| Print pages | Chapter | A first experiment |
| --- | --- | --- |
| 3–30 | 1 · What moves together? | Fold two strips together, then give one a half-turn. |
| 31–38 | 2 · Which arrangements are possible? | Move a marked strip along two different rulers. |
| 39–47 | 3 · What can we reconstruct? | Count what stays loose when packets are bundled into threes. |
| 48–52 | Answers, glossary, pencil key and credits | Look up a cabinet address and return to the first fold. |

Problems 1–8 have solutions on pages 28–30. Problems 9–16 have solutions on pages 48–49. For a first trip through all three chapters, use the short route on page 2.

## Choose an edition

- **Interactive HTML** is the best place to try the ideas. Unzip the classroom folder, then open `read/arithmetic-tensor-geometry.html` in a browser. Use **Explore** to find any of the 16 experiments, or open **Try it** beside the lesson. Tap buttons, drag sliders or use the arrow keys when a slider has focus. **Start over** resets that experiment. Tap a still drawing for a description and a larger view. On a phone, scroll inside the enlarged view. A file preview may omit scripts. The text and 46 still diagrams remain readable without JavaScript.
- **Pocket PDF** in `read/` has 52 pages at 5.5 × 8.5 inches, internal links, bookmarks, a glossary and a one-page pencil key. Tap the running title at the foot of a lesson to return to the contents.
- **Reflowable EPUB** in `read/` has adjustable type, image descriptions, a table of contents and a print page list. The reader app controls the page breaks.
- **Illustrated Markdown** is `reading-copy.md` alongside `art/`. Keep the two together. The reading copy uses ordinary Markdown, HTML subscripts and local figures. To change all editions together, edit the sources described below.

These editions work offline. The interactive reader stores no answers, collects no data and makes no network requests. Links in the teaching bibliography lead to outside reading.

## Print and teach

The **paper kit** in `print/` has eight US Letter pages. Print one-sided. Give learners pages 1–6 and keep 7–8 for the answer keys. Cut along the indicated outlines or trace the shapes with a finger. The paper is its own ruler, so consistent scaling to A4 also works.

The separate **letter-booklet.pdf** in `print/` pairs pages for 13 nested US Letter sheets. Print in landscape, two-sided, flipping on the short edge, with one PDF page per side and equal scaling on both sides. Leave the printer’s booklet setting off. First try just the first two PDF pages on one sheet. The outside has 52 and 1. Its reverse has 2 and 51. Nest with the cover outside and fold down the middle. The centre spread has 26 and 27.

In `teaching/`, start with `lesson-notes.md` for guided activities, mathematical assumptions and teaching influences. The one-page `pencil-key.pdf` shows how to read, type and typeset the workshop marks. Its LaTeX source and package are included.

## Rebuild from the source folder

Use Python 3.12 and the packages in `requirements.txt`. The scripts expect Open Sans, Noto Serif, Noto Serif Display and DejaVu TrueType fonts. On Debian systems the packages are `fonts-open-sans`, `fonts-noto-core` and `fonts-dejavu-core`. See the file names in `paper.py`. If needed, set `SCHOOLS_FONTS` to the parent of the `open-sans`, `noto` and `dejavu` folders.

```sh
python3 -m pip install -r requirements.txt
python3 build.py --out ../rebuilt
```

The build creates HTML, EPUB, the pocket PDF and the paper kit. It checks the mathematics, print pages, booklet order, links and ebook package. Add `--browser` to test the live controls offline. Playwright uses the `CHROMIUM` executable path, a local Chromium installation or the Chromium build installed by Playwright. To run EPUBCheck as well, point `EPUBCHECK_JAR` at the local jar and use a compatible Java runtime.

Add `--pack` to build the classroom ZIP with the booklet, teacher key and sources, and to export the smaller Markdown and interactive ZIPs. This step needs pdfLaTeX, Latin Modern, TikZ and geometry. For just the key, put `pencilmarks.sty` beside `pencil-key.tex` and run `pdflatex -no-shell-escape pencil-key.tex`.

## Editing the book

- The master files are `front.md`, `chapter-1.md`, `chapter-2.md`, `chapter-3.md` and `end.md`. A section corresponds to a print page. The number, running head and title appear on the first line separated by vertical bars. Give each paragraph its own line. A leading equals sign starts a displayed mathematical line. Use `@map` and `@links` for navigation. The text in square brackets describes each drawing. Its short name selects a figure in `figures.py`.
- `manuscript.py` parses the five source files and supplies the cover and credits. `paper.py` holds the drawing primitives. `folds.py` and `marks.py` draw the figures. `typeset.py` and `kit.py` generate the PDFs. `digital.py`, `screen.css`, `explore.js` and `experiments.js` produce the interactive book. `ebook.py` and `reader.css` produce the EPUB.
- `check_math.py` tests the example calculations and finite grids with exact arithmetic. The general proofs appear in the text. `print_check.py` checks the page order and rendered halves of the booklet. `browser_check.py` tests the finished HTML against separate calculations. After substantial edits, inspect the rendered pages and update examples, answers and checks together. The print layout keeps a fixed page count.

The pencil marks are Hundred Schools workshop conventions. The software checks do not measure classroom learning or certify the output of a physical printer.
