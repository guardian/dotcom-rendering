import { AdSlot as BridgetAdSlot } from '@guardian/bridget/AdSlot';
import type { IRect as BridgetRect } from '@guardian/bridget/Rect';
import { isUndefined } from '@guardian/libs';
import { breakpoints } from '@guardian/source/foundations';
import type { Breakpoint } from '@guardian/source/foundations';
import libDebounce from 'lodash.debounce';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { getCommercialClient, getUserClient } from '../lib/bridgetApi';
import { useMatchMedia } from '../lib/useMatchMedia';
import {
	adPlaceholderClass,
	rightAdsPlaceholderClass,
} from './AdPlaceholder.apps';
import { AdSlot } from './AdSlot.apps';

const calculateAdPosition = (element: Element): BridgetRect => {
	const elementRect = element.getBoundingClientRect();

	const scrollLeft =
		document.scrollingElement !== null
			? document.scrollingElement.scrollLeft
			: document.body.scrollLeft;
	const scrollTop =
		document.scrollingElement !== null
			? document.scrollingElement.scrollTop
			: document.body.scrollTop;

	/**
	 * Potential optimisation: round these numbers so they are less specific
	 * when we compare past and current ad positions. This may result in fewer
	 * calls to Bridget to update ad positions.
	 */
	return {
		x: elementRect.left + scrollLeft,
		y: elementRect.top + scrollTop,
		width: elementRect.width,
		height: elementRect.height,
	};
};

const positionsEqual = (a: BridgetRect, b: BridgetRect): boolean =>
	a.height === b.height && a.width === b.width && a.x === b.x && a.y === b.y;

const calculateAdPositions = (adSlots: HTMLDivElement[]): BridgetAdSlot[] =>
	adSlots.map(
		(slot) =>
			new BridgetAdSlot({
				rect: calculateAdPosition(slot),
				isSquare: false,
			}),
	);

const adsHaveMoved = (
	oldPositions: BridgetAdSlot[],
	newPositions: BridgetAdSlot[],
): boolean =>
	newPositions.some((newPosition, index) => {
		const oldPositionRect = oldPositions[index]?.rect;

		if (isUndefined(oldPositionRect)) {
			return false;
		} else {
			return !positionsEqual(newPosition.rect, oldPositionRect);
		}
	});

const updateAds = (positions: BridgetAdSlot[]) =>
	getCommercialClient()
		.updateAdverts(positions)
		.catch(() => console.error('Error updating adverts'));

const debounceUpdateAds = libDebounce(updateAds, 100, { leading: true });

/**
 * How long ad slot positions must stay unchanged before we treat the layout as
 * settled and tell the native layer where the ads should be.
 */
const SETTLE_DURATION_MS = 150;

/**
 * The longest we'll wait for positions to settle after a layout change before
 * sending them anyway, e.g. if an interactive runs a continuous animation.
 */
const MAX_SETTLE_WAIT_MS = 3000;

/* ********* AD PORTALS ********* \
 * AD POSITIONS IN RIGHT COLUMN
 * If we're on a screen bigger than the `rightAlignFrom` prop (defaults to desktop)
 * We attempt to find the right aligned ad placeholder
 * If we find it, we create a single portal for the right aligned adverts
 * And include the individual adverts inside it (spaced out using flexbox)
 * .________._________________.________.
 * |        |_________________|        |
 * |        |_________________|########|
 * |        |_________________|        |
 * |        |_________________|        |
 * |        |_________________|########|
 * |________|_________________|________|
 *
 *
 * INLINE ADVERTS
 * If we're on a screen smaller than the `rightAlignFrom` prop (defaults to desktop)
 * Or we are unable to find the right aligned ad placeholder
 * We fall back to the inline ad placeholders
 * And we create individual portals for each inline advert
 * .________________.
 * |________________|
 * |################|
 * |________________|
 * |________________|
 * |################|
 * .________________.
 *
 */

export const AdPortals = ({
	rightAlignFrom = 'desktop',
	isInteractive = false,
}: {
	// In most cases, we want to try to display ads in the right column from desktop upwards.
	// For blogs, we want right aligned from wide upwards.
	rightAlignFrom?: Breakpoint;
	// Interactive articles can manipulate layout arbitrarily, requiring a more
	// robust update strategy than the standard resize observer approach.
	isInteractive?: boolean;
}) => {
	// Server-rendered placeholder elements for inline ad slots to be inserted into (below desktop breakpoint)
	const [adPlaceholders, setAdPlaceholders] = useState<Element[]>([]);
	// Server-rendered placeholder elements for right aligned ad slots to be inserted into (above desktop breakpoint)
	const [rightAdPlaceholder, setRightAdPlaceholder] = useState<Element>();
	// References to client-side rendered ad slots.
	const adSlots = useRef<HTMLDivElement[]>([]);
	// Reset list of ad slot references, they're re-populated during rendering
	adSlots.current = [];
	// Positions of client-side rendered ad slots.
	const adPositions = useRef<BridgetAdSlot[]>([]);
	// The height of the body element.
	const bodyHeight = useRef(0);
	const tryRightAligned = useMatchMedia(
		`(min-width: ${breakpoints[rightAlignFrom]}px)`,
	);

	/**
	 * Setup Ads
	 *
	 * After first render, and only after first render, check if the user has
	 * the premium tier. If not, set up ads by looking for ad placeholder
	 * elements in the page and storing them. These will be used to render
	 * client-side ad slots.
	 */
	useEffect(() => {
		void getUserClient()
			.isPremium()
			.then((isPremium) => {
				if (!isPremium) {
					setAdPlaceholders(
						Array.from(
							document.getElementsByClassName(adPlaceholderClass),
						),
					);
					setRightAdPlaceholder(
						document.getElementsByClassName(
							rightAdsPlaceholderClass,
						)[0],
					);
				}
			})
			.catch(() => console.error('Error setting up ads'));
	}, []);

	/**
	 * Insert Ads
	 *
	 * Once the list of ad placeholders is available, the last render should
	 * have populated the client-side ad slots. We can use references to those
	 * ad slots to calculate their positions, and pass these to the native
	 * layer so that it can insert ads. If the number of ad slots doesn't match
	 * the number of placeholders, then the ad slot references haven't been set
	 * up correctly and we shouldn't try to insert or update ads.
	 *
	 * Update Ads (standard articles)
	 *
	 * Ask the native layer to update the positions of the adverts whenever the
	 * body element's height changes, because this typically means the ad slot
	 * positions will have changed. To minimise the number of calls to the
	 * native layer we:
	 * - Check the new ad positions against the previous ones to make sure
	 * they've changed.
	 * - Debounce any calls to the Bridget `updateAdverts` method.
	 *
	 * Update Ads (interactive articles)
	 *
	 * We defer the initial insertion until the browser is idle, so that fonts,
	 * images, and interactive atoms have had a chance to settle before we
	 * calculate ad positions.
	 *
	 * The native layer paints adverts over the ad slots at the positions we
	 * give it, so whenever the slots move we need to send it new positions.
	 * Slots can move for many reasons, especially in interactives, which can
	 * manipulate layout arbitrarily (animations, transitions, transforms,
	 * dynamic content). Several of these don't change the body height, and
	 * may still be in progress for some time after the event that caused them.
	 *
	 * So rather than measuring once when something happens, any of the
	 * following starts watching the ad slot positions on each animation frame
	 * until they have stayed still for `SETTLE_DURATION_MS`:
	 * - the body (or right ad column) is resized
	 * - the user stops scrolling
	 * - a CSS transition or animation ends anywhere on the page
	 *
	 * Once positions have settled, we send them to the native layer if they
	 * differ from the last positions we sent. After the user stops scrolling
	 * we also send them if they haven't changed. The native layer doesn't tell
	 * us where its adverts actually are and an update it ignored (for example,
	 * one that arrived before it had finished inserting the adverts) would
	 * otherwise never be corrected. Native updates are idempotent, so re-sending
	 * positions once per scroll gesture keeps the two in sync cheaply.
	 */
	useEffect(() => {
		let resizeObserver: ResizeObserver | undefined = undefined;

		let idleCallbackHandle: number | undefined = undefined;
		let timeoutHandle: ReturnType<typeof setTimeout> | undefined =
			undefined;
		let frameHandle: number | undefined = undefined;
		let handleScrollEnd: ReturnType<typeof libDebounce> | undefined =
			undefined;
		let handleAnimationEnd: (() => void) | undefined = undefined;

		if (
			adPlaceholders.length !== 0 &&
			adPlaceholders.length === adSlots.current.length
		) {
			if (isInteractive) {
				let hasInserted = false;
				let watchStartedAt = 0;
				let stableSince = 0;
				let lastMeasured: BridgetAdSlot[] | undefined = undefined;
				let resyncWhenSettled = false;

				const checkPositions = (now: number) => {
					const measured = calculateAdPositions(adSlots.current);

					if (
						isUndefined(lastMeasured) ||
						adsHaveMoved(lastMeasured, measured)
					) {
						lastMeasured = measured;
						stableSince = now;
					}

					const settled = now - stableSince >= SETTLE_DURATION_MS;
					const waitedTooLong =
						now - watchStartedAt >= MAX_SETTLE_WAIT_MS;

					if (!settled && !waitedTooLong) {
						frameHandle = requestAnimationFrame(checkPositions);
						return;
					}

					frameHandle = undefined;
					lastMeasured = undefined;

					if (
						resyncWhenSettled ||
						adsHaveMoved(adPositions.current, measured)
					) {
						resyncWhenSettled = false;
						adPositions.current = measured;
						void updateAds(measured);
					}
				};

				const watchPositions = ({ resync }: { resync: boolean }) => {
					if (!hasInserted) return;
					if (resync) resyncWhenSettled = true;
					watchStartedAt = performance.now();
					if (frameHandle === undefined) {
						stableSince = watchStartedAt;
						frameHandle = requestAnimationFrame(checkPositions);
					}
				};

				handleScrollEnd = libDebounce(
					() => watchPositions({ resync: true }),
					100,
				);
				handleAnimationEnd = () => watchPositions({ resync: false });

				const insertAds = () => {
					adPositions.current = calculateAdPositions(adSlots.current);
					bodyHeight.current = document.body.clientHeight;
					hasInserted = true;
					void getCommercialClient()
						.insertAdverts(adPositions.current)
						.catch(() => console.error('Error inserting ads'));
					// Layout may still be changing (e.g. fonts or animations)
					watchPositions({ resync: false });
				};

				if ('requestIdleCallback' in window) {
					idleCallbackHandle = requestIdleCallback(insertAds, {
						timeout: 1000,
					});
				} else {
					timeoutHandle = setTimeout(insertAds, 200);
				}

				document.addEventListener('scroll', handleScrollEnd, {
					passive: true,
				});
				document.addEventListener('transitionend', handleAnimationEnd, {
					capture: true,
					passive: true,
				});
				document.addEventListener('animationend', handleAnimationEnd, {
					capture: true,
					passive: true,
				});

				resizeObserver = new ResizeObserver((entries) => {
					if (
						!isUndefined(entries[0]) &&
						entries[0].target.clientHeight !== bodyHeight.current
					) {
						bodyHeight.current = entries[0].target.clientHeight;
						watchPositions({ resync: false });
					}
				});
			} else {
				adPositions.current = calculateAdPositions(adSlots.current);
				bodyHeight.current = document.body.clientHeight;
				void getCommercialClient()
					.insertAdverts(adPositions.current)
					.catch(() => console.error('Error inserting ads'));

				resizeObserver = new ResizeObserver((entries) => {
					if (
						!isUndefined(entries[0]) &&
						entries[0].target.clientHeight !== bodyHeight.current
					) {
						bodyHeight.current = entries[0].target.clientHeight;
						const newAdPositions = calculateAdPositions(
							adSlots.current,
						);

						if (adsHaveMoved(adPositions.current, newAdPositions)) {
							void debounceUpdateAds(newAdPositions);
							adPositions.current = newAdPositions;
						}
					}
				});
			}

			resizeObserver.observe(document.body);

			/**
			 *  Observe the rightAdPlaceholder which contains most viewed, which may render after the
			 *  ad portals have been set up (pushing down the ad slots)
			 **/
			if (tryRightAligned && rightAdPlaceholder) {
				resizeObserver.observe(rightAdPlaceholder);
			}
		}

		return () => {
			resizeObserver?.disconnect();
			if (handleScrollEnd) {
				document.removeEventListener('scroll', handleScrollEnd);
				handleScrollEnd.cancel();
			}
			if (handleAnimationEnd) {
				document.removeEventListener(
					'transitionend',
					handleAnimationEnd,
					{ capture: true },
				);
				document.removeEventListener(
					'animationend',
					handleAnimationEnd,
					{ capture: true },
				);
			}
			if (frameHandle !== undefined) {
				cancelAnimationFrame(frameHandle);
			}
			if (idleCallbackHandle !== undefined) {
				cancelIdleCallback(idleCallbackHandle);
			}
			if (timeoutHandle !== undefined) {
				clearTimeout(timeoutHandle);
			}
		};
	}, [adPlaceholders, rightAdPlaceholder, tryRightAligned, isInteractive]);

	const renderAdSlot = (id: string) => (
		<AdSlot
			key={id}
			ref={(node) => {
				if (node !== null) {
					adSlots.current = [...adSlots.current, node];
				}
			}}
		/>
	);

	if (tryRightAligned && rightAdPlaceholder) {
		return createPortal(
			<>{adPlaceholders.map((ad) => renderAdSlot(ad.id))}</>,
			rightAdPlaceholder,
		);
	}

	return (
		<>{adPlaceholders.map((ad) => createPortal(renderAdSlot(ad.id), ad))}</>
	);
};
