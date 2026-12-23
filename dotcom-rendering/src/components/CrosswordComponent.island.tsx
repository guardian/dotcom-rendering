import { css } from '@emotion/react';
import { Crossword as ReactCrossword } from '@guardian/react-crossword';
import type { CrosswordProps, ProgressChange } from '@guardian/react-crossword';
import {
	between,
	from,
	headlineBold14,
	headlineBold17,
	space,
	textSans12,
	textSans14,
	textSansItalic12,
} from '@guardian/source/foundations';
import { Hide } from '@guardian/source/react-components';
import libDebounce from 'lodash.debounce';
import type { ReactNode } from 'react';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createCrosswordTracking } from '../lib/crosswordTracking';
import { getAuthStatus, subscribeToAuthStateChange } from '../lib/identity';
import { getCrosswordAccessIdentity } from '../lib/puzzleProgress/adapters/crossword';
import { useCrosswordProgressReporting } from '../lib/puzzleProgress/useCrosswordProgressReporting';
import { removeMediaRulePrefix, useMatchMedia } from '../lib/useMatchMedia';
import { palette } from '../palette';
import { AdSlot } from './AdSlot.web';
import { useReportPuzzleOpen } from './PuzzleOpenTracking.island';

const CluesHeader = memo(({ children }: { children: ReactNode }) => {
	return (
		<div
			css={css`
				${headlineBold17};
				border-top: 1px solid
					${palette('--crossword-clues-header-border-top')};
				border-bottom: 1px dotted
					${palette('--crossword-clues-header-border-bottom')};
				height: 2em;
				margin-bottom: 0.5em;
				text-transform: capitalize;
				@media print {
					${headlineBold14};
					border: none;
					height: auto;
					margin-bottom: 0.25em;
				}
			`}
		>
			{children}
		</div>
	);
});

const MobileBannerAdComponent = () => {
	return (
		<Hide from="phablet">
			<AdSlot position="crossword-banner-mobile" />
		</Hide>
	);
};

const Layout: CrosswordProps['Layout'] = ({
	Grid,
	Clues,
	Controls,
	SavedMessage,
	AnagramHelper,
	FocusedClue,
	gridWidth,
	MobileBannerAd,
}) => {
	const cluesRef = useRef<HTMLDivElement>(null);
	const [showGradient, setShowGradient] = useState(false);

	const betweenTabletAndLeftCol = useMatchMedia(
		removeMediaRulePrefix(between.tablet.and.leftCol),
	);

	const updateGradientVisibility = () => {
		const clueList = cluesRef.current;
		if (!clueList) {
			return;
		}
		const scrollPos = clueList.scrollTop;
		const maxScroll = clueList.scrollHeight - clueList.clientHeight;
		setShowGradient(scrollPos < maxScroll - 16);
	};

	useEffect(() => {
		const clueList = cluesRef.current;
		if (!clueList) {
			return;
		}

		updateGradientVisibility();

		clueList.addEventListener(
			'scroll',
			libDebounce(updateGradientVisibility, 100),
		);
		window.addEventListener(
			'resize',
			libDebounce(updateGradientVisibility, 100),
		);

		return () => {
			clueList.removeEventListener(
				'scroll',
				libDebounce(updateGradientVisibility, 100),
			);
			window.removeEventListener(
				'resize',
				libDebounce(updateGradientVisibility, 100),
			);
		};
	}, []);

	return (
		<div
			css={css`
				display: flex;
				flex-direction: column;
				gap: ${space[4]}px;
				${from.tablet} {
					flex-direction: row;
				}
				@media print {
					flex-direction: column;
				}
			`}
		>
			<AnagramHelper />
			<div
				css={css`
					flex-basis: ${gridWidth}px;
					@media print {
						flex-basis: auto;
						max-width: 400px;
						max-height: 400px;
					}
				`}
			>
				<FocusedClue
					additionalCss={css`
						max-width: ${gridWidth}px;
						${from.tablet} {
							display: none;
						}
					`}
				/>
				<Grid />
				<div
					data-print-layout="hide"
					css={css`
						max-width: ${gridWidth}px;
					`}
				>
					<FocusedClue
						additionalCss={css`
							max-width: ${gridWidth}px;
							${from.tablet} {
								display: none;
							}
						`}
					/>
					{typeof MobileBannerAd !== 'undefined' && (
						<MobileBannerAd />
					)}
					<Controls />
					<div
						css={css`
							${textSansItalic12};
						`}
					>
						<SavedMessage />
					</div>
				</div>
			</div>

			<div
				css={css`
					position: relative;
					flex: 1;
					display: flex;
					${from.tablet} {
						max-height: ${gridWidth}px;
						::after {
							display: ${showGradient ? 'block' : 'none'};
							position: absolute;
							content: '';
							bottom: 0;
							left: 0;
							width: 100%;
							height: 64px;
							background-image: linear-gradient(
								180deg,
								transparent,
								${palette('--article-background')}
							);
						}
					}
					${from.leftCol} {
						max-height: none;
						::after {
							background-image: none;
						}
					}
					@media print {
						max-height: none;
						::after {
							background-image: none;
						}
					}
				`}
			>
				<div
					ref={cluesRef}
					css={css`
						${textSans14};
						flex: 1;
						display: flex;
						flex-direction: column;
						gap: ${space[4]}px;
						${from.tablet} {
							overflow-y: scroll;
						}
						${from.desktop} {
							flex-direction: row;
						}
						${from.leftCol} {
							overflow: visible;
						}
						> * {
							flex: 1;
						}
						@media print {
							flex-direction: row;
							${textSans12};
						}
					`}
				>
					<Clues
						direction="across"
						Header={CluesHeader}
						scrollToSelected={betweenTabletAndLeftCol}
					/>
					<Clues
						direction="down"
						Header={CluesHeader}
						scrollToSelected={betweenTabletAndLeftCol}
					/>
				</div>
			</div>
		</div>
	);
};

export const CrosswordComponent = ({
	data,
	pageId,
	reportOpen: reportGatedOpen,
	canRenderAds,
	restoreCompletion,
}: {
	data: CrosswordProps['data'];
	pageId?: string;
	reportOpen?: ReturnType<typeof useReportPuzzleOpen>;
	canRenderAds?: boolean;
	restoreCompletion?: boolean;
}) => {
	const saveProgress = useCrosswordProgressReporting(data);
	const reportFreeOpen = useReportPuzzleOpen(
		{
			series: `crossword-${data.crosswordType}`,
			gameId: pageId ?? data.id,
		},
		true,
	);
	const reportOpen = reportGatedOpen ?? reportFreeOpen;
	const tracking = useMemo(
		() =>
			pageId !== undefined
				? createCrosswordTracking(data, pageId)
				: undefined,
		[data, pageId],
	);
	useEffect(() => tracking?.listen(), [tracking]);

	const identity = getCrosswordAccessIdentity(data);
	const puzzleId = identity?.puzzleId;
	const puzzleDate = identity?.puzzleDate;
	const { crosswordType } = data;
	const [lookupFinished, setLookupFinished] = useState(false);
	const [completion, setCompletion] = useState<{
		puzzleId: string;
		readerId: string;
	}>();

	useEffect(() => {
		if (!restoreCompletion || !puzzleId || !puzzleDate) return;
		let pending: AbortController | undefined;
		const refresh = () => {
			pending?.abort();
			const controller = new AbortController();
			pending = controller;
			void (async () => {
				const auth = await getAuthStatus();
				if (controller.signal.aborted) {
					return;
				}
				if (auth.kind !== 'SignedIn') {
					setCompletion(undefined);
					return;
				}
				const readerId = auth.idToken.claims.sub;
				setCompletion((previous) =>
					previous?.readerId === readerId ? previous : undefined,
				);
				const response = await fetch(
					`${window.guardian.config.page.ajaxUrl}/puzzles-and-games/game/crossword-${crosswordType}/${puzzleDate}.json`,
					{
						headers: {
							Authorization: `Bearer ${auth.accessToken.accessToken}`,
						},
						credentials: 'include',
						cache: 'no-store',
						signal: controller.signal,
					},
				);
				if (!response.ok) return;
				const game: unknown = await response.json();
				if (
					!controller.signal.aborted &&
					typeof game === 'object' &&
					game !== null &&
					'puzzleId' in game &&
					game.puzzleId === puzzleId &&
					'gameStatus' in game
				) {
					if (game.gameStatus === 'completed') {
						setCompletion({ puzzleId, readerId });
					} else if (
						game.gameStatus === 'in-progress' ||
						game.gameStatus === 'not-started'
					) {
						setCompletion(undefined);
					}
				}
			})()
				.catch(() => {
					/* Keep local progress when the lookup is unavailable. */
				})
				.finally(() => {
					if (!controller.signal.aborted) setLookupFinished(true);
				});
		};
		refresh();
		const unsubscribe = subscribeToAuthStateChange(refresh);
		return () => {
			pending?.abort();
			unsubscribe();
		};
	}, [restoreCompletion, puzzleId, puzzleDate, crosswordType]);

	// Wait for the saved solution when available, but don't hold up a reader
	// who starts playing while the lookup is still in flight.
	const ready =
		restoreCompletion !== true ||
		puzzleId === undefined ||
		puzzleDate === undefined ||
		lookupFinished;
	const open = useCallback(() => {
		const labels = tracking?.openingLabels();
		if (labels) reportOpen(undefined, labels);
	}, [tracking, reportOpen]);
	useEffect(() => {
		if (ready) open();
	}, [ready, open]);
	const onProgressRestore = (state: ProgressChange) => {
		tracking?.restore(state);
		if (ready) open();
	};
	const onProgressChange = (state: ProgressChange) => {
		open();
		tracking?.change(state);
		saveProgress(state);
	};

	const completed =
		!!restoreCompletion && !!puzzleId && completion?.puzzleId === puzzleId;
	return (
		<>
			{completed && !data.solutionAvailable && (
				<p role="status">Completed</p>
			)}
			<ReactCrossword
				key={data.id}
				restoreCompleted={completed}
				data={data}
				Layout={Layout}
				MobileBannerAd={
					canRenderAds ? MobileBannerAdComponent : undefined
				}
				onProgressRestore={onProgressRestore}
				onInteraction={(event) => {
					open();
					tracking?.interaction(event);
				}}
				onProgressChange={onProgressChange}
				textColor={palette('--crossword-text')}
				anagramHelperBackgroundColor={palette(
					'--crossword-anagram-helper-background',
				)}
			/>
		</>
	);
};
