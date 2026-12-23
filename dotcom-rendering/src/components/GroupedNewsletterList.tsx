import type { AbTest } from '@guardian/ophan-tracker-js';
import { palette } from '@guardian/source/foundations';
import type { GroupedNewsletters } from '../types/newslettersPage';
import { CarouselForNewsletters } from './CarouselForNewsletters.island';
import { Island } from './Island';
import { Section } from './Section';

interface Props {
	groupedNewsletters: GroupedNewsletters;
	/** Passed to each card's seen event. */
	abTest?: AbTest;
}

export const GroupedNewslettersList = ({
	groupedNewsletters,
	abTest,
}: Props) => {
	return (
		<>
			{groupedNewsletters.groups.map((group, index) => (
				<Section fullWidth={true} key={group.title}>
					<Island priority="feature" defer={{ until: 'idle' }}>
						<CarouselForNewsletters
							heading={group.title}
							onwardsSource="newsletters-page"
							newsletters={group.newsletters}
							leftColSize="wide"
							activeDotColour={palette.brand[400]}
							titleHighlightColour={palette.neutral[7]}
							carouselPosition={index}
							abTest={abTest}
						/>
					</Island>
				</Section>
			))}
		</>
	);
};
