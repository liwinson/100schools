# What moves together?

**Chapter 1 · A crease through both sheets**
Pocket Mathematics · Hundred Schools · Loom

The reader starts by lining up two strips of paper. The last puzzle asks whether a stack of measurements could have come from one common crease. The eight exercises have worked solutions on print pages 28 to 30. Pages 21 to 23 are optional further algebra.

## Choose an edition

- **Pocket PDF** has 32 pages at 5.5 × 8.5 inches, a linked contents page, bookmarks and a one-page pencil key. Tap a running head to return to contents.
- **Standalone HTML** contains the same chapter, 30 drawings and eight optional paper experiments. Open the downloaded file in a browser that supports JavaScript. Everything runs locally. The text and drawings also work with scripts turned off. Tap a still drawing for a larger view. On a small screen, pan within the enlarged view.
- **Reflowable EPUB** has adjustable type, chapter navigation, image descriptions and links to the print page numbers. The reader app controls page breaks. Use this copy on devices that preview HTML without its controls.
- **Paper kit** has four US Letter pages. Print one-sided. Pages 1 to 3 go to learners. Page 4 contains the key. The grid is its own ruler, so consistent scaling to A4 also works.

## In the classroom package

Start with the chapter in `read/` and the paper kit in `print/`. The file `print/letter-booklet.pdf` is already laid out for eight nested sheets. Use Letter landscape, two-sided printing, flip on the short edge, one PDF page per side and the same scale on each side. Leave the printer’s own booklet setting off. The outside has pages 32 and 1. Its reverse has 2 and 31. The last pair in the middle is 16 and 17. Nest with the cover outside and fold all eight sheets down the middle. To check a printer, print just the first two PDF pages on one sheet before the whole run.

The teaching notes give two lesson routes and an annotated reading list. The pencil and keyboard key gives examples and copyable LaTeX commands. The editable Markdown reading copy uses the separate diagrams in `art/`. In the source folder, `chapter.md` is the master used for all three editions. Changes to the exported reading copy stay in that copy.

## Rebuild from the source folder

Use Python 3.12 and the packages in `requirements.txt`. The script expects Open Sans, Noto Serif, Noto Serif Display and DejaVu TrueType fonts. On Debian systems the packages are `fonts-open-sans`, `fonts-noto-core` and `fonts-dejavu-core`. See the file names in `paper.py`. Set `SCHOOLS_FONTS` to the parent of the `open-sans`, `noto` and `dejavu` folders if they live elsewhere.

```sh
python3 -m pip install -r requirements.txt
python3 build.py --out ../rebuilt
```

This creates both reading files and the two PDFs, checks the mathematics, layout and navigation, and checks the ebook package. Add `--browser` to test the live controls. The browser check uses a local Chromium installation, the `CHROMIUM` executable path or the Chromium build installed by Playwright. All book tests run offline. To run EPUBCheck as well, point `EPUBCHECK_JAR` at its local jar and use a compatible Java runtime.

Add `--pack` to generate the classroom ZIP. This step also compiles the LaTeX key with pdfLaTeX, Latin Modern, TikZ and geometry. For just the key, place `pencilmarks.sty` beside `pencil-key.tex` and run `pdflatex -no-shell-escape pencil-key.tex`.

## Editing

- One section of `chapter.md` corresponds to one print page. Heading fields separated by vertical bars give number, running head and title. Each paragraph is on one line. A leading equals sign starts a displayed mathematical line. The source markers `@map` and `@links` provide navigation. Diagram names in image links select the corresponding drawing in `figures.py`. The text between square brackets is its description.
- `manuscript.py` parses the source and supplies cover text and credits. `paper.py` shares the type and drawing primitives. `typeset.py` and `kit.py` generate the PDFs. `digital.py`, `screen.css` and `explore.js` produce the interactive chapter. `ebook.py` and `reader.css` produce the static EPUB.
- `check_math.py` checks the example calculations and finite grids by exact arithmetic. The general arguments are in the chapter. `print_check.py` also checks the page order and rendered halves of the booklet. `browser_check.py` works on an in-memory copy of the output. Its controls are checked against calculations outside the browser.
- The typesetter keeps a fixed page count. After substantial edits, inspect the rendered pages to check print spacing and where readers encounter each solution. A rebuild of an edited text may need matching changes in the diagrams, interactive examples, notes and checks.

The frame and arrow marks are workshop conventions. The accompanying equations use ordinary notation. No reader study, physical printing trial or publication is implied by the software checks.
