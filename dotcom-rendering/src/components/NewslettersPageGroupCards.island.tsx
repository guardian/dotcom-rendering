import { css } from '@emotion/react';
import { between, from, space, until } from '@guardian/source/foundations';
import { useEffect, useRef } from 'react';
import { submitComponentEvent } from '../client/ophan/ophan';
import { newslettersPageRedesignExperiment } from '../lib/newslettersPageRedesignExperiment';
import { useIsInView } from '../lib/useIsInView';
import { palette } from '../palette';
import type { Newsletter } from '../types/content';
import { useConfig } from './ConfigContext';
import { NewslettersPageCard } from './NewslettersPageCard';

type Props = {
	groupTitle: string;
	groupPosition: number;
	newsletters: Newsletter[];
	/** The reader's group in the `newsletters-page-redesign` A/B test */
	abTestVariant: string;
};

/**
 * One column on mobile, two from 660px (phablet) and four from desktop. Columns are
 * 20px apart with a vertical divider centred in the gap. Rows are 12px apart
 * on mobile, 20px from 660px and 24px from desktop. Cards fill their grid cell
 * so cards in the same row share a height.
 */
const gridStyles = css`
	display: grid;
	grid-template-columns: minmax(0, 1fr);
	gap: ${space[3]}px;
	margin: 0;
	padding: 0;
	list-style: none;

	${from.phablet} {
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: ${space[5]}px;
	}

	${from.desktop} {
		grid-template-columns: repeat(4, minmax(0, 1fr));
		row-gap: ${space[6]}px;
	}
`;

/** Centres a 1px divider in the 20px gap to the left of a cell. */
const dividerOffset = space[5] / 2 + 0.5;

/** A 1px rule above a row, then 8px */
const rowRuleOffset = 1 + space[2];

/** A rule across a whole row, drawn by the first card in the row */
const rowRule = (columns: number) => css`
	content: '';
	position: absolute;
	top: 0;
	left: 0;
	width: calc(${columns * 100}% + ${(columns - 1) * space[5]}px);
	height: 1px;
	background-color: ${palette('--newsletters-page-card-border')};
`;

/**
 * The rules are decoration of the grid cell rather than part of the card:
 * - on mobile, each card has a rule above it;
 * - from phablet to desktop, every row has a rule across its full width;
 * - from phablet, every card except the first in its row has a vertical
 *   divider to its left, spanning the height of the card;
 * - from desktop, every row after the first has a rule across its full width.
 */
const cellStyles = css`
	position: relative;
	box-sizing: border-box;
	min-width: 0;

	${until.phablet} {
		border-top: 1px solid ${palette('--newsletters-page-card-border')};
		padding-top: ${space[2]}px;
	}

	${from.phablet} {
		::before {
			content: '';
			position: absolute;
			top: 0;
			bottom: 0;
			left: -${dividerOffset}px;
			width: 1px;
			background-color: ${palette('--newsletters-page-card-border')};
		}
	}

	${between.phablet.and.desktop} {
		padding-top: ${rowRuleOffset}px;

		:nth-of-type(2n + 1)::before {
			display: none;
		}

		/* The first card in the row draws the rule across both columns */
		:nth-of-type(2n + 1)::after {
			${rowRule(2)}
		}
	}

	${from.desktop} {
		:nth-of-type(4n + 1)::before {
			display: none;
		}

		/* Every row after the first sits below a rule */
		:nth-of-type(n + 5) {
			padding-top: ${rowRuleOffset}px;

			::before {
				top: ${rowRuleOffset}px;
			}
		}

		/* The first card in the row draws the rule across all four columns */
		:nth-of-type(4n + 5)::after {
			${rowRule(4)}
		}
	}
`;

type CardProps = {
	newsletter: Newsletter;
	cardPosition: number;
	groupTitle: string;
	groupPosition: number;
	abTestVariant: string;
};

/**
 * Sends a `card-viewed` event to Ophan the first time the card scrolls into
 * view. The component id and value fields match the existing page's
 * `NewsletterCard`, with the carousel fields holding the topic section.
 */
const TrackedCard = ({
	newsletter,
	cardPosition,
	groupTitle,
	groupPosition,
	abTestVariant,
}: CardProps) => {
	// Same threshold as the existing page's `NewsletterCard`
	const [hasBeenSeen, setIsInViewRef] = useIsInView({ threshold: 0.9 });
	const hasReportedSeen = useRef(false);
	const { renderingTarget } = useConfig();

	useEffect(() => {
		if (hasBeenSeen !== true || hasReportedSeen.current) return;
		hasReportedSeen.current = true;

		void submitComponentEvent(
			{
				component: {
					componentType: 'CARD',
					id: `DCR NewsletterCard ${newsletter.identityName}`,
				},
				action: 'VIEW',
				value: JSON.stringify({
					eventDescription: 'card-viewed',
					newsletterId: newsletter.identityName,
					carousel: groupTitle,
					cardPosition,
					carouselPosition: groupPosition,
					timestamp: Date.now(),
				}),
				abTest: {
					name: newslettersPageRedesignExperiment.name,
					variant: abTestVariant,
				},
			},
			renderingTarget,
		);
	}, [
		hasBeenSeen,
		newsletter.identityName,
		groupTitle,
		cardPosition,
		groupPosition,
		abTestVariant,
		renderingTarget,
	]);

	return (
		<li
			css={cellStyles}
			ref={setIsInViewRef}
			data-newsletter-id={newsletter.identityName}
		>
			<NewslettersPageCard
				name={newsletter.name}
				frequency={newsletter.frequency}
				description={newsletter.description}
				illustrationSquare={newsletter.illustrationSquare}
				variant="regular"
			/>
		</li>
	);
};

export const NewslettersPageGroupCards = ({
	groupTitle,
	groupPosition,
	newsletters,
	abTestVariant,
}: Props) => (
	<ul css={gridStyles}>
		{newsletters.map((newsletter, index) => (
			<TrackedCard
				key={newsletter.identityName}
				newsletter={newsletter}
				cardPosition={index}
				groupTitle={groupTitle}
				groupPosition={groupPosition}
				abTestVariant={abTestVariant}
			/>
		))}
	</ul>
);
