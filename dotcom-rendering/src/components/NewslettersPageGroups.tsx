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
				<NewslettersPageSection key={section.id} title={section.title}>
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
