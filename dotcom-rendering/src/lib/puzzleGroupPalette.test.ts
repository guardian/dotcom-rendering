import { palette } from '@guardian/source/foundations';
import { ArticleSpecial, Pillar } from './articleFormat';
import {
	getPuzzleGroupPalette,
	puzzleGroupForItemType,
} from './puzzleGroupPalette';

describe('getPuzzleGroupPalette', () => {
	it('gives trivia the light Labs background and labs.200 headline', () => {
		expect(getPuzzleGroupPalette('trivia')).toEqual({
			tint: palette.labs[700],
			pill: palette.labs[600],
			primary: palette.labs[200],
			accent: palette.labs[400],
			theme: ArticleSpecial.Labs,
		});
	});

	it('gives crosswords the news .300 colour and a news.550 dark accent', () => {
		expect(getPuzzleGroupPalette('crosswords')).toEqual({
			tint: palette.news[800],
			pill: palette.news[700],
			primary: palette.news[300],
			accent: palette.news[550],
			theme: Pillar.News,
		});
	});

	it('gives word games the opinion palette', () => {
		const { primary, accent, tint, theme } =
			getPuzzleGroupPalette('word-games');
		expect([primary, accent, tint, theme]).toEqual([
			palette.opinion[400],
			palette.opinion[550],
			palette.opinion[800],
			Pillar.Opinion,
		]);
	});

	it('gives logic puzzles the sport palette', () => {
		const { primary, accent, tint, theme } =
			getPuzzleGroupPalette('logic-puzzles');
		expect([primary, accent, tint, theme]).toEqual([
			palette.sport[400],
			palette.sport[500],
			palette.sport[800],
			Pillar.Sport,
		]);
	});
});

describe('puzzleGroupForItemType', () => {
	it.each([
		['crossword', 'crosswords'],
		['sudoku', 'logic-puzzles'],
		['wordiply', 'word-games'],
		['word-wheel', 'word-games'],
		['trivia', 'trivia'],
		['film-reveal', 'trivia'],
		['on-the-ball', 'trivia'],
		['wordbox', 'word-games'],
		['colour-connect', 'logic-puzzles'],
		['impostors', 'trivia'],
	])('maps %s to %s', (type, group) => {
		expect(puzzleGroupForItemType(type)).toBe(group);
	});

	it('returns undefined for unknown types', () => {
		expect(puzzleGroupForItemType('something-else')).toBeUndefined();
	});
});
