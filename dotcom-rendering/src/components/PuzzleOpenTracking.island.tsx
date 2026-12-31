import { useCallback, useEffect, useRef } from 'react';
import { submitComponentEvent } from '../client/ophan/ophan';
import type { GameStatus } from '../lib/puzzleProgress/types';
import { puzzleEvent, type PuzzleTrackingContext } from '../lib/puzzleTracking';

export const useReportPuzzleOpen = (
	{ series, gameId }: PuzzleTrackingContext,
	access: boolean | 'pending' | undefined,
) => {
	const reported = useRef<string>();
	return useCallback(
		(status?: GameStatus, progressLabels?: string[]) => {
			if (access === 'pending' || reported.current === gameId) {
				return;
			}
			reported.current = gameId;
			void submitComponentEvent(
				puzzleEvent(
					'VIEW',
					{ series, gameId },
					access,
					status,
					progressLabels,
				),
				'Web',
			).catch(() => undefined);
		},
		[access, gameId, series],
	);
};

export const usePuzzleOpenTracking = (
	puzzle: PuzzleTrackingContext,
	access: boolean | 'pending' | undefined,
) => {
	const reportOpen = useReportPuzzleOpen(puzzle, access);
	useEffect(() => reportOpen(), [reportOpen]);
};

/** Ungated crossword pages have no client-side access decision to wait for. */
export const PuzzleOpenTracking = (props: PuzzleTrackingContext) => {
	usePuzzleOpenTracking(props, true);
	return null;
};
