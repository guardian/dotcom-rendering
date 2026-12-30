# Puzzle Page

## Hub section views

On the web Puzzles Hub, Ophan receives one `CONTAINER` event with action
`VIEW` per section per page view when at least 10% of its area is in the
viewport in a visible tab. This lets tall sections count on small screens.
A section can register on initial load. Scrolling back or returning to the
tab does not count it twice.

The component ID matches the existing card click component, for example
`puzzles-hub:word-games:daily`. The labels `container-id:word-games:daily`
and `position:2` identify the nested section and its one-based position in
rendered document order. Nested sections count separately, as do the Hub's
useful links. Ads and omitted sections do not occupy positions.

Join views and clicks by page view and section path. For example, the
archive menu for that section uses `puzzles-archive-menu:word-games:daily`.
The existing `clickLinkNames` identify the selected card or archive item.
These links continue to use Ophan's automatic click tracking.

## Hub scroll depth

The Web Hub reports Ophan `interaction` events with component
`puzzles-hub-scroll-depth` and string values `25`, `50`, `75`, `100`.
Each reached milestone is recorded once per pageview; use the highest value as
that pageview's maximum observed depth bucket, not an exact percentage.

Depth is the bottom of the viewport divided by the current document height,
including header and footer. Initial viewport coverage counts, so short pages can
reach 100% without scrolling. Measurements are batched to animation frames on
scroll/resize and visibility/page restoration; hidden documents are ignored.
Previously reported buckets remain reported if late content changes the height.
Archive and game pages are excluded.

## Game-page interaction context

PDF, print and share/copy controls append labelled puzzle context to the existing
Ophan `data-link-name`; the `clickComponent` and number of events are unchanged.
For example:

```text
puzzles | print-request | slug-sudoku-easy | date-2026-11-09 | provider-amuselabs
puzzles | share-attempt | copy | ArticleMeta | slug-quick | date-2026-11-08 | provider-guardian-crossword
```

For iframe pages, slug/provider come from `PuzzleConfig` and date from
`instance.puzzleDate`. For crossword pages, slug is the `crosswordType` series
identifier, date is the crossword data timestamp's UTC calendar date, and provider
is `guardian-crossword`. Iframe providers are `amuselabs`, `wordiply`, `moviegrid` or `pzlr`.
Missing/invalid dates are omitted, never inferred from the URL or today's date.
Controls without context retain their existing tracking names.

The labelled values are transmitted within an entry of the existing
`clickLinkNames` array, not new structured Ophan fields. This identifies the source puzzle for host-page actions only.

## Embedded game events

Ophan receives `CONTAINER` component events with the public game path in
`value` and the existing `puzzleTypeL1`, `puzzleTypeL2` and `puzzleTypeL3`
labels. The events exclude provider URLs, reader IDs and shared results.

- `puzzles-game-open` (`VIEW`) records one opening per game on the page,
  including direct visits and blocked attempts. It includes `allowed_to_play`
  when known. The existing game lookup supplies the initial status.
  `not-started`, `in-progress` and `completed` map to `state:started`,
  `state:resumed` and `state:completed` respectively. Missing or unrecognised
  status leaves the label absent. An open alone does not establish play.
- `puzzles-game-complete` (`DETECT`) records a finish once, independently of
  saving progress. A game already marked completed on opening is excluded.
- `puzzles-game-copy` and `puzzles-game-share` (`CLICK`) identify the in-game
  action the reader chose. A Share that falls back to copying counts as one
  Share. The host page controls keep their separate link tracking.

When the outcome is known, open, finish, copy and share events carry
`is_complete:true` for a solved puzzle or `is_complete:false` for a new or
unfinished one. An unknown outcome leaves the label absent. Count new finishes
using `puzzles-game-complete` because reopening or sharing a solved puzzle can
also report `is_complete:true`.

Only messages from the current iframe window and expected origin are accepted.

- **Sudoku and Word wheel (AmuseLabs)** can replay `PUZZLE_COMPLETE` on load,
  so a new finish requires an interaction in the frame. Finding the last word
  via `PUZZLE_PROGRESS` also counts. Incorrect solutions are ignored. The web
  integration has no confirmed copy or share message for these games.
- **Film Reveal and On the Ball (MovieGrid)** send `end_game` for a finish,
  including a confirmed Give up, even without a guess. They also send
  `copy_game` and `share_game`. The loading signal `start_game` adds no open.
  Neither `end_game` alone nor a saved MovieGrid status of `completed` proves
  a solve. A correct player guess confirms an On the Ball solve for the finish
  and subsequent result actions. A single correct film only fills one cell,
  so Film Reveal leaves the outcome unknown at the end of the game.
- **Wordiply** has open tracking only. The current web integration has no
  confirmed message for a finish, copy or share.

## Web crossword tracking

The web crossword reports one `puzzles-game-open` (`VIEW`) with its public path in
`value`, puzzle type labels and `allowed_to_play` when known. A blocked reader has
no board metrics. A playable crossword reports the restored board on open, sends
`puzzles-game-pause` (`DETECT`) when active play is interrupted, and sends
`puzzles-game-complete` (`DETECT`) once when an edit makes the board correct.
Reopening a solved grid only records the open. Revealing the last answer can
also make a grid correct. The reveal action is tracked separately.

- `filled_cells` counts answer cells containing a letter. An intersection counts once.
- `completed_clues` counts fully filled entries in both directions, including incorrect answers.
- `is_complete` indicates grid correctness. Omit it if the solution is unavailable.
- `time_elapsed` is cumulative in whole seconds per crossword path in this browser.
  Start on the first interaction or edit. Pause on a hidden tab or page exit,
  resume on return and stop on completion. Clear All starts a new attempt.
  Store milliseconds on pause and completion. If storage is unavailable, the
  timer still works within the visit. Do not sum snapshots across events.

Explicit actions use `puzzles-crossword-<action>` (`CLICK`). Clue actions carry
`clue_id` (for example `5-down`). Cell selections and direction changes also
carry zero-based `x`, `y` and `direction`. Actions requiring confirmation are
recorded only after confirmation. Existing link tracking remains separate.
The Ophan payload excludes letters, solutions, raw keys and anagram input.
No event depends on a successful progress save.

## Puzzles API URL resolution

Frontend fetches dated puzzles with `GET /game?puzzleType=...&date=YYYY-MM-DD`
and passes `gameUrl` to `PuzzleIframe`. After authentication resolves, DCR fetches
the reader's URL through frontend's game proxy.

- Both providers keep the API's `uid` unchanged, even when signed out.
- DCR never substitutes `legacy_identity_id` or reads `puzzle_id` itself.
- Both receive `darkMode=0|1`; MovieGrid also receives `platform=web`.
- PZLR keeps the API's URL, the same one the apps load directly, including
  `game`, `game-tenant`, `game-series`, `game-level` and `game-user-id`. DCR
  moves it to PZLR's `/iframe` path, which PZLR requires for iframe embeds, and
  adds `game-dark=true|false`.

All providers receive `guardian-puzzle-context`. Authentication changes refresh
the API URL and reset the iframe's progress adapter. Guest progress is not imported
into an account.

The local URL builders described below remain a compatibility fallback for older
frontend payloads without `gameUrl`. New frontend pages always supply the API URL
or return 404/502 before rendering. Deploy this DCR support before the frontend change.
MovieGrid pages require `instance.gameUrl`; missing or blank URLs return 404.
DCR never derives MovieGrid puzzle URLs or IDs.
MovieGrid's `copy_game` and `share_game` messages are handled by the parent page,
using the existing native-share/clipboard approach. Actions require the expected
provider origin and this iframe's window, independently of progress identity.
PZLR pages also require `instance.gameUrl`, and DCR never derives their URLs.
Each PZLR page loads `https://scripts.puzzlr.net/iframe-resize.js` once, which sizes
the iframe to the game. The frame's per-slug `min-height` only reserves space while the game
loads: it drops once the game sends its first `resize`, so a shorter game leaves no gap. The iframe allows `autoplay; clipboard-write; web-share`, matching
PZLR's CMS embed code; the share button needs the last two. A `puzzlr:error` from the page's own PZLR iframe (origin
`https://game.puzzlr.net`) replaces the iframe with the usual error message.
`game-analytics-consent` is not sent yet, so PZLR uses its counters tier.
For local interaction testing, open `/PuzzlePage/http://localhost:9001/<game-path>`
on DCR's port 3030 so the iframe island can load its JavaScript from the same origin.

Hub progress enrichment also preserves crossword `gameUrl` values exactly, including
absolute links and dated Genius article paths. Other puzzle card destinations are unchanged.

Archive calendars re-fetch the selected month when restored from the browser's
back/forward cache. Hub cards and recommendation rails also refresh their progress,
so recently saved completion ticks appear without a manual reload.

The archive sign-in prompt uses `data-component="puzzles-archive-sign-in"` and
`data-link-name="puzzles | archive | sign-in"` for standard Ophan click capture.
This measures link activations, not completed authentication; the existing sign-in
destination and authentication behaviour are unchanged.

Film Reveal and On the Ball are available to every reader. Hub cards, game pages
and trivia archives do not require experiment participation.

## Sponsorship

Frontend owns configuration and precedence; DCR renders resolved branding for `editionId` without
inheriting sponsors. See [frontend's guide](https://github.com/guardian/frontend/blob/main/docs/puzzle-page.md#sponsorship)
for fields, activation and rollout rules.

| Surface              | Branding path                                                  |
| -------------------- | -------------------------------------------------------------- |
| Hub (`/PuzzlesPage`) | `commercialProperties[editionId].branding`                     |
| Container            | `layout.containers[].commercialProperties[editionId].branding` |
| Game (`/PuzzlePage`) | `commercialProperties[editionId].branding`                     |

The maps use `Partial<CommercialProperties>` and the shared article schema. Missing properties,
an empty map or no matching edition means unsponsored; unknown editions and malformed branding
are rejected. Containers must be top-level `featured` or `standard` sections (including default);
nested, `ad` and `supporting` sponsorship is rejected. Normal section visibility still applies.

Example payload excerpt (not a complete request):

```json
{
	"editionId": "AU",
	"commercialProperties": {
		"AU": {
			"branding": {
				"brandingType": { "name": "sponsored" },
				"sponsorName": "Example sponsor",
				"logo": {
					"src": "https://example.com/logo.png",
					"dimensions": { "width": 200, "height": 100 },
					"link": "https://example.com",
					"label": "Supported by"
				},
				"aboutThisLink": ""
			},
			"adTargeting": []
		}
	}
}
```

Frontend maps `logo.darkSrc` to `logoForDarkBackground` and missing `aboutUri` to an empty
`aboutThisLink`. Raw configuration blocks are not rendering inputs. Crosswords retain their
article flow; this configuration does not enable archive sponsorship.

### Presentation and tracking

- Sponsorship remains visible to ad-free readers.
- Hub branding selects sponsored artwork and hides the first section's top rule. Container branding
  does not change the header.
- Hub/game About links require a non-empty URL; containers never show an About link.
- Games use `ArticleMeta`, a 140px logo-width cap and the puzzle light/dark text palette. When dark
  mode is enabled, `logoForDarkBackground` can replace the normal logo. Hub/container lockups use
  `logo.src` in both modes.
- Logo links use `rel="nofollow"`, an accessible sponsor name and `getOphanComponents`: the tracking
  prefix is `front-container` for hub/containers and `article-meta` for games.

### Sponsorship checks

From the `dotcom-rendering` sub-directory:

```sh
pnpm exec jest src/model/validate.puzzlesPage.test.ts src/model/validate.puzzlePage.test.ts \
  src/layouts/PuzzlesLayout.test.tsx src/layouts/PuzzlePageLayout.test.tsx \
  src/components/PuzzlesDirectory.test.tsx
pnpm exec playwright test playwright/tests/puzzles.sponsorship.e2e.spec.ts --output=/tmp/puzzles-sponsorship-results
```

Browser tests use fixtures to cover edition targeting, ad-free readers, About links and Ophan
clicks; game clicks wait for the `Branding` island to hydrate. Frontend tests cover precedence.
For live QA, use the GET proxy below with real frontend/API data and inspect both UI and JSON.
Use a separate test output directory to preserve screenshots; never commit demo sponsors.

## What is implemented

Puzzle Page is a single, generic page template for the Guardian's
**iframe-based** puzzles (sudoku, word games, etc.). **dotcom-rendering
(DCR) owns the whole thing on the rendering side**: the `POST /PuzzlePage`
endpoint, the `PuzzleConfig` registry that decides how each puzzle behaves
and renders, and the `PuzzlePageLayout` layout/styling. The `frontend`
(Play/Scala) repo is responsible for fetching/assembling per-instance
content and POSTing it to this endpoint as JSON. See the `frontend` repo's
`docs/puzzle-page.md` (formerly `docs/game-page.md`; its standalone
`GamePageController` no longer exists either, having been merged into
`PuzzlesPageController` there) for the exact JSON payload it sends and how
to wire up a new puzzle from the content-fetching side.

**Crosswords are explicitly out of scope**, by product decision, and remain
entirely on their existing, separate `/crosswords/*` flow
(`ArticleDesign.Crossword` / `src/layouts/CrosswordLayout.tsx` / the generic
Article pipeline). That flow is unrelated to Puzzle Page and is not
described further in this file.

Readers reach individual puzzles through frontend's dated public URLs, for example
`/puzzles-and-games/logic-puzzles/sudoku-easy/YYYY-MM-DD` and
`/puzzles-and-games/word-games/word-wheel/YYYY-MM-DD`. Dateless routes redirect to the relevant
archive. The hub remains at `/puzzles-and-games`; DCR's rendering endpoint is `/PuzzlePage`.

### Supported puzzle set

The `PuzzleConfig` registry (`src/model/puzzles/puzzleConfigs.ts`) currently
contains 13 slugs, all rendered via the generic sandboxed
`PuzzleIframe.island.tsx` component:

| `slug`                  | `puzzleGroup`   | provider               |
| ----------------------- | --------------- | ---------------------- |
| `sudoku-easy`           | `logic-puzzles` | AmuseLabs              |
| `sudoku-medium`         | `logic-puzzles` | AmuseLabs              |
| `sudoku-hard`           | `logic-puzzles` | AmuseLabs              |
| `sudoku-killer`         | `logic-puzzles` | AmuseLabs              |
| `word-wheel`            | `word-games`    | AmuseLabs              |
| `wordiply`              | `word-games`    | bespoke (wordiply.com) |
| `film-reveal`           | `trivia`        | MovieGrid              |
| `on-the-ball`           | `trivia`        | MovieGrid              |
| `wordbox`               | `word-games`    | PZLR                   |
| `colour-connect-easy`   | `logic-puzzles` | PZLR                   |
| `colour-connect-medium` | `logic-puzzles` | PZLR                   |
| `colour-connect-hard`   | `logic-puzzles` | PZLR                   |
| `impostors`             | `trivia`        | PZLR                   |

The `trivia` group uses the public `trivia-and-quizzes` route and archive category.
Codeword, futoshiki and suguru remain outside the registry.
**`iframe` is a discriminated union keyed by `provider`
(`PuzzleProvider = 'amuselabs' | 'wordiply' | 'moviegrid' | 'pzlr'`), each entry holds only the
minimal, provider-specific identity data needed to build its iframe URL,
not a pre-baked final URL string.** AmuseLabs entries carry a `set`
identifier (e.g. `'guardian-sudoku-easy'`, `'guardian-killer-sudoku-medium'`);
Wordiply carries its `baseUrl`; MovieGrid and PZLR rely entirely on the API URL.
Building the actual URL, including which
query params a given provider does or doesn't accept, is the job of a
per-provider strategy module, `src/lib/puzzleIframeUrl.ts`, not this
registry:

- `buildAmuseLabsUrl(config, context)` builds `set`/`embed=1`/`idx=1` (or `id=` when a puzzle date is given, see Open questions),
  then conditionally `uid` (only when signed in, confirmed against the
  native apps' real AmuseLabs integration) and always `darkMode=0|1` (a
  plain literal query value, also confirmed, unlike `uid` this is never
  conditionally omitted).
- `buildWordiplyUrl(config, context)` returns `config.baseUrl` unmodified,
  deliberately minimal pending confirmation of what query params Wordiply
  actually supports (none today).
- `resolvePuzzleIframeUrl(config, context)` dispatches on
  `config.iframe.provider` to the right builder, and is the single entry
  point callers should use. It is exhaustively type-checked (a `never`
  check in the switch's default branch), so adding a new `PuzzleProvider`
  to the union without also adding its builder is a compile error, not a
  silent runtime gap.

This replaces an earlier design that blindly applied the same query
params (`uid`, and DCR's own `guardian-puzzle-context` JSON blob) to
every provider regardless of what it actually supports. That was
fragile, and already conceptually wrong even though harmless in practice
with only 2 V0 providers (one of which happens to ignore unknown params).
It also replaces an even earlier design where every AmuseLabs-hosted
entry's URL was built from one shared template, substituting DCR's own
`slug` in for AmuseLabs' `set=guardian-*` query param, a real, live bug:
nothing guarantees a provider's own naming convention matches our
internal slug, and it already silently didn't for `sudoku-killer` (its
real, confirmed AmuseLabs `set` is `guardian-killer-sudoku-medium`, not
`guardian-sudoku-killer`, a different word order plus an unexplained
"-medium" suffix that is genuinely part of the real, working identifier).
Every AmuseLabs entry's `set` is now written out independently in the
registry, confirmed against the native Android/iOS apps' own real,
working AmuseLabs integration, so a future change to one entry can never
silently or accidentally affect another.

`guardian-puzzle-context` (DCR's own JSON-encoded context blob, unrelated
to any one provider) deliberately stays **outside** this per-provider
strategy: it is applied uniformly to every provider regardless of
`iframe.provider`, by `buildPuzzleIframeSrc` in
`PuzzleIframe.island.tsx`, layered on top of whatever
`resolvePuzzleIframeUrl` already resolved. This is DCR's own additional
channel, not a provider-specific mechanism, providers that don't
understand it simply ignore it, so it is correctly generic where `uid`/
`darkMode` are correctly provider-specific.

### Hitting it locally

Start the dev server (from the `dotcom-rendering` sub-directory):

```
make dev
```

This starts webpack-dev-server on `http://localhost:3030`
(`webpack/webpack.config.dev-server.js`).

`src/server/handler.puzzlePage.web.ts` validates the body
(`validateAsPuzzlePageType`), looks up the `PuzzleConfig` for the request's
`slug` (`404` if unknown), and only then renders.

Generate fixture JSON for every slug using the `tsx` devDependency (no
extra install needed) and `fixtures/manual/puzzlePage.ts`'s
`createPuzzlePage`/`puzzlePageFixtures`:

```
cat > /tmp/dump-puzzle-fixtures.ts <<'EOF'
import * as fs from 'fs';
import { puzzlePageFixtures } from './fixtures/manual/puzzlePage';

fs.mkdirSync('/tmp/puzzle-fixtures', { recursive: true });
for (const [slug, page] of Object.entries(puzzlePageFixtures)) {
  fs.writeFileSync(`/tmp/puzzle-fixtures/${slug}.json`, JSON.stringify(page, null, 2));
}
console.log('wrote', Object.keys(puzzlePageFixtures).length, 'fixtures to /tmp/puzzle-fixtures');
EOF
pnpm exec tsx /tmp/dump-puzzle-fixtures.ts
```

Production `/PuzzlePage` accepts a JSON `POST`. The development server also supports a browsable
GET proxy that fetches real JSON from frontend, so screenshots do not require a fixture or hidden
Playwright request interception. With frontend on port 9000, for example:

```text
http://localhost:9000/puzzles-and-games/word-games/word-wheel/2026-10-26.json?_edition=AU
```

Replace the date with a game available in the selected API environment. The hub equivalent uses `/PuzzlesPage/`
before the frontend hub URL.

For fixture-based testing, POST the generated JSON directly:

| `slug`          | local command                                                                                                                          |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `sudoku-easy`   | `curl -i -X POST http://localhost:3030/PuzzlePage -H "Content-Type: application/json" --data @/tmp/puzzle-fixtures/sudoku-easy.json`   |
| `sudoku-medium` | `curl -i -X POST http://localhost:3030/PuzzlePage -H "Content-Type: application/json" --data @/tmp/puzzle-fixtures/sudoku-medium.json` |
| `sudoku-hard`   | `curl -i -X POST http://localhost:3030/PuzzlePage -H "Content-Type: application/json" --data @/tmp/puzzle-fixtures/sudoku-hard.json`   |
| `sudoku-killer` | `curl -i -X POST http://localhost:3030/PuzzlePage -H "Content-Type: application/json" --data @/tmp/puzzle-fixtures/sudoku-killer.json` |
| `word-wheel`    | `curl -i -X POST http://localhost:3030/PuzzlePage -H "Content-Type: application/json" --data @/tmp/puzzle-fixtures/word-wheel.json`    |
| `wordiply`      | `curl -i -X POST http://localhost:3030/PuzzlePage -H "Content-Type: application/json" --data @/tmp/puzzle-fixtures/wordiply.json`      |
| `film-reveal`   | `curl -i -X POST http://localhost:3030/PuzzlePage -H "Content-Type: application/json" --data @/tmp/puzzle-fixtures/film-reveal.json`   |
| `on-the-ball`   | `curl -i -X POST http://localhost:3030/PuzzlePage -H "Content-Type: application/json" --data @/tmp/puzzle-fixtures/on-the-ball.json`   |

The same command works for `wordbox`, `colour-connect-{easy,medium,hard}` and `impostors`.
All thirteen should return `200`. MovieGrid fixtures use illustrative `example.com`
URLs; replace `instance.gameUrl` with an API response to preview the real game.
PZLR fixtures load today's real game, without a level or a signed-in reader.
Other fixtures hydrate into a sandboxed iframe pointed at the resolved provider URL. An unknown slug (or a known slug renamed
to something else in the request body) returns `404`.

### How to configure/add a new puzzle

Both steps are config-only. The layout does not need any changes for a new
iframe-based slug already using a supported provider:

1. Add a new key to `src/model/puzzles/puzzleConfigs.ts`'s `puzzleConfigs`
   record (`slug`, `puzzleGroup`, `iframe`, `shareEnabled`, `printEnabled`,
   `hasArchive`, `title`, `description`, optional `image`).
   **`printEnabled` is currently `true` only for the 4 sudoku entries, by
   explicit product decision (PR #16700 review): existing readers rely on
   printing to play Sudoku, since there isn't really another way to do
   that on the web, and the current static Sudoku page is being retired
   once V0 ships. No other puzzle currently needs print.** Don't default a
   new entry to `printEnabled: true` without a similarly explicit product
   reason, see `PuzzleConfig.printEnabled`'s doc comment.
   What `iframe`
   needs depends on the provider:
    - **Another AmuseLabs-hosted puzzle** (the common case): reuse the
      `amuseLabsPuzzle(slug, puzzleGroup, title, description, set, printEnabled)`
      helper, supplying that puzzle's own confirmed AmuseLabs `set`
      identifier and whether it should show the print button (see above).
      `buildAmuseLabsUrl` (`src/lib/puzzleIframeUrl.ts`) is reused
      automatically, no new builder needed. **`set` must be confirmed
      against the actual provider (or a source that has itself confirmed
      it, e.g. the native apps' own working integration), not derived
      from `slug` or copied from another entry.** Never assume AmuseLabs'
      own naming convention matches our internal slug: the killer-sudoku
      incident is a direct, confirmed example of that assumption silently
      being wrong.
    - **A genuinely new provider**: needs its own
      `PuzzleIframeConfig` union variant, its own builder function in
      `src/lib/puzzleIframeUrl.ts`, and a new case in
      `resolvePuzzleIframeUrl`'s dispatcher (the `never` exhaustiveness
      check will fail to compile until this is done). This is a new,
      additive strategy, not a blind copy-paste of `buildAmuseLabsUrl`'s
      logic, a new provider's confirmed query param support may differ
      (see the iframe URL strategy description in "The V0 puzzle set"
      above).
      `validatePuzzleConfigs` runs once at module load and throws
      immediately if the entry is malformed (mismatched `slug`, unknown
      `puzzleGroup`, an invalid provider-specific `iframe` config, empty
      `title`/`description`, or a present-but-empty `image`).
      **Write real, curated copy for `title`/`description`**, sourced from
      the product team's SEO spreadsheet for that puzzle (see "SEO" below for
      the exact `{date}` templating mechanism). It becomes the page's
      `<title>` and `<meta name="description">` and their derived Open
      Graph/Twitter equivalents, don't copy-paste one template string across
      entries with only the slug swapped in.
2. Nothing else changes on the DCR side: `PuzzlePageLayout.tsx` passes the
   resolved `puzzleConfig` straight to `PuzzleIframe`, which resolves the
   iframe URL itself (client-side, since it needs the reader's live
   sign-in/dark-mode state, see "User/context info passed to the puzzle
   iframe" below). The only thing needed from `frontend` is a request whose
   `slug` matches the new registry key exactly (see the `frontend` repo's
   `docs/puzzle-page.md`).

### SEO: title, meta description, Open Graph, Twitter card

Each `PuzzleConfig` entry carries `title` and `description` templates
(sourced verbatim from the product team's SEO spreadsheet, confirmed
against per-field character budgets, title max 60 characters, description
max 157 characters, both accounting for the date's length) and an
optional `image` (a full preview/share image URL). Both `title` and
`description` may contain a `{date}` placeholder token, substituted at
render time with `instance.puzzleDate` formatted as a short "d MMM yy"
date (e.g. `"2026-09-15" -> "15 Sep 26"`, via `formatPuzzleDateShort` in
`src/lib/puzzleDate.ts`, deliberately distinct from `formatPuzzleDate`'s
long, human-readable on-page display form, e.g. "15 September 2026").
For example, `sudoku-easy`'s `title` template
`"Easy sudoku {date} - logic puzzle | The Guardian"` resolves, for
`puzzleDate: "2026-09-15"`, to
`"Easy sudoku 15 Sep 26 - logic puzzle | The Guardian"`. If `puzzleDate`
is absent, the placeholder and any now-redundant surrounding
whitespace/punctuation are tidied up automatically (see
`resolvePuzzleTitle`/`resolvePuzzleDescription`'s implementation), rather
than leaving a literal double space or a stray space before a full stop.

`render.puzzlePage.web.tsx` derives the page's SEO metadata from these via
a small, pure, directly-unit-tested function,
`buildPuzzlePageMetaData(puzzleConfig, puzzleDate)`
(`src/server/render.puzzlePage.web.test.ts`):

- The resolved `title` becomes the page's `<title>` tag.
- The resolved `description` becomes the page's
  `<meta name="description">` (previously hardcoded to `''`, which
  silently fell back to DCR's generic, site-wide description, a real SEO
  gap, since a generic/absent description risks Google or social previews
  auto-generating a snippet from page content instead of showing clean,
  curated copy).
- `openGraphData: { 'og:title': title, 'og:description': description }`,
  plus `'og:image': image` **only when `puzzleConfig.image` is set**.
- `twitterData: { 'twitter:title': title, 'twitter:description': description }`,
  plus `'twitter:image': image` **only when `puzzleConfig.image` is set**.

**`webTitle` (the plain string `frontend` sends, e.g. `"Sudoku (easy)"`)
is _not_ used for the `<title>` tag or `og:title`/`twitter:title` any
more.** It has no date and no SEO suffix, so it can't satisfy the
spreadsheet's exact copy. Investigating its other uses in the render
pipeline before this change confirmed exactly one other real use:
`PuzzlePageLayout.tsx` still passes `webTitle` to `ShareButton.island.tsx`
for the share button's pre-filled share text/subject (native share sheet
title/text, email subject line), which is unrelated to SEO metadata and
is unaffected by this change. `webTitle` remains a required field in the
`FEPuzzlePageType` contract for that reason.

**When `image` is unset, `og:image`/`twitter:image` are omitted entirely**
(not sent empty, not defaulted to a placeholder). `htmlPageTemplate`'s
`generateMetaTags()` only emits a `<meta>` tag for keys actually present in
the object it's given, so an absent key simply produces no tag. This is a
deliberate, confirmed decision, not an oversight: **DCR has no site-wide
default/fallback share image anywhere** for pages without one (checked
`frontend`'s `MetaData.opengraphProperties`/`SimplePage`, no image is set
by default there either, only via explicit per-page overrides), so an
unset `image` here matches existing sitewide behaviour rather than needing
a new default asset. **None of the 6 current V0 puzzles have a real image
configured.** This is a placeholder capability for whenever real,
licensed preview images are provided by the team, not filled in as part of
adding the field.

Puzzle Page has no separate source of Open Graph/Twitter copy (unlike
Article, where `frontend` sends its own `openGraphData`/`twitterData`), so
these are derived directly from `title`/`description`/`image` rather than
requiring bespoke copy per field.

**Target search terms are documented, not implemented as a meta tag.**
The product spreadsheet also includes a "Search terms" column per puzzle
(e.g. for `word-wheel`: "daily word wheel, word wheel puzzle, word wheel
online, word wheel game, guardian word wheel, word wheel for today,
guardian word wheel today"). This is content/SEO-strategy reference, the
search terms the copy should naturally support, not a literal meta tag:
major search engines ignore `<meta name="keywords">` entirely today, so it
provides no real SEO benefit. Each puzzle's search-term list is recorded
as a code comment directly above its registry entry in
`puzzleConfigs.ts`, for content-team/future-maintainer traceability, and
is **not** rendered as a `<meta name="keywords">` tag anywhere.

**Crawl/index behaviour already matches the product requirement (no code
change needed).** The spreadsheet asks for all 6 V0 puzzle pages to allow
robots.txt and be indexed. `htmlPageTemplate.ts`'s `doNotIndex()` only
forces `noindex` outside `PROD`, or for canonical URLs containing
`tracking/commissioningdesk` (an unrelated, allow-listed exception for a
couple of specific URLs). None of the 6 puzzle pages' canonical URLs match
that pattern, so none of them hit the `noindex` branch in production;
they are indexed normally, as required.

**Out of scope for this registry, not implemented:** the product
spreadsheet includes SEO copy for several other pages, the Puzzles & Games
hub page, a "Word games" landing page, a "Logic puzzles" landing page, a
"Trivia and quizzes" landing page, a generic "Sudoku" landing page, and
Crosswords/Word games/Logic puzzles archive pages. None of these pages
exist in this codebase yet (no routes, no controllers), some are
explicitly future V1/V2 work per the rollout plan (see "Feature-tier
rollout gating" below). Their SEO copy is not implementable here until
those pages are actually built (elsewhere, e.g. the separate, existing
Puzzles Hub feature for the hub page, or future archive/landing page
work), this doc note exists so that work isn't discovered as a surprise
gap later.

### The `FEPuzzlePageType` request contract

`POST /PuzzlePage` validates the body against `FEPuzzlePageType`
(`src/types/puzzlePage.ts`, validated by `validateAsPuzzlePageType` in
`src/model/validate.puzzlePage.ts`):

| Field                              | Type                                                      | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ---------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `id`                               | `string`                                                  | Any stable identifier for the page instance.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `slug`                             | `string`                                                  | Looked up in the `PuzzleConfig` registry; unknown slug → `404`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `webTitle`                         | `string`                                                  | Used for the share button's pre-filled share text/subject only. **Not** used for the `<title>` tag or `og:title`/`twitter:title` (see "SEO" above), those come from the resolved `PuzzleConfig.title` instead.                                                                                                                                                                                                                                                                                                                                                                       |
| `config`                           | `ConfigType`                                              | Same shape frontend sends for `/Article`, `/PuzzlesPage`, etc. Only checked for a `serverSideABTests: Record<string, string>` shape, content otherwise unused (no AB gate today).                                                                                                                                                                                                                                                                                                                                                                                                    |
| `nav`                              | `FENavType`                                               | Same shape as other routes.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `pageFooter`                       | `FooterType`                                              | Same shape as other routes.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `canonicalUrl`                     | `string`                                                  | Canonical link tag.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `editionId`                        | `EditionId` (`'UK' \| 'US' \| 'AU' \| 'INT' \| 'EUR'`)    | Validated against the known edition set.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `instance.title`                   | `string` (required)                                       | Rendered as the page `<h1>` and the iframe `title` attribute.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `instance.puzzleDate`              | `string?` (e.g. `"2026-09-11"`)                           | Which day's puzzle the reader wants to see. Rendered as a human-readable date (e.g. "11 September 2026") next to the page title, passed through unformatted as `PuzzleContext.puzzleDate` to the puzzle iframe (see below), and used (short-formatted) to resolve the `{date}` placeholder in `PuzzleConfig.title`/`description` (see "SEO" above). `frontend` now always resolves and sends this for every request (its Puzzle Page URLs carry a date segment), though DCR still treats the field as optional and simply omits/tidies up the display/context/SEO value when absent. |
| `instance.moreFromPuzzlesAndGames` | `PuzzleItem[]?` (from `src/types/puzzlesPage.ts`)         | Rendered as a plain "More from Puzzles & games" list when present and non-empty.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `instance.puzzlesSupporting`       | `PuzzleGameSupporting?` (from `src/types/puzzlesPage.ts`) | Rendered as a "Useful links" section (links plus newsletter sign-up) above the footer when present. frontend omits it when it has nothing to show.                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `instance.requiresSubscription`    | `boolean?`                                                | Whether the puzzle is premium (only Supporter Plus or Digital Pack readers may play it; the last 7 days counting today, in Europe/London, are free). A property of the puzzle, never of the reader, so it is safe in cached HTML; the backend must compute it, never the browser. Absent means free. Whether the current reader has access is checked client-side, see `docs/premium-puzzles-access-plan.md`.                                                                                                                                                                        |

### User/context info passed to the puzzle iframe

For pages with `instance.gameUrl` and a puzzle date, `usePuzzleGame` waits for
Identity authentication, then automatically requests
`{ajaxUrl}/puzzles-and-games/game/{slug}/{date}.json` for both signed-in and
signed-out readers. When signed in, it sends the access token in the
`Authorization` header; signed-out requests omit that header. Frontend forwards
the request and any supplied token to the Puzzles API's
`GET /game` and returns a response with `Cache-Control: private, no-store, no-cache`.
The AJAX router in platform forwards this path, including OPTIONS preflights,
to frontend's applications service. Deploy that router rule and the frontend
endpoint before the DCR consumer. The iframe waits for
the resulting `gameUrl` and preserves the API's `id` and `uid`; DCR does not
replace `uid` with `legacy_identity_id` or send the token to the iframe.
Signed-out readers use the anonymous URL returned by that endpoint. Authentication
changes refresh the selection and discard pending responses from the previous
session. Failed lookups show an error instead of loading an
anonymous fallback. Older payloads without `gameUrl` retain the local URL builder.

`src/components/PuzzleIframe.island.tsx` passes a combined `PuzzleContext`
about the current reader to the puzzle provider two ways:

- As a single JSON-encoded `guardian-puzzle-context` query parameter on the
  iframe `src` (e.g., for an AmuseLabs entry, whose builder also adds
  `darkMode`, see below:
  `?set=guardian-sudoku-easy&embed=1&idx=1&darkMode=0&guardian-puzzle-context=%7B%22userId%22%3Anull%2C%22darkMode%22%3Afalse%2C%22puzzleDate%22%3Anull%7D`,
  which decodes to `{"userId":null,"darkMode":false,"puzzleDate":null}`),
  present from the iframe's very first request. Unlike the parameter's
  previous `userId`-only form, this is always included: the context shape
  always carries all three fields, so there's no "nothing to add" case to
  omit it for.
- Via `window.postMessage({ type: 'guardian-puzzle-context', context }, '*')`
  (the `PuzzleContextMessage` shape), sent to the iframe once it has loaded.

```ts
interface PuzzleContext {
	userId: string | null;
	darkMode: boolean;
	puzzleDate: string | null;
}
```

- **`userId`**: `idToken.claims.legacy_identity_id`, or `null` when signed out.
  This is context only, not the provider's `uid`.
- **Provider identity**: owned by Puzzle API and preserved in `gameUrl`.
- **`darkMode`**: enabled only when `darkModeAvailable` is true and the reader's
  browser prefers dark mode.
- **`puzzleDate`**: frontend's requested date as `YYYY-MM-DD`, or `null` if absent.

For older payloads without `gameUrl`, AmuseLabs' fallback builder still adds
`uid` from `userId` when signed in and always adds `darkMode=0|1`. This legacy
behaviour is unchanged; its identity format remains unconfirmed.

Auth or theme changes update the iframe URL and reset its progress adapter.
The context message is sent after each iframe load.

### Iframe height at narrower viewports

The puzzle iframe's `frameStyles` (`PuzzleIframe.island.tsx`) increases its
`min-height` below the `tablet` breakpoint (via this codebase's existing
`from`/`until` breakpoint mixins from `@guardian/source/foundations`, the
same convention already used in `PuzzlePageLayout.tsx`), rather than a
single fixed height at every viewport width. This exists because AmuseLabs'
own iframe content has its own internal responsive behaviour, independent
of the iframe element's own dimensions: per PR #16700 review (Gustavo),
some puzzles have a menu that sits to the side of the puzzle grid on wider
screens, but moves _below_ the grid at narrower screen sizes, needing
noticeably more vertical space than the desktop layout does. Without
enough `min-height` at those narrower widths, that reflowed menu risks
being clipped or requiring an extra scroll the reader doesn't expect.

**The exact extra height needed is genuinely unconfirmed, not just an
unverified guess dressed up as a fact.** There is no confirmed, exact pixel
value from AmuseLabs for how much taller the reflowed layout actually is,
and this has not yet been tested against a real AmuseLabs embed on a real
mobile device (platform access is being arranged separately). The current
value (`900px` below `until.tablet`, versus `500px` at wider viewports) is
a deliberately generous best-effort estimate, intended to avoid
under-shooting and clipping content, not a confirmed figure. **This must be
revisited once the team can actually test against the real embed**, both
the breakpoint chosen and the exact height value may need adjusting once
real data is available.

This codebase does have an existing generic postMessage-based iframe
auto-resize convention (`iframeMessenger.enableAutoResize()`, used by
`UnsafeEmbedBlockComponent.island.tsx`/`InstagramBlockComponent.island.tsx`
for Guardian-authored interactive/embed content), but it does not apply
here: it requires Guardian's own `iframe-messenger` script to run _inside_
the iframe's own content, which is only possible for content DCR itself
controls, not a third-party-hosted AmuseLabs/Wordiply page. A real,
provider-confirmed auto-resize mechanism (if AmuseLabs offers one) would
need separate external confirmation before adopting; this was not invented
here.

## Open questions / known limitations

- **The `PuzzleContextMessage` shape (`guardian-puzzle-context`) is still
  unconfirmed with AmuseLabs/Wordiply; `uid` specifically is now
  confirmed.**
  `{ type: 'guardian-puzzle-context', context: { userId: string | null,
darkMode: boolean, puzzleDate: string | null } }` and the
  `?guardian-puzzle-context=<JSON>` query parameter remain DCR's own
  proposal, documented in code (`src/components/PuzzleIframe.island.tsx`),
  neither has been confirmed against what AmuseLabs or Wordiply actually
  expect to receive, including whether `legacy_identity_id` (rather than
  the OIDC `sub` claim) is the right identifier format for the `userId`
  field within it. On dark mode specifically: AmuseLabs does document a
  real, confirmed postMessage-based dark-mode API of its own
  (`{ type: 'updateDarkMode', darkMode: boolean }`) - but it is a
  completely separate message shape from `guardian-puzzle-context`, isn't
  sent by DCR today, and needs to be explicitly enabled per series by
  AmuseLabs before it does anything (see the dark-mode bullet below for
  detail). Whether `guardian-puzzle-context`'s own `darkMode` field (or
  anything else in it) does anything at all remains exactly as unconfirmed
  as before.
  The separate, plain `uid=<userId>` query parameter (see "User/context
  info passed to the puzzle iframe" above), by contrast, **is** confirmed:
  sourced from the native (Android/iOS) apps' own real, working AmuseLabs
  integration, which uses this exact query parameter name/pattern for
  their own equivalent identity value. That confirmation does not extend
  to the identifier _format_: the native apps call their value a
  "puzzleId", and there is no independent confirmation that
  `legacy_identity_id` is the same format as whatever they send, only that
  the `uid` query parameter itself, and the pattern of "include only when
  signed in, omit entirely when signed out", is confirmed correct. This
  needs external coordination before relying on `guardian-puzzle-context`
  for anything beyond best-effort personalisation.
- **The auth-state-change subscription is a new mechanism in this
  codebase.** `subscribeToAuthStateChange()` uses the underlying
  `@guardian/identity-auth` client's own public `authStateManager.subscribe`
  API (not an invented event bus), but this is its first use anywhere in
  DCR. Every other existing call site only checks auth status once, on
  mount. It has unit test coverage but has not been validated against a
  real sign-in flow in a running browser; treat it as unproven until that
  happens.
- **Whether the `userId` passthrough is actually useful to
  AmuseLabs/Wordiply for anything (personalisation, analytics, save state)
  has not been validated end-to-end.** This ships the plumbing DCR can
  control (URL param + postMessage), not a confirmed integration.
- **No saved puzzle state / progress persistence.** There is no API today
  for a puzzle's in-progress state to be saved against a Guardian account
  and restored later (e.g. via `postMessage` round-tripping progress data).
  This has been deliberately deferred until such an API exists.
- **AmuseLabs archive: dated puzzles are loaded by stable id.** When
  `instance.puzzleDate` is a valid `YYYY-MM-DD`, `buildAmuseLabsUrl`
  (`src/lib/puzzleIframeUrl.ts`) loads that day's puzzle straight from the
  player: `https://tg.amuselabs.com/guardian/{playerPath}?id={idPrefix}-{YYYYMMDD}&set={set}&embed=1`
  (e.g. `.../sudoku?id=guardian-sudoku-medium-20261004&set=guardian-sudoku-medium&embed=1`),
  never combined with `idx=1` (per the AmuseLabs integration doc that
  would select the latest puzzle instead). The id pattern, `idPrefix` and
  `playerPath` were confirmed from the real AmuseLabs date-picker's tiles
  (`data-id`/`data-puzzle-type`) and its click behaviour; they are stored
  per entry in `AmuseLabsIframeConfig` because they are not always
  derivable from `set` (killer sudoku: `guardian-ksudoku-medium`; word
  wheel: `guardian-wordwheel`, player `wordf`). Without a valid date the
  URL falls back to `date-picker?...&idx=1` ("latest"). Known limits: a
  date with no published puzzle (e.g. a future date) shows AmuseLabs' own
  error page, and how far back the archive goes is unverified.
  `PuzzleConfig.hasArchive` is still not consumed anywhere in rendering.
- **Today's `puzzleConfigs.ts` registry (with its explicit, per-entry
  `set`/`baseUrl` identity data, resolved into a URL by
  `src/lib/puzzleIframeUrl.ts`) is a deliberate V0-only stopgap, expected
  to be superseded by a future "Puzzles Server".** Per direct guidance
  from the product/design lead, the long-term architecture intends for
  puzzle URLs (and progress data) to come from a server-side "Puzzles
  Server"/API layer (not yet built), which `frontend` would call to get
  puzzle metadata including URLs, rather than DCR statically hardcoding
  them in a registry file. A shared internal architecture document
  ("Puzzles hub 3P API requirements") describes this in more detail: a
  future Archive API (returning puzzle date/URL/id/title per puzzle), a
  future Progress API (tracking user completion/score/state per puzzle,
  phased: local-device-only first, then a thin API wrapper, then a
  backing database), and confirms the exact real AmuseLabs URL parameter
  conventions already implemented here (`set`, `id` vs `idx=1`, `embed=1`,
  `uid`, `darkMode=0|1`). MovieGrid/SportsReveal preserve the API's `uid` and receive
  client-added `darkMode` and `platform=web` parameters. `puzzleConfigs.ts`'s current registry,
  with its explicit, per-entry identity data, is a deliberate,
  correct-for-now V0 solution, not the intended final architecture. When
  the Puzzles Server/Archive API materialises, this registry's statically
  configured values are expected to be replaced or supplemented by
  dynamically-fetched values, at minimum for archive/calendar navigation,
  likely eventually for the "today" URL too. This is a known, anticipated
  future refactor, not a surprise to discover later. **Do not attempt to
  build against this future API now, it does not exist yet**, this bullet
  exists purely so a future reader/maintainer has this context without
  needing it
  rediscovered from scratch.
- **Dark mode: the page chrome supports it, and a dark-mode signal is now
  sent to the puzzle iframe, but whether the provider actually honours it is
  unverified.** DCR has genuine, pre-existing dark mode support
  (`src/lib/rootStyles.ts`, gated behind the `webx-dark-mode-web`
  server-side AB test flag via `darkModeAvailable`), and Puzzle Page wires
  this through identically to every other DCR page type
  (`render.puzzlePage.web.tsx` → `PuzzlePage.tsx` → `rootStyles()`), so the
  masthead/footer/text/background chrome should follow dark mode correctly
  when that flag is enabled. `PuzzleIframe` also now sends `darkMode` (see
  "User/context info passed to the puzzle iframe" above) via the
  `guardian-puzzle-context` query parameter and `postMessage`, but whether
  AmuseLabs or Wordiply actually read or honour that signal at all is
  unconfirmed (see the `PuzzleContextMessage` open question above). This has
  not been visually verified in either light or dark mode.

    **AmuseLabs' own, separate, real light/dark-mode API is now confirmed, and
    DCR does not use it.** Per AmuseLabs' public integration docs
    (<https://amuselabs.com/docs/integration/iframe-communication/#switching-lightdark-mode>,
    read 2026-09-25): the parent page can switch an already-loaded puzzle's
    theme live, without reloading the iframe, by posting
    `{ type: 'updateDarkMode', darkMode: true | false }` to
    `iframe.contentWindow`. This is a **different, AmuseLabs-owned message
    shape**, entirely separate from DCR's own `guardian-puzzle-context`
    blob above - AmuseLabs' docs don't mention `guardian-puzzle-context` at
    all, which is consistent with that shape still being unconfirmed. Two
    things to know before anyone relies on this:
    1. **It requires prior enablement per series**: AmuseLabs' docs state
       "Dark mode syncing via `postMessage` must be enabled for your
       series. Contact us to enable it." - there's no evidence in this
       codebase or its docs that this has been requested/confirmed for any
       of the Guardian's series.
    2. **DCR does not currently send this message at all.** Today, when the
       reader's OS theme changes while on the page, `PuzzleIframe` instead
       gives the `<iframe>` a fresh `src` (a new `darkMode=0|1` query
       param), which the browser treats as a full reload - see "The iframe
       reloads automatically..." above. That achieves the same
       reader-visible outcome (correct theme shown) through a different,
       already-working mechanism, not through this API. Adopting
       `updateDarkMode` instead (to avoid the reload) would be a genuinely
       new, separately-scoped change, not something already covered by the
       existing reload behaviour.

    The same AmuseLabs docs page also documents several iframe→parent
    message types not currently consumed anywhere in this codebase,
    including `PUZZLE_PROGRESS` and `PUZZLE_COMPLETE` - worth checking first
    if "No saved puzzle state / progress persistence" (below) is ever picked
    up, since it may already be the API that bullet says doesn't exist yet
    (unconfirmed either way; not read in detail here beyond their names).

- **Responsive/mobile layout has not been explicitly verified** for Puzzle
  Page or the puzzle iframes themselves (which are entirely provider-
  controlled content). This includes the puzzle iframe's own `min-height`
  at narrower viewports (see "Iframe height at narrower viewports" above):
  the current, generously-estimated value has not been tested against a
  real AmuseLabs embed on a real mobile device, and must be revisited once
  that testing is possible.
- **DCR does not validate that `puzzleDate` is a real, sensible calendar
  date.** Beyond the existing shape check (a non-empty string), nothing in
  DCR confirms `puzzleDate` is an actual calendar date (e.g. rejecting a
  nonexistent `"2026-02-30"`) or a sensible one (e.g. rejecting a wildly
  out-of-range date). Deeper, format-level validation of the date-in-URL
  value is `frontend`'s responsibility at the route level (per its own
  task); true calendar/business-logic validity (e.g. "did this puzzle
  actually exist on this date") is not validated anywhere in the stack yet.

### Puzzles & Games access

The hub and its games, archives and navigation are available to every reader.

Three independent server-side A/B tests remain, all with their audience at 0%:

- `puzzles-new-hub-v3` (`isPuzzlesHubV3Enabled`): premium puzzles. Always on in
  local development.
- `puzzles-crosswords-maxi` (`isMaxiCrosswordEnabled`): the Maxi crossword.
  Always on in local development.
- `puzzles-pzlr-games`: the PZLR games (Wordbox and Colour Connect). Gated in
  `frontend` (`PzlrGamesExperiment`), which is on in its own local development.

### SEO risks to revisit before shipping calendar/archive features

**Read this before adding date-specific URLs (V1 calendar navigation) or
any archive/pagination UI to Puzzle Page.** No page in Puzzle Page today
creates unbounded or paginated URLs (there is no archive UI yet, despite
`PuzzleConfig.hasArchive` existing, see above), so this isn't an active
problem yet. It becomes one the moment calendar or archive work begins, and
should be raised as an explicit design question at the _start_ of that
work, not discovered after launch.

- **Date-specific URLs risk creating duplicate/thin indexable pages.**
  Once `instance.puzzleDate` (or a real calendar UI) lets readers reach a
  specific past date's puzzle via a URL, whether a query param or a path
  segment, every such URL must either (a) carry a `canonical` pointing
  back to the puzzle's main/"today" URL, if individual dates aren't meant
  to be indexed separately, or (b) be a deliberate, explicit decision to
  index each date individually with genuinely distinct content/copy per
  date. This must be decided explicitly before shipping, not left as an
  accidental side effect of adding date-awareness to the URL.
- **Archive/pagination features carry a known, real risk of poor search
  indexing if built carelessly.** A concrete, existing cautionary example
  elsewhere on the Guardian site: the crossword archive/search listing is
  currently indexed by Google with a generic, unhelpful title
  ("Crossword | Page 2 of 1082") and a garbled, listing-style meta
  description auto-scraped from page content (a concatenated list of
  puzzle names) rather than a clean, curated one, a direct consequence of
  paginated listing pages being indexed individually without proper
  `canonical`/`noindex`/curated-metadata handling. Any future Puzzle Page
  archive feature must avoid this from the start: genuinely curated
  titles/descriptions per archive page (never auto-generated from a list of
  contents, the same principle behind `PuzzleConfig.description` above),
  and an explicit `canonical`/`noindex`/pagination-indexing strategy decided
  upfront, not defaulting to "index everything" and finding out later.
