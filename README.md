# vanshkumar.github.io

Personal static site plus a few small static apps. This repo is easiest to work
on if you treat the main site and each app as separate projects that share one
GitHub Pages deployment.

## Repo Map

- `src/` - Astro site routes, layouts, shared styles, and markdown helpers.
- `vault/` - source of truth for public markdown content, poems, and vault assets.
- `scripts/` - content and asset sync scripts for the Astro site.
- `public/` - committed static files. `public/assets/` is generated from
  `vault/assets/` and ignored by git.
- `coffee-rush/` - React/Vite hot-seat game deployed at `/coffee-rush/`.
- `terminal-desires-ranker/` - React/Vite client-only ranker deployed at
  `/terminal-desires-ranker/`.
- `montessori-books/` - reviewed React/Vite Montessori companion at `/montessori-books/`.
- `vault-weather/` - local-only React/Vite surface over the internal Terrain corpus
  and the separate `vault/shelf/` collection; it is not part of the Pages deploy.
- `SCHEMA.md` - content collections and vault sync rules.
- `TECH_STACK.md` - concise technology inventory.

## Main Site Commands

```bash
npm install
npm run dev
npm run build
npm run normalize-content
```

`npm run dev` and `npm run build` both sync `vault/` into generated Astro
content first. Edit markdown in `vault/`, not `src/content/`.

## Editing Notes

- Edit visitor-facing text for the main site in `vault/`, not in Astro files.
  Page prose and page-specific labels live in `vault/pages/`; global text such
  as the site name, footer links, metadata, writing controls, redirects, and RSS
  labels lives in `vault/pages/site.md`. `vault/pages/home.md` controls the live
  homepage copy around its required `<!-- home-comic -->` and
  `<!-- home-writing-nav -->` placement markers.
- Main site layouts and rendering logic live in `src/pages/` and `src/layouts/`;
  most visual styling is in `src/styles/global.css`. The isolated, noindex
  `src/pages/homepage-variants/` prototypes are design studies and intentionally
  keep their sample copy alongside their standalone markup.
- Root-level Markdown files in `vault/` form the internal Terrain collection.
  Their `type: post` or `type: note` frontmatter classifies them into the
  public Posts (`/posts`) and Notes (`/notes`) routes; `slug` frontmatter remains their stable URL
  identity. See `SCHEMA.md` before changing published slugs or classifications.
- Poems live in `vault/poems/` and publish independently at `/poems/<slug>`;
  ordinary source line breaks remain visible in rendered poem paragraphs.
- The sibling Vite apps have their own `package.json`, tests, builds, and
  READMEs. Work from inside the relevant app folder.
- Analytics uses Google tag `G-3HGGFGZK6Y`. Astro pages share the tag through
  `src/components/SiteHead.astro`. Deployed sibling Vite apps should include the
  same snippet in their `index.html` and any GitHub Pages SPA fallback
  `public/404.html`.
- Each push to `main` rebuilds and verifies Astro on a GitHub-hosted Ubuntu
  ARM runner. Writing edits reuse one cache of installed dependencies,
  built apps and public assets. Asset-only changes reuse the dependencies and
  apps, then regenerate the public files. With a warm Markdown cache, a new
  post renders its own Markdown and refreshes articles whose wiki links or
  embeds resolve differently. Astro still rebuilds the pages, feeds and
  backlinks. Run asset sync before content sync when running the steps manually.
  Unit tests run alongside Astro and must pass before upload. The same runner
  publishes to Pages, then a separate job checks the uploaded artifact in
  Chrome. Browser failures mark the workflow red without blocking publication.

Write prices like `$2000` directly. Single dollar signs are literal on the site.
Use `$$f = ma$$` for inline math. For a display equation, put the opening and
closing `$$` on their own lines. KaTeX renders both forms at build time.

## Browser regressions

To check article layout, section navigation and the ranker locally, run these
commands from the root with Node 24. Only Astro and the ranker are needed.

```bash
npm ci
npm run build
npm --prefix terminal-desires-ranker ci
npm --prefix terminal-desires-ranker run build
mkdir -p site/terminal-desires-ranker
cp -a dist/. site/
cp -a terminal-desires-ranker/dist/. site/terminal-desires-ranker/
npm --prefix e2e ci
(cd e2e && npx playwright install --only-shell chromium)
npm run test:browser
```

With Chrome installed, skip the browser download and use
`PLAYWRIGHT_CHANNEL=chrome npm run test:browser`. Rebuild and copy the affected
output after edits. The tests serve `site/` on a temporary loopback port.

## Reading Log

`vault/reading-log/` is the source of truth for reading history. Each book is a
Markdown file with its authors and completion dates in frontmatter. The Shelf
renders completions newest-first in one continuous list below the recommendation
grid, with the year included in each row's date.
The footer counts the displayed completions and shows the latest Git commit date for
`vault/reading-log/`, so unrelated builds do not change its updated date.
For mobile capture, send a book and completion date in the dedicated Codex Cloud
Reading log chat. The repository's `log-finished-book` skill researches and validates
the record before publishing; see [setup and usage](docs/reading-log-workflow.md).
For a manual edit, a minimal record such as `vault/reading-log/example-book.md` is:

```yaml
---
title: Example Book
authors:
  - Example Author
finished: '2026-10-21'
---
```

For an explicit reread, keep the original `finished` value and add a list such
as `rereads: ['2026-11-02']` to that file. Append each additional date once.
The log, Stats, and annual recap count each completion separately.

The original date can be `'YYYY-MM-DD'`, `'YYYY-MM'`, or `'YYYY'`. Use `finished: null`
for a completed book whose date is unknown. Keep dates quoted. Omit `finished`
for a book that has not been completed. Current `status` does not determine
whether a book appears in the completed log.

The StoryGraph migration retained all 141 book records, including to-read and
did-not-finish books. The untouched export is archived in
`imports/storygraph/2026-10-21.csv`; future edits belong in the Markdown records,
not that snapshot. Completions recorded without dates appear last with “Date unknown”;
review corrections belong in the local records. The separate
`imports/storygraph/2026-10-21-metadata.json` snapshot records the one-time metadata
backfill for the 124 completed books, its matching evidence, source URLs, and
unresolved source gaps. Archives preserve the original evidence, including fields
that the active model no longer uses.

Curated recommendations and their notes remain in `vault/shelf/`. Reading-log
titles link to Amazon using an explicit `amazonAsin`, or a title/author search
when no product identifier is supplied. Existing product destinations were
preserved as ASINs when edition-format tracking was removed. Keep `isbn` and
`amazonAsin` quoted so leading zeros survive YAML parsing. An optional `shelfSlug`
adds a separate `(my notes)` link after the author when that Shelf entry has notes.
Section headings and placement live in `vault/pages/shelf.md`. Run the normal
site build to publish updated records; no StoryGraph connection is needed.

### Stats

`/shelf/stats` derives completion-based statistics from the same local records:
year/month/all-time views, clickable book breakdowns, and two-year comparisons
(full year or matching year-to-date). No runtime StoryGraph connection is used.
Copy lives in `vault/pages/reading-stats.md`; shared calculations and rendering
live in `src/lib/reading-stats*.mjs`.

Keep `title` and a nonempty `authors` list required. The phone workflow accepts
only a book and completion date, then enriches the canonical record before insertion.
`npm run log-book` validates enriched internal JSON with the shared content schema;
it defaults to a dry run and requires `--write` to change the reading log.
Statistical metadata can also be filled once and edited locally.

The supported statistical metadata is `pageCount`, `publicationYear`, `genres`,
`moods`, `pace`, and `bookType`. Cite the fields supplied by each source in
`metadataSources` with a URL and retrieval date. ISBN and page count describe a
reference edition, which may be a placeholder. Page stats are therefore labeled
**Estimated pages**; `publicationYear` is the original publication year.

Missing labels stay unknown. Omit unknown metadata instead of inventing it.
Genres and moods can overlap. Year-only completion dates count annually,
month-only dates also count monthly, and undated completions appear only in
all-time views. YTD comparisons exclude partial dates whose possible end falls
after the cutoff.

The archived metadata importer is intentionally separate from builds:

```sh
node scripts/import-storygraph-metadata.mjs imports/storygraph/2026-10-21-metadata.json
# Add --apply only to fill still-missing fields from this audited snapshot.
```

It checks every local title, author list, and ISBN before writing anything, never
creates records or changes completion dates, and never overwrites populated metadata.
The subsequent reference-edition corrections intentionally fail its identity check;
do not rerun the original import against the enriched records.
It skips retired archive fields rather than restoring them. It is not a synchronization
mechanism. After local edits, use `npm test` and `npm run build`; the build also
verifies stats and log event identities agree.
