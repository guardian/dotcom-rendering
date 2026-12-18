import { css } from '@emotion/react';
import { from, space, until } from '@guardian/source/foundations';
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
 * One column on mobile, two from tablet and four from desktop, with
 * 20px between columns and 16px between rows. Cards fill their grid cell so
 * cards in the same row share a height.
 */
const gridStyles = css`
	display: grid;
	grid-template-columns: minmax(0, 1fr);
	gap: ${space[3]}px;
	margin: 0;
	padding: 0;
	list-style: none;

	${from.tablet} {
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: ${space[4]}px ${space[5]}px;
	}

	${from.desktop} {
		grid-template-columns: repeat(4, minmax(0, 1fr));
	}
`;

/**
 * On mobile, stacked cards are separated by a rule above each cell. The rule
 * is decoration of the grid cell rather than part of the card.
 */
const cellStyles = css`
	box-sizing: border-box;
	min-width: 0;
	${until.desktop} {
		border-top: 1px solid ${palette('--newsletters-page-card-border')};
		padding-top: ${space[2]}px;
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
