import { parseAmuseLabsMessage } from './puzzleProgress/adapters/amuseLabs';

const calendars = {
	SUDOKU_EASY: ['logic-puzzles', 'sudoku-easy'],
	SUDOKU_MEDIUM: ['logic-puzzles', 'sudoku-medium'],
	SUDOKU_HARD: ['logic-puzzles', 'sudoku-hard'],
	SUDOKU_KILLER: ['logic-puzzles', 'sudoku-killer'],
	WORDWHEEL: ['word-games', 'word-wheel'],
} as const;

/** Resolve only the agreed JSON-string contract, for the game currently embedded. */
export const getAmuseLabsCalendarPath = (
	raw: unknown,
	slug: string,
): string | undefined => {
	if (typeof raw !== 'string') return undefined;
	const message = parseAmuseLabsMessage(raw);
	if (
		message?.type !== 'NAVIGATE' ||
		message.destination !== 'calendar' ||
		typeof message.puzzleType !== 'string'
	) {
		return undefined;
	}
	const calendar = Object.entries(calendars).find(
		([puzzleType]) => puzzleType === message.puzzleType,
	)?.[1];
	if (calendar?.[1] !== slug) return undefined;
	return `/puzzles-and-games/${calendar[0]}/${calendar[1]}/archive`;
};
