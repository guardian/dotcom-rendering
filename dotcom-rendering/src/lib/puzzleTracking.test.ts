import {
	archiveAccess,
	archiveSeries,
	puzzleEvent,
	puzzleLabels,
} from './puzzleTracking';

describe('puzzle analytics labels', () => {
	it.each([
		['CROSSWORD_QUICK', 'word', 'crossword', 'quick_crossword'],
		[
			'CROSSWORD_QUICKCRYPTIC',
			'word',
			'crossword',
			'quick_cryptic_crossword',
		],
		[
			'CROSSWORD_SUNDAYQUICK',
			'word',
			'crossword',
			'sunday_quick_crossword',
		],
		['SUDOKU_KILLER', 'number', 'sudoku', 'killer_sudoku'],
		['WORDWHEEL', 'word', 'wordwheel', 'wordwheel'],
		['WORDIPLY', 'word', 'wordiply', 'wordiply'],
		['FILMREVEAL', 'quiz', 'film_reveal', 'film_reveal'],
		['ONTHEBALL', 'quiz', 'on_the_ball', 'on_the_ball'],
		['WORDBOX_MEDIUM', 'word', 'wordbox', 'wordbox'],
		[
			'COLOURCONNECT_HARD',
			'logic',
			'colour_connect',
			'hard_colour_connect',
		],
		['IMPOSTORS_MEDIUM', 'quiz', 'impostors', 'impostors'],
	])('classifies archive type %s', (type, family, game, variant) => {
		expect(puzzleLabels(archiveSeries(type))).toEqual([
			`puzzleTypeL1:${family}`,
			`puzzleTypeL2:${game}`,
			`puzzleTypeL3:${variant}`,
		]);
	});

	it('keeps unresolved archive access distinct from a denial', () => {
		const item = {
			date: '2026-10-01',
			puzzleType: 'SUDOKU_EASY',
			progress: 0,
			url: '/game',
			isWithinFreeWindow: false,
			hasPremiumEntitlement: false,
		};
		expect(archiveAccess(item, true)).toBe(false);
		expect(archiveAccess(item, false)).toBeUndefined();
		expect(
			archiveAccess({ ...item, hasPremiumEntitlement: undefined }, true),
		).toBeUndefined();
		expect(
			archiveAccess({ ...item, isWithinFreeWindow: true }, false),
		).toBe(true);
		expect(
			archiveAccess({ ...item, hasPremiumEntitlement: true }, true),
		).toBe(true);
		expect(
			puzzleEvent(
				'CLICK',
				{ series: 'sudoku-easy', gameId: 'game' },
				undefined,
			).component.labels,
		).toEqual(puzzleLabels('sudoku-easy'));
	});
});
