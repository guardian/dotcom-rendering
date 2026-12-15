import { useEffect, useRef } from 'react';
import { submitComponentEvent } from '../client/ophan/ophan';
import { puzzleEvent, type PuzzleTrackingContext } from '../lib/puzzleTracking';

export const usePuzzleOpenTracking = (
	{ series, gameId }: PuzzleTrackingContext,
	access: boolean | 'pending' | undefined,
) => {
	const reported = useRef<string>();
	useEffect(() => {
		if (access === 'pending' || reported.current === gameId) {
			return;
		}
		reported.current = gameId;
		void submitComponentEvent(
			puzzleEvent('VIEW', { series, gameId }, access),
			'Web',
		).catch(() => undefined);
	}, [access, gameId, series]);
};

/** Ungated crossword pages have no client-side access decision to wait for. */
export const PuzzleOpenTracking = (props: PuzzleTrackingContext) => {
	usePuzzleOpenTracking(props, true);
	return null;
};
