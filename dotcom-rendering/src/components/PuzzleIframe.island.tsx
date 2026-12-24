import { css } from '@emotion/react';
import { until } from '@guardian/source/foundations';
import { useCallback, useEffect, useRef, useState } from 'react';
import { submitComponentEvent } from '../client/ophan/ophan';
import { handleMovieGridAction } from '../lib/movieGridActions';
import { resolvePuzzleIframeUrl } from '../lib/puzzleIframeUrl';
import {
	AMUSELABS_ORIGIN,
	createAmuseLabsAdapter,
	handleAmuseLabsMessage,
	parseAmuseLabsMessage,
} from '../lib/puzzleProgress/adapters/amuseLabs';
import {
	createMovieGridAdapter,
	handleMovieGridMessage,
	matchesMovieGridEvent,
	movieGridGames,
} from '../lib/puzzleProgress/adapters/movieGrid';
import {
	createPzlrAdapter,
	parsePzlrLevelEvent,
	pzlrGames,
} from '../lib/puzzleProgress/adapters/pzlr';
import { reportPuzzleProgress } from '../lib/puzzleProgress/reporter';
import type {
	GameStatus,
	PuzzleProgressIdentity,
} from '../lib/puzzleProgress/types';
import {
	archiveSeries,
	initialPuzzleCompletion,
	puzzleGameAction,
} from '../lib/puzzleTracking';
import {
	isPzlrError,
	isPzlrResize,
	loadPzlrResizeScript,
	PZLR_ORIGIN,
} from '../lib/pzlrEmbed';
import { useMatchMedia } from '../lib/useMatchMedia';
import { usePuzzleGame } from '../lib/usePuzzleGame';
import type { PuzzleConfig } from '../model/puzzles/puzzleConfigs';
import { palette as themePalette } from '../palette';

interface Props {
	/** Authoritative dated URL from GET /game, when supplied by frontend. */
	gameUrl?: string;
	progressIdentity?: PuzzleProgressIdentity;
	tracking?: {
		gameId: string;
		reportOpen: (status?: GameStatus) => void;
	};
	/**
	 * The puzzle's own `PuzzleConfig`, used to resolve the provider-specific
	 * iframe URL (`set`/`baseUrl`, etc., see `src/lib/puzzleIframeUrl.ts`)
	 * client-side, since that resolution needs the reactive `userId`/
	 * `darkMode` context this component itself computes. Replaces a
	 * previous, pre-resolved `src: string` prop.
	 */
	puzzleConfig: PuzzleConfig;
	title: string;
	/**
	 * Whether dark mode is available for this page/request at all (the
	 * `webx-dark-mode-web` server-side AB test flag, already threaded down
	 * from `PuzzlePage.tsx`/`useConfig()` the same way it reaches
	 * `rootStyles()`). Combined client-side with the reader's real OS/browser
	 * preference (`prefers-color-scheme`) to decide `PuzzleContext.darkMode`.
	 */
	darkModeAvailable: boolean;
	/**
	 * Which day's puzzle is being shown, as the raw `YYYY-MM-DD` string
	 * `frontend` resolved (`instance.puzzleDate`), or `null` if not
	 * provided. Passed straight through to `PuzzleContext.puzzleDate`
	 * unformatted, third-party providers need the machine-readable form,
	 * not the human-readable display text rendered next to the title.
	 */
	puzzleDate: string | null;
}

type MinHeightTiers = { default: number; tablet: number; mobile: number };

/**
 * Per-slug min-height overrides, hardcoded rather than guessed generically:
 * each puzzle's actual required height differs (a 4x4 killer sudoku grid
 * needs more vertical space than a plain word wheel, for example), so a
 * single shared constant can't fit every puzzle without either clipping
 * some or wasting space on others. These are still best-effort estimates,
 * not confirmed pixel-for-pixel against a real AmuseLabs/Wordiply embed
 * (see docs/puzzle-page.md's "Iframe height at narrower viewports" -
 * platform access for real measurement is being arranged separately), but
 * are deliberately tuned per puzzle instead of one generic guess for every
 * game.
 *
 * Three tiers, matching AmuseLabs' own responsive reflow breakpoints:
 * - `default`: from `desktop` (980px) up.
 * - `tablet`: from `tablet` (740px) up to `desktop` (980px) - a second,
 *   intermediate breakpoint below 980px, distinct from the narrower
 *   `mobile` tier below.
 * - `mobile`: below `tablet` (740px), where AmuseLabs' side menu reflows
 *   below the puzzle grid, needing the most vertical space.
 *
 * These are the values used for non-touch (mouse/trackpad) devices. See
 * `PUZZLE_MIN_HEIGHTS_TOUCH` below for the touch-device override (applied
 * via `@media (pointer: coarse)`, regardless of viewport width, since a
 * touch tablet can still be as wide as a `desktop`-tier viewport).
 *
 * Falls back to `DEFAULT_MIN_HEIGHT`/`DEFAULT_MIN_HEIGHT_TABLET`/
 * `DEFAULT_MIN_HEIGHT_MOBILE` for any slug not listed here.
 */
const PUZZLE_MIN_HEIGHTS: Record<string, MinHeightTiers> = {
	'sudoku-easy': { default: 620, tablet: 520, mobile: 630 },
	'sudoku-medium': { default: 620, tablet: 520, mobile: 630 },
	'sudoku-hard': { default: 620, tablet: 520, mobile: 630 },
	'sudoku-killer': { default: 620, tablet: 520, mobile: 630 },
	'word-wheel': { default: 600, tablet: 750, mobile: 500 },
	wordiply: { default: 600, tablet: 600, mobile: 600 },
	'film-reveal': { default: 700, tablet: 700, mobile: 900 },
	'on-the-ball': { default: 640, tablet: 700, mobile: 900 },
	// Reserves from PZLR's CMS embed code (550 is its default where unconfirmed),
	// held only until the game sizes the frame (see `usePzlrEmbed`).
	wordbox: { default: 500, tablet: 500, mobile: 500 },
	'colour-connect-easy': { default: 550, tablet: 550, mobile: 550 },
	'colour-connect-medium': { default: 550, tablet: 550, mobile: 550 },
	'colour-connect-hard': { default: 550, tablet: 550, mobile: 550 },
	impostors: { default: 550, tablet: 550, mobile: 550 },
};

/**
 * Touch-device-only min-height overrides, keyed by slug: only puzzles that
 * actually need a different height on a touch device (currently just
 * Wordiply) have an entry here. Applied on top of `PUZZLE_MIN_HEIGHTS`
 * above via `@media (pointer: coarse)` in `buildFrameStyles` - a pure-CSS
 * check for "is this a touch device", with no JS/`useMatchMedia` needed,
 * since `pointer: coarse` is exactly the standard media feature for "the
 * primary input mechanism cannot easily/precisely point" (touchscreens),
 * as opposed to `pointer: fine` (mouse/trackpad). A slug not listed here
 * simply keeps its `PUZZLE_MIN_HEIGHTS` value on touch devices too.
 */
const PUZZLE_MIN_HEIGHTS_TOUCH: Partial<Record<string, MinHeightTiers>> = {
	wordiply: { default: 800, tablet: 600, mobile: 600 },
};

const DEFAULT_MIN_HEIGHT = 500;
const DEFAULT_MIN_HEIGHT_TABLET = 700;
const DEFAULT_MIN_HEIGHT_MOBILE = 900;

/**
 * Builds the iframe's `frameStyles`, with a `min-height` tuned per puzzle
 * via `PUZZLE_MIN_HEIGHTS` across three tiers (see that constant's doc
 * comment: `default` from `desktop` up, `tablet` between `tablet` and
 * `desktop`, `mobile` below `tablet`), since AmuseLabs' own iframe content
 * reflows at each of these widths, needing progressively more vertical
 * space the narrower the viewport gets. Also applies a visible border
 * around the iframe matching the page's own article border colour.
 *
 * When `PUZZLE_MIN_HEIGHTS_TOUCH` has an entry for this slug, its values
 * override the three tiers above for touch devices, via
 * `@media (pointer: coarse)`. That block is written after the base rules,
 * so on a touch device it wins the CSS cascade (same specificity, later
 * source order) for whichever tier's width also matches - no JS feature
 * detection needed.
 */
export const buildFrameStyles = (slug: string) => {
	const {
		default: defaultMinHeight,
		tablet: tabletMinHeight,
		mobile: mobileMinHeight,
	} = PUZZLE_MIN_HEIGHTS[slug] ?? {
		default: DEFAULT_MIN_HEIGHT,
		tablet: DEFAULT_MIN_HEIGHT_TABLET,
		mobile: DEFAULT_MIN_HEIGHT_MOBILE,
	};
	const touchOverride = PUZZLE_MIN_HEIGHTS_TOUCH[slug];

	return css`
		width: 100%;
		min-height: ${defaultMinHeight}px;
		border: 1px solid ${themePalette('--article-border')};
		overflow: hidden;

		${until.desktop} {
			min-height: ${tabletMinHeight}px;
		}

		${until.tablet} {
			min-height: ${mobileMinHeight}px;
		}

		${touchOverride &&
		css`
			@media (pointer: coarse) {
				min-height: ${touchOverride.default}px;

				${until.desktop} {
					min-height: ${touchOverride.tablet}px;
				}

				${until.tablet} {
					min-height: ${touchOverride.mobile}px;
				}
			}
		`}
	`;
};

/**
 * The context posted to (and encoded in the URL of) the puzzle iframe,
 * carrying enough about the current Guardian reader for puzzle providers
 * (AmuseLabs, Wordiply) to personalise/save progress against a real
 * account and render consistently with the reader's colour scheme, rather
 * than guessing at either.
 *
 * Structurally a superset of `PuzzleUrlContext`
 * (`src/lib/puzzleIframeUrl.ts`, `{ userId, darkMode }`, what the
 * per-provider URL-building strategy needs) plus `puzzleDate`, which no
 * provider's URL strategy currently uses. Deliberately not split into two
 * separate types: a `PuzzleContext` value can be passed anywhere a
 * `PuzzleUrlContext` is expected as-is (TypeScript's structural typing
 * allows the extra `puzzleDate` field), so there is nothing to duplicate.
 */
export interface PuzzleContext {
	/**
	 * The reader's `idToken.claims.legacy_identity_id` (their Guardian
	 * "identity ID", the same identifier already used to build MyAccount
	 * links elsewhere in DCR - see `TopBarMyAccount.tsx`) - not the OIDC
	 * `sub` claim some newer API integrations elsewhere in DCR use instead.
	 * `null` when the reader is signed out (or the auth check hasn't
	 * resolved yet).
	 *
	 * Whether `legacy_identity_id` is actually the ID format
	 * AmuseLabs/Wordiply expect has not been confirmed with those providers
	 * - see the "Open questions" section of docs/puzzle-page.md.
	 */
	userId: string | null;
	/**
	 * Whether dark mode is currently actually active for this reader: both
	 * `darkModeAvailable` (the server-side AB flag for this page/request)
	 * AND the reader's OS/browser actually preferring dark
	 * (`prefers-color-scheme: dark`) must be true. See `usePuzzleDarkMode`.
	 */
	darkMode: boolean;
	/**
	 * Which day's puzzle is being shown, as the raw `YYYY-MM-DD` string
	 * `frontend` resolved (`instance.puzzleDate`). `null` when not provided.
	 * DCR does not parse the Puzzle Page URL or own the date-in-path/
	 * redirect-to-archive logic itself, it simply passes through whatever
	 * `frontend` resolved and sent (see `docs/puzzle-page.md`).
	 */
	puzzleDate: string | null;
}

export interface PuzzleContextMessage {
	type: 'guardian-puzzle-context';
	context: PuzzleContext;
}

/**
 * Reactively resolves whether dark mode is currently actually active:
 * returns `false` immediately (without touching `matchMedia` at all) when
 * `darkModeAvailable` is `false` for this page/request; otherwise reuses
 * the existing, generic `useMatchMedia` hook (already used elsewhere in DCR
 * for `prefers-color-scheme` and other media queries) to check - and stay
 * reactively subscribed to - the reader's real OS/browser preference, so
 * this updates live if the reader switches their OS theme while the page
 * is open.
 */
const usePuzzleDarkMode = (darkModeAvailable: boolean): boolean => {
	const prefersDark = useMatchMedia('(prefers-color-scheme: dark)');
	return darkModeAvailable && prefersDark;
};

const buildPuzzleContext = (
	userId: string | undefined,
	darkMode: boolean,
	puzzleDate: string | null,
): PuzzleContext => ({
	userId: userId ?? null,
	darkMode,
	puzzleDate,
});

/**
 * Resolves the final iframe `src` for a puzzle in two steps, with a
 * deliberately clean split of responsibility:
 *
 * 1. `resolvePuzzleIframeUrl` (`src/lib/puzzleIframeUrl.ts`) builds the
 *    provider-specific base URL, including whichever query params that
 *    specific provider actually supports (e.g. AmuseLabs' `uid`/
 *    `darkMode=0|1`, confirmed per-provider, not applied to every
 *    provider generically).
 * 2. This function then layers DCR's own `guardian-puzzle-context` JSON
 *    blob on top, as a query parameter, applied uniformly to every
 *    provider regardless of `puzzleConfig.iframe.provider`. This is our
 *    own generic, additional channel, not a provider-specific mechanism
 *    (providers that don't understand it simply ignore it), so it
 *    deliberately stays outside the per-provider strategy in step 1.
 *
 * Returns the provider URL unchanged if it cannot be parsed as an absolute
 * URL (steps 2's `guardian-puzzle-context` is simply not added in that
 * case).
 */
export const buildPuzzleIframeSrc = (
	puzzleConfig: PuzzleConfig,
	context: PuzzleContext,
	gameUrl?: string,
): string => {
	const providerUrl = resolvePuzzleIframeUrl(puzzleConfig, context, gameUrl);
	try {
		const url = new URL(providerUrl);
		url.searchParams.set(
			'guardian-puzzle-context',
			JSON.stringify(context),
		);
		return url.toString();
	} catch {
		return providerUrl;
	}
};

/** Check the iframe's origin/window and reset progress state whenever its URL changes. */
const usePuzzleMessages = (
	{
		puzzleConfig,
		progressIdentity,
		puzzleDate,
		tracking,
	}: Pick<
		Props,
		'puzzleConfig' | 'progressIdentity' | 'puzzleDate' | 'tracking'
	>,
	iframeRef: React.RefObject<HTMLIFrameElement>,
	iframeSrc: string | undefined,
	{ gameStatus, userId }: ReturnType<typeof usePuzzleGame>,
) => {
	const gameId = tracking?.gameId;
	const series = puzzleConfig.slug;
	const isAmuseLabs = puzzleConfig.iframe.provider === 'amuselabs';
	const movieGrid =
		puzzleConfig.iframe.provider === 'moviegrid'
			? movieGridGames[puzzleConfig.slug]
			: undefined;
	const pzlrType =
		puzzleConfig.iframe.provider === 'pzlr'
			? pzlrGames[puzzleConfig.slug]
			: undefined;

	// Theme changes reload the frame, but are still the same reader and game.
	const finished = useRef(false);
	const isComplete = useRef<boolean>();
	useEffect(() => {
		finished.current = gameStatus === 'completed';
		isComplete.current = initialPuzzleCompletion(series, gameStatus);
	}, [gameId, series, userId, gameStatus]);

	useEffect(() => {
		if (!iframeSrc) return;
		const adapter = isAmuseLabs
			? createAmuseLabsAdapter()
			: movieGrid && progressIdentity
				? createMovieGridAdapter(movieGrid, progressIdentity)
				: pzlrType && progressIdentity
					? createPzlrAdapter(pzlrType, progressIdentity)
					: undefined;
		if (!adapter && !movieGrid && !pzlrType) return;
		const origin = isAmuseLabs
			? AMUSELABS_ORIGIN
			: pzlrType
				? PZLR_ORIGIN
				: movieGrid?.origin;
		const frameUrl = new URL(iframeSrc);
		if (frameUrl.origin !== origin) return;

		const report = (action: 'complete' | 'copy' | 'share') => {
			if (!gameId) return;
			void submitComponentEvent(
				puzzleGameAction(
					{ gameId, series },
					action,
					isComplete.current,
				),
				'Web',
			).catch(() => undefined);
		};
		let interacted = false;
		const finish = (confirmedSolve: boolean) => {
			if (finished.current) return;
			finished.current = true;
			// A terminal message alone cannot distinguish a win from Give up.
			isComplete.current = confirmedSolve ? true : undefined;
			// AmuseLabs replays PUZZLE_COMPLETE on load. MovieGrid can
			// legitimately end without an input when the reader gives up.
			if (movieGrid || pzlrType || interacted) report('complete');
		};

		let guessedPlayer = false;
		const onMessage = (event: MessageEvent<unknown>) => {
			if (event.origin !== origin) return;
			const frame = iframeRef.current?.contentWindow;
			if (!frame || event.source !== frame) return;

			if (movieGrid) {
				// One correct guess solves On the Ball. Film Reveal has multiple answers.
				if (
					movieGrid.puzzle === 'on_the_ball' &&
					matchesMovieGridEvent(movieGrid, event.data, 'input') &&
					event.data.correct_guess === true
				) {
					guessedPlayer = true;
				}
				if (matchesMovieGridEvent(movieGrid, event.data, 'end_game')) {
					finish(guessedPlayer);
				}
				void handleMovieGridAction(event.data, report).catch(
					console.error,
				);
				const progress =
					adapter && handleMovieGridMessage(adapter, event.data);
				if (progress) void reportPuzzleProgress(progress);
				return;
			}

			if (pzlrType) {
				const level = parsePzlrLevelEvent(event.data);
				if (!level) return;
				const started = adapter?.update(event.data);
				// Starting again must not undo a finish already saved.
				if (started && !finished.current) {
					void reportPuzzleProgress(started);
				}
				const completed = adapter?.complete(event.data);
				if (completed) void reportPuzzleProgress(completed);
				// The game's own archive can open another day's level in the frame.
				if (level.levelId !== frameUrl.searchParams.get('game-level')) {
					return;
				}
				if (level.name === 'level_completed') finish(level.isSolved);
				if (level.name === 'level_result_shared') report('share');
				return;
			}

			if (!adapter) return;
			const message = parseAmuseLabsMessage(event.data);
			if (!message) return;
			const progress = handleAmuseLabsMessage(adapter, message);
			if (!progress) return;
			void reportPuzzleProgress(progress);
			if (
				archiveSeries(progress.puzzleType) !== series ||
				(puzzleDate && progress.publishDate.slice(0, 10) !== puzzleDate)
			) {
				return;
			}
			// Finding the last word can be the first move on a resumed Word wheel.
			if (
				message.type === 'event' ||
				message.type === 'PUZZLE_PROGRESS'
			) {
				interacted = true;
			}
			if (progress.gameStatus === 'completed') {
				finish(
					message.type === 'PUZZLE_PROGRESS' ||
						message.completedCorrectly === true,
				);
			}
		};

		window.addEventListener('message', onMessage);
		return () => window.removeEventListener('message', onMessage);
	}, [
		isAmuseLabs,
		movieGrid,
		pzlrType,
		progressIdentity,
		iframeRef,
		iframeSrc,
		gameId,
		series,
		puzzleDate,
	]);
};

/**
 * Load PZLR's resize script, and report when its embed cannot show the game.
 * Returns whether the game has sized its frame yet: until then the frame
 * keeps its reserved `min-height`, which must not stop it shrinking after.
 */
const usePzlrEmbed = (
	puzzleConfig: PuzzleConfig,
	iframeRef: React.RefObject<HTMLIFrameElement>,
	onError: () => void,
): boolean => {
	const isPzlr = puzzleConfig.iframe.provider === 'pzlr';
	const [sized, setSized] = useState(false);

	useEffect(() => {
		if (!isPzlr) return;
		loadPzlrResizeScript();

		const onMessage = (event: MessageEvent<unknown>) => {
			if (event.origin !== PZLR_ORIGIN) return;
			if (event.source !== iframeRef.current?.contentWindow) return;
			if (isPzlrError(event.data)) onError();
			if (isPzlrResize(event.data)) setSized(true);
		};

		window.addEventListener('message', onMessage);
		return () => window.removeEventListener('message', onMessage);
	}, [isPzlr, iframeRef, onError]);

	return sized;
};

/** Once the game sizes its frame, the reserve no longer applies at any width. */
const sizedByProviderStyles = css`
	min-height: 0;

	${until.desktop} {
		min-height: 0;
	}

	${until.tablet} {
		min-height: 0;
	}
`;

const postContextMessage = (
	iframe: HTMLIFrameElement,
	context: PuzzleContext,
) => {
	const message: PuzzleContextMessage = {
		type: 'guardian-puzzle-context',
		context,
	};
	iframe.contentWindow?.postMessage(message, '*');
};

/**
 * Generic sandboxed iframe wrapper for third-party (or in-house, non-React)
 * puzzle providers, such as AmuseLabs-hosted puzzles or bespoke providers
 * like wordiply.com. Used for every `PuzzleConfig` entry (all iframe-based).
 *
 * Passes a `PuzzleContext` (the current signed-in user's identity, whether
 * dark mode is currently active, and which day's puzzle is being shown) to
 * the puzzle provider two ways:
 * as a `guardian-puzzle-context` query parameter (JSON-encoded) on the
 * iframe `src` (so it is present from the very first request the iframe
 * makes: the iframe has no `src` until the first auth check has resolved,
 * so it never loads without the reader's `uid` and then again with it), and via `postMessage` once the iframe has loaded (`{ type:
 * 'guardian-puzzle-context', context }` - see `PuzzleContextMessage`).
 * The provider-specific portion of the URL (e.g. AmuseLabs' `uid`/
 * `darkMode=0|1` query params) is resolved separately per provider, see
 * `buildPuzzleIframeSrc`'s doc comment. Because `src` is derived from the
 * reactive `usePuzzleGame()`/`usePuzzleDarkMode()` results, the iframe is
 * automatically reloaded by the browser (a fresh `src` triggers a new
 * navigation) whenever the reader's sign-in state or OS colour-scheme
 * preference changes while on the page - no manual reload fallback is
 * needed for that case, though the `onLoad` `postMessage` still fires
 * again after each such reload too.
 *
 * `frameStyles` is built per-slug via `buildFrameStyles(puzzleConfig.slug)`,
 * giving each puzzle a tailored `min-height` (see `PUZZLE_MIN_HEIGHTS`
 * above) instead of one generic guess for every puzzle.
 */
export const PuzzleIframe = ({
	gameUrl,
	progressIdentity,
	tracking,
	puzzleConfig,
	title,
	darkModeAvailable,
	puzzleDate,
}: Props) => {
	const game = usePuzzleGame(puzzleConfig.slug, puzzleDate, gameUrl);
	const {
		userId,
		isResolved,
		hasError,
		gameStatus,
		gameUrl: resolvedGameUrl,
	} = game;
	const darkMode = usePuzzleDarkMode(darkModeAvailable);
	const context = buildPuzzleContext(userId, darkMode, puzzleDate);
	const iframeRef = useRef<HTMLIFrameElement>(null);
	const [providerError, setProviderError] = useState(false);
	const onProviderError = useCallback(() => setProviderError(true), []);

	// API-backed puzzles wait for authentication and their personalised game URL.
	const shouldLoad =
		isResolved ||
		(process.env.NODE_ENV === 'development' && gameUrl === undefined);
	const iframeSrc =
		shouldLoad && !hasError
			? buildPuzzleIframeSrc(puzzleConfig, context, resolvedGameUrl)
			: undefined;

	const reportOpen = tracking?.reportOpen;
	useEffect(() => {
		if (isResolved) reportOpen?.(gameStatus);
	}, [isResolved, gameStatus, reportOpen]);

	usePuzzleMessages(
		{ puzzleConfig, progressIdentity, puzzleDate, tracking },
		iframeRef,
		iframeSrc,
		game,
	);
	const sizedByProvider = usePzlrEmbed(
		puzzleConfig,
		iframeRef,
		onProviderError,
	);

	if (hasError || providerError) {
		return (
			<p role="alert">
				Unable to load this puzzle. Please reload the page to try again.
			</p>
		);
	}

	return (
		<iframe
			ref={iframeRef}
			css={[
				buildFrameStyles(puzzleConfig.slug),
				sizedByProvider && sizedByProviderStyles,
			]}
			// Align the puzzle's own light/dark theme with the page. AmuseLabs
			// follows `prefers-color-scheme` inside the frame (it ignores the
			// `darkMode` URL param), and Safari only applies the page's
			// `color-scheme` to the frame when it is set on the iframe itself.
			style={{ colorScheme: darkMode ? 'dark' : 'light' }}
			// No `src` until the reader is known, so the puzzle loads once, with
			// the right `uid`, instead of loading anonymously and then again.
			// The frame keeps its `min-height`, so nothing shifts when it loads.
			src={iframeSrc}
			title={title}
			loading="lazy"
			// As in PZLR's CMS embed code: its share button copies or shares the reader's result.
			allow={
				puzzleConfig.iframe.provider === 'pzlr'
					? 'autoplay; clipboard-write; web-share'
					: undefined
			}
			sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-modals"
			// The min-heights above are sized so the puzzle never needs to
			// scroll. Without this, browsers whose scrollbars take up space (for
			// example Windows) show scrollbars inside the frame, because the
			// player lays out slightly larger than the frame. Obsolete, but
			// there is no CSS equivalent for a frame's own document.
			scrolling="no"
			onLoad={(event) => {
				if (shouldLoad) {
					postContextMessage(event.currentTarget, context);
				}
			}}
		/>
	);
};
