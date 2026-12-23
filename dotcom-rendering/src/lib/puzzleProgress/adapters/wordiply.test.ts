import { createWordiplyAdapter, handleWordiplyMessage } from './wordiply';

const message = (overrides: Record<string, unknown> = {}) => ({
	type: 'PUZZLE_PROGRESS',
	puzzleType: 'WORDIPLY',
	puzzleId: 'guardian-wordiply-20261006',
	publishDate: '2026-10-06T00:00:00Z',
	gameStatus: 'in-progress',
	progress: 40,
	...overrides,
});

// What is reported: the message without its `type`.
const reported = {
	puzzleId: 'guardian-wordiply-20261006',
	puzzleType: 'WORDIPLY',
	publishDate: '2026-10-06T00:00:00Z',
	gameStatus: 'in-progress',
	progress: 40,
};

describe('Wordiply progress', () => {
	it('does not count loading the game as starting it', () => {
		expect(createWordiplyAdapter().start(message())).toBeNull();
	});

	it('reports a guess as in-progress, as Wordiply sent it', () => {
		const adapter = createWordiplyAdapter();

		expect(handleWordiplyMessage(adapter, message())).toEqual(reported);
		expect(
			handleWordiplyMessage(adapter, message({ progress: 80 })),
		).toEqual({ ...reported, progress: 80 });
	});

	it('reports the longest word found as completed', () => {
		expect(
			handleWordiplyMessage(
				createWordiplyAdapter(),
				message({ gameStatus: 'completed', progress: 100 }),
			),
		).toEqual({ ...reported, gameStatus: 'completed', progress: 100 });
	});

	it('reports a game that ended without the longest word as in-progress at 100', () => {
		expect(
			handleWordiplyMessage(
				createWordiplyAdapter(),
				message({ gameStatus: 'in-progress', progress: 100 }),
			),
		).toEqual({ ...reported, progress: 100 });
	});

	it('reports a day in the past with its own id and date', () => {
		expect(
			handleWordiplyMessage(
				createWordiplyAdapter(),
				message({
					puzzleId: 'guardian-wordiply-20221222',
					publishDate: '2022-12-22T00:00:00Z',
				}),
			),
		).toMatchObject({
			puzzleId: 'guardian-wordiply-20221222',
			publishDate: '2022-12-22T00:00:00Z',
		});
	});

	it('ignores fields it does not know', () => {
		expect(
			handleWordiplyMessage(
				createWordiplyAdapter(),
				message({ extra: 'x' }),
			),
		).toEqual(reported);
	});

	it.each([
		['a string', JSON.stringify(message())],
		['null', null],
		['an array', [message()]],
		['another type', message({ type: 'event' })],
		['another puzzle type', message({ puzzleType: 'WORDWHEEL' })],
		[
			'a puzzle id of another game',
			message({ puzzleId: 'guardian-sudoku-easy-20261006' }),
		],
		[
			'a puzzle id without a date',
			message({ puzzleId: 'guardian-wordiply-' }),
		],
		[
			'an impossible date',
			message({
				puzzleId: 'guardian-wordiply-20260231',
				publishDate: '2026-02-31T00:00:00Z',
			}),
		],
		[
			'an id and date of different days',
			message({ publishDate: '2026-10-07T00:00:00Z' }),
		],
		[
			'a publish date with a time',
			message({ publishDate: '2026-10-06T12:00:00Z' }),
		],
		['not-started', message({ gameStatus: 'not-started' })],
		['an unknown status', message({ gameStatus: 'done' })],
		['a progress above 100', message({ progress: 101 })],
		['a negative progress', message({ progress: -1 })],
		['a progress that is not a number', message({ progress: '40' })],
		['a progress that is not finite', message({ progress: Number.NaN })],
		['a missing puzzle id', message({ puzzleId: undefined })],
	])('ignores %s', (_case, raw) => {
		expect(handleWordiplyMessage(createWordiplyAdapter(), raw)).toBeNull();
	});
});
