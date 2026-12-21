import { getNewslettersPageSections } from '../lib/newslettersPageSections';
import type { GroupedNewsletters } from '../types/newslettersPage';
import { Island } from './Island';
import { NewslettersPageGroupCards } from './NewslettersPageGroupCards.island';
import { NewslettersPageSection } from './NewslettersPageSection';

type Props = {
	groupedNewsletters: GroupedNewsletters;
};

export const NewslettersPageGroups = ({ groupedNewsletters }: Props) => (
	<>
		{getNewslettersPageSections(groupedNewsletters).map(
			(section, index) => (
				<NewslettersPageSection
					// Titles aren't unique, but every section has a newsletter
					key={section.newsletters[0]?.identityName ?? section.title}
					title={section.title}
				>
					<Island priority="feature" defer={{ until: 'visible' }}>
						<NewslettersPageGroupCards
							groupTitle={section.title}
							groupPosition={index}
							newsletters={section.newsletters}
						/>
					</Island>
				</NewslettersPageSection>
			),
		)}
	</>
);
