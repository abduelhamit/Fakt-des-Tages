# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

**Fakt des Tages** — a German-language calendar web app. Every fact has a page of its own
(`/2026-03-15`) with a calendar on it, and the home page sends the visitor to today's; clicking a
day that has a fact moves to its page client-side. Days without a fact are visually distinct and
non-interactive. Static site on GitHub
Pages, German UI only (no i18n).

Product rules that are easy to get wrong:

- Entries are keyed to **exact ISO dates** (`2026-03-15`), not recurring year-agnostic `MM-DD`
  patterns.
- Past and future dates behave identically — nothing is hidden or special-cased. "Today" is the
  visitor's local `Date`, read in the browser: nothing runs at request time, so the build can never
  know what day it is for a visitor.

How the pages themselves behave (the home page and the 404 page, the header, calendar, sticky date
bar, search, random fact and legal pages) is in [src/routes/CLAUDE.md](src/routes/CLAUDE.md). It loads once a file there is
read; if it is not in context yet, read it before answering about or changing anything there.

## German and English

The site is German; its code is English. Which side a piece of text falls on depends on who reads
it:

- **English:** identifiers of every kind (variables, functions, types, constants, object keys,
  snippets, environment variables, plugin names), file and module names, code comments, test titles
  and assertion messages, commit messages, and both CLAUDE.md files.
- **German:** everything a visitor reads — UI text, `aria-label`s, `<title>`s, alt texts, the legal
  pages and the facts themselves — and everything written for whoever maintains the facts:
  [README.md](README.md), the header comments of `facts.yaml` and `facts.probe.yaml`, the
  `AUSFÜLLEN` marker in [provider.ts](src/lib/provider.ts), and the errors `parseFacts` and
  `renderFact` throw, which are what a maintainer sees in CI after a bad edit in the web editor.
  Test inputs that imitate an entry — the probe fixture, the YAML strings in the unit tests — are
  German too, because they stand in for content.
- **Public URLs stay German even though they are code:** `/impressum`, `/datenschutz` and the
  `static/fakten/` image directory. A renamed route breaks every link already out there, and a
  renamed image directory breaks the `fakten/…` path in every illustrated entry. That is why the
  facts file is `facts.yaml` while its images live under `fakten/` — do not "tidy" one to match the
  other.

German quoted inside English — a legal term such as `ladungsfähige Anschrift`, a UI string a test
looks for — is fine and does not make the text German.

## Adding a fact

A fact arrives as German prose in the chat, usually with an image URL, and every step below applies
to it. The rules themselves are under the content pipeline below; this is the order they are
applied in and what is checked, so nothing depends on remembering a past session.

1. **The entry.** Append `YYYY-MM-DD: |-` at the end of [facts.yaml](src/lib/facts.yaml),
   two-space indent, image as its last paragraph. The prose stays the user's: change only what the
   checks below flag, and report each change _and_ each thing deliberately left alone. Paragraph
   breaks are the user's call.
2. **Language.** Grammar and spelling first — case agreement (an apposition takes its head's case),
   gender, genitive after `mithilfe`/`wegen`, idiom. Fix clear errors; offer stylistic ones as
   suggestions without applying them. Check the `Heute vor N Jahren` arithmetic, and leave N as a
   numeral.
3. **Facts.** The prose comes from Wikipedia already, so do not re-verify it wholesale. Check
   what looks wrong, and the places where copying and rewording most easily introduce a mistake:
   figures, dates and names, superlatives like `der einzige` or `zum ersten Mal`, and any sentence
   whose meaning may have drifted from its source. Check against `de.wikipedia.org` or
   `en.wikipedia.org` (`action=query&prop=extracts&explaintext=1`), and confirm against the source
   before calling something wrong — a figure that only looks implausible is not an error.
4. **Typography.** No-break spaces per the rules under the content pipeline: cardinals, ordinals,
   units, spaced abbreviations, and never a number that ends a sentence; a word joiner after an en
   dash between numerals. No soft hyphens; strip any that arrived. Count the characters in the entry rather than trusting the eye.
5. **The image.**
   - **License.** `curl -s -G --data-urlencode` against the API
     (`action=query&prop=imageinfo&iiprop=url|size|mime|extmetadata&titles=File:…`) with a
     User-Agent naming the site and the Impressum address. Query `commons.wikimedia.org`, except
     for non-free files: Commons accepts free licenses only, so a fair-use cover or poster lives on
     `en.wikipedia.org` and has to be asked there, as the Nevermind cover was. Not on
     `de.wikipedia.org`, which hosts no non-free files at all — German law has no fair use. Read
     `LicenseShortName`, `AttributionRequired`, `NonFree`, `Restrictions` and `Credit`. A
     plain-text body means a 429, not a parse failure.
   - **Download** the original from `upload.wikimedia.org`. `thumb.wikimedia.org` returns HTML, and
     a non-standard thumbnail width 404s.
   - **Non-free images:** look for a rights holder's own permission first — press kits, legal FAQs;
     those pages are often JavaScript-walled and answer a plain fetch with a bare title or a 403,
     which means "read it with Playwright", not "not there" — and fall back to a
     § 51 UrhG quotation at the smallest useful size. For a cover, that size is **300 px wide**,
     like every other cover in the archive and en.wikipedia's own fair-use copies. Scale it down
     from the largest clean source you can find rather than re-encoding a 300 px file that someone
     else already compressed. **Flag the German-law caveat whenever it
     applies**, because Commons reasons from US law: a `PD-textlogo` may still reach the ordinary
     threshold for applied art since BGH _Geburtstagszug_ (2013).
   - **A photo or scan of a public-domain two-dimensional work is public domain too.** BGH
     _Museumsfotos_ (2018, the Reiss-Engelhorn case) gave such a reproduction its own § 72 UrhG
     protection, but § 68 UrhG, in force since June 7, 2021, takes it away again, including for
     reproductions made before then (BT-Drs. 19/27426, p. 105). A license an institution puts on
     one — CC BY-NC-ND on the Bayerisches Nationalmuseum's photos, `NoC-NC` on the BSB's Google
     scans — therefore restricts nothing as copyright, and no line is owed. Only a creative
     photograph keeps a right (§ 2 UrhG, untouched by § 68), and only terms someone actually agreed
     to bind them as a contract — or a rule outside copyright, such as the CRPA behind Gallica's
     mention.
   - **Credit line:** CC → credit linked to the file page, § 51 quotation or US-only PD → source
     line with the author, rights-holder declaration → verbatim, PD/CC0 → none, per the credit
     rules under the content pipeline.
   - **Format and size: AVIF 4:4:4, the smallest file that still scores SSIMULACRA2 80.** 1000–1280
     px wide covers 2× screens, except for a § 51 quotation, which is kept small (see above).
     Build the reference first — the original with its embedded profile converted
     (`magick … -profile "/System/Library/ColorSync/Profiles/sRGB Profile.icc"`), resized
     to the shipped size, alpha per the transparency rule, `-strip` — then binary-search
     `avifenc -s 3 -y 444 -q N` for the lowest `N` whose decode still scores 80 in
     `ssimulacra2 ref.png decoded.png`. An animation is the same search over its frames, scored one
     by one against the GIF's own and averaged. Most images land under 280 KB — say the size, and
     why when it is more.
   - **File** `static/fakten/YYYY-MM-DD-N.avif`.
   - **Alt text in German**, describing what is visible — subject, colors, layout, any lettering
     quoted in „…“. It is the only description a screen reader gets and it feeds the search. It
     must not claim what the file lacks: a transparent image has no `weißer Grund`.
6. **The gate.** `git check-attr filter -- static/fakten/<file>` must say `lfs`; then `pnpm lint`,
   `pnpm vitest run`, `pnpm build`. Then read the entry back out of `build/YYYY-MM-DD.html`: the
   invisible characters literal, no `&nbsp;`, `&#8239;`, `&#8288;` or `&shy;` anywhere, and the image in
   `build/fakten/` a real file according to `file`, not a pointer.
7. **Report:** what changed, what was left and why, the license verdict and its caveats, and the
   image's format, size and reasoning.
8. **Commit only when asked.** Stage explicit paths rather than everything. Subject
   `Add <subject> as the fact for YYYY-MM-DD`; the body says what the entry and image are and the
   decisions behind them, in a few sentences: the image's license basis, its format and size, a
   clarification the entry needs. Not how they got there — text fixes, wording rounds and checks
   belong in the report of step 7, not the commit. A later correction to the same day is amended
   into that commit when the user asks, message unchanged.

**Measuring traps**, each of which produced a wrong reading at least once:

- `pnpm test:e2e` leaves `build/` built from `facts.probe.yaml`. Rebuild before checking real
  content.
- `pnpm preview` moves silently to the next free port when 4173 is taken, so a forgotten server
  goes on answering with an old build. Run measurement servers with `--port N --strictPort`, stop
  them by port (`lsof -ti tcp:N`), and assert that the served page carries the new markup before
  reading anything off it.
- `.markdown-body p` exists before the right fact does. Wait for the fact's own text before measuring or
  taking a screenshot.
- Resizing two files to the same _width_ can leave their heights a pixel apart, and
  `magick compare` then reports a meaningless number instead of complaining. Pin both dimensions
  with a `!` geometry.
- Playwright scripts outside the test runner must run from the project directory, as
  `node --input-type=module -e "…"`, or `@playwright/test` does not resolve.

## Content pipeline — everything happens at build time

Facts live in **one YAML file**, [src/lib/facts.yaml](src/lib/facts.yaml), mapping ISO date to a
**CommonMark** string, so entries can be written and formatted by hand:

```yaml
2026-03-15: |
  Der **Buchdruck** wurde um 1450 von Johannes Gutenberg erfunden.

  Er ermöglichte die *massenhafte* Verbreitung von Wissen — siehe
  [Gutenberg-Museum](https://www.gutenberg-museum.de/).
2026-03-16: Ein kurzer Fakt passt auch einzeilig.
```

The site is fully static (SSG): `facts()` in [src/lib/server/facts.ts](src/lib/server/facts.ts)
imports that file with Vite's `?raw` and parses it once per build,
[src/routes/[date]/+page.server.ts](src/routes/[date]/+page.server.ts) renders one entry per page
**during prerendering**, and [+layout.server.ts](src/routes/+layout.server.ts) hands every page the
sorted list of dates. The browser receives finished HTML. At runtime it fetches only files the
build wrote, from the same origin: the search's worker, MiniSearch inside, once the page has loaded, a day's
`__data.json` when it steps there, `search.json` when the search box is first focused, and
`_app/version.json` whenever the tab regains focus or becomes visible, or a client-side step fails —
a step to a day without a fact, for one. That last one is SvelteKit checking for a new deploy, and
it cannot be switched off; only SvelteKit 3's hourly poll can, and is
(`version: { pollInterval: 0 }`). The Datenschutz page names all four, so a new runtime fetch
belongs there too.

**Do not move this to a runtime `fetch()` to avoid rebuilds.** Every push to `main`, including an
edit made in GitHub's web UI, already triggers a full rebuild and deploy via
[.github/workflows/deploy.yml](.github/workflows/deploy.yml), so there is nothing to buy.

Consequences worth knowing before changing any of this:

- **[src/lib/facts.ts](src/lib/facts.ts) must stay dependency-free.** It holds the `FactHtml`
  type, the pure date helpers (`toIsoDate`, `fromIsoDate`, `isIsoDate`, `monthGrid`) and the
  search's (`words`, `indexTerms`, `foldTerm`, `excerpt`), and is imported by
  [FactPage.svelte](src/lib/FactPage.svelte), [Header.svelte](src/lib/Header.svelte) and
  [today.svelte.ts](src/lib/today.svelte.ts), so anything added there ships to the client.
  `isIsoDate` lives here rather than in `src/lib/server/` because the page served for a day without a
  fact reads the date out of the address bar with it — that _is_ a trust boundary, unlike the
  facts file.
- **`FactHtml` is a branded string, and the brand needs an anchor.** `renderFact` is the only place
  it is applied, so a load that returns the Markdown unrendered fails to compile. Two anchors hold
  it, and each fails alone: [[date]/+page.server.ts](src/routes/[date]/+page.server.ts) pins the
  output type as `PageServerLoad<{ date: string; html: FactHtml; description: string }>`, and the
  page hands `data` to the `fact` prop of [FactPage.svelte](src/lib/FactPage.svelte), typed with
  `html: FactHtml`. A bare `PageServerLoad` accepts any serializable shape, so without the prop the
  page would infer whatever load returned. Keep both: the type argument fails where the mistake is,
  and still holds should a page ever render `{@html data.html}` without `FactPage`.
- **A malformed facts file fails `pnpm build`,** so broken content never deploys and the previous
  version stays live. The UI has no runtime error state for the facts, and needs none.
- **A page carries its own fact and the list of dates, nothing more.** This used to be one page
  holding every fact, which put the whole archive on the critical path of every visit; in October
  2026 it became one page per fact, cutting a page to a tenth of what it had grown to. What still
  grows with the archive is the date list every page needs for the calendar — twice on `/`, whose
  head script carries its own copy, and again in every `__data.json` a client-side step fetches,
  since the prerenderer writes the layout's data into each one — and `search.json`, which is the
  text of every fact but is fetched only by someone who searches. Accepted limitation: measure
  them rather than trusting a remembered figure (`gzip -c build/2026-08-21.html | wc -c`, and the
  same for `build/2026-08-21/__data.json` and `build/search.json`).
- **`Heute vor N Jahren …` opens nearly every entry, and N is a numeral — always.** Not one entry
  spells it out. Do not "correct" a small number to a word there. German style
  does prefer words below twelve, but that is a rule for running prose and the opener is a fixed
  formula, so the two live side by side quite happily: 2026-09-22 has `knapp zehn Jahre später`
  mid-sentence, spelled out, and 2026-09-28 has `Heute vor 6 Jahren`, in digits. Both are correct.
  The same goes for a `Vor N Jahren` that opens a clause further in. The entries starting
  otherwise are the ones no anniversary fits — `Heute ist Rosenmontag!`,
  `Heute ist Freitag, der 13.`
- **A number and what it belongs to are joined by a no-break space, and which one depends on what
  follows.** `25 Mio. $` takes **U+202F**, the narrow no-break space, in both gaps; `vor 35 Jahren`
  takes **U+00A0**, the normal-width one. The boundary is Duden's: narrow between a number and an
  abbreviation, unit or symbol, whichever comes first (`25 Mio.`, `1,1–1,3 Mrd.`, `70 %`,
  `20 °C`, `10 km`, `§ 5`, `Nr. 10292`) and inside a spaced
  abbreviation (`z. B.`, `u. a.`, `d. h.`); normal width before a spelled-out word the number
  counts (`vor 35 Jahren`, `90 Minuten`). Do not collapse the two onto one character, tempting as
  it is — DIN 5008 would allow a full space throughout, but measured in the page at 16 px U+202F
  is 1.84 px against U+00A0's 3.67 px, which is right for `25 Mio. $` and visibly
  wrong for `vor 35 Jahren`, where it jams the words together. A plain space in either position is
  a defect, not a matter of taste. Only numerals count: `zehn Jahre` and `in den 1990er Jahren`
  keep an ordinary space, because an orphaned `Jahre` reads perfectly well where an orphaned
  `Mio.` does not. The examples above are written with ordinary spaces on purpose:
  the two characters are indistinguishable on the page, so embedding them here would teach nothing.
- **Both are invisible and differ only in width, so the wrong one is silent.** Retyping a figure by
  hand drops the character altogether and nothing in the gate notices. Everything here was checked for
  both characters rather than assumed: the YAML parser preserves them, `marked` emits them literally with no `&nbsp;` or
  `&#8239;` reaching the built HTML, Prettier round-trips them inside a block scalar, and the
  search index is unaffected because `words` splits on `[^\p{L}\p{N}]+` — neither is a letter or a
  digit, so both separate tokens exactly like an ordinary space. U+202F is a real glyph, not a
  tofu box: 1.84 px against 15.69 px for one. It is not Mona Sans's, though, which has none — the
  browser takes it from the next font in the stack, and the no-break behavior belongs to the
  character, so it holds whichever font draws it. The archive was
  swept once to match, so a plain space beside a numeral is now a defect to fix rather than a
  backlog item.
- **An ordinal binds to the word it labels, and that is the same rule seen from the other side.**
  `1. Januar`, `19. Jahrhundert`, `9. Sinfonie`, `26. Präsident` and `100.000. Artikel` all take
  **U+00A0**. With a cardinal the thing at risk is the orphaned noun — `vor 35 Jahren` must not
  leave `Jahren` stranded on the next line. With an ordinal it is the reverse: a line ending in a
  bare `9.` reads as a sentence that has finished. Duden and DIN 5008 ask for this in dates
  explicitly.
- **A number that ends a sentence is indistinguishable from an ordinal, and binding one is worse
  than missing one.** `Heute ist Freitag, der 13.` before `Ich könnte …`, the score `2–1.` before
  `Vor 200.000 Cariocas`, and `… aus dem Jahr 1995.` before `Heutzutage …` are the cases in the
  archive, and a no-break space in any of them welds two sentences together. No pattern over digits
  and capitals can separate the two cases, so classify on the following word — a month name,
  `Jahrhundert`, a counted noun — and leave whatever you cannot place alone rather than guessing. Name plus number is a
  different construction and deliberately untouched: `Area 51`, `Nintendo 64`, `Platz 1` and
  `Artikel 1` keep ordinary spaces, because this rule is about a numeral standing before its own
  word.
- **Initials in a name take both characters, by the same boundary.** Between two initials
  **U+202F**, because `J. R. R.` is built like `z. B.`; after the last one **U+00A0**, binding it to
  the word after it, as in `St. Ulrich` — so `J. R. R. Tolkien`, `James T. Kirk`,
  `Sam S. Shubert`. A line ending in a bare `T.` reads as a finished sentence, the ordinal's failure
  again. This is a house rule rather than a citation: checked in October 2026, neither Duden nor DIN
  5008 names initials outright — Duden only shows them spaced, and the bond is their abbreviation
  rule applied. The initial binds to whatever follows it, so the studio `W. & D. Downey` binds
  `W.` to the ampersand. A name its owner writes unspaced stays unspaced: `F.A.O. Schwarz` binds
  only before `Schwarz`, and `E.T.` is a title, not initials. An `I.` ending a sentence
  (`Apple I.`) is the sentence-end case above and stays alone.
- **A title abbreviated before a name binds to it with U+00A0, for the same reason:** `Mr. Watson`,
  `Mr. Spock`, `Dr. No`, and a line ending in a bare `Dr.` reads as a finished sentence. Settled
  in October 2026, when the archive was swept to match. Only a title _before_ the name: a suffix
  after it, like `Roosevelt Jr.` or a regnal `Murad V.`, risks nothing at a line end that a
  sentence would not, and keeps its ordinary space.
- **`ca.` binds to the number after it with U+00A0, numeral or word alike:** `ca. 16 Stunden`,
  `ca. drei Monate`. It is the title's failure again, a line ending in a bare `ca.`, and the
  normal width because `ca.` qualifies the number rather than labeling it the way `Nr.` does.
- **An en dash between numerals is followed by U+2060, the word joiner:** `3–5 Metern`,
  `1893–1896`, `1,1–1,3 Mrd.`, the score `2–1`. Unicode's line breaking allows a break after an
  unspaced en dash, though never before one, so without it `3–` can end a line and leave `5 Metern`
  on the next. Measured in Chromium, Firefox and WebKit in October 2026 at 1 px wide: `xx 3–5 Metern`
  broke after the dash, the joined one did not, and the joiner added no width in Mona Sans — it is
  default-ignorable, so no font needs a glyph for it. Only between numerals: a dash between words may break like a hyphenated compound, and
  a spaced dash is the no-break space's business. The search is unaffected, since `words` splits on
  the joiner exactly as it already split on the dash. It is as invisible as the spaces, so the
  examples here use the bare dash; the archive was swept once to match.
- **The facts are not hyphenated, by choice, and a soft hyphen is never to be typed into one.**
  The fact column carried `hyphens-auto` until the move to Primer in October 2026. It was taken
  out knowing what it costs, as GitHub's own Markdown does: measured across the whole archive at
  375 px in Mona Sans, the median gap at the right margin is 28 px without it against 15 px with
  it, and the lines ending more than 30 px short are 1,103 against 335. The ragged edge is wanted.
  At Primer's line height an evenly filled column reads as a wall of text, and the uneven line
  ends break it up. Should it come back, `hyphens-auto` on the `<article>` in
  [FactPage.svelte](src/lib/FactPage.svelte) is the whole change, since `lang="de"` on `<html>` in
  [app.html](src/app.html) already selects the browser's German dictionary.
- **Do not reintroduce soft hyphens: they broke the search.** `words` splits on `[^\p{L}\p{N}]+`,
  and U+00AD is a format character — neither letter nor digit — so a soft-hyphenated `Flughafen`
  entered the index as `flug` and `hafen`, and typing `Flughafen` matched nothing. Nothing in the
  gate would notice one coming back, and the character is invisible in every editor.
- **Images live in [static/fakten/](static/fakten/)** and are referenced relatively —
  `![…](fakten/2026-03-06-1.avif)`, so the path resolves against the page and the base path stays in
  one place. **That works because facts are only ever rendered on `/[date]`,** one segment below
  the base exactly like `/`, so `fakten/…` lands in the same directory from both. Render a fact on
  a deeper route, or set `trailingSlash: 'always'` — which turns `2026-08-22.html` into
  `2026-08-22/index.html` — and every image 404s. A link from one fact to another,
  `[…](2026-08-24)`, depends on the same depth. A visitor downloads only the images of the day they
  are looking at.
- **Clicking an image opens its file, and that link is the whole zoom feature.** `renderFact` wraps
  every `<img>` in `<a href>` to its own `src`, at build time, so nothing is written per entry. The
  browser's image viewer then toggles fit-to-window and 100 % on click, pinches on a phone and
  zooms with the keyboard, and Back returns to the same fact. It needs no JavaScript.
  An in-page `<dialog>` with on-screen −/100 %/+ buttons was weighed and passed over as roughly
  50 lines doing what the browser already does. The wrapper changes no layout: every image and
  credit across every illustrated entry measured identically at 375 and 1024 px, before and
  after. Two things depend on it: the credit selector below, and the `zoom-in` cursor in
  [layout.css](src/routes/layout.css). An image the entry puts inside a link of its own — the video
  thumbnail on 2026-11-18 — opens that link instead and gets no zoom link, since one `<a>` inside
  another is invalid HTML; the cursor rule therefore matches only links into `fakten/`, and
  `factText` takes an emphasis after such a link for a credit too. A light/dark image cannot be
  linked like that, because its zoom link is what layout.css hides, so it fails `pnpm build`.
- **`renderFact` also writes each image's own `width` and `height`,** read from the file under
  `static/` with `sharp`, so the browser reserves the box before the bytes arrive and the text
  below does not jump when a day is picked. Preflight's `height: auto` keeps the displayed size what
  it was: measured on every image in the archive at 375 and 1024 px, every position and height
  identical to the hundredth of a pixel, and with image requests blocked every box still held its
  full height. An image it cannot measure — a mistyped path, an LFS pointer, a remote URL, a format
  the library does not know, a header declaring an impossible size — fails `pnpm build`, naming the
  path. Remote images are therefore not possible without changing this, which is fine: every image
  is downloaded into `static/fakten/`. `sharp` measures asynchronously and marked's renderer cannot
  wait, so `renderFact` and `previewImage` are async: marked's `walkTokens` measures every image of
  the entry before anything renders. It replaced `image-meta` in December 2026 so that one library
  reads every image, after reading every image in the archive at the same size — the animated ones
  through the same brand rewrite as their previews (see below). **Do not swap it for the more
  popular `image-size`.** It returns `0 x 0` for a header declaring an empty surface — tested
  against 2.0.4 with a GIF and a PNG header, and its GIF parser returns the two size fields
  unchecked — which would ship as `width="0"` and hide the image without failing anything, while
  `sharp` throws on both headers and on an LFS pointer.
- **An image can come as a light/dark pair, and only the one for the visitor's color scheme
  shows.** The entry marks the two with the fragments `![…](fakten/….avif#light-mode-only)`
  and `#dark-mode-only`, each with its own alt text, since the two palettes need describing
  apart, and its own credit straight after it. Deliberately not GitHub's `#gh-…` spelling of the same
  idea: the content should carry no association with GitHub. `renderFact` cuts the fragment off before rendering
  and measuring, so no URL a visitor sees carries it, and marks the link with
  `data-theme-only="light"` or `"dark"`, which [layout.css](src/routes/layout.css) hides, together
  with the `<em>` after it, under the other scheme. A data attribute rather than a class, because
  `a:not([class])` decides where the focus ring sits. Each picture keeps its own zoom link, so a
  click opens the file that is showing, and nothing needs JavaScript. Both get `loading="lazy"`:
  a lazy image under `display: none` is never fetched, so a visit costs one file and the other
  loads only if the scheme flips. Measured in Chromium, Firefox and WebKit in November 2026: under
  either scheme only the shown file was requested. Without the attribute Chromium fetches both, and
  the e2e test `shows only the … image of a pair` fails. An entry whose light and dark images do
  not pair up fails `pnpm build`, since one scheme would otherwise show no picture at all; the count
  runs over every token, so an image inside a link or a list item counts too.
  `<picture>` with a `media` source was the first choice and was given up for the zoom link, whose
  `href` cannot follow the scheme without a script. The search indexes both alt texts and both
  credits, so a word from either palette finds the day.
- **A shared link previews the fact's first image, as a JPEG the build writes.** WhatsApp,
  Facebook, LinkedIn, iMessage and Slack show no AVIF in a link preview, so
  [fakten/vorschau/[date].jpg](src/routes/fakten/vorschau/[date].jpg/+server.ts) is a prerendered
  route that turns the picture `previewImage` picks into `build/fakten/vorschau/YYYY-MM-DD.jpg`
  with `sharp`. Nothing is added per entry and nothing goes into LFS. The page's head names it in
  `og:image` with its alt text and size, and `twitter:card` asks for the large card. The route has
  no `entries`: the prerender crawler follows `og:image`, stripping `paths.origin`, so every preview
  a page names is written and no other. Decisions,
  each the user's:
  - **The first image, and of a light/dark pair the dark one,** whatever its license: a § 51
    quotation or a declaration's picture previews too, without its source line.
  - **Fitted inside 1200 px square, at JPEG quality 75.** No preview shows more, and the tall
    images came out past the 300 KB that WhatsApp is said to drop a preview image above. In
    December 2026 the largest was 274 KiB. `previewImage` computes the size and the route resizes
    to exactly that, so `og:image:width` and `height` cannot drift from the file.
  - **Transparency goes onto the dark theme's `--bgColor-default`,** for every image, whatever
    theme it was made for. The route reads the color out of the first dark block in
    [layout.css](src/routes/layout.css) rather than repeating it, so a new copy of Primer's colors
    moves the previews too, and a block it cannot find fails `pnpm build`. Checked by eye on every
    transparent preview in December 2026, and by mutation: a red ground there turned the previews'
    corners red.
  - **An animated AVIF previews its first frame.** libvips refuses the major brand `avis`, but
    avifenc stores the first frame as a still item as well and lists `avif` among the compatible
    brands, so `readImage` rewrites those four bytes in memory and `sharp` reads the still —
    for measuring too, not only for the preview. Checked against `avifdec --index 0` in December 2026.

  `og:image` and `og:url` must be absolute, which is what `paths.origin` in
  [vite.config.ts](vite.config.ts) is for: it is `url.origin` while prerendering. Hydration puts the
  browser's own origin there, which is the same on Pages and `localhost` under `pnpm preview`, so
  `link preview` in [page.e2e.ts](src/routes/page.e2e.ts) reads the head without JavaScript, as a
  scraper does. It reads format and size from the file's own bytes with `sharp`, rather than the `content-type`, which the server
  derives from the `.jpg`. Verified to fail without the resize and with AVIF encoded instead. `/`
  previews only the site's name and a description, because the build cannot know which day the
  link will be opened on. The previews are fetched by the apps that draw them and never by a
  visitor, so the Datenschutz page has nothing to add.

- **A CC-licensed image carries its credit in the entry**, on the line after it, as
  `_Foto: [Name](https://commons.wikimedia.org/wiki/File:…), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)_`.
  The name links to the file page because every CC version in the archive — 2.0, 3.0 and 4.0 —
  asks for a link to the work where that is practicable, and the file page carries author, title
  and license in one place. The name is the file page's `Artist`, minus any `©` or user-page markup.
  Two images on one line each get their own credit straight after them, which splits the line. Same paragraph as
  the image, and **no hard break** between them: Preflight makes `img` a block, so the credit starts
  on its own line regardless, and a `<br>` there buys nothing but an extra empty line — measured, it
  left the credit 37 px from both pictures, belonging to neither.
  [layout.css](src/routes/layout.css) gives every image in `.markdown-body` 0.5rem below it, so a
  pair stacked in one paragraph sits 8 px apart — about the gap GitHub's inline images get from the
  line between them — and pulls a credited image's down to 0.25rem, so the credit lands 4–5 px under
  its picture and the next paragraph a full 1rem further on. The selector is the load-bearing part:
  `.markdown-body p > a:has(+ em) > img` matches only an image with a credit after it — the sibling
  is the image's zoom link, not the image (see the point above). Measured in a browser on a pair and
  on a credited image. Both rules sit in `@layer components` beside `.markdown-body`; the
  `@layer utilities` they once needed, to beat the typography plugin's own layer, went with the
  plugin.
  Public-domain and CC0 images get no line, since none is owed. Note the credit is rendered text, so
  the photographer's name joins the search index, at the weight of an alt text (see "The search" in
  [src/routes/CLAUDE.md](src/routes/CLAUDE.md)).
- **That same line also carries a rights-holder's _required declaration_, which is a third case
  and not a credit.** 2026-09-28 is the first: Genshin Impact screenshots exist under no free
  license at all, but HoYoverse's
  [Legal FAQ](https://www.hoyolab.com/article/143107) (item 2) says of posting game imagery on a
  personal or any other website that "We do not prohibit non-commercial personal use" — while
  stating outright that this is not a transfer of rights and "nor should it be regarded as an
  approval in the legal sense". It attaches one condition, and meeting it is what the line is for:
  "it is required to place the COGNOSPHERE legal declaration on such works". So the entry carries
  `_© All rights reserved by COGNOSPHERE. Other properties belong to their respective owners._`
  **verbatim** — do not translate it, shorten it or fold it into a German credit, because the
  wording is the condition rather than a courtesy. It sits in the same slot as a CC credit, so the
  `:has(+ em)` spacing rule picks it up for free. Note what this does _not_ do: the permission is
  non-commercial only and revocable, so it would lapse if this site ever took money. The BnF's
  `gallica.bnf.fr / BnF` under 2026-08-31 is the same case on a different footing: the BnF treats
  its scans as French public information, and CRPA Art. L322-1 makes naming the source a condition
  of reusing it. That is not copyright, so § 68 leaves it standing.
- **An image quoted under § 51 UrhG carries a source line too, naming its author.** § 63 Abs. 2
  UrhG asks for "die Quelle einschließlich des Namens des Urhebers" on every public use of a
  quotation, unless that is impossible — so `_Cover: Kirk Weddle (Foto), Robert Fisher
(Gestaltung), DGC Records 1991_`, and where no author is known, the rights holder or the place
  the copy came from (`via [Know Your Meme](…)`). This covers the covers, box art, film scenes and
  memes. It also covers anything Commons tags public domain on US grounds alone: `PD-textlogo` (see the
  _Geburtstagszug_ caveat) and `PD-Pre1978`. That tag is a missing copyright notice, and Germany asks
  no formalities, so the NBC publicity photos on 2026-09-08 may well be protected here and fall
  back on § 51. An earlier version of this file said quotations "carry no line, because no rights
  holder has asked for one". That reading gets § 63 backwards: the line is what the quotation
  right itself requires.
- **The fact texts are reworked Wikipedia prose, and one sentence in the footer carries what that
  license requires.** Nearly every entry leans on the German or English Wikipedia; 2026-10-01 is the
  extreme, where both of the last two paragraphs are word for word from `Zeitball` and
  `Zeitball (Bremerhaven)`. Wikipedia is
  CC BY-SA 4.0, which unlike the public-domain images here genuinely obliges: name the source, name
  the license, disclose that something was changed, and license the result alike.
  [+layout.svelte](src/routes/+layout.svelte) does that in the footer rather than under each fact on
  purpose — a per-entry credit would be the stricter reading, but it would need maintaining per
  entry, and the credit nobody remembers to add is the one that is missing. Accepted limitation: the
  notice names Wikipedia rather than the individual article behind each fact.
  `names the facts' source and license in the footer` in
  [legal-pages.e2e.ts](src/routes/legal-pages.e2e.ts) asserts all three, and pins each
  language edition to its own host, after being verified to
  fail with the sentence deleted; without it the notice is static markup whose removal nothing would
  announce. It is also why the no-JavaScript test names the two legal links rather than counting the
  footer's links.
- **Those images are in Git LFS** ([.gitattributes](.gitattributes) tracks `static/fakten/*.avif`),
  so the repo carries pointers instead of binaries. Add the
  pattern before the first file of a new format, or it lands in the repo as a real binary and no
  check notices. Two consequences, both load-bearing:
  - `actions/checkout` in [deploy.yml](.github/workflows/deploy.yml) needs **`lfs: true`**. Without
    it the build gets 130-byte pointer files, copies them into `build/fakten/` and deploys every
    image on the site broken. `renderFact` measures every image, so the gate test below and
    `pnpm build` both fail on a pointer.
  - Adding or replacing an image needs a local clone with `git lfs install`. Editing the _text_ of
    a fact in GitHub's web editor is unaffected.
- **Every image is AVIF 4:4:4, and that was measured, not assumed.** In October 2026 the whole
  archive was re-encoded from its originals. Every candidate was searched to its smallest file that
  scores SSIMULACRA2 80, roughly what the old q80 JPEGs scored: AVIF at 4:4:4 and 4:2:0, lossy and
  lossless WebP, PNG, and palette PNG or WebP for the flat graphics. AVIF won every image,
  photographs and line art alike, and cut the still images by two fifths. Three things that
  sweep found, worth keeping:
  - **Score at the served size, not at the 624 px column.** On a 2× screen the served pixels are
    the ones a visitor sees. The column size flatters every format on a 1× screen only.
  - **4:4:4, never 4:2:0 or 4:0:0.** Safari decodes AVIF through ImageIO, whose 4:2:0 chroma
    upsampling is not libavif's. Two 4:2:0 encodes that scored 80 in libavif dropped to 75.6 and
    77.3 through `sips`, while every 4:4:4 encode stayed within 0.6 of its libavif score. 4:2:0 was
    never more than 11 KB smaller. Monochrome 4:0:0 saved at most 1 KB on the grayscale images, too
    little to justify a decoder path nothing else in the archive uses.
  - **Convert the embedded profile before stripping.** `-strip` alone throws an Adobe RGB, Display
    P3 or camera profile away without converting the pixels, and six originals had shipped that
    way: the LEGO box's black came out gray, and the photo of the Lego Himeji on 2026-03-27 washed out.

  **Animations are animated AVIF in a plain `<img>`, which behaves exactly like a GIF:** it plays at
  once, loops forever (libavif writes an infinite repeat count) and needs no code. Verified looping
  in Chromium, Firefox and WebKit. `<video autoplay loop muted playsinline>` was measured too, as
  H.264 and as AV1, and was larger than animated AVIF on four of the five GIFs. It would also have
  cost `renderFact` a second element type, `sharp` cannot measure a video, the search takes
  an image's alt text from its Markdown, and iOS refuses to autoplay video in Low Power Mode.

  Accepted limitation: AVIF needs Chrome 85, Firefox 93, Edge 121 or Safari 16.4 (iOS 16), and an
  older browser shows the alt text where the picture should be. It also renders only once complete,
  so the coarse-to-fine loading the progressive JPEGs had is gone, traded for files two fifths
  smaller. If either ever matters, have `renderFact` emit a `<picture>` with a JPEG fallback.

- **Transparency is never a reason to choose a format.** AVIF carries alpha as cheaply as it
  carries anything, so the background is a question about the picture alone, and the default is to
  keep the alpha channel rather than flatten it onto white. The Cheers wordmark on 2026-09-30 is the
  one that keeps it: it looks identical on the light theme's white page, and on the dark theme's
  `#0d1117` its gold letters carry it while the black keyline merges into the ground — checked in
  October 2026, the first time anything stood behind it. Two questions decide it, and the
  two other flat graphics each answer no to one, which is why both are flattened:
  - **Is the white part of the picture, or just where the picture stops?** The Malaysian flag on
    2026-09-16 is a rectangle whose white stripes _are_ the artwork — there is no
    outside-the-subject to remove, and a flag with holes in it is a mistake rather than an option.
  - **Does the mark still read on a ground that is not white?** The tughra on 2026-08-31 is solid
    black calligraphy, so transparent it would survive only as long as whatever sits behind it
    stays pale and would vanish against anything dark. The white there is doing real work and stays
    baked in. `Cheers` passes because its letters carry their own gold and only the keyline is
    black.

  Check the interior holes before shipping one. The counters inside the Cheers letters are genuine
  gaps in the SVG, so a colored ground shows through them — correct for a wordmark, wrong for a
  logo meant to sit on its own white tile. Nothing tests any of this, and the dark theme is the
  ground that shows a wrong call: the flattened flag and tughra sit there as white tiles, which is
  right for them, while a transparent mark without a color of its own would vanish. Look at a new
  one in both themes.

### YAML gotchas that bite silently

- **Never add a `%YAML 1.1` directive.** Under 1.2 core (the `yaml` package default) a bare
  `2026-03-15` key stays the string `"2026-03-15"`. Under 1.1 it becomes a `Date`, which JS then
  stringifies as an object key to `"Sun Mar 15 2026 01:00:00 GMT+0100 (…)"` — every date lookup
  misses and nothing throws. Verified, not theoretical.
- A duplicated date key _does_ throw (`Map keys must be unique`), so that hand-editing mistake is
  caught for free.
- **Malformed entries fail the whole file, by decision.** An entry that parses but has a bad date
  key or a non-string value throws rather than being skipped; in exchange the German error always
  names the offending key. Do not quietly switch this to skip-and-continue.
- Multi-line facts need a `|` block scalar with consistent indentation. This is the main hand-editing
  hazard in the GitHub web editor.
- `parseFacts` rejects a document that parses to a plain string rather than a map — a file
  containing prose instead of entries, for instance.

Rendering goes through `{@html}` on the already-rendered HTML, wrapped in `.markdown-body`, GitHub's
Markdown look (see "The look is GitHub's Primer"). No sanitizer is warranted: the YAML is a file in
this repo compiled into the build, so anyone who can write a fact can already write the app's
JavaScript — it is not a trust boundary. That reasoning stops holding the moment facts come from
anywhere but the repo; add sanitizing then.

## Commands

Package manager is **pnpm**, pinned by `packageManager` in [package.json](package.json).
`engines.node` is `>=26` and `engineStrict: true` in
[pnpm-workspace.yaml](pnpm-workspace.yaml) makes that a **hard install failure**, not a warning —
`pnpm install` on an older Node exits with `Expected version: >=26`. Note pnpm 10+ reads its own
settings from `pnpm-workspace.yaml`; the same key in a `.npmrc` is silently ignored, which is why
there is no `.npmrc` here. Use `nvm use --lts` before running anything.

```sh
pnpm dev                  # vite dev server
pnpm build                # production build into build/
pnpm preview              # serve the built output
pnpm check                # svelte-kit sync + svelte-check (type errors in .svelte too)
pnpm lint                 # prettier --check . && eslint .
pnpm format               # prettier --write .
pnpm test                 # node tests, then e2e
pnpm test:unit --run      # node tests only
pnpm test:e2e             # Playwright only (builds and previews first)
```

Single test / focused runs:

```sh
pnpm vitest run src/lib/facts.spec.ts                 # one file
pnpm vitest run -t 'parses and is not empty'           # one test by name
pnpm exec playwright test src/routes/page.e2e.ts       # one e2e file
```

Anything Playwright needs browsers: `pnpm exec playwright install chromium` (fails with
"Executable doesn't exist" otherwise). `pnpm test` therefore needs them too, since it chains e2e.

## Config lives in vite.config.ts, not svelte.config.js

There is **no `svelte.config.js`, and adding one will not work**. SvelteKit options are passed
directly to `sveltekit({ ... })` in [vite.config.ts](vite.config.ts); when that argument is present
SvelteKit ignores `svelte.config.js` entirely (it only logs a warning). `KitConfig` keys go at the
**top level** of that object — `adapter`, `paths`, `prerender`, … — alongside `compilerOptions`.

Besides `paths` (see below), four things are configured there today:

- `adapter: adapter()` — `@sveltejs/adapter-static`.
- `compilerOptions.runes: true` for everything outside `node_modules`. **Runes are mandatory**:
  `$props`, `$state`, `$derived`, `$effect`. `export let` and legacy reactive `$:` will not compile.
- `version.pollInterval: 0` — see the runtime fetches under the content pipeline.
- `prerender.concurrency: 4` — the default, 1, encodes the link previews one at a time. Measured in
  December 2026 on a 12-core Mac: a full `pnpm build` took 18 s at 1 and 7 s at 4, writing the
  same files. 4 is the vCPU count of GitHub's standard Linux runner.

**`$lib` is gone since SvelteKit 3; the alias is `#lib`,** a Node subpath import declared in the
`imports` field of [package.json](package.json). Imports name the file with its extension —
`#lib/facts.ts`, `#lib/FactPage.svelte` — which `$app/tsconfig`, the base of
[tsconfig.json](tsconfig.json), allows.

## Static build / GitHub Pages

Deployed as a GitHub Pages **project** site, so everything lives under `/Fakt-des-Tages/`. These pieces make that work; none is optional:

- [src/routes/+layout.ts](src/routes/+layout.ts) — `export const prerender = true`. Without it
  adapter-static rejects `src/routes/` as a dynamic route and `pnpm build` fails outright.
- `paths.base = '/Fakt-des-Tages'` in [vite.config.ts](vite.config.ts), with `relative: false`.
  Every asset path in the built HTML is therefore absolute, because `404.html` is served at
  whatever depth was asked for, and a relative `./_app/…` from `/Fakt-des-Tages/a/b` points
  nowhere — measured in a spike before it went in. So the base path is load-bearing for every
  asset, not just for links. Should you add a runtime request, resolve it through `asset()` or
  `resolve()` from `$app/paths` — `base` and `assets` are **deprecated** (`asset(file)` for
  `static/`, `resolve(pathname)` for routes, which is how `search.json` is fetched), and `asset()`
  only autocompletes filenames rather than enforcing them.
- `404.html` — the prerendered [/404](src/routes/404/+page.svelte) route, which the prerenderer
  finds without being told: `'*'`, the default entry, covers every route without parameters.
  GitHub Pages serves it, with status 404, for every path it has no file for, so it is the page of
  every day without a fact. Checked on a real Pages deployment in October 2026, not assumed:
  `/2026-08-23` serves `2026-08-23.html` even with the directory `2026-08-23/` (holding
  `__data.json`) beside it, a missing `__data.json` gets `404.html` too, and `/2026-08-23/` with
  a trailing slash 404s.
- [static/.nojekyll](static/.nojekyll) — insurance, not load-bearing today: an artifact deployed by
  `actions/deploy-pages` is served as-is and never sees Jekyll, and `upload-pages-artifact` v4+
  leaves dotfiles out of the artifact anyway. It matters only if Pages is ever
  switched back to deploy-from-a-branch, where Jekyll would drop the `_app/` directory and every
  `__data.json`. Nothing in
  the toolchain writes one, so it is checked in (0 bytes).
- `packageManager` in [package.json](package.json) — pins pnpm so `pnpm/action-setup` resolves a
  version in CI.

`pnpm dev` and `pnpm preview` also serve under `/Fakt-des-Tages/`. A browser hitting the bare root
is redirected there (dev answers 302, preview 307), but that redirect is conditional on an
`Accept: text/html` header — `curl` without one gets a 404 and a hint string instead. Do not read
that 404 as a broken base path.

`pnpm preview` answers a miss the way Pages does: the `pages-preview` plugin in
[vite.config.ts](vite.config.ts) serves `build/404.html` with status 404 for any path `build/` has
no file for. Left alone, SvelteKit's preview renders the route on its own server instead, which
looks the same to a visitor — the plugin is what makes the e2e suite exercise the file Pages
actually serves. Verified by deleting the `/404` route, which turns the tests of days without a fact red. `pnpm dev` has no such plugin and renders a missing date through
[+error.svelte](src/routes/+error.svelte), which shows the same page.

[.github/workflows/deploy.yml](.github/workflows/deploy.yml) builds on push to `main`: check → lint
→ node tests → build → upload `build/`, then a separate job deploys. Only the **node** vitest
project is in the gate; the browser and e2e layers are deliberately left out because both need a
chromium download on every run. `actions/configure-pages` runs with
`enablement: true`, so it switches Pages on by itself rather than needing a manual repo setting.

## Testing setup

Two layers:

- **Node unit tests** — `src/**/*.{test,spec}.{js,ts}`, a single vitest project, no browser.
  `expect.requireAssertions` is on: a test with no assertion is an error. This is the layer the
  deploy gate runs.
- **Playwright end-to-end** — `*.e2e.ts`, run by `pnpm test:e2e` via
  [playwright.config.ts](playwright.config.ts), which builds and previews the site first. Not in the
  gate, because it needs `pnpm exec playwright install chromium`.

There is **no vitest browser project**, and re-adding one is not free. SvelteKit mirrors
`paths.base` onto Vite's `base`, which also prefixes vitest's own `/__vitest__/` runner assets — the
browser project then 404s, hangs for about a minute and errors. The only workaround is blanking
`paths.base` under `process.env.VITEST`, which in turn blinds _every_ vitest test to the real base
path. That trade was not worth it for component tests, so component and interaction behavior is
covered by the Playwright layer instead. If you do re-add a browser project, expect to pay that cost
again.

**The e2e suite builds against a fixture, not the real facts.**
[playwright.config.ts](playwright.config.ts) sets `FACTS_PROBE=1`, and `facts()` in
[src/lib/server/facts.ts](src/lib/server/facts.ts) then parses
[src/lib/facts.probe.yaml](src/lib/facts.probe.yaml) instead of `src/lib/facts.yaml`. That file is content-shaped on purpose —
three months, gaps inside August, two deliberately long entries — and the tests name its dates
outright. Two long ones, because the jump test steps between them: land on a fact shorter than the
viewport and the browser clamps the scroll, so the test measures the clamping instead of the jump. The point is that **editing the site's content can break the build but never a test**:
verified by swapping the real file for two entries in 2030 with no gaps and no long entry, after
which every test still passed. The real file's validity is covered instead by the node test below,
and by `pnpm build` itself.

The switch is read at runtime, during prerendering, not by the bundler. Every bundler-level swap
failed silently at some point: `vite --mode` because SvelteKit's prerendering pass reports mode
`production`, `resolve.alias` because `$lib` was already an absolute path by then, and the
`resolveId` plugin that replaced both stopped matching when `$lib` became `#lib`, so the e2e build
quietly used the real archive. Both YAML strings
now sit in the server bundle, which is never deployed. Should the swap break again, the suite does
notice — most of it fails, since the tests name the fixture's content — but only because they
assert on it, so keep them doing so.

Changing `facts.probe.yaml` _does_ change the tests. Shortening its 2026-08-23 or 2026-08-26 entry
in particular leaves the sticky-bar and jump tests passing while proving nothing, because the page
stops scrolling far enough for `sticky` to engage.

[src/routes/page.e2e.ts](src/routes/page.e2e.ts) is what pins the SSG guarantees end to end: that
`/` lands on a day and hydration fills the date in, that **no `.yaml` request happens at
runtime**, and that `search.json` is fetched only once the search box is focused. The `.yaml`
assertion is the regression guard for the whole build-time pipeline, so do not drop it.

Playwright's `boundingBox()` **scrolls the element into view before measuring**, so it cannot test
sticky positioning — an earlier version of the sticky test passed with `sticky` removed for exactly
that reason. Read `getBoundingClientRect()` through `page.evaluate` instead.

The first test runs on the real clock and deliberately asserts nothing about _which_ fact is shown.
Everything calendar-related instead pins the clock with `page.clock.setFixedTime` under
`timezoneId: 'Europe/Berlin'`, which is what lets those tests name concrete dates. Keep the two
apart: the unpinned test is the only one that proves the page works on a clock nobody chose.

[src/lib/server/facts.spec.ts](src/lib/server/facts.spec.ts) parses the **real** facts file, not just
fixtures, and that test runs in the gate. It is what stops a typo pushed from GitHub's web editor
from deploying green and taking the site down; verified to fail, naming the bad key. Do not weaken
it to a fixture. It also renders every entry, and since `renderFact` measures every image, that
catches both a mistyped path and an LFS pointer left behind by a checkout without `lfs: true` — the
one failure mode that would otherwise surface only in `pnpm build`. The same file
tests `factText`, the search's and the description's text: no markup, no link target, alt texts
padded apart. Verified by mutation for the padding and for a link's target.

## The look is GitHub's Primer

Since October 2026 the site follows Primer, the design system of GitHub's product. Primer Brand, the
marketing one, is staff-only and unlicensed, so it was never an option. None of Primer's own packages
is installed, and that was decided, not overlooked: `@primer/css` is in maintenance mode, and its
README sends everyone to Primer React or the Rails components, neither of which a Svelte site can
use.

- **The colors are Primer's variables under Primer's names, copied into
  [layout.css](src/routes/layout.css)** from `@primer/primitives` 11.10.0, light and dark, and used
  as `text-(--fgColor-muted)`. Importing the package's theme files instead would have shipped about
  28 KB of gzipped CSS to every first visit for the few dozen values the site uses, because a theme
  file holds about 960 and cannot be trimmed. Accepted limitation: they change only when someone
  copies them again; the comment above them names the two source files. Tailwind's palette is
  switched off (`--color-*: initial`), so a leftover `sky-600` generates nothing rather than a color
  from another design system.
- **Dark mode follows the visitor's setting** through `prefers-color-scheme`, with
  `color-scheme: light dark` on `:root` so form controls and scrollbars follow too. Nothing offers a
  switch: remembering the choice would need storage, which the Datenschutz page rules out. `follows
a … color scheme` checks the canvas in both.
- **Fact and legal text get GitHub's Markdown look**, `.markdown-body` in layout.css, after
  `github-markdown-css` 5.9.0 but only for what the entries and the legal pages use — paragraphs,
  links, emphasis, images, blockquotes and `h2` — plus lists and inline code, which nothing uses
  yet but which Preflight would otherwise strip to bare text. Accepted limitation: anything else
  CommonMark can produce renders unstyled, and the upgrade path is that package. It replaced
  `@tailwindcss/typography`, and `@tailwindcss/forms` went with it, since the one input is styled by
  hand. Links in it are always underlined, as Primer asks of a link in running text: the accent is
  too close to the text color to tell the two apart by color alone.
- **The font is Mona Sans, self-hosted** from [src/lib/assets/fonts/](src/lib/assets/fonts/) with
  its OFL license beside it: Google Fonts' latin and latin-ext variable subsets, split by
  `unicode-range` exactly as Google serves them, so a German page downloads only the 40 KB latin
  file, which the layout preloads. Same-origin, so the Datenschutz page's „keine externen
  Schriftarten“ still holds. It has no U+202F and no U+2009, so those come from the next font in the
  stack (see the no-break spaces above), as do the few Cyrillic, Hebrew and Japanese words in the
  archive — the same fallback github.com relies on.
- **Every icon is an Octicon, inline** in [IconButton.svelte](src/lib/IconButton.svelte): 16 px
  paths copied from `@primer/octicons` 19.40.0, which is MIT. Primer has no shuffle icon, so the
  random fact is the `dice`.
- **Every icon-only control is an IconButton** — the four arrows, the search button, the dice and the GitHub link —
  and names itself in a tooltip: a `popover="hint"` in the top layer, anchored to its control by
  `togglePopover({ source })` and `position-area`. Checked in October 2026: `hint` is complete from
  Chrome 151 and Firefox 153 and exists only in Safari's Technology Preview, so Safari treats it as
  `manual` and the tooltip's own Escape handler covers what `hint` would do; the anchoring needs
  Chrome 133, Firefox 147 or Safari 26, and without it `@supports` hides the tooltip rather than
  leave it stranded mid-screen — the `aria-label` names the control either way. The listeners sit on
  a wrapper round control and tooltip, so a pointer moving onto the tooltip keeps it up, as WCAG
  1.4.13 asks, and a click on it presses nothing. Mouse only, and focus only through
  `:focus-visible`: a tap would leave it standing, and a click is not a question. The test,
  `names an icon button on hover and on keyboard focus`, fails with the wrapper's handlers removed,
  with the anchor removed — through its position check — and with the Escape handler removed,
  which it exercises by turning the popover `manual` first, since Chromium closes a `hint` one by
  itself.
- **Two departures from Primer's defaults, both for accessibility.** The search box's border is
  `--borderColor-emphasis` rather than Primer's `#d1d9e0`, which is 1.43:1 against white where WCAG
  wants 3:1 for the edge of a control; the emphasis color is 3.45:1 on white and 3.24:1 on the header,
  3.57:1 and 3.87:1 in dark. And github.com's `/` shortcut to the search is left out: a single-key
  shortcut fails WCAG 2.1.4 unless it can be switched off, and the switch would need storage.
- **`<svelte:element>` costs 2.8 KB of runtime, gzipped.** Measured in October 2026, on a header
  that briefly switched its name between `<h1>` and `<p>` with one; an `{#if}` round a snippet does
  the same for nothing. Measure before reaching for it.

## Misc

- Tailwind v4 — configured via CSS (`@import` and `@theme` in [src/routes/layout.css](src/routes/layout.css)),
  no `tailwind.config.js` and no plugins. Its palette is switched off and `sm` is Primer's 544 px;
  see "The look is GitHub's Primer". Prettier sorts classes and
  is pointed at that stylesheet, so run `pnpm format` after touching class lists. One base rule lives
  in that file as well: v4's Preflight dropped v3's `cursor: pointer` on buttons, leaving nothing on
  the page looking clickable, so `button:not([aria-disabled='true'])` puts the hand back. The
  exclusion is the point: a bounded month arrow is only `aria-disabled` and stays focusable, and
  without it the inert control offers the hand. No button on the site is natively `disabled`; add
  one and it needs `:not(:disabled)` here too, which the rule carried while the site's title was such a
  button. The bounded fact arrows are links without an `href`, whose cursor is `auto` — a text
  cursor over the icon — so IconButton sets `aria-disabled:cursor-default` itself. `shows
the hand only over what actually does something` covers both arrow kinds.
- The facts file is **deliberately not** prettier-ignored (only `/static/` is). Prettier has to parse
  YAML to format it, so `pnpm lint` rejects a facts file that is syntactically broken — one step
  earlier than the parse test, and a second independent signal. Prettier is silent on duplicate or
  mis-typed date keys; those are the parse test's job. Reformatting is purely cosmetic — verified
  that block scalars, quote styles and escape sequences all round-trip to identical parsed values.
  The cost accepted for this: a web-editor edit whose whitespace differs from Prettier's preference
  fails the gate and blocks the deploy until someone runs `pnpm format`.
- [README.md](README.md) is **in German** and aimed at whoever maintains the facts: how to add an
  entry, the YAML rules, the commands. Architecture and rationale belong here in CLAUDE.md, not
  there — keep the two from drifting into duplicates.
- `.claude/settings.json` enables the official `svelte@svelte` plugin (Svelte 5 / SvelteKit docs and
  skills) — prefer its guidance over recalled Svelte 4 patterns.
