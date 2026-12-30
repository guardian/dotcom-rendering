import type { PuzzleProgressAdapter, PuzzleProgressEvent } from '../types';

/**
 * Adapter for the Wordiply iframe (guardian/wordiply#111).
 *
 * Wordiply posts one `PUZZLE_PROGRESS` object (not a JSON string) to the parent
 * window, only from inside an iframe and only to a Guardian origin:
 *
 * {
 *   type: 'PUZZLE_PROGRESS', puzzleType: 'WORDIPLY',
 *   puzzleId: 'guardian-wordiply-20261006', publishDate: '2026-10-06T00:00:00Z',
 *   gameStatus: 'in-progress' | 'completed', progress: 0-100
 * }
 *
 * It sends nothing before the first guess and nothing when the game loads.
 * `completed` is only sent when the longest word was found. A game that ends
 * without it, including Reveal, is `in-progress` at 100.
 *
 * Unlike AmuseLabs and MovieGrid, the message carries the whole identity, in the
 * format the Puzzles API uses, so it is reported as it is once it is checked.
 */
export const WORDIPLY_ORIGIN = 'https://www.wordiply.com';

const PUZZLE_ID_PATTERN = /^guardian-wordiply-(\d{4})(\d{2})(\d{2})$/;
const PUBLISH_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})T00:00:00Z$/;

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null && !Array.isArray(value);

const isRealDate = (year: number, month: number, day: number): boolean => {
	const date = new Date(Date.UTC(year, month - 1, day));
	return (
		date.getUTCFullYear() === year &&
		date.getUTCMonth() === month - 1 &&
		date.getUTCDate() === day
	);
};

/** The progress in a Wordiply message, or `null` unless every field is valid and consistent. */
const toProgressEvent = (raw: unknown): PuzzleProgressEvent | null => {
	if (
		!isRecord(raw) ||
		raw.type !== 'PUZZLE_PROGRESS' ||
		raw.puzzleType !== 'WORDIPLY'
	) {
		return null;
	}

	const { puzzleId, publishDate, gameStatus, progress } = raw;
	if (typeof puzzleId !== 'string' || typeof publishDate !== 'string') {
		return null;
	}

	const idMatch = PUZZLE_ID_PATTERN.exec(puzzleId);
	const dateMatch = PUBLISH_DATE_PATTERN.exec(publishDate);
	if (!idMatch || !dateMatch) return null;

	const [, idYear, idMonth, idDay] = idMatch;
	const [, dateYear, dateMonth, dateDay] = dateMatch;
	if (
		idYear !== dateYear ||
		idMonth !== dateMonth ||
		idDay !== dateDay ||
		!isRealDate(Number(idYear), Number(idMonth), Number(idDay))
	) {
		return null;
	}

	// `not-started` is never sent, and would not be reported if it were.
	if (gameStatus !== 'in-progress' && gameStatus !== 'completed') return null;

	if (
		typeof progress !== 'number' ||
		!Number.isFinite(progress) ||
		progress < 0 ||
		progress > 100
	) {
		return null;
	}

	return {
		puzzleId,
		puzzleType: 'WORDIPLY',
		publishDate,
		gameStatus,
		progress,
	};
};

export const createWordiplyAdapter = (): PuzzleProgressAdapter => ({
	// Wordiply sends nothing on load, so there is nothing to report as started.
	start: () => null,
	update: (raw) => {
		const event = toProgressEvent(raw);
		return event?.gameStatus === 'in-progress' ? event : null;
	},
	complete: (raw) => {
		const event = toProgressEvent(raw);
		return event?.gameStatus === 'completed' ? event : null;
	},
});

/** Routes one raw `message` event payload from the Wordiply iframe to the adapter. */
export const handleWordiplyMessage = (
	adapter: PuzzleProgressAdapter,
	raw: unknown,
): PuzzleProgressEvent | null => adapter.update(raw) ?? adapter.complete(raw);
