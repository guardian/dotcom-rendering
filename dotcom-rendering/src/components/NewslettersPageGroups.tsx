import { getNewslettersPageSections } from '../lib/newslettersPageSections';
import { palette } from '../palette';
import type { GroupedNewsletters } from '../types/newslettersPage';
import { Island } from './Island';
import { NewslettersPageGroupCards } from './NewslettersPageGroupCards.island';
import { Section } from './Section';

type Props = {
	groupedNewsletters: GroupedNewsletters;
	/** The reader's group in the `newsletters-page-redesign` A/B test */
	abTestVariant: string;
};

/**
 * Every newsletter, listed under its topic heading in the order configured
 * for the reader's edition. Unlike the existing page there are no carousels:
 * each section shows all of its newsletters in a responsive grid.
 */
export const NewslettersPageGroups = ({
	groupedNewsletters,
	abTestVariant,
}: Props) => (
	<>
		{getNewslettersPageSections(groupedNewsletters).map(
			(section, index) => (
				<Section
					// Titles aren't unique, but every section has a newsletter
					key={section.newsletters[0]?.identityName ?? section.title}
					title={section.title || undefined}
					description={section.subtitle}
					ophanComponentName="newsletters-page-topic"
					ophanComponentLink={section.title || undefined}
					topBorderColour={palette(
						'--newsletters-page-section-border',
					)}
				>
					<Island priority="feature" defer={{ until: 'visible' }}>
						<NewslettersPageGroupCards
							groupTitle={section.title}
							groupPosition={index}
							newsletters={section.newsletters}
							abTestVariant={abTestVariant}
						/>
					</Island>
				</Section>
			),
		)}
	</>
);
