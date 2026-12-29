import { css } from '@emotion/react';
import { from, space } from '@guardian/source/foundations';
import { useEffect } from 'react';
import { submitComponentEvent } from '../client/ophan/ophan';
import { newslettersPageRedesignExperiment } from '../lib/newslettersPageRedesignExperiment';
import {
	toggleNewsletter,
	useIsNewsletterSelected,
} from '../lib/newslettersPageSelection';
import { trackNewsletterSelectionChange } from '../lib/newslettersPageSelectionTracking';
import { useIsInView } from '../lib/useIsInView';
import { palette } from '../palette';
import type { Newsletter } from '../types/content';
import { useConfig } from './ConfigContext';
import { NewslettersPageCard } from './NewslettersPageCard';

type Props = {
	groupTitle: string;
	groupPosition: number;
	newsletters: Newsletter[];
};

/** The gap between columns. Dividers sit halfway across it. */
const columnGap = space[5];

/** A 1px rule above each row, then 8px before the cards */
const rowRuleOffset = 1 + space[2];

/**
 * Every card draws a rule above it and a divider to its left. Clipping the
 * list to its own box hides the ones on the outer edges (above the first row
 * and left of the first column), so the same styles work for any number of
 * columns.
 */
const gridStyles = css`
	display: grid;
	grid-template-columns: minmax(0, 1fr);
	gap: ${space[3]}px;
	margin: -${rowRuleOffset}px 0 0;
	padding: 0;
	list-style: none;
	/* Hides the overhangs and stops them widening the page. Unlike hidden,
	clip can't be scrolled, so focusing a card button can't shift the cards
	sideways. hidden is the fallback for older browsers. */
	overflow: hidden;
	overflow: clip;
	/* Also hides the rule above the first row */
	clip-path: inset(${rowRuleOffset}px 0 0);

	${from.phablet} {
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: ${columnGap}px;
	}

	${from.desktop} {
		grid-template-columns: repeat(4, minmax(0, 1fr));
		row-gap: ${space[6]}px;
	}
`;

const cellStyles = css`
	position: relative;
	box-sizing: border-box;
	min-width: 0;
	padding-top: ${rowRuleOffset}px;

	::before,
	::after {
		content: '';
		position: absolute;
		background-color: ${palette('--newsletters-page-card-border')};
	}

	/* The rule above the card, running into the gaps so each row has one line */
	::after {
		top: 0;
		left: -${columnGap / 2}px;
		right: -${columnGap / 2}px;
		height: 1px;
	}

	/* Carry the rule across the rest of a short last row */
	:last-child::after {
		right: -100vw;
	}

	/* The divider to the left of the card, starting below the rule */
	::before {
		top: ${rowRuleOffset}px;
		bottom: 0;
		left: -${columnGap / 2}px;
		width: 1px;
	}
`;

type CardProps = {
	newsletter: Newsletter;
	cardPosition: number;
	groupTitle: string;
	groupPosition: number;
};

/**
 * Sends a `card-viewed` event to Ophan the first time the card scrolls into
 * view. The component id and value fields match the existing page's
 * `NewsletterCard`, with the carousel fields holding the topic section.
 *
 * The card's button selects or deselects the newsletter in the page's shared
 * selection, which the sign-up tray reads.
 */
const TrackedCard = ({
	newsletter,
	cardPosition,
	groupTitle,
	groupPosition,
}: CardProps) => {
	// Same threshold as the existing page's `NewsletterCard`. Without
	// `repeat`, `useIsInView` only becomes true once, so this fires once.
	const [hasBeenSeen, setIsInViewRef] = useIsInView({ threshold: 0.9 });
	const { renderingTarget } = useConfig();
	const isSelected = useIsNewsletterSelected(newsletter.identityName);

	const handleSelectClick = () => {
		toggleNewsletter({
			identityName: newsletter.identityName,
			name: newsletter.name,
			illustrationSquare: newsletter.illustrationSquare,
		});
		trackNewsletterSelectionChange({
			identityName: newsletter.identityName,
			isSelected: !isSelected,
			section: groupTitle,
			renderingTarget,
		});
	};

	useEffect(() => {
		if (hasBeenSeen !== true) return;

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
					variant: newslettersPageRedesignExperiment.variant,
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
				isSelected={isSelected}
				onSelectClick={handleSelectClick}
			/>
		</li>
	);
};

export const NewslettersPageGroupCards = ({
	groupTitle,
	groupPosition,
	newsletters,
}: Props) => (
	<ul css={gridStyles}>
		{newsletters.map((newsletter, index) => (
			<TrackedCard
				key={newsletter.identityName}
				newsletter={newsletter}
				cardPosition={index}
				groupTitle={groupTitle}
				groupPosition={groupPosition}
			/>
		))}
	</ul>
);
