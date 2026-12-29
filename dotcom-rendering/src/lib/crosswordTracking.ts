import { storage } from '@guardian/libs';
import type { ComponentEvent } from '@guardian/ophan-tracker-js';
import type {
	CrosswordInteraction,
	CrosswordProps,
	ProgressChange,
} from '@guardian/react-crossword';
import { submitComponentEvent } from '../client/ophan/ophan';
import { puzzleLabels } from './puzzleTracking';

type Crossword = CrosswordProps['data'];

const completedClues = (
	entries: Crossword['entries'],
	progress: ProgressChange['progress'],
) =>
	entries.filter(({ position, direction, length }) => {
		const cell = { ...position };
		const axis = direction === 'across' ? 'x' : 'y';
		for (let i = 0; i < length; i++) {
			if ((progress[cell.x]?.[cell.y] ?? '') === '') return false;
			cell[axis]++;
		}
		return length > 0;
	}).length;

const readElapsed = (key: string) => {
	try {
		const saved = storage.local.get(key);
		return typeof saved === 'number' && Number.isFinite(saved) && saved >= 0
			? saved
			: 0;
	} catch {
		return 0;
	}
};

type CrosswordTracking = {
	restore: (state: ProgressChange) => void;
	openingLabels: () => string[] | undefined;
	change: (state: ProgressChange) => void;
	interaction: (event: CrosswordInteraction) => void;
	listen: () => () => void;
};

/** One page visit. Only elapsed milliseconds are persisted across visits. */
export const createCrosswordTracking = (
	data: Crossword,
	gameId: string,
): CrosswordTracking => {
	const key = `gu.crossword.elapsed.${gameId}`;
	const checkable =
		data.solutionAvailable &&
		data.entries.every((entry) => entry.solution?.length === entry.length);
	const labels = puzzleLabels(`crossword-${data.crosswordType}`);
	let board: ProgressChange | undefined;
	let elapsed = 0;
	let startedAt: number | undefined;
	let paused = false;
	let solved = false;
	let opening: string[] | undefined;

	const send = (
		id: string,
		action: ComponentEvent['action'],
		details: string[],
	) => {
		void submitComponentEvent(
			{
				component: {
					componentType: 'CONTAINER',
					id,
					labels: [...labels, ...details],
				},
				action,
				value: gameId,
			},
			'Web',
		).catch(() => undefined);
	};

	const snapshot = (state: ProgressChange) => [
		`filled_cells:${state.filledCells}`,
		`completed_clues:${completedClues(data.entries, state.progress)}`,
		...(checkable ? [`is_complete:${state.isComplete}`] : []),
		`time_elapsed:${Math.floor(elapsed / 1000)}`,
	];

	const save = () => {
		try {
			storage.local.set(key, elapsed);
		} catch {
			// A browser may disable storage. Keep timing this visit in memory.
		}
	};

	const start = () => {
		if (!document.hidden && !solved && startedAt === undefined) {
			startedAt = performance.now();
		}
	};

	const stop = () => {
		if (startedAt !== undefined) {
			elapsed += performance.now() - startedAt;
			startedAt = undefined;
			save();
		}
	};

	const pause = () => {
		if (!board || paused || solved || startedAt === undefined) return;
		stop();
		paused = true;
		send('puzzles-game-pause', 'DETECT', snapshot(board));
	};

	const resume = () => {
		if (!paused || document.hidden) return;
		paused = false;
		start();
	};

	return {
		restore(state: ProgressChange) {
			if (!board) elapsed = readElapsed(key);
			board = state;
			solved = checkable && state.isComplete;
			if (solved) stop();
			opening = snapshot(state);
		},
		openingLabels: () => opening,
		change(state: ProgressChange) {
			board = state;
			if (solved) return;
			start();
			if (checkable && state.isComplete) {
				stop();
				solved = true;
				send('puzzles-game-complete', 'DETECT', snapshot(state));
			}
		},
		interaction(event: CrosswordInteraction) {
			send(`puzzles-crossword-${event.type}`, 'CLICK', [
				...('clueId' in event ? [`clue_id:${event.clueId}`] : []),
				...('direction' in event
					? [
							`x:${event.x}`,
							`y:${event.y}`,
							`direction:${event.direction}`,
						]
					: []),
			]);
			if (event.type === 'clear-grid') {
				solved = false;
				startedAt = undefined;
				elapsed = 0;
				save();
			}
			start();
		},
		listen() {
			const visibility = () => (document.hidden ? pause() : resume());
			document.addEventListener('visibilitychange', visibility);
			window.addEventListener('pagehide', pause);
			window.addEventListener('pageshow', resume);
			return () => {
				document.removeEventListener('visibilitychange', visibility);
				window.removeEventListener('pagehide', pause);
				window.removeEventListener('pageshow', resume);
				pause();
			};
		},
	};
};
