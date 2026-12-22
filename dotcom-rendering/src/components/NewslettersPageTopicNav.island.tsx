import { css, Global } from '@emotion/react';
import { isNonNullable } from '@guardian/libs';
import {
	from,
	height,
	space,
	textSans14,
	until,
} from '@guardian/source/foundations';
import type { ThemeButton } from '@guardian/source/react-components';
import { LinkButton } from '@guardian/source/react-components';
import { useEffect, useRef, useState } from 'react';
import { getZIndex } from '../lib/getZIndex';
import { newslettersPageGrid } from '../lib/newslettersPageGrid';
import { palette } from '../palette';
import {
	getCurrentSectionId,
	throttleToAnimationFrame,
	useCentredCurrentLink,
	useScrollableSides,
} from './HorizontalTableOfContents.island';

export type NewslettersPageTopic = {
	/** The id of the topic section that the pill links to */
	id: string;
	title: string;
};

type Props = {
	topics: NewslettersPageTopic[];
};

/**
 * Room around the pills for Source's focus halo (a 5px outline, 3px away),
 * which the scroll container would otherwise clip.
 */
const FOCUS_ROOM = 8;

/** The label's line height, fixed so that the bar's height is known. */
const LABEL_HEIGHT = 18;
const LABEL_GAP = space[2];
const PADDING_BOTTOM = space[3];

/**
 * The bar's vertical spacing, from the Figma designs. The pills are Source's
 * small buttons below phablet, to be easier to tap, and extra-small from
 * phablet.
 */
const spacing = {
	mobile: {
		paddingTop: space[3],
		pillHeight: height.ctaSmall,
		marginBottom: space[3],
	},
	fromPhablet: {
		paddingTop: space[2],
		pillHeight: height.ctaXsmall,
		marginBottom: 28,
	},
} as const;

const barHeight = ({
	paddingTop,
	pillHeight,
}: (typeof spacing)[keyof typeof spacing]) =>
	paddingTop + LABEL_HEIGHT + LABEL_GAP + pillHeight + PADDING_BOTTOM;

/**
 * Keeps the bar clear of whatever the browser scrolls into view: a topic the
 * reader jumps to, whose top rule then sits along the bar's bottom edge, or
 * an element that gets keyboard focus. The extra pixel allows for sections at
 * fractional offsets, which could otherwise tuck the rule under the bar.
 */
const scrollPaddingStyles = css`
	html {
		scroll-padding-top: ${barHeight(spacing.mobile) + 1}px;

		${from.phablet} {
			scroll-padding-top: ${barHeight(spacing.fromPhablet) + 1}px;
		}
	}
`;

const stickyStyles = css`
	position: sticky;
	top: 0;
	z-index: ${getZIndex('newslettersPageTopicNav')};
	background-color: ${palette('--newsletters-page-topic-nav-background')};
`;

const containerStyles = css`
	${newslettersPageGrid.container}
	padding: ${spacing.mobile.paddingTop}px 0 ${PADDING_BOTTOM}px;

	${from.phablet} {
		padding-top: ${spacing.fromPhablet.paddingTop}px;
	}
`;

/**
 * The space before the first topic. It's an element rather than the bar's
 * margin so that it can carry the side borders, which would otherwise break
 * between the bar and the first topic.
 */
const spacerStyles = css`
	${newslettersPageGrid.container}
	height: ${spacing.mobile.marginBottom}px;

	${from.phablet} {
		height: ${spacing.fromPhablet.marginBottom}px;
	}
`;

const labelStyles = css`
	${newslettersPageGrid.fullWidth}
	margin: 0 0 ${LABEL_GAP}px;
	${textSans14};
	line-height: ${LABEL_HEIGHT}px;
	color: ${palette('--newsletters-page-topic-nav-text')};
`;

/**
 * Fades over the ends of the pills, where there's more to scroll to. They're
 * positioned, so they're drawn over the pills without needing a z-index.
 */
const fadeStyles = css`
	${newslettersPageGrid.fullWidth}
	position: relative;

	&::before,
	&::after {
		content: '';
		position: absolute;
		top: 0;
		bottom: 0;
		width: 50px;
		pointer-events: none;
		visibility: hidden;
		background: linear-gradient(
			90deg,
			transparent 0%,
			${palette('--newsletters-page-topic-nav-background')} 100%
		);

		${from.phablet} {
			width: 101px;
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

const showPrevFadeStyles = css`
	&::before {
		visibility: visible;
	}
`;

const showNextFadeStyles = css`
	&::after {
		visibility: visible;
	}
`;

const scrollerStyles = css`
	margin: -${FOCUS_ROOM}px;
	overflow-x: auto;
	scrollbar-width: none;

	&::-webkit-scrollbar {
		display: none;
	}
`;

const listStyles = css`
	display: flex;
	gap: ${space[2]}px;
	width: max-content;
	margin: 0;
	padding: ${FOCUS_ROOM}px;
	list-style: none;
`;

const pillTheme: Partial<ThemeButton> = {
	textTertiary: palette('--newsletters-page-topic-nav-text'),
	backgroundTertiary: palette('--newsletters-page-topic-nav-background'),
	backgroundTertiaryHover: palette(
		'--newsletters-page-topic-pill-hover-background',
	),
	borderTertiary: palette('--newsletters-page-topic-pill-border'),
};

/**
 * Source's extra-small tertiary button, in the regular weight of the designs
 * and at the small button's size below phablet. It's block-level so that each
 * row is exactly a pill high, which keeps the bar's height fixed.
 */
const pillStyles = css`
	${textSans14};
	display: flex;

	${until.phablet} {
		height: ${height.ctaSmall}px;
		min-height: ${height.ctaSmall}px;
		padding: 0 ${space[4]}px;
		border-radius: ${height.ctaSmall}px;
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

/**
 * Tracks the topic the reader is in: the last one whose top has reached the
 * page's `scroll-padding-top`, which is where following its pill lands it.
 */
const useCurrentTopicId = (topics: NewslettersPageTopic[]) => {
	const [currentTopicId, setCurrentTopicId] = useState<string>();

	useEffect(() => {
		const sections = topics
			.map(({ id }) => document.getElementById(id))
			.filter(isNonNullable);

		if (sections.length === 0) return;

		const update = () => {
			const selectionLine = parseFloat(
				window.getComputedStyle(document.documentElement)
					.scrollPaddingTop,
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
		};
		const { schedule, cancel } = throttleToAnimationFrame(update);

		update();
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule);

		return () => {
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
			cancel();
		};
	}, [topics]);

	return currentTopicId;
};

/**
 * A row of pills linking to the topic sections of the All Newsletters page.
 *
 * It sits between the page header and the first topic, then sticks to the top
 * of the viewport, where it highlights the topic the reader is in. On narrow
 * screens the pills scroll sideways, keeping the current one in view.
 *
 * While it's on the page, it sets the page's `scroll-padding-top` so that the
 * browser doesn't scroll anything under it.
 */
export const NewslettersPageTopicNav = ({ topics }: Props) => {
	const scrollerRef = useRef<HTMLElement>(null);
	const currentTopicId = useCurrentTopicId(topics);
	const { canScrollPrev, canScrollNext } = useScrollableSides(scrollerRef);
	useCentredCurrentLink(scrollerRef, currentTopicId);

	return (
		<>
			<Global styles={scrollPaddingStyles} />
			<div css={stickyStyles} data-component="newsletters-page-topic-nav">
				<div css={containerStyles}>
					<p css={labelStyles} aria-hidden="true">
						{currentTopicId === undefined
							? 'Explore newsletters by topic'
							: 'Jump to topic'}
					</p>
					<div
						css={[
							fadeStyles,
							canScrollPrev && showPrevFadeStyles,
							canScrollNext && showNextFadeStyles,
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
										<LinkButton
											href={`#${id}`}
											priority="tertiary"
											size="xsmall"
											theme={pillTheme}
											cssOverrides={pillStyles}
											aria-current={
												id === currentTopicId
													? 'location'
													: undefined
											}
											data-link-name={`newsletters-topic-nav-${index}-${id}`}
										>
											{title}
										</LinkButton>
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
