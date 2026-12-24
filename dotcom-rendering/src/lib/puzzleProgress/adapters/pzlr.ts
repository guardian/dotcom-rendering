import { isPzlrEvent } from '../../pzlrEmbed';
import { isIdentityFor } from '../isIdentityFor';
import type {
	PuzzleProgressAdapter,
	PuzzleProgressEvent,
	PuzzleProgressIdentity,
	PuzzleType,
} from '../types';

/** Puzzle page slug -> Puzzles API type. */
export const pzlrGames: Record<string, PuzzleType | undefined> = {
	wordbox: 'WORDBOX_MEDIUM',
	'colour-connect-easy': 'COLOURCONNECT_EASY',
	'colour-connect-medium': 'COLOURCONNECT_MEDIUM',
	'colour-connect-hard': 'COLOURCONNECT_HARD',
	impostors: 'IMPOSTORS_MEDIUM',
};

type PzlrLevelEvent = {
	name: 'level_started' | 'level_completed' | 'level_result_shared';
	levelId: string;
	/** The reader solved it: not lost, and not finished with Reveal. */
	isSolved: boolean;
};

const levelEventNames: readonly string[] = [
	'level_started',
	'level_completed',
	'level_result_shared',
] satisfies Array<PzlrLevelEvent['name']>;

/** https://docs.puzzlr.net/reference/events/#game-events */
export const parsePzlrLevelEvent = (
	raw: unknown,
): PzlrLevelEvent | undefined => {
	if (!isPzlrEvent(raw) || !levelEventNames.includes(raw.name)) return;
	if (!('props' in raw) || typeof raw.props !== 'object' || !raw.props) {
		return;
	}
	const props = raw.props as Record<string, unknown>;
	if (typeof props.level_id !== 'string' || !props.level_id) return;
	return {
		name: raw.name as PzlrLevelEvent['name'],
		levelId: props.level_id,
		// Games that cannot be lost, such as Colour connect, omit `is_won`.
		isSolved: props.is_won !== false && props.revealed !== true,
	};
};

/**
 * Readers can open other levels inside the frame, from the game's own archive.
 * The API's puzzle id ends with PZLR's level id, so only this puzzle is saved.
 */
export const createPzlrAdapter = (
	puzzleType: PuzzleType,
	identity: PuzzleProgressIdentity,
): PuzzleProgressAdapter | undefined => {
	if (!isIdentityFor(identity, puzzleType)) return undefined;

	const progress = (
		raw: unknown,
		name: PzlrLevelEvent['name'],
		gameStatus: PuzzleProgressEvent['gameStatus'],
		percentage: number,
	): PuzzleProgressEvent | null => {
		const event = parsePzlrLevelEvent(raw);
		if (event?.name !== name) return null;
		if (!identity.puzzleId.endsWith(`-${event.levelId}`)) return null;
		return {
			puzzleId: identity.puzzleId,
			puzzleType,
			publishDate: identity.publishDate,
			gameStatus,
			progress: percentage,
		};
	};

	return {
		// Loading the game sends nothing worth saving.
		start: () => null,
		// The reader's first input on a fresh puzzle. PZLR never sends it on resuming.
		update: (raw) => progress(raw, 'level_started', 'in-progress', 1),
		// Finishing includes losing and Reveal, not just a solve.
		complete: (raw) => progress(raw, 'level_completed', 'completed', 100),
	};
};
