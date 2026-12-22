import type { SerializedStyles } from '@emotion/react';
import { css } from '@emotion/react';
import { from, space, textSans14, until } from '@guardian/source/foundations';
import type { RefObject } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { center } from '../lib/center';
import { getZIndex } from '../lib/getZIndex';
import { palette } from '../palette';
import { getCurrentSectionId } from './HorizontalTableOfContents.island';

export type NewslettersPageTopic = {
	/** The id of the topic section that the pill links to */
	id: string;
	title: string;
};

type Props = {
	topics: NewslettersPageTopic[];
};

/** Room for the pills' focus outline, which the scroll container would clip. */
const FOCUS_ROOM = 2;

/**
 * The bar's vertical spacing, from the Figma designs. Below phablet the pills
 * are taller, to be easier to tap.
 *
 * The bar is the same height whether or not it's stuck. Its stuck state is
 * set by JavaScript, but it sticks with CSS alone, e.g. when a reader follows
 * a pill before the island hydrates. If its height changed with that state,
 * topic sections' `scroll-margin-top` couldn't match it, and the bar would
 * cover the top rule of the topic jumped to.
 */
const spacing = {
	mobile: {
		paddingTop: space[3],
		labelGap: space[2],
		pillHeight: 36,
		paddingBottom: space[3],
		marginBottom: space[3],
	},
	fromPhablet: {
		paddingTop: space[2],
		labelGap: space[2],
		pillHeight: 24,
		paddingBottom: space[3],
		marginBottom: 28,
	},
} as const;

/** The label's line height, fixed so that the bar's height is known. */
const LABEL_HEIGHT = 18;

type Spacing = (typeof spacing)[keyof typeof spacing];

const barHeight = ({
	paddingTop,
	labelGap,
	pillHeight,
	paddingBottom,
}: Spacing) =>
	paddingTop + LABEL_HEIGHT + labelGap + pillHeight + paddingBottom;

/** Allowance for sub-pixel rounding in layout measurements. */
const ROUNDING_TOLERANCE = 1;

/**
 * How far below the top of the viewport a topic section lands when the reader
 * follows its pill: just under the stuck bar, so that the section's own top
 * rule sits along the bar's bottom edge. The page scrolls in whole pixels but
 * sections can sit at fractional offsets, so this allows for rounding, which
 * could otherwise tuck the rule under the bar. Topic sections use it for their
 * `scroll-margin-top`.
 */
export const NEWSLETTERS_PAGE_TOPIC_SCROLL_MARGIN = {
	mobile: barHeight(spacing.mobile) + ROUNDING_TOLERANCE,
	fromPhablet: barHeight(spacing.fromPhablet) + ROUNDING_TOLERANCE,
};

const stickyStyles = css`
	position: sticky;
	top: 0;
	z-index: ${getZIndex('newslettersPageTopicNav')};
	background-color: ${palette('--newsletters-page-topic-nav-background')};
`;

/**
 * The space between the bar and the first topic. It's an element rather than
 * the bar's margin so that it can carry the side borders, which would
 * otherwise break between the bar and the first topic.
 */
const spacerStyles = css`
	${center}
	box-sizing: border-box;
	height: ${spacing.mobile.marginBottom}px;

	${from.phablet} {
		height: ${spacing.fromPhablet.marginBottom}px;
	}

	${from.tablet} {
		border-inline: 1px solid ${palette('--article-border')};
	}
`;

const containerStyles = css`
	${center}
	box-sizing: border-box;
	/* Figma uses a 10px edge inset on small mobiles; not a Source spacing token. */
	padding: ${spacing.mobile.paddingTop}px 10px
		${spacing.mobile.paddingBottom - FOCUS_ROOM}px;

	${from.phablet} {
		padding: ${spacing.fromPhablet.paddingTop}px ${space[5]}px
			${spacing.fromPhablet.paddingBottom - FOCUS_ROOM}px;
	}

	/* Continues the topic sections' side borders */
	${from.tablet} {
		border-inline: 1px solid ${palette('--article-border')};
	}
`;

const labelStyles = css`
	margin: 0 0 ${spacing.mobile.labelGap - FOCUS_ROOM}px;
	${textSans14};
	line-height: ${LABEL_HEIGHT}px;
	color: ${palette('--newsletters-page-topic-nav-text')};

	${from.phablet} {
		margin-bottom: ${spacing.fromPhablet.labelGap - FOCUS_ROOM}px;
	}
`;

const scrollerStyles = css`
	margin: 0 -${FOCUS_ROOM}px;
	overflow-x: auto;
	scrollbar-width: none;

	&::-webkit-scrollbar {
		display: none;
	}
`;

const fadeWidth = 101;

/**
 * Fades over the ends of the pills, where there's more to scroll to. They're
 * positioned, so they're drawn over the pills without needing a z-index.
 */
const fadeStyles = css`
	position: relative;

	&::before,
	&::after {
		content: '';
		position: absolute;
		top: 0;
		bottom: 0;
		width: ${fadeWidth / 2}px;
		pointer-events: none;
		visibility: hidden;
		background: linear-gradient(
			90deg,
			transparent 0%,
			${palette('--newsletters-page-topic-nav-background')} 100%
		);

		${from.phablet} {
			width: ${fadeWidth}px;
		}
	}

	&::before {
		left: -${FOCUS_ROOM}px;
		transform: rotate(180deg);
	}

	&::after {
		right: -${FOCUS_ROOM}px;
	}
`;

const showFadeStyles: Record<'prev' | 'next', SerializedStyles> = {
	prev: css`
		&::before {
			visibility: visible;
		}
	`,
	next: css`
		&::after {
			visibility: visible;
		}
	`,
};

const listStyles = css`
	display: flex;
	gap: ${space[2]}px;
	width: max-content;
	margin: 0;
	padding: ${FOCUS_ROOM}px;
	list-style: none;
`;

/**
 * Block-level, so each row is exactly a pill high. An inline pill would sit
 * in a line box as tall as the page font's, which varies, and so would the
 * bar's height, letting it cover the top rule of the topic jumped to.
 */
const pillStyles = css`
	${textSans14};
	display: flex;
	align-items: center;
	box-sizing: border-box;
	white-space: nowrap;
	text-decoration: none;
	border-radius: ${spacing.mobile.pillHeight}px;
	border: 1px solid ${palette('--newsletters-page-topic-pill-border')};
	color: ${palette('--newsletters-page-topic-pill-text')};
	background-color: ${palette('--newsletters-page-topic-pill-background')};

	${until.phablet} {
		height: ${spacing.mobile.pillHeight}px;
		padding: 0 ${space[4]}px;
	}

	${from.phablet} {
		height: ${spacing.fromPhablet.pillHeight}px;
		padding: 0 ${space[3]}px;
	}

	&:hover {
		background-color: ${palette(
			'--newsletters-page-topic-pill-hover-background',
		)};
	}

	&:focus-visible {
		outline: ${FOCUS_ROOM}px solid
			${palette('--newsletters-page-topic-pill-active-background')};
		outline-offset: 0;
	}

	&[aria-current='location'] {
		color: ${palette('--newsletters-page-topic-pill-active-text')};
		background-color: ${palette(
			'--newsletters-page-topic-pill-active-background',
		)};
		border-color: ${palette(
			'--newsletters-page-topic-pill-active-background',
		)};
	}
`;

const getScrollBehavior = (): ScrollBehavior =>
	window.matchMedia('(prefers-reduced-motion: reduce)').matches
		? 'auto'
		: 'smooth';

/**
 * Wraps `callback` so that however often it's scheduled, e.g. on every scroll
 * event, it runs at most once per animation frame.
 */
const throttleToAnimationFrame = (callback: () => void) => {
	let frame: number | undefined;

	const schedule = () => {
		frame ??= window.requestAnimationFrame(() => {
			frame = undefined;
			callback();
		});
	};

	const cancel = () => {
		if (frame !== undefined) window.cancelAnimationFrame(frame);
	};

	return { schedule, cancel };
};

/** Calls `callback` now, then whenever the page scrolls or resizes. */
const useOnPageScroll = (callback: () => void) => {
	useEffect(() => {
		const { schedule, cancel } = throttleToAnimationFrame(callback);

		callback();
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule);

		return () => {
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
			cancel();
		};
	}, [callback]);
};

/**
 * Whether the bar is stuck to the top of the viewport, and which topic
 * section the reader is in.
 */
const useScrollState = (
	barRef: RefObject<HTMLElement>,
	topics: NewslettersPageTopic[],
) => {
	const [isStuck, setIsStuck] = useState(false);
	const [currentTopicId, setCurrentTopicId] = useState<string>();

	const update = useCallback(() => {
		const bar = barRef.current;
		if (!bar) return;

		setIsStuck(bar.getBoundingClientRect().top <= ROUNDING_TOLERANCE);

		const sections = topics
			.map(({ id }) => document.getElementById(id))
			.filter((section): section is HTMLElement => section !== null);
		const [firstSection] = sections;
		if (!firstSection) return;

		// The line a section has to reach to become the current one: where
		// following its pill lands it.
		const selectionLine = parseFloat(
			window.getComputedStyle(firstSection).scrollMarginTop,
		);

		setCurrentTopicId(
			getCurrentSectionId(
				sections.map((section) => ({
					id: section.id,
					top: section.getBoundingClientRect().top,
				})),
				Number.isNaN(selectionLine) ? 0 : selectionLine,
			),
		);
	}, [barRef, topics]);

	useOnPageScroll(update);

	return { isStuck, currentTopicId };
};

/** Whether the pills have more to scroll to on each side. */
const useScrollableSides = (scrollerRef: RefObject<HTMLElement>) => {
	const [canScrollPrev, setCanScrollPrev] = useState(false);
	const [canScrollNext, setCanScrollNext] = useState(false);

	useEffect(() => {
		const scroller = scrollerRef.current;
		if (!scroller) return;

		const update = () => {
			const maxScrollLeft = scroller.scrollWidth - scroller.clientWidth;
			setCanScrollPrev(scroller.scrollLeft > ROUNDING_TOLERANCE);
			setCanScrollNext(
				scroller.scrollLeft < maxScrollLeft - ROUNDING_TOLERANCE,
			);
		};
		const { schedule, cancel } = throttleToAnimationFrame(update);

		update();
		scroller.addEventListener('scroll', schedule, { passive: true });

		// Re-measure when the pills change size, e.g. on window resize or once
		// web fonts load.
		let resizeObserver: ResizeObserver | undefined;
		if (typeof ResizeObserver !== 'undefined') {
			resizeObserver = new ResizeObserver(schedule);
			resizeObserver.observe(scroller);
			if (scroller.firstElementChild) {
				resizeObserver.observe(scroller.firstElementChild);
			}
		} else {
			window.addEventListener('resize', schedule);
		}

		return () => {
			scroller.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
			resizeObserver?.disconnect();
			cancel();
		};
	}, [scrollerRef]);

	return { canScrollPrev, canScrollNext };
};

/**
 * Keeps the current topic's pill centred in the row. This scrolls the row
 * only, unlike `scrollIntoView`, which would also scroll the page.
 */
const useCentredCurrentPill = (
	scrollerRef: RefObject<HTMLElement>,
	currentTopicId: string | undefined,
) => {
	useEffect(() => {
		const scroller = scrollerRef.current;
		if (!scroller || currentTopicId === undefined) return;

		const pill = scroller.querySelector<HTMLAnchorElement>(
			`a[href="#${CSS.escape(currentTopicId)}"]`,
		);
		if (!pill) return;

		const scrollerRect = scroller.getBoundingClientRect();
		const pillRect = pill.getBoundingClientRect();

		scroller.scrollTo({
			left:
				scroller.scrollLeft +
				(pillRect.left - scrollerRect.left) -
				(scrollerRect.width - pillRect.width) / 2,
			behavior: getScrollBehavior(),
		});
	}, [scrollerRef, currentTopicId]);
};

/**
 * A row of pills linking to the topic sections of the All Newsletters page.
 *
 * It sits between the page header and the first topic, then sticks to the top
 * of the viewport as the reader scrolls into the topics, where it highlights
 * the topic they're in. On narrow screens the pills scroll sideways, keeping
 * the current one in view.
 *
 * Topic sections need `scroll-margin-top` set to
 * `NEWSLETTERS_PAGE_TOPIC_SCROLL_MARGIN`, so they don't land under the bar.
 */
export const NewslettersPageTopicNav = ({ topics }: Props) => {
	const barRef = useRef<HTMLDivElement>(null);
	const scrollerRef = useRef<HTMLDivElement>(null);
	const { isStuck, currentTopicId } = useScrollState(barRef, topics);
	const { canScrollPrev, canScrollNext } = useScrollableSides(scrollerRef);
	useCentredCurrentPill(scrollerRef, currentTopicId);

	return (
		<>
			<div
				ref={barRef}
				css={stickyStyles}
				data-component="newsletters-page-topic-nav"
				data-stuck={isStuck}
			>
				<div css={containerStyles}>
					<p css={labelStyles} aria-hidden="true">
						{isStuck
							? 'Jump to topic'
							: 'Explore newsletters by topic'}
					</p>
					<div
						css={[
							fadeStyles,
							canScrollPrev && showFadeStyles.prev,
							canScrollNext && showFadeStyles.next,
						]}
					>
						<nav
							ref={scrollerRef}
							css={scrollerStyles}
							aria-label="Newsletter topics"
						>
							<ul css={listStyles}>
								{topics.map(({ id, title }, index) => (
									<li key={id}>
										<a
											href={`#${id}`}
											css={pillStyles}
											aria-current={
												id === currentTopicId
													? 'location'
													: undefined
											}
											data-link-name={`newsletters-topic-nav-${index}-${id}`}
										>
											{title}
										</a>
									</li>
								))}
							</ul>
						</nav>
					</div>
				</div>
			</div>
			<div css={spacerStyles} />
		</>
	);
};
