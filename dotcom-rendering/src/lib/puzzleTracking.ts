import type { ComponentEvent } from '@guardian/ophan-tracker-js';
import type { PuzzlesArchiveItem } from '../types/puzzlesPage';
import { movieGridGames } from './puzzleProgress/adapters/movieGrid';
import { pzlrGames } from './puzzleProgress/adapters/pzlr';
import type { GameStatus } from './puzzleProgress/types';

export type PuzzleTrackingContext = {
	/** E.g. crossword-quick, sudoku-easy or word-wheel. */
	series: string;
	/** Public path identifying this edition of the game. */
	gameId: string;
};

const games: Record<string, readonly [string, string, string] | undefined> = {
	'word-wheel': ['word', 'wordwheel', 'wordwheel'],
	wordiply: ['word', 'wordiply', 'wordiply'],
	'film-reveal': ['quiz', 'film_reveal', 'film_reveal'],
	'on-the-ball': ['quiz', 'on_the_ball', 'on_the_ball'],
	wordbox: ['word', 'wordbox', 'wordbox'],
	'colour-connect-easy': ['logic', 'colour_connect', 'easy_colour_connect'],
	'colour-connect-medium': [
		'logic',
		'colour_connect',
		'medium_colour_connect',
	],
	'colour-connect-hard': ['logic', 'colour_connect', 'hard_colour_connect'],
	impostors: ['quiz', 'impostors', 'impostors'],
};

export const puzzleLabels = (series: string): string[] => {
	let levels = games[series];
	if (series.startsWith('crossword-')) {
		const variant = series.slice('crossword-'.length).replaceAll('-', '_');
		levels = ['word', 'crossword', `${variant}_crossword`];
	} else if (series.startsWith('sudoku-')) {
		levels = [
			'number',
			'sudoku',
			`${series.slice('sudoku-'.length)}_sudoku`,
		];
	}
	return levels?.map((value, i) => `puzzleTypeL${i + 1}:${value}`) ?? [];
};

// The archive API uses uppercase names, including names without word separators.
export const archiveSeries = (type: string): string => {
	switch (type) {
		case 'CROSSWORD_QUICKCRYPTIC':
			return 'crossword-quick-cryptic';
		case 'CROSSWORD_SUNDAYQUICK':
			return 'crossword-sunday-quick';
		case 'WORDWHEEL':
			return 'word-wheel';
		case 'FILMREVEAL':
			return 'film-reveal';
		case 'ONTHEBALL':
			return 'on-the-ball';
		case 'WORDBOX_MEDIUM':
			return 'wordbox';
		case 'COLOURCONNECT_EASY':
			return 'colour-connect-easy';
		case 'COLOURCONNECT_MEDIUM':
			return 'colour-connect-medium';
		case 'COLOURCONNECT_HARD':
			return 'colour-connect-hard';
		case 'IMPOSTORS_MEDIUM':
			return 'impostors';
		default:
			return type.toLowerCase().replaceAll('_', '-');
	}
};

export const puzzleCardLinkName = (
	name: string | undefined,
	puzzleType: string | undefined,
): string | undefined =>
	name !== undefined && puzzleType !== undefined
		? [name, ...puzzleLabels(archiveSeries(puzzleType))].join(' | ')
		: name;

export const archiveAccess = (
	item: PuzzlesArchiveItem,
	readerEntitlementKnown: boolean,
): boolean | undefined => {
	if (item.isWithinFreeWindow === true) return true;
	if (!readerEntitlementKnown) return undefined;
	if (item.hasPremiumEntitlement === true) return true;
	if (
		item.isWithinFreeWindow === false &&
		item.hasPremiumEntitlement === false
	) {
		return false;
	}
	return undefined;
};

// Keep the public game path in value and use the app vocabulary for state.
const gameState: Record<GameStatus, string> = {
	'not-started': 'started',
	'in-progress': 'resumed',
	completed: 'completed',
};

export const initialPuzzleCompletion = (
	series: string,
	status: GameStatus | undefined,
): boolean | undefined => {
	if (status === undefined) return undefined;
	if (status !== 'completed') return false;
	// MovieGrid and PZLR save giving up or losing and a solve with the same status.
	return (movieGridGames[series] ?? pzlrGames[series]) ? undefined : true;
};

const completionLabels = (isComplete: boolean | undefined): string[] =>
	isComplete === undefined ? [] : [`is_complete:${isComplete}`];

export const puzzleEvent = (
	action: 'VIEW' | 'CLICK',
	{ gameId, series }: PuzzleTrackingContext,
	allowed: boolean | undefined,
	status?: GameStatus,
	progressLabels: string[] = [],
): ComponentEvent => ({
	component: {
		componentType: 'CONTAINER',
		id:
			action === 'VIEW'
				? 'puzzles-game-open'
				: 'puzzles-archive-selection',
		labels: [
			...puzzleLabels(series),
			...(allowed === undefined ? [] : [`allowed_to_play:${allowed}`]),
			...(status ? [`state:${gameState[status]}`] : []),
			...completionLabels(initialPuzzleCompletion(series, status)),
			...progressLabels,
		],
	},
	action,
	value: gameId,
});

export const puzzleGameAction = (
	{ gameId, series }: PuzzleTrackingContext,
	action: 'complete' | 'copy' | 'share',
	isComplete: boolean | undefined,
): ComponentEvent => ({
	component: {
		componentType: 'CONTAINER',
		id: `puzzles-game-${action}`,
		labels: [...puzzleLabels(series), ...completionLabels(isComplete)],
	},
	action: action === 'complete' ? 'DETECT' : 'CLICK',
	value: gameId,
});
