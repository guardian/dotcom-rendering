import { getAmuseLabsCalendarPath } from './amuseLabsNavigation';

const message = (puzzleType = 'SUDOKU_EASY') => ({
	type: 'NAVIGATE',
	destination: 'calendar',
	puzzleType,
});

describe('getAmuseLabsCalendarPath', () => {
	it.each([
		['SUDOKU_EASY', 'sudoku-easy', 'logic-puzzles'],
		['SUDOKU_MEDIUM', 'sudoku-medium', 'logic-puzzles'],
		['SUDOKU_HARD', 'sudoku-hard', 'logic-puzzles'],
		['SUDOKU_KILLER', 'sudoku-killer', 'logic-puzzles'],
		['WORDWHEEL', 'word-wheel', 'word-games'],
	])(
		'resolves %s to its calendar on the current site',
		(type, slug, group) => {
			for (const raw of [message(type), JSON.stringify(message(type))]) {
				expect(getAmuseLabsCalendarPath(raw, slug)).toBe(
					`/puzzles-and-games/${group}/${slug}/archive`,
				);
			}
		},
	);

	it.each([
		{ ...message(), type: 'PUZZLE_COMPLETE' },
		{ ...message(), destination: 'https://example.com' },
		message('WORDWHEEL'),
		message('UNKNOWN'),
		message('__proto__'),
		{ ...message(), puzzleType: null },
		undefined,
		null,
		'{',
		'null',
		'[]',
		'1',
		'{}',
		JSON.stringify({ ...message(), type: 'PUZZLE_COMPLETE' }),
		JSON.stringify({ ...message(), destination: 'https://example.com' }),
		JSON.stringify(message('WORDWHEEL')),
		JSON.stringify(message('UNKNOWN')),
		JSON.stringify(message('toString')),
		JSON.stringify(message('__proto__')),
		JSON.stringify({ ...message(), puzzleType: null }),
	])('ignores malformed, unrelated or mismatched payload %p', (raw) => {
		expect(getAmuseLabsCalendarPath(raw, 'sudoku-easy')).toBeUndefined();
	});
});
