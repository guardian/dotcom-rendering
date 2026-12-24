import type {
	AmuseLabsIframeConfig,
	PuzzleConfig,
	WordiplyIframeConfig,
} from '../model/puzzles/puzzleConfigs';

/**
 * Per-provider strategy for building a puzzle iframe's `src` URL.
 *
 * Each puzzle iframe provider (AmuseLabs, Wordiply, MovieGrid and PZLR)
 * has its own, independently-confirmed rules for
 * what query params it accepts and in what form (see the "Puzzles hub 3P
 * API requirements" architecture document): AmuseLabs accepts `set`, `id`
 * (vs `idx=1` for "latest"), `embed=1`, an optional `uid`, and an optional
 * `darkMode=0|1` (a plain literal value, not a JSON blob). Wordiply has no
 * confirmed query param support of any kind yet. MovieGrid/SportsReveal
 * preserve the API's `uid` and receive client-added `darkMode=0|1` and `platform=web`.
 * PZLR preserves the API's URL but on
 * PZLR's `/iframe` path, which PZLR requires for iframe embeds, and receives
 * client-added `game-dark=true|false`.
 *
 * Blindly applying the same query params to every provider regardless of
 * what it actually supports is fragile, and was already conceptually
 * wrong even though harmless in practice (V0 only has 2 providers, one of
 * which happens to ignore unknown params). This module exists so each
 * provider's own rules are encapsulated in its own builder function and
 * dispatched on via `resolvePuzzleIframeUrl`, rather than being applied
 * generically to every provider. Adding a new provider means adding a new
 * builder function here and a new case in the dispatcher, not touching the
 * existing providers' logic.
 *
 * `guardian-puzzle-context` (DCR's own JSON-encoded context blob) is
 * deliberately NOT part of this module: it stays generic, applied
 * uniformly to every provider regardless of `PuzzleIframeConfig.provider`,
 * in `src/components/PuzzleIframe.island.tsx`. It is DCR's own additional
 * channel, not a provider-specific mechanism, so it does not belong to any
 * one provider's strategy, providers that don't understand it simply
 * ignore it.
 */

/**
 * What any given provider's URL-building strategy might need to know about
 * the current reader/page to build its URL. Reused as-is (not duplicated)
 * from the shape DCR already builds for `guardian-puzzle-context`, see
 * `PuzzleContext` in `src/components/PuzzleIframe.island.tsx`, which
 * re-exports this same type rather than defining its own.
 */
export interface PuzzleUrlContext {
	userId: string | null;
	darkMode: boolean;
	/**
	 * `YYYY-MM-DD` of the puzzle the reader wants. Optional: when absent or
	 * malformed, AmuseLabs' "latest puzzle" is shown instead.
	 */
	puzzleDate?: string | null;
}

const AMUSELABS_BASE_URL = 'https://tg.amuselabs.com/guardian';
const AMUSELABS_PICKER_PATH = /\/date-picker$/;

/** PZLR's iframe embed, which fixes issues the full-page player has in a frame. */
const PZLR_IFRAME_PATH = '/iframe';
const PUZZLE_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Builds an AmuseLabs iframe URL. `uid` is only added when signed in, and
 * `darkMode=0|1` is always added (a plain literal query value).
 *
 * With a valid `context.puzzleDate`, loads that day's puzzle straight from
 * the player by AmuseLabs' stable id, `{idPrefix}-{YYYYMMDD}`:
 * `/guardian/{playerPath}?id=...&set=...&embed=1`. Per the AmuseLabs
 * integration doc, `idx=1` must not be combined with an id, as it would
 * select the latest puzzle instead. A date with no published puzzle (e.g. a
 * future date) makes AmuseLabs show its own error page.
 *
 * Without a valid date, falls back to the date picker with `idx=1`
 * ("today's puzzle").
 */
export const buildAmuseLabsUrl = (
	config: AmuseLabsIframeConfig,
	context: PuzzleUrlContext,
): string => {
	const dateMatch = PUZZLE_DATE_PATTERN.exec(context.puzzleDate ?? '');
	const url = dateMatch
		? new URL(`${AMUSELABS_BASE_URL}/${config.playerPath}`)
		: new URL(`${AMUSELABS_BASE_URL}/date-picker`);
	if (dateMatch) {
		const [, year, month, day] = dateMatch;
		url.searchParams.set('id', `${config.idPrefix}-${year}${month}${day}`);
		url.searchParams.set('set', config.set);
		url.searchParams.set('embed', '1');
	} else {
		url.searchParams.set('set', config.set);
		url.searchParams.set('embed', '1');
		url.searchParams.set('idx', '1');
	}
	if (context.userId !== null) {
		url.searchParams.set('uid', context.userId);
	}
	url.searchParams.set('darkMode', context.darkMode ? '1' : '0');
	return url.toString();
};

/**
 * Builds a Wordiply iframe URL. Deliberately minimal, just `baseUrl`
 * unmodified, pending confirmation of what query params Wordiply actually
 * supports (none are confirmed today, see docs/puzzle-page.md). Takes
 * `context` for signature symmetry with `buildAmuseLabsUrl` (and so a
 * future confirmed Wordiply param can be added here without changing the
 * dispatcher), it is currently unused.
 */
export const buildWordiplyUrl = (
	config: WordiplyIframeConfig,
	// eslint-disable-next-line @typescript-eslint/no-unused-vars -- kept for signature symmetry, see doc comment above
	context: PuzzleUrlContext,
): string => config.baseUrl;

/**
 * Resolves a puzzle's iframe `src` URL by dispatching on
 * `config.iframe.provider` to the right provider-specific builder. This is
 * the single entry point callers should use, rather than calling
 * `buildAmuseLabsUrl`/`buildWordiplyUrl` directly.
 */
export const resolvePuzzleIframeUrl = (
	config: PuzzleConfig,
	context: PuzzleUrlContext,
	gameUrl?: string,
): string => {
	// The API owns puzzle selection and identity. Preserve its id, uid and provider parameters.
	if (gameUrl !== undefined) {
		const url = new URL(gameUrl);
		if (config.iframe.provider === 'amuselabs') {
			// The API's URL opens the puzzle through AmuseLabs' picker, which adds
			// a "More puzzles" button. Its list opens other days' puzzles inside
			// the frame, bypassing the premium check and our own archive pages.
			if (url.searchParams.has('id')) {
				url.pathname = url.pathname.replace(
					AMUSELABS_PICKER_PATH,
					`/${config.iframe.playerPath}`,
				);
			}
			url.searchParams.set('darkMode', context.darkMode ? '1' : '0');
		} else if (config.iframe.provider === 'moviegrid') {
			url.searchParams.set('darkMode', context.darkMode ? '1' : '0');
			url.searchParams.set('platform', 'web');
		} else if (config.iframe.provider === 'pzlr') {
			// The API's URL is PZLR's full-page player, which the apps load directly.
			url.pathname = PZLR_IFRAME_PATH;
			url.searchParams.set(
				'game-dark',
				context.darkMode ? 'true' : 'false',
			);
		}
		return url.toString();
	}
	// Compatibility with older frontend payloads during rollout.

	const { iframe } = config;
	switch (iframe.provider) {
		case 'amuselabs':
			return buildAmuseLabsUrl(iframe, context);
		case 'wordiply':
			return buildWordiplyUrl(iframe, context);
		case 'moviegrid':
			throw new TypeError('MovieGrid requires an API-provided gameUrl.');
		case 'pzlr':
			throw new TypeError('PZLR requires an API-provided gameUrl.');
		default: {
			// Exhaustiveness check: adding a new PuzzleProvider without also
			// adding a case (and builder function) here is a compile error,
			// not a silent runtime gap.
			const exhaustiveCheck: never = iframe;
			throw new Error(
				`Unhandled puzzle iframe provider: ${JSON.stringify(
					exhaustiveCheck,
				)}`,
			);
		}
	}
};
