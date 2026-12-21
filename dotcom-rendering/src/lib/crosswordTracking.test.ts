import type { ProgressChange } from '@guardian/react-crossword';
import { quickCrossword } from '../../fixtures/manual/editionsCrossword';
import { submitComponentEvent } from '../client/ophan/ophan';
import { createCrosswordTracking } from './crosswordTracking';

jest.mock('../client/ophan/ophan', () => ({
	submitComponentEvent: jest.fn().mockResolvedValue(undefined),
}));

const gameId = 'crosswords/quick/123';
const sent = jest.mocked(submitComponentEvent);
const grid = (word: string): ProgressChange => ({
	progress: Array.from(word.padEnd(6), (letter) => [letter.trim()]),
	filledCells: word.length,
	totalCells: 6,
	isComplete: word === 'AAAAAA',
});

beforeEach(() => {
	jest.useFakeTimers();
	sent.mockClear();
});

afterEach(() => {
	jest.restoreAllMocks();
	jest.useRealTimers();
	localStorage.clear();
});

it('counts filled clues even if wrong and excludes the hidden interval from the accumulated time', () => {
	const hidden = jest.spyOn(document, 'hidden', 'get').mockReturnValue(false);
	const session = createCrosswordTracking(quickCrossword, gameId);
	const cleanup = session.listen();
	session.restore(grid(''));
	jest.advanceTimersByTime(9000);
	session.change(grid('SECRET'));
	jest.advanceTimersByTime(2500);
	hidden.mockReturnValue(true);
	document.dispatchEvent(new Event('visibilitychange'));
	window.dispatchEvent(new Event('pagehide'));
	expect(sent).toHaveBeenCalledTimes(1);
	expect(sent.mock.calls[0]?.[0]).toMatchObject({
		value: gameId,
		component: { id: 'puzzles-game-pause' },
	});
	expect(sent.mock.calls[0]?.[0].component.labels).toEqual(
		expect.arrayContaining([
			'filled_cells:6',
			'completed_clues:1',
			'is_complete:false',
			'time_elapsed:2',
		]),
	);
	expect(JSON.stringify(sent.mock.calls)).not.toContain('SECRET');
	jest.advanceTimersByTime(12000);
	hidden.mockReturnValue(false);
	document.dispatchEvent(new Event('visibilitychange'));
	jest.advanceTimersByTime(1500);
	session.change(grid('AAAAAA'));
	session.change(grid('AAAAAA'));
	cleanup();
	expect(sent).toHaveBeenCalledTimes(2);
	expect(sent.mock.calls[1]?.[0]).toMatchObject({
		action: 'DETECT',
		component: { id: 'puzzles-game-complete' },
	});
	expect(sent.mock.calls[1]?.[0].component.labels).toEqual(
		expect.arrayContaining(['time_elapsed:4', 'is_complete:true']),
	);
	const reopened = createCrosswordTracking(quickCrossword, gameId);
	reopened.restore(grid('AAAAAA'));
	expect(reopened.openingLabels()).toEqual(
		expect.arrayContaining(['is_complete:true', 'time_elapsed:4']),
	);
	expect(sent).toHaveBeenCalledTimes(2);
});

it('resets on a confirmed clear and keeps different crosswords separate', () => {
	const session = createCrosswordTracking(quickCrossword, gameId);
	const cleanup = session.listen();
	session.restore(grid(''));
	session.interaction({ type: 'select-clue', clueId: '1-across' });
	jest.advanceTimersByTime(6500);
	session.interaction({ type: 'clear-grid' });
	session.change(grid(''));
	jest.advanceTimersByTime(1400);
	cleanup();
	expect(sent.mock.calls.at(-1)?.[0].component.labels).toContain(
		'time_elapsed:1',
	);
	const other = createCrosswordTracking(
		quickCrossword,
		'crosswords/quick/124',
	);
	other.restore(grid(''));
	expect(other.openingLabels()).toContain('time_elapsed:0');
});

it('omits correctness if the solution is unavailable and reports only the selected cell metadata', () => {
	const session = createCrosswordTracking(
		{ ...quickCrossword, solutionAvailable: false },
		gameId,
	);
	session.restore(grid('SECRET'));
	expect(session.openingLabels()).toEqual([
		'filled_cells:6',
		'completed_clues:1',
		'time_elapsed:0',
	]);
	session.interaction({
		type: 'change-direction',
		x: 0,
		y: 1,
		direction: 'down',
		clueId: '2-down',
	});
	expect(sent.mock.calls[0]?.[0]).toEqual({
		action: 'CLICK',
		value: gameId,
		component: {
			id: 'puzzles-crossword-change-direction',
			componentType: 'CONTAINER',
			labels: [
				'puzzleTypeL1:word',
				'puzzleTypeL2:crossword',
				'puzzleTypeL3:cryptic_crossword',
				'clue_id:2-down',
				'x:0',
				'y:1',
				'direction:down',
			],
		},
	});
});
