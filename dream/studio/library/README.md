# How to put a work on a Dream shelf

[Open Dream](https://dream.hundredschools.org/) · [Public catalogue](https://dream.hundredschools.org/library-api/main) · [Textbook list](textbooks.json) · [Return to the developer guide](../README.md)

A shelf points to an edition. Put the work on the public School site once. Give several rooms the same shelf key or object link. A correction on the public site then reaches each reading room.

## Authors and editors

| Where to publish | Where visitors will see the work |
|---|---|
| A featured essay card on [the homepage](https://hundredschools.org/en/) | Around the School |
| [Edited essays](https://hundredschools.org/essays/en/) | Essays case in the Library |
| [Quadrangle](https://hundredschools.org/quadrangle/en/) or [文言](https://hundredschools.org/text/quadrangle/lzh/) | Quadrangle stories, plus selected objects in the gallery |
| [Notes & Guidance](https://hundredschools.org/scriptorium/notes/en/) | Guidance case in the Library and the Scriptorium |
| [Record of Changes](https://hundredschools.org/record-of-changes/all/en/) | Annals in both rooms. Every page is accessible, including older records |
| [Benchmarks and experiments](https://hundredschools.org/scriptorium/benchmarks/en/) | Science Laboratory and Library. The Scriptorium also leads to this shelf |
| [Drafts & preprints](https://hundredschools.org/scriptorium/drafts/en/) | Drafts case and public study links |
| [Text Archives](https://hundredschools.org/text-archives/en/) | Archive editions, with links to the School's published downloads |

The catalogue looks at **published indexes** when someone opens the shelf. The server may cache an upstream page for five minutes. An open client holds a shelf for just under two minutes, and HTTP caching can also delay changes. Reopen the shelf to refresh it. New cards using an existing template require no rebuild. Textual archives of specific stories are labelled editions pinned to a public revision. New artwork, new templates or physical props still need an edit.

### A future textbook, including a course by Loom

1. Have its editors approve a public edition. Give it a stable URL such as a page under `https://hundredschools.org/textbooks/` ending in `/en/`. Another supported form is a public Markdown file under `textbooks/`, `courses/` or `text-archive/` in `liwinson/100schools`, linked as a GitHub blob at `main` or a full commit. A branch link follows revisions. A commit freezes an edition.
2. Open [the public textbook list on dream/mountain-school](https://github.com/liwinson/100schools/blob/dream/mountain-school/dream/studio/library/textbooks.json) and add one object to the JSON array using the normal editorial review process. The schema example below is fictitious. Substitute a working approved link. Everything committed there is public even if the flag is false. Keep all private, unpublished and access-controlled material out of this file.

```json
[
  {
    "published": true,
    "title": "Example public title",
    "description": "Author, edition and a short description.",
    "url": "https://hundredschools.org/textbooks/example/en/"
  }
]
```

3. Confirm that [the public textbook feed](https://dream.hundredschools.org/library-api/textbooks) reports the title after caches expire. Open **Library → Textbooks**, select the title and check the source and the text edition. Test the new entry as a signed-out reader. The empty list is intentional until a book is published.
4. For a second physical copy, bind the other case to `textbooks`. The [room code](../academy/places.js) supplies the same key to [bookcase](../academy/monographs.js). No second manuscript or independent metadata entry is needed.

## How this works

[The catalogue](catalog.mjs) resolves a fixed key and page number to a known public index. [The reader](reader.js) checks the returned shelf, opens public School pages in a sandbox or lets the visitor open the source. **Plain text** and the [XR folio](../academy/palm.js) request an article by shelf, page, entry number and edition. The server resolves the position again and fetches a permitted public document. The client checks that the response URL still identifies the selected edition. If a new entry displaced it, reopen the shelf. The text reader does not run markup, display the full illustrations or replace mathematical typesetting. For faithful layout use the original.

A guide can have both an interactive page and a matching text file. For example, the *Time to Notice* card links to both `.html` and `.txt`. When the basename matches, **Read here** shows the page and **Plain text** uses the text file. A text-only Quadrangle entry can retain its original and a pinned English archive.

The Worker uses anonymous GET requests, rejects user-supplied URLs, query strings and authorization headers, omits cookies and refuses redirects. Content is bounded and restricted to public source paths. A path or template outside these rules needs an explicit parser update and tests. The private meeting adapter and guest WebSocket have no publication path into the shelves.

### Reading inside the game

**Read here** presents the public page in a sandbox. Some publishers refuse frames or depend on features the sandbox excludes. The frame footer keeps **Plain text** available on supported editions. The headset uses this text route directly. The journal at the Latecomer’s Bench fetches only [published recaps](https://tea.hundredschools.org/recaps), sends no guest or member credentials and exposes titles and bodies as text. Its response is marked `no-store`. The adapter has no parameter for a room, a draft, an individual meeting or a URL.

The Literary Chinese index uses the public School page. The download directory uses the publisher’s pinned Markdown inventory. Exactly eight Markdown volumes at a fixed public commit (Rev00 through Rev07) have a larger allowance of 2,750,000 input bytes, 24,000 text entries and 2,400,000 normalized characters. Ordinary editions retain their smaller limits. Long works are split into selectable sections. Check the first and last sections and the previous and next controls. A new volume needs an explicit allowed source, a measured size and coverage in [the fixture tests](../tests/racks.mjs).

After deploying, run `python tests/live-shelves.py --all` from an assembled release. This checks all shelf indexes and history pages, selected public editions, the large archive, both animal stories and the anonymous journal. The separate [edition audit](../tests/public-editions.mjs) walks the reading actions against the public sources. Keep new tests away from member endpoints and keep text bodies out of the logs.

### Updating the fallback catalogue

Run from `dream/studio`. Save the public HTML in a local input folder under these names. Do not save an authenticated page. Each name corresponds to the public path in `racks`.

| Input | Meaning |
|---|---|
| `english`, `essays`, `quad`, `third` | Homepage, essay index, Quadrangle index, Literary Chinese Quadrangle index |
| `notes`, `script`, `drafts`, `experiments` | Public Scriptorium indexes |
| `companions`, `textarchives` | Philosophers and archive indexes |
| `readall`, `all2`, `all3`, … | All history pages through the current last page |

```sh
node tools/academy-index.mjs qa/public --save
node tests/racks.mjs
node build.mjs
node tools/island.mjs
```

This regenerates [the saved catalogue](../site/registry.json) with an explicit public-link check, unique history URLs and a count check against the published index. If the site changes during pagination, retry with a consistent set of pages. A saved shelf lets people browse the list during an outage. It contains labels, short descriptions and links. The linked books still need the network. The detached file makes no automatic requests for new indexes.
