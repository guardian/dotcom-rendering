/** Where PZLR's iframe embed is served from, and the only origin its events are accepted from. */
export const PZLR_ORIGIN = 'https://game.puzzlr.net';

/**
 * PZLR's drop-in script: sizes each PZLR iframe to its game, tells the game
 * how much of the viewport is free, and scrolls the iframe into view when
 * the game asks. Must be loaded once per page.
 * https://docs.puzzlr.net/integration/embedding/#dynamic-height
 */
export const PZLR_RESIZE_SCRIPT_URL =
	'https://scripts.puzzlr.net/iframe-resize.js';

/** Adds PZLR's resize script to the page, unless it is already there. */
export const loadPzlrResizeScript = (doc: Document = document): void => {
	const loaded = [...doc.scripts].some(
		(script) => script.src === PZLR_RESIZE_SCRIPT_URL,
	);
	if (loaded) return;
	const script = doc.createElement('script');
	script.src = PZLR_RESIZE_SCRIPT_URL;
	script.async = true;
	doc.head.appendChild(script);
};

type PzlrEvent = { source: 'puzzlr'; name: string };

/** A PZLR event, as posted by its iframe. Utility messages such as `resize` lack `source`. */
export const isPzlrEvent = (data: unknown): data is PzlrEvent =>
	typeof data === 'object' &&
	data !== null &&
	'source' in data &&
	data.source === 'puzzlr' &&
	'name' in data &&
	typeof data.name === 'string';

/**
 * The embed cannot show the game: it failed to boot (an unknown tenant, an
 * unregistered origin, a bundle that failed to load) or crashed. The game
 * area then renders nothing, so the page shows its own fallback.
 * https://docs.puzzlr.net/reference/events/#error-events
 */
export const isPzlrError = (data: unknown): boolean =>
	isPzlrEvent(data) && data.name === 'puzzlr:error';

/**
 * The game has told the page its height, which `iframe-resize.js` sets on the
 * frame. Utility messages carry `provider` rather than `source`.
 * https://docs.puzzlr.net/reference/events/#container-utility-messages
 */
export const isPzlrResize = (data: unknown): boolean =>
	typeof data === 'object' &&
	data !== null &&
	'provider' in data &&
	data.provider === 'puzzlr' &&
	'type' in data &&
	data.type === 'resize' &&
	'height' in data &&
	typeof data.height === 'number' &&
	data.height > 0;
