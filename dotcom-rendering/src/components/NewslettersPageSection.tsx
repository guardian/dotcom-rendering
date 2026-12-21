import { css } from '@emotion/react';
import { from, space, textSansBold20 } from '@guardian/source/foundations';
import { grid } from '../grid';
import { palette } from '../palette';
import { NEWSLETTERS_PAGE_TOPIC_SCROLL_MARGIN } from './NewslettersPageTopicNav.island';

type Props = {
	/** The anchor that the topic navigation links to */
	id: string;
	title: string;
	children: React.ReactNode;
};

/**
 * Uses the standard Guardian grid, which the Figma designs follow at every
 * breakpoint. Unlike fronts, the title only moves into the left column from
 * `wide`; below that it sits above the cards.
 */
const layoutStyles = css`
	${grid.paddedContainer}
	${grid.outerRules()}
	border-top: 1px solid ${palette('--card-border-top')};
	padding: ${space[2]}px 0 ${space[10]}px;

	${from.phablet} {
		padding-bottom: ${space[6]}px;
	}
`;

/** Spans the full width of the grid */
const fullWidthStyles = css`
	${grid.column.centre}

	${from.desktop} {
		${grid.between('centre-column-start', 'right-column-end')}
	}

	${from.leftCol} {
		${grid.between('left-column-start', 'right-column-end')}
	}
`;

const headingStyles = css`
	${fullWidthStyles}
	grid-row: 1;
	margin: 0 0 ${space[3]}px;
	${textSansBold20};
	color: ${palette('--newsletters-page-header-text')};
	overflow-wrap: break-word;

	${from.phablet} {
		margin-bottom: ${space[5]}px;
	}

	${from.desktop} {
		margin-bottom: ${space[2]}px;
	}

	${from.wide} {
		${grid.column.left}
		margin-bottom: 0;
	}
`;

const contentStyles = css`
	${fullWidthStyles}
	grid-row: 2;
	min-width: 0;
	position: relative;

	${from.wide} {
		/* Four 220px cards, leaving the last grid column empty as in Figma */
		${grid.span('centre-column-start', 12)}
		grid-row: 1;

		/* Divider between the title and the cards, halfway across the gap */
		::before {
			content: '';
			position: absolute;
			top: 0;
			bottom: 0;
			left: calc(${grid.columnGap} / -2);
			width: 1px;
			background-color: ${palette('--newsletters-page-card-border')};
		}
	}
`;

const sectionStyles = css`
	background-color: ${palette('--section-background')};
	/* Lands the section's top rule just below the sticky topic navigation */
	scroll-margin-top: ${NEWSLETTERS_PAGE_TOPIC_SCROLL_MARGIN.mobile}px;

	${from.phablet} {
		scroll-margin-top: ${NEWSLETTERS_PAGE_TOPIC_SCROLL_MARGIN.fromPhablet}px;
	}
`;

export const NewslettersPageSection = ({ id, title, children }: Props) => (
	<section
		id={id}
		data-component="newsletters-page-topic"
		data-link-name={title || undefined}
		css={sectionStyles}
	>
		<div css={layoutStyles}>
			{title !== '' && <h2 css={headingStyles}>{title}</h2>}
			<div css={contentStyles}>{children}</div>
		</div>
	</section>
);
