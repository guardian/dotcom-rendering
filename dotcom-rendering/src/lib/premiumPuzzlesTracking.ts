import type { ComponentEvent, TAction } from '@guardian/ophan-tracker-js';
import { puzzleLabels, type PuzzleTrackingContext } from './puzzleTracking';

/**
 * Ophan component events for the premium puzzles modal, so we can count how
 * many readers are shown it and what they do next.
 *
 * `componentType` has to be one of Ophan's fixed values and none is specific to
 * a subscription wall, so this uses the generic acquisitions one. Events are
 * told apart by their `id`:
 *
 * - `puzzles-premium-modal`: the modal itself. Its `VIEW` is sent when it is
 *   shown.
 * - `puzzles-premium-modal-subscribe`, `-archive` and `-sign-in`: the
 *   `CLICK` of each link.
 *
 * Every event carries the same `INTCMP` that the "Subscribe" link sends to
 * Support (see `puzzlesAcquisition.ts`), so views, clicks and acquisitions can
 * be joined by puzzle series.
 */
const PREMIUM_PUZZLES_MODAL_ID = 'puzzles-premium-modal';

export type PremiumPuzzlesModalLink = 'subscribe' | 'archive' | 'sign-in';

export const buildPremiumPuzzlesModalEvent = ({
	action,
	intcmp,
	link,
	puzzle,
}: {
	action: Extract<TAction, 'VIEW' | 'CLICK'>;
	puzzle?: PuzzleTrackingContext;
	intcmp?: string;
	/** The link that was clicked. Left out for the modal's own `VIEW`. */
	link?: PremiumPuzzlesModalLink;
}): ComponentEvent => ({
	component: {
		componentType: 'ACQUISITIONS_OTHER',
		...(puzzle && { labels: puzzleLabels(puzzle.series) }),
		id: link
			? `${PREMIUM_PUZZLES_MODAL_ID}-${link}`
			: PREMIUM_PUZZLES_MODAL_ID,
		...(intcmp !== undefined && intcmp !== ''
			? { campaignCode: intcmp }
			: {}),
	},
	action,
	...(puzzle && { value: puzzle.gameId }),
});
